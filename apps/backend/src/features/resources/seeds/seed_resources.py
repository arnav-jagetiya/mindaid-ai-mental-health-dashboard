import asyncio
import json
import os
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession

from src.shared.database.session import AsyncSessionLocal
from src.features.resources.domain.models.category import ResourceCategory
from src.features.resources.domain.models.resource import (
    Resource,
    ResourceContentType,
    ResourceSource,
)
from src.features.resources.repository.implementations.sqlalchemy_resource_repository import SQLAlchemyResourceRepository


async def run_seed():
    print("==================================================")
    print("      EXECUTING IDEMPOTENT RESOURCE SEEDING       ")
    print("==================================================\n")

    seed_file_path = os.path.join(os.path.dirname(__file__), "resources.json")
    with open(seed_file_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    async with AsyncSessionLocal() as session:
        repo = SQLAlchemyResourceRepository(session)

        # 1. Upsert Categories
        category_map = {}
        for cat_data in data["categories"]:
            cat_entity = ResourceCategory(
                name=cat_data["name"],
                display_name=cat_data["display_name"],
                icon=cat_data.get("icon"),
                display_order=cat_data.get("display_order", 0),
                is_active=True,
            )
            upserted_cat = await repo.upsert_category(cat_entity)
            category_map[cat_data["name"]] = upserted_cat
            print(f"  [Category] Upserted '{upserted_cat.name}' [ID: {upserted_cat.id}]")

        # 2. Upsert Resources
        now = datetime.now(timezone.utc)
        for res_data in data["resources"]:
            cat = category_map[res_data["category_name"]]
            tags = await repo.get_or_create_tags(res_data.get("tags", []))

            res_entity = Resource(
                category_id=cat.id,
                slug=res_data["slug"],
                title=res_data["title"],
                description=res_data["description"],
                content_type=ResourceContentType(res_data["content_type"]),
                source=ResourceSource(res_data["source"]),
                url=res_data.get("url"),
                language=res_data.get("language", "en"),
                estimated_read_time_minutes=res_data.get("estimated_read_time_minutes"),
                is_featured=res_data.get("is_featured", False),
                display_order=res_data.get("display_order", 0),
                is_active=True,
                published_at=now,
                tags=tags,
            )
            upserted_res = await repo.upsert_resource(res_entity)
            print(f"  [Resource] Upserted '{upserted_res.slug}' [ID: {upserted_res.id}]")

    print("\n==================================================")
    print("      IDEMPOTENT RESOURCE SEEDING COMPLETED       ")
    print("==================================================")

if __name__ == "__main__":
    asyncio.run(run_seed())
