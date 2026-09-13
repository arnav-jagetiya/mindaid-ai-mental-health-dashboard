import asyncio
from src.features.ai.gemini import _get_client, settings
from google.genai import types

import os
from dotenv import load_dotenv
load_dotenv()

async def test():
    client = _get_client()
    contents = [types.Content(role="user", parts=[types.Part.from_text(text="what to do when i feel stressed")])]
    
    response = client.models.generate_content(
        model=settings.gemini_model,
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction="You are a helpful mental health assistant.",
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
    print("RAW TEXT:")
    print(repr(response.text))

asyncio.run(test())
