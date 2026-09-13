from abc import ABC, abstractmethod
from typing import Optional
import uuid
from src.features.auth.domain.models.user import User


class IAuthRepository(ABC):
    """Abstract interface repository for User persistence operations."""

    @abstractmethod
    async def get_by_id(self, user_id: uuid.UUID) -> Optional[User]:
        """Retrieve user by UUID primary key."""
        pass

    @abstractmethod
    async def get_by_email(self, email: str) -> Optional[User]:
        """Retrieve user by email address."""
        pass

    @abstractmethod
    async def create(self, user: User) -> User:
        """Persist a new user instance."""
        pass

    @abstractmethod
    async def update(self, user: User) -> User:
        """Update an existing user instance."""
        pass
