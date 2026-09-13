import base64
import uuid
from datetime import datetime, timezone
from typing import Optional, Tuple
from sqlalchemy import select, func, and_, or_, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from src.features.resources.domain.models.category import ResourceCategory
from src.features.resources.domain.models.resource import (
    Resource,
    ResourceTag,
    ResourceContentType,
    ResourceSource,
)
from src.features.resources.repository.interfaces.resource_repository import IResourceRepository


class SQLAlchemyResourceRepository(IResourceRepository):
    """SQLAlchemy 2.x AsyncSession implementation of IResourceRepository."""

    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_by_slug_or_id(self, identifier: str) -> Optional[Resource]:
        """Fetch single published resource by UUID string or SEO slug."""
        conditions = [
            Resource.is_active == True,
            Resource.published_at.isnot(None),
        ]

        # Check if identifier is a valid UUID
        try:
            val_uuid = uuid.UUID(identifier)
            conditions.append(Resource.id == val_uuid)
        except ValueError:
            conditions.append(Resource.slug == identifier.strip().lower())

        stmt = (
            select(Resource)
            .options(selectinload(Resource.category), selectinload(Resource.tags))
            .where(and_(*conditions))
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_published_resources(
        self,
        category_name: Optional[str] = None,
        language: Optional[str] = None,
        content_type: Optional[ResourceContentType] = None,
        source: Optional[ResourceSource] = None,
        is_featured: Optional[bool] = None,
        search_query: Optional[str] = None,
        tag_names: Optional[list[str]] = None,
        cursor: Optional[str] = None,
        limit: int = 20,
    ) -> Tuple[list[Resource], Optional[str], bool, int]:
        """Fetch paginated published resources matching multi-filter constraints."""
        conditions = [
            Resource.is_active == True,
            Resource.published_at.isnot(None),
        ]

        if category_name and category_name.strip():
            conditions.append(Resource.category.has(ResourceCategory.name == category_name.strip().lower()))

        if language and language.strip():
            conditions.append(Resource.language == language.strip().lower())

        if content_type is not None:
            conditions.append(Resource.content_type == content_type)

        if source is not None:
            conditions.append(Resource.source == source)

        if is_featured is not None:
            conditions.append(Resource.is_featured == is_featured)

        if tag_names:
            conditions.append(Resource.tags.any(ResourceTag.name.in_(tag_names)))

        if search_query and search_query.strip():
            query_str = search_query.strip()
            # FTS on title and description only
            fts_condition = func.to_tsvector("simple", func.coalesce(Resource.title, "") + " " + Resource.description).op("@@")(
                func.plainto_tsquery("simple", query_str)
            )
            ilike_condition = or_(
                Resource.title.ilike(f"%{query_str}%"),
                Resource.description.ilike(f"%{query_str}%"),
            )
            conditions.append(or_(fts_condition, ilike_condition))

        # Total count query
        count_stmt = select(func.count(Resource.id)).where(and_(*conditions))
        total_count_res = await self.session.execute(count_stmt)
        total_count = total_count_res.scalar_one() or 0

        # Decode Cursor if present
        if cursor:
            try:
                decoded = base64.b64decode(cursor.encode("utf-8")).decode("utf-8")
                c_disp_order_str, c_pub_at_str, c_id_str = decoded.split("|")
                c_disp_order = int(c_disp_order_str)
                c_pub_at = datetime.fromisoformat(c_pub_at_str)
                c_id = uuid.UUID(c_id_str)

                cursor_cond = or_(
                    Resource.published_at < c_pub_at,
                    and_(
                        Resource.published_at == c_pub_at,
                        Resource.display_order > c_disp_order,
                    ),
                    and_(
                        Resource.published_at == c_pub_at,
                        Resource.display_order == c_disp_order,
                        Resource.id < c_id,
                    ),
                )
                conditions.append(cursor_cond)
            except (ValueError, TypeError, base64.binascii.Error):
                pass

        stmt = (
            select(Resource)
            .options(selectinload(Resource.category), selectinload(Resource.tags))
            .where(and_(*conditions))
            .order_by(
                desc(Resource.published_at),
                Resource.display_order.asc(),
                desc(Resource.id),
            )
            .limit(limit + 1)
        )

        result = await self.session.execute(stmt)
        resources = list(result.scalars().all())

        has_more = len(resources) > limit
        items = resources[:limit] if has_more else resources

        next_cursor = None
        if has_more and items:
            last = items[-1]
            pub_str = last.published_at.isoformat() if last.published_at else ""
            raw = f"{last.display_order}|{pub_str}|{str(last.id)}"
            next_cursor = base64.b64encode(raw.encode("utf-8")).decode("utf-8")

        return items, next_cursor, has_more, total_count

    async def get_categories_with_counts(self) -> list[Tuple[ResourceCategory, int]]:
        """Fetch active categories with published resource count."""
        stmt = (
            select(
                ResourceCategory,
                func.count(Resource.id).label("resource_count"),
            )
            .outerjoin(
                Resource,
                and_(
                    Resource.category_id == ResourceCategory.id,
                    Resource.is_active == True,
                    Resource.published_at.isnot(None),
                ),
            )
            .where(ResourceCategory.is_active == True)
            .group_by(ResourceCategory.id)
            .order_by(ResourceCategory.display_order.asc(), ResourceCategory.display_name.asc())
        )
        result = await self.session.execute(stmt)
        return list(result.all())

    async def get_or_create_tags(self, tag_names: list[str]) -> list[ResourceTag]:
        """Fetch or create ResourceTag entities for normalized lowercase names."""
        if not tag_names:
            return []

        clean_names = list({t.strip().lower() for t in tag_names if t.strip()})

        stmt = select(ResourceTag).where(ResourceTag.name.in_(clean_names))
        result = await self.session.execute(stmt)
        existing = list(result.scalars().all())
        existing_names = {t.name for t in existing}

        missing = set(clean_names) - existing_names
        new_tags = []
        for name in missing:
            tag = ResourceTag(name=name)
            self.session.add(tag)
            new_tags.append(tag)

        if new_tags:
            await self.session.flush()

        return existing + new_tags

    async def upsert_category(self, category: ResourceCategory) -> ResourceCategory:
        """Create or update a ResourceCategory entity by name."""
        stmt = select(ResourceCategory).where(ResourceCategory.name == category.name)
        result = await self.session.execute(stmt)
        existing = result.scalar_one_or_none()

        if existing:
            existing.display_name = category.display_name
            existing.icon = category.icon
            existing.display_order = category.display_order
            existing.is_active = category.is_active
            existing.updated_at = datetime.now(timezone.utc)
            await self.session.commit()
            await self.session.refresh(existing)
            return existing

        self.session.add(category)
        await self.session.commit()
        await self.session.refresh(category)
        return category

    async def upsert_resource(self, resource: Resource) -> Resource:
        """Create or update a Resource entity by slug."""
        stmt = (
            select(Resource)
            .options(selectinload(Resource.tags))
            .where(Resource.slug == resource.slug)
        )
        result = await self.session.execute(stmt)
        existing = result.scalar_one_or_none()

        if existing:
            existing.category_id = resource.category_id
            existing.title = resource.title
            existing.description = resource.description
            existing.content_type = resource.content_type
            existing.source = resource.source
            existing.url = resource.url
            existing.language = resource.language
            existing.estimated_read_time_minutes = resource.estimated_read_time_minutes
            existing.thumbnail_url = resource.thumbnail_url
            existing.is_featured = resource.is_featured
            existing.display_order = resource.display_order
            existing.is_active = resource.is_active
            existing.published_at = resource.published_at
            existing.tags = resource.tags
            existing.updated_at = datetime.now(timezone.utc)

            await self.session.commit()
            await self.session.refresh(existing)
            return existing

        self.session.add(resource)
        await self.session.commit()
        await self.session.refresh(resource)
        return resource
