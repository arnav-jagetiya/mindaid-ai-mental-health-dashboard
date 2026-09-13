import asyncio
from httpx import AsyncClient
from sqlalchemy import select

from src.main import app
from src.features.auth.dependencies import get_current_active_user
from src.features.auth.domain.models.user import User
from src.shared.database.session import AsyncSessionLocal

async def run_test():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(User).limit(1))
        real_user = result.scalar_one_or_none()
        
    if not real_user:
        print("No users in DB to test with.")
        return

    # Override auth to use this real user
    app.dependency_overrides[get_current_active_user] = lambda: real_user

    print("Sending POST request to /api/v1/ai/chat...")
    from httpx import ASGITransport
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.post(
            "/api/v1/ai/chat",
            json={"message": "Hello from the API test!"}
        )
    
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print("Response OK.")
        print("Conversation ID:", data.get("data", {}).get("conversation_id"))
        print("AI Response:", data.get("data", {}).get("ai_response", {}).get("message"))
    else:
        print("Error Response:", response.text)

if __name__ == "__main__":
    asyncio.run(run_test())
