from typing import Dict, Any, List, Optional, AsyncIterator, Tuple
import asyncio

from app.core.config import settings
from app.core.ai.base import AIProviderInterface, ChatMessage, ChatResponse, TokenUsage, EmbeddingResponse
from app.core.ai.openai_provider import OpenAIProvider
from app.core.ai.anthropic_provider import AnthropicProvider
from app.core.ai.gemini_provider import GeminiProvider
from app.core.ai.exceptions import InvalidAPIKeyException, AIProviderException

class MockProvider(AIProviderInterface):
    """
    Mock AI execution provider for test and development runs without active API keys.
    """
    async def generate_chat_completion(
        self,
        messages: List[ChatMessage],
        model: str,
        temperature: float = 0.7,
        max_tokens: int = 1000,
        top_p: float = 1.0,
        timeout: float = 30.0,
        tools: Optional[List[Dict[str, Any]]] = None
    ) -> ChatResponse:
        await asyncio.sleep(0.05) # non-blocking mock latency
        last_content = messages[-1].content if messages else ""
        return ChatResponse(
            content=f"[Mock Reply for: '{last_content[:30]}'] - Running model: {model} via MockProvider.",
            model=model,
            provider="mock",
            usage=TokenUsage(prompt_tokens=10, completion_tokens=15, total_tokens=25, estimated_cost=0.0),
            latency_ms=50
        )

    async def stream_chat_completion(
        self,
        messages: List[ChatMessage],
        model: str,
        temperature: float = 0.7,
        max_tokens: int = 1000,
        top_p: float = 1.0,
        timeout: float = 30.0
    ) -> AsyncIterator[str]:
        tokens = ["This ", "is ", "a ", "streamed ", "mock ", "response ", "from ", "AegisAI."]
        for token in tokens:
            yield token

    async def generate_embeddings(
        self,
        text: str,
        model: str
    ) -> EmbeddingResponse:
        return EmbeddingResponse(
            embedding=[0.1] * 1536,
            usage=TokenUsage(prompt_tokens=5, completion_tokens=0, total_tokens=5, estimated_cost=0.0)
        )

class ProviderFactory:
    """
    Factory resolving configured provider implementations.
    """
    @staticmethod
    def get_provider(provider_name: str) -> AIProviderInterface:
        provider_lower = provider_name.lower()
        
        if provider_lower == "openai":
            key = getattr(settings, "OPENAI_API_KEY", None)
            if not key or key == "":
                if settings.ENVIRONMENT == "dev":
                    return MockProvider()
                raise InvalidAPIKeyException("OpenAI API key is not configured in settings.")
            return OpenAIProvider(api_key=key)
            
        elif provider_lower == "anthropic":
            key = getattr(settings, "ANTHROPIC_API_KEY", None)
            if not key or key == "":
                if settings.ENVIRONMENT == "dev":
                    return MockProvider()
                raise InvalidAPIKeyException("Anthropic API key is not configured in settings.")
            return AnthropicProvider(api_key=key)
            
        elif provider_lower == "gemini":
            key = getattr(settings, "GEMINI_API_KEY", None)
            if not key or key == "":
                if settings.ENVIRONMENT == "dev":
                    return MockProvider()
                raise InvalidAPIKeyException("Google Gemini API key is not configured in settings.")
            return GeminiProvider(api_key=key)
            
        elif provider_lower == "mock":
            return MockProvider()
            
        raise AIProviderException(f"Unsupported AI provider name: {provider_name}")

    @staticmethod
    def resolve_active_provider(preferred_provider: Optional[str] = None, preferred_model: Optional[str] = None) -> Tuple[str, str]:
        """
        Resolves the best available provider and model based on configured API keys.
        """
        default_models = {
            "gemini": "gemini-2.0-flash",
            "openai": "gpt-4o-mini",
            "anthropic": "claude-3-haiku-20240307",
            "mock": "aegis-local-dev"
        }
        keys = {
            "gemini": getattr(settings, "GEMINI_API_KEY", None),
            "openai": getattr(settings, "OPENAI_API_KEY", None),
            "anthropic": getattr(settings, "ANTHROPIC_API_KEY", None),
        }

        if preferred_provider and preferred_provider.lower() != "auto":
            prov = preferred_provider.lower()
            if prov == "mock" or keys.get(prov):
                return prov, preferred_model or default_models.get(prov, settings.DEFAULT_AI_MODEL)
            if settings.ENVIRONMENT == "dev":
                return "mock", default_models["mock"]
            return prov, preferred_model or default_models.get(prov, settings.DEFAULT_AI_MODEL)

        default_prov = (settings.DEFAULT_AI_PROVIDER or "openai").lower()
        if keys.get(default_prov):
            return default_prov, preferred_model or settings.DEFAULT_AI_MODEL or default_models.get(default_prov, "gpt-4o-mini")

        for candidate in ("gemini", "openai", "anthropic"):
            if keys.get(candidate):
                return candidate, preferred_model or default_models[candidate]

        return "mock", default_models["mock"]
