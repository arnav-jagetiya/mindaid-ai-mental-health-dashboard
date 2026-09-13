import os
from src.shared.ai.interfaces.llm_provider import ILLMProvider
from src.shared.ai.providers.mock_provider import MockLLMProvider
from src.shared.ai.providers.gemini_provider import GeminiProvider
from src.shared.ai.providers.grok_provider import GrokProvider


class LLMProviderFactory:
    """Factory resolving active ILLMProvider implementation based on configuration."""

    @staticmethod
    def get_provider(provider_type: str = "mock") -> ILLMProvider:
        active_type = os.getenv("LLM_PROVIDER", provider_type).lower()

        if active_type == "gemini":
            return GeminiProvider()
        elif active_type == "grok":
            return GrokProvider()

        # Default active provider for Milestone 11.1
        return MockLLMProvider()
