import asyncio
import os
from dotenv import load_dotenv

load_dotenv()

from src.shared.config.settings import get_settings
from src.features.ai.gemini import generate_ai_response
from src.features.ai.prompts import SYSTEM_INSTRUCTION

async def main():
    settings = get_settings()
    print(f"Configured model: {settings.gemini_model}")
    print(f"API Key present: {bool(settings.gemini_api_key)}")
    
    try:
        response = await generate_ai_response(
            system_instruction=SYSTEM_INSTRUCTION,
            conversation_history=[],
            user_message="Hello, this is a smoke test."
        )
        print("Smoke test response:", response.message)
        print("Intent:", response.intent)
        print("Safety Level:", response.safety_level)
    except Exception as e:
        print("Smoke test failed:", e)

if __name__ == "__main__":
    asyncio.run(main())
