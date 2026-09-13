import asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy import select

from src.main import app
from src.features.auth.dependencies import get_current_active_user
from src.features.auth.domain.models.user import User
from src.shared.database.session import AsyncSessionLocal

async def test_dashboard():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(User).limit(1))
        user = result.scalar_one_or_none()
        
        if not user:
            print("No users found in database.")
            return

        print(f"Testing with user: {user.id}")

    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test",
    ) as client:
        response = await client.get("/api/v1/dashboard/summary")
        # Without auth this will be 401, but we can override dependency or pass a mock token
        print("Response status:", response.status_code)
        
        # Let's mock the auth dependency
        from src.features.auth.dependencies import get_current_active_user
        app.dependency_overrides[get_current_active_user] = lambda: user
        
        response = await client.get("/api/v1/dashboard/summary")
        print("Response status (with auth):", response.status_code)
        print("Response data:", response.json())
        
        app.dependency_overrides.clear()

if __name__ == "__main__":
    asyncio.run(test_dashboard())
