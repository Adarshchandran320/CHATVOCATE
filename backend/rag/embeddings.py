import os

from django.conf import settings
from openai import OpenAI


def _get_openai_client() -> OpenAI:
    api_key = getattr(settings, 'OPENAI_API_KEY', '') or os.getenv('OPENAI_API_KEY', '')
    if not api_key:
        raise RuntimeError('OPENAI_API_KEY is not configured.')
    return OpenAI(api_key=api_key)


def embed_texts(texts: list[str], model: str | None = None, batch_size: int = 100) -> list[list[float]]:
    """Generate vector embeddings for a list of strings via OpenAI."""
    if not texts:
        return []

    client = _get_openai_client()
    embed_model = model or getattr(settings, 'OPENAI_EMBEDDING_MODEL', 'text-embedding-3-small')
    all_embeddings: list[list[float]] = []

    for start in range(0, len(texts), batch_size):
        batch = texts[start:start + batch_size]
        response = client.embeddings.create(model=embed_model, input=batch)
        ordered = sorted(response.data, key=lambda item: item.index)
        all_embeddings.extend([item.embedding for item in ordered])

    return all_embeddings
