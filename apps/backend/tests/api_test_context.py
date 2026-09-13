import asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy import select

from src.main import app
from src.features.auth.dependencies import get_current_active_user
from src.features.auth.domain.models.user import User
from src.shared.database.session import AsyncSessionLocal
import src.features.ai.service as ai_service

async def run_test():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(User).limit(1))
        real_user = result.scalar_one_or_none()
        
        if not real_user:
            print("No users in DB to test with.")
            return

    app.dependency_overrides[get_current_active_user] = lambda: real_user
    
    # Keep original function to restore later if needed (though not needed for single run script)
    original_get_ai_consent = ai_service.get_ai_consent
    
    # Test 1: ai_analysis_enabled = True
    print("\n--- Test 1: ai_analysis_enabled = True ---")
    
    async def mock_consent_true(session, user_id):
        return True
    ai_service.get_ai_consent = mock_consent_true
    
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.post(
            "/api/v1/ai/chat",
            json={"message": "Analyze my recent journal entries. (Testing mode=true)"}
        )
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            print("AI Response:", response.json().get("data", {}).get("ai_response", {}).get("message"))
        else:
            print("Error Response:", response.text)

    # Test 2: ai_analysis_enabled = False
    print("\n--- Test 2: ai_analysis_enabled = False ---")
    
    async def mock_consent_false(session, user_id):
        return False
    ai_service.get_ai_consent = mock_consent_false

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.post(
            "/api/v1/ai/chat",
            json={"message": "Analyze my recent journal entries. (Testing mode=false)"}
        )
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            print("AI Response:", response.json().get("data", {}).get("ai_response", {}).get("message"))
        else:
            print("Error Response:", response.text)

if __name__ == "__main__":
    asyncio.run(run_test())
