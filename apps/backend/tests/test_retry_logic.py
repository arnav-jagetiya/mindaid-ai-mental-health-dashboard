import asyncio
from unittest.mock import MagicMock, patch
import json
from google.genai.errors import APIError

from src.features.ai.gemini import generate_ai_response
from src.features.ai.domain.schemas.ai_schemas import AIResponseData

async def run_tests():
    print("--- Test 1: Successful Gemini Response ---")
    with patch("src.features.ai.gemini._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_response = MagicMock()
        mock_response.text = json.dumps({"message": "Success", "suggestions": [], "resource_ids": [], "intent": "general_support"})
        mock_client.models.generate_content.return_value = mock_response
        mock_get_client.return_value = mock_client
        
        result = await generate_ai_response(
            system_instruction="sys",
            conversation_history=[],
            user_message="hello",
        )
        print(f"Result message: {result.message}")
        print(f"Call count: {mock_client.models.generate_content.call_count}\n")


    print("--- Test 2: Transient 503 Handling (503 -> success) ---")
    with patch("src.features.ai.gemini._get_client") as mock_get_client:
        mock_client = MagicMock()
        error_503 = Exception("Gemini API error: 503 UNAVAILABLE.")
        mock_response = MagicMock()
        mock_response.text = json.dumps({"message": "Success after retries", "suggestions": [], "resource_ids": [], "intent": "general_support"})
        
        mock_client.models.generate_content.side_effect = [error_503, error_503, mock_response]
        mock_get_client.return_value = mock_client
        
        with patch("asyncio.sleep") as mock_sleep:
            result = await generate_ai_response(
                system_instruction="sys",
                conversation_history=[],
                user_message="hello",
            )
            print(f"Result message: {result.message}")
            print(f"Call count: {mock_client.models.generate_content.call_count}")
            print(f"Sleep call count: {mock_sleep.call_count}\n")
            
    print("--- Test 3: Transient 503 Handling (503 -> exhausted) ---")
    with patch("src.features.ai.gemini._get_client") as mock_get_client:
        mock_client = MagicMock()
        error_503 = Exception("Gemini API error: 503 UNAVAILABLE.")
        mock_client.models.generate_content.side_effect = error_503
        mock_get_client.return_value = mock_client
        
        with patch("asyncio.sleep") as mock_sleep:
            try:
                await generate_ai_response(
                    system_instruction="sys",
                    conversation_history=[],
                    user_message="hello",
                )
            except RuntimeError as e:
                print(f"Caught expected RuntimeError: {str(e)}")
            print(f"Call count: {mock_client.models.generate_content.call_count}")
            print(f"Sleep call count: {mock_sleep.call_count}\n")

    print("--- Test 4: Temporary/Retryable 429 Handling (temporary 429 -> success) ---")
    with patch("src.features.ai.gemini._get_client") as mock_get_client:
        mock_client = MagicMock()
        error_429_temp = Exception("Gemini API error: 429 RESOURCE_EXHAUSTED. Rate limit exceeded.")
        mock_response = MagicMock()
        mock_response.text = json.dumps({"message": "Success after 429 retry", "suggestions": [], "resource_ids": [], "intent": "general_support"})
        
        mock_client.models.generate_content.side_effect = [error_429_temp, mock_response]
        mock_get_client.return_value = mock_client
        
        with patch("asyncio.sleep") as mock_sleep:
            result = await generate_ai_response(
                system_instruction="sys",
                conversation_history=[],
                user_message="hello",
            )
            print(f"Result message: {result.message}")
            print(f"Call count: {mock_client.models.generate_content.call_count}")
            print(f"Sleep call count: {mock_sleep.call_count}\n")
            
    print("--- Test 5: Quota-Exhausted 429 (no unnecessary retries) ---")
    with patch("src.features.ai.gemini._get_client") as mock_get_client:
        mock_client = MagicMock()
        error_429_hard = Exception("Gemini API error: 429 RESOURCE_EXHAUSTED. You exceeded your current quota, please check your plan and billing details.")
        mock_client.models.generate_content.side_effect = error_429_hard
        mock_get_client.return_value = mock_client
        
        with patch("asyncio.sleep") as mock_sleep:
            try:
                await generate_ai_response(
                    system_instruction="sys",
                    conversation_history=[],
                    user_message="hello",
                )
            except RuntimeError as e:
                print(f"Caught expected RuntimeError: {str(e)}")
                
            print(f"Call count: {mock_client.models.generate_content.call_count}")
            print(f"Sleep call count: {mock_sleep.call_count}\n")


    print("--- Test 6: Non-Retryable Error Handling (400 Bad Request) ---")
    with patch("src.features.ai.gemini._get_client") as mock_get_client:
        mock_client = MagicMock()
        
        error_400 = Exception("Gemini API error: 400 INVALID_ARGUMENT.")
        mock_client.models.generate_content.side_effect = error_400
        mock_get_client.return_value = mock_client
        
        with patch("asyncio.sleep") as mock_sleep:
            try:
                await generate_ai_response(
                    system_instruction="sys",
                    conversation_history=[],
                    user_message="hello",
                )
            except RuntimeError as e:
                print(f"Caught expected RuntimeError: {str(e)}")
                
            print(f"Call count: {mock_client.models.generate_content.call_count}")
            print(f"Sleep call count: {mock_sleep.call_count}\n")


if __name__ == "__main__":
    asyncio.run(run_tests())
