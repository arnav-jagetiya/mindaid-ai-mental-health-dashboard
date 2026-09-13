import json
from typing import Optional
from google import genai
from google.genai import types

from src.shared.config.settings import get_settings
from src.shared.logging.logger import logger
from src.features.ai.domain.schemas.ai_schemas import AIResponseData, SafetyLevel

settings = get_settings()


def _get_client() -> Optional[genai.Client]:
    """Create Gemini client if API key is configured."""
    if not settings.gemini_api_key:
        return None
    return genai.Client(api_key=settings.gemini_api_key)


async def generate_ai_response(
    system_instruction: str,
    conversation_history: list[dict],
    user_message: str,
    context_prompt: str = "",
) -> AIResponseData:
    """Call Gemini API and return structured AIResponseData."""
    client = _get_client()
    if not client:
        raise RuntimeError("Gemini API key is not configured.")

    # Build contents from history
    contents = []
    for msg in conversation_history[-20:]:  # Limit history to last 20 messages
        role = "user" if msg["role"] == "USER" else "model"
        contents.append(types.Content(role=role, parts=[types.Part.from_text(text=msg["content"])]))

    # Add current user message with context
    current_text = user_message
    if context_prompt:
        current_text = user_message + "\n" + context_prompt
    contents.append(types.Content(role="user", parts=[types.Part.from_text(text=current_text)]))

    max_attempts = 3

    for attempt in range(max_attempts):
        try:
            response = client.models.generate_content(
                model=settings.gemini_model,
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    response_mime_type="application/json",
                    response_schema={
                        "type": "OBJECT",
                        "properties": {
                            "message": {"type": "STRING"},
                            "suggestions": {"type": "ARRAY", "items": {"type": "STRING"}},
                            "resource_ids": {"type": "ARRAY", "items": {"type": "STRING"}},
                            "intent": {"type": "STRING"},
                        },
                        "required": ["message"],
                    },
                    temperature=0.7,
                    max_output_tokens=1024,
                ),
            )

            # Parse structured JSON response
            raw_text = response.text
            if not raw_text:
                return _fallback_response()

            data = json.loads(raw_text)
            return AIResponseData(
                message=data.get("message", "I'm here to help. Could you tell me more?"),
                suggestions=data.get("suggestions", [])[:5],
                resource_ids=data.get("resource_ids", [])[:5],
                intent=data.get("intent", "general_support"),
                safety_level=SafetyLevel.LOW,
                requires_human_support=False,
            )

        except json.JSONDecodeError:
            logger.warning("Gemini returned non-JSON response")
            if attempt < max_attempts - 1:
                logger.info(f"Retrying due to invalid JSON... (Attempt {attempt + 1}/{max_attempts})")
                import asyncio
                await asyncio.sleep(1)
                continue
            
            # If all retries fail, try to extract the message cleanly
            import re
            raw_text = getattr(response, 'text', "") or ""
            match = re.search(r'"message"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)', raw_text)
            if match:
                try:
                    extracted = match.group(1).encode('utf-8').decode('unicode_escape')
                    return AIResponseData(message=extracted)
                except Exception:
                    pass
                    
            return _fallback_response()

        except Exception as e:
            error_msg = str(e)
            error_msg_upper = error_msg.upper()
            logger.error(f"Gemini API error: {error_msg[:200]}")
            
            is_503 = "503" in error_msg_upper or "UNAVAILABLE" in error_msg_upper
            is_429 = "429" in error_msg_upper or "RESOURCE_EXHAUSTED" in error_msg_upper
            
            # Distinguish hard quota/billing exhaustion from transient rate limiting
            is_hard_quota = False
            if is_429:
                hard_quota_keywords = [
                    "BILLING", "PLAN AND BILLING", "EXCEEDED YOUR CURRENT QUOTA",
                    "DAILY", "PROJECT QUOTA", "OUT OF QUOTA"
                ]
                if any(kw in error_msg_upper for kw in hard_quota_keywords):
                    is_hard_quota = True

            is_retryable = is_503 or (is_429 and not is_hard_quota)
            
            if is_retryable and attempt < max_attempts - 1:
                delay = min(2 ** attempt, 5) # 1s, 2s (capped at 5s)
                logger.info(f"Transient error, retrying in {delay}s... (Attempt {attempt + 1}/{max_attempts})")
                import asyncio
                await asyncio.sleep(delay)
                continue
                
            if is_429:
                raise RuntimeError("AI support is temporarily busy. Please try again shortly.")
            if "API_KEY" in error_msg_upper or "PERMISSION" in error_msg_upper:
                raise RuntimeError("AI configuration error. Please contact support.")
            raise RuntimeError("AI companion is temporarily unavailable. Please try again.")


def _fallback_response() -> AIResponseData:
    return AIResponseData(
        message="I'm here to support you. Could you tell me a bit more about what you're experiencing?",
        suggestions=["Take a few deep breaths", "Try the 5-4-3-2-1 grounding technique"],
    )
