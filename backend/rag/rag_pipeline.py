import json
import logging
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

logger = logging.getLogger(__name__)

_SECTION_TOKEN_RE = re.compile(r'^(?:section|sec\.?|s\.?)?\s*(\d+[A-Za-z]?)$', re.IGNORECASE)
_JSON_FENCE_RE = re.compile(r'^```(?:json)?\s*(.*?)\s*```$', re.DOTALL | re.IGNORECASE)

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


def normalize_section_number(value: Any) -> str:
    """Normalize a cited section identifier like 'Section 302' or '304a' to '302' / '304A'."""
    text = str(value or '').strip()
    if not text:
        return ''
    match = _SECTION_TOKEN_RE.match(text)
    if match:
        return match.group(1).upper()
    return text.upper()


def parse_structured_answer(raw_text: str) -> tuple[str, list[str]] | None:
    """Parse JSON {'answer': str, 'cited_sections': list[str]} from LLM output."""
    text = (raw_text or '').strip()
    if not text:
        return None
    fence_match = _JSON_FENCE_RE.match(text)
    if fence_match:
        text = fence_match.group(1).strip()

    try:
        payload = json.loads(text)
    except (json.JSONDecodeError, TypeError):
        return None

    if not isinstance(payload, dict):
        return None
    answer = payload.get('answer')
    cited_sections = payload.get('cited_sections')
    if not isinstance(answer, str) or not answer.strip() or not isinstance(cited_sections, list):
        return None

    normalized = [
        sec for item in cited_sections if (sec := normalize_section_number(item))
    ]
    return answer.strip(), normalized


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


def select_sources(
    confident_passages: list[dict[str, Any]],
    cited_sections: list[str] | None,
    answer: str,
) -> list[dict[str, Any]]:
    """Filter returned sources to passages both retrieved and cited (with fallback rules)."""
    cleaned_answer = (answer or '').strip()
    if cleaned_answer in {OUT_OF_SCOPE_REFUSAL, INSUFFICIENT_CONTEXT_REFUSAL}:
        return []

    if cited_sections is None:
        high_confidence = [
            p for p in confident_passages if float(p.get('score', 0.0)) >= 0.5
        ]
        return deduplicate_sources(high_confidence)

    cited_set = {normalize_section_number(s) for s in cited_sections if normalize_section_number(s)}
    matched = [
        p
        for p in confident_passages
        if normalize_section_number(p.get('section')) in cited_set
    ]
    if matched:
        return deduplicate_sources(matched)

    exact_hits = [p for p in confident_passages if p.get('match_type') == 'exact']
    if exact_hits:
        return deduplicate_sources(exact_hits)

    return []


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

    def _generate_answer_with_retry(
        self,
        prompt_messages: list[dict[str, str]],
    ) -> tuple[str, list[str] | None]:
        """Request structured JSON output, retrying once before falling back to raw text."""
        generate_fn = (
            self.llm_client.generate_json
            if hasattr(self.llm_client, 'generate_json')
            else self.llm_client.generate
        )
        first_raw = generate_fn(prompt_messages)
        parsed = parse_structured_answer(first_raw)
        if parsed is not None:
            return parsed

        retry_messages = [
            *prompt_messages,
            {
                'role': 'user',
                'content': (
                    'Your previous response was not valid JSON. Return ONLY a valid JSON object '
                    'with keys "answer" (string) and "cited_sections" (array of IPC section number strings).'
                ),
            },
        ]
        second_raw = generate_fn(retry_messages)
        parsed = parse_structured_answer(second_raw)
        if parsed is not None:
            return parsed

        logger.warning(
            'RAG answer JSON parsing failed after retry; falling back to retrieved sections with score >= 0.5.'
        )
        fallback_answer = (second_raw or first_raw or '').strip()
        return fallback_answer, None

    def run(
        self,
        message: str,
        history: list[dict[str, str]] | None = None,
    ) -> dict[str, Any]:
        result, _ = self.run_with_trace(message, history=history)
        return result

    def run_with_trace(
        self,
        message: str,
        history: list[dict[str, str]] | None = None,
    ) -> tuple[dict[str, Any], dict[str, Any]]:
        """Execute RAG pipeline and return both public result and retrieval trace."""
        cleaned = (message or '').strip()
        if not cleaned:
            raise ValueError('Message cannot be empty.')
        if len(cleaned) > 1000:
            raise ValueError('Message cannot exceed 1000 characters.')

        if is_out_of_scope_query(cleaned):
            return (
                {
                    'answer': OUT_OF_SCOPE_REFUSAL,
                    'sources': [],
                    'conversation_id': None,
                },
                {
                    'retrieval_query': cleaned,
                    'out_of_scope_skipped': True,
                    'retrieved_passages': [],
                },
            )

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
                return (
                    {
                        'answer': OUT_OF_SCOPE_REFUSAL,
                        'sources': [],
                        'conversation_id': None,
                    },
                    {
                        'retrieval_query': retrieval_query,
                        'out_of_scope_skipped': True,
                        'retrieved_passages': [],
                    },
                )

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
            return (
                {
                    'answer': INSUFFICIENT_CONTEXT_REFUSAL,
                    'sources': [],
                    'conversation_id': None,
                },
                {
                    'retrieval_query': retrieval_query,
                    'out_of_scope_skipped': False,
                    'retrieved_passages': [],
                },
            )

        prompt_messages = build_chat_messages(
            cleaned,
            confident_passages,
            history=recent_history,
        )
        answer, cited_sections = self._generate_answer_with_retry(prompt_messages)
        sources = select_sources(confident_passages, cited_sections, answer)

        return (
            {
                'answer': answer,
                'sources': sources,
                'conversation_id': None,
            },
            {
                'retrieval_query': retrieval_query,
                'out_of_scope_skipped': False,
                'retrieved_passages': confident_passages,
            },
        )
