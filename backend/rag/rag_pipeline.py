import re
from typing import Any

from openai import OpenAIError

from .llm import LLMClient, LLMProviderError, OpenAILLMClient
from .prompts import (
    INSUFFICIENT_CONTEXT_REFUSAL,
    OUT_OF_SCOPE_REFUSAL,
    build_chat_messages,
    build_rewrite_messages,
)
from .retriever import IPCRetriever

_OUT_OF_SCOPE_PATTERNS = [
    re.compile(r'\b(bns|bharatiya\s+nyaya\s+sanhita)\b', re.IGNORECASE),
    re.compile(r'\b(crpc|bnss|bsa|code\s+of\s+criminal\s+procedure)\b', re.IGNORECASE),
    re.compile(r'\b(supreme\s+court|high\s+court|case\s+law|landmark\s+judgment)\b', re.IGNORECASE),
    re.compile(r'\b(constitution|article\s+\d+)\b', re.IGNORECASE),
]


def is_out_of_scope_query(query: str) -> bool:
    """Return True only for explicit BNS, CrPC/BNSS, constitutional, or case-law queries."""
    text = (query or '').strip()
    return any(pattern.search(text) for pattern in _OUT_OF_SCOPE_PATTERNS)


def deduplicate_sources(passages: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Build ordered, deduplicated {section, page, document} source citations."""
    sources: list[dict[str, Any]] = []
    seen: set[tuple[str, int, str]] = set()
    for passage in passages:
        section = str(passage.get('section') or '').strip()
        page = int(passage.get('page') or 0)
        document = str(passage.get('document') or 'ipc.pdf').strip()
        key = (section, page, document)
        if not section or key in seen:
            continue
        seen.add(key)
        sources.append(
            {
                'section': section,
                'page': page,
                'document': document,
            }
        )
    return sources


class RAGPipeline:
    """Single-turn RAG pipeline: validate -> scope check -> retrieve -> gate -> prompt -> LLM."""

    def __init__(
        self,
        retriever: IPCRetriever | None = None,
        llm_client: LLMClient | None = None,
        confidence_threshold: float = 0.35,
    ):
        self.retriever = retriever or IPCRetriever(relevance_threshold=confidence_threshold)
        self.llm_client = llm_client or OpenAILLMClient()
        self.confidence_threshold = confidence_threshold

    def run(
        self,
        message: str,
        history: list[dict[str, str]] | None = None,
    ) -> dict[str, Any]:
        cleaned = (message or '').strip()
        if not cleaned:
            raise ValueError('Message cannot be empty.')
        if len(cleaned) > 1000:
            raise ValueError('Message cannot exceed 1000 characters.')

        if is_out_of_scope_query(cleaned):
            return {
                'answer': OUT_OF_SCOPE_REFUSAL,
                'sources': [],
                'conversation_id': None,
            }

        recent_history = [
            {'role': str(item.get('role')).strip().lower(), 'content': str(item.get('content')).strip()}
            for item in (history or [])[-6:]
            if isinstance(item, dict)
            and str(item.get('role') or '').strip().lower() in {'user', 'assistant'}
            and str(item.get('content') or '').strip()
        ]

        retrieval_query = cleaned
        if recent_history:
            rewrite_messages = build_rewrite_messages(cleaned, recent_history)
            rewritten = (self.llm_client.generate(rewrite_messages) or '').strip()
            if rewritten:
                retrieval_query = rewritten
            if is_out_of_scope_query(retrieval_query):
                return {
                    'answer': OUT_OF_SCOPE_REFUSAL,
                    'sources': [],
                    'conversation_id': None,
                }

        try:
            passages = self.retriever.retrieve(retrieval_query, top_k=5)
        except LLMProviderError:
            raise
        except (OpenAIError, RuntimeError, OSError) as exc:
            raise LLMProviderError('Retrieval service failed.') from exc

        confident_passages = [
            p for p in passages if float(p.get('score', 0.0)) >= self.confidence_threshold
        ]
        if not confident_passages:
            return {
                'answer': INSUFFICIENT_CONTEXT_REFUSAL,
                'sources': [],
                'conversation_id': None,
            }

        prompt_messages = build_chat_messages(
            cleaned,
            confident_passages,
            history=recent_history,
        )
        answer = self.llm_client.generate(prompt_messages)
        sources = deduplicate_sources(confident_passages)

        return {
            'answer': answer,
            'sources': sources,
            'conversation_id': None,
        }
