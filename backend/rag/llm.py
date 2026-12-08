import os
from typing import Protocol

from django.conf import settings
from openai import (
    APIConnectionError,
    APIError,
    APITimeoutError,
    AuthenticationError,
    OpenAI,
    RateLimitError,
)


class LLMProviderError(RuntimeError):
    """Sanitized provider failure raised when the language or embedding service fails."""


class LLMClient(Protocol):
    """Minimal LLM client interface so tests can inject an offline fake."""

    def generate(self, messages: list[dict[str, str]], model: str | None = None) -> str:
        """Generate a completion string from chat-format messages."""
        ...


class OpenAILLMClient:
    """OpenAI-backed chat completion client configured from environment variables."""

    def __init__(self, api_key: str | None = None, default_model: str | None = None, timeout: float = 30.0):
        self.api_key = api_key or getattr(settings, 'OPENAI_API_KEY', '') or os.getenv('OPENAI_API_KEY', '')
        self.default_model = (
            default_model
            or getattr(settings, 'OPENAI_CHAT_MODEL', '')
            or os.getenv('OPENAI_CHAT_MODEL', 'gpt-4o-mini')
        )
        self.timeout = timeout

    def generate(
        self,
        messages: list[dict[str, str]],
        model: str | None = None,
        response_format: dict[str, str] | None = None,
    ) -> str:
        if not self.api_key:
            raise LLMProviderError('Language model service is not configured.')

        target_model = model or self.default_model
        client = OpenAI(api_key=self.api_key, timeout=self.timeout)
        kwargs: dict[str, object] = {
            'model': target_model,
            'messages': messages,
            'temperature': 0.1,
        }
        if response_format is not None:
            kwargs['response_format'] = response_format
        try:
            response = client.chat.completions.create(**kwargs)
            content = response.choices[0].message.content if response.choices else ''
            if not content or not content.strip():
                raise LLMProviderError('Language model returned an empty response.')
            return content.strip()
        except (APITimeoutError, AuthenticationError, RateLimitError, APIConnectionError, APIError) as exc:
            raise LLMProviderError('Language model request failed.') from exc

    def generate_json(self, messages: list[dict[str, str]], model: str | None = None) -> str:
        """Generate a strict JSON object completion when supported by the OpenAI model."""
        return self.generate(
            messages,
            model=model,
            response_format={'type': 'json_object'},
        )
