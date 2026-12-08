import re
from typing import Callable

from ipc.models import IPCSection

from . import embeddings as embeddings_module
from .vector_store import IPCVectorStore

_SECTION_QUERY_RE = re.compile(
    r'\b(?:section|sec\.?|s\.)\s*(\d+[A-Za-z]?)\b',
    re.IGNORECASE,
)


def extract_section_numbers(query: str) -> list[str]:
    """Extract explicit IPC section numbers referenced in a query."""
    matches = _SECTION_QUERY_RE.findall(query or '')
    seen: list[str] = []
    for item in matches:
        normalized = item.upper()
        if normalized not in seen:
            seen.append(normalized)
    return seen


class IPCRetriever:
    """Hybrid retriever combining exact SQLite IPCSection lookup and ChromaDB vector search."""

    def __init__(
        self,
        vector_store: IPCVectorStore | None = None,
        embed_fn: Callable[[list[str]], list[list[float]]] | None = None,
        relevance_threshold: float = 0.35,
    ):
        self.vector_store = vector_store or IPCVectorStore()
        self.embed_fn = embed_fn or embeddings_module.embed_texts
        self.relevance_threshold = relevance_threshold

    def retrieve(self, query: str, top_k: int = 5) -> list[dict]:
        """Return grounded passages with metadata, filtering below relevance_threshold."""
        cleaned_query = (query or '').strip()
        if not cleaned_query:
            return []

        results: list[dict] = []
        seen_keys: set[tuple[str, str]] = set()

        # 1. Direct lookup from relational IPCSection table when section numbers are named.
        requested_sections = extract_section_numbers(cleaned_query)
        for sec_num in requested_sections:
            row = IPCSection.objects.filter(section_number__iexact=sec_num).first()
            if row:
                key = (row.section_number, row.full_text[:120])
                seen_keys.add(key)
                results.append(
                    {
                        'text': row.full_text,
                        'section': row.section_number,
                        'title': row.title,
                        'page': row.page,
                        'document': row.document_name,
                        'score': 1.0,
                        'match_type': 'exact',
                    }
                )

        # 2. Vector similarity search via ChromaDB.
        has_exact_match = any(r['match_type'] == 'exact' for r in results)
        max_semantic_hits = 2 if has_exact_match else top_k

        if self.vector_store.count() > 0 and max_semantic_hits > 0:
            query_vector = self.embed_fn([cleaned_query])[0]
            semantic_hits = self.vector_store.query(query_vector, top_k=top_k)
            semantic_added = 0
            for hit in semantic_hits:
                if semantic_added >= max_semantic_hits:
                    break
                if hit['score'] < self.relevance_threshold:
                    continue
                key = (hit['section'], hit['text'][:120])
                if key in seen_keys:
                    continue
                # Skip duplicate chunk if exact full section is already included for that section.
                if hit['section'] in requested_sections and any(
                    r['match_type'] == 'exact' and r['section'] == hit['section']
                    for r in results
                ):
                    continue
                seen_keys.add(key)
                results.append(hit)
                semantic_added += 1

        return results

    def retrieve_many(self, queries: list[str], top_k: int = 5) -> list[list[dict]]:
        """Retrieve passages for multiple queries while batching embedding calls."""
        cleaned_queries = [(q or '').strip() for q in queries if (q or '').strip()]
        if not cleaned_queries:
            return []

        vectors: list[list[float]] = []
        if self.vector_store.count() > 0:
            vectors = self.embed_fn(cleaned_queries)

        all_results: list[list[dict]] = []
        for idx, cleaned_query in enumerate(cleaned_queries):
            results: list[dict] = []
            seen_keys: set[tuple[str, str]] = set()
            requested_sections = extract_section_numbers(cleaned_query)
            for sec_num in requested_sections:
                row = IPCSection.objects.filter(section_number__iexact=sec_num).first()
                if row:
                    key = (row.section_number, row.full_text[:120])
                    seen_keys.add(key)
                    results.append(
                        {
                            'text': row.full_text,
                            'section': row.section_number,
                            'title': row.title,
                            'page': row.page,
                            'document': row.document_name,
                            'score': 1.0,
                            'match_type': 'exact',
                        }
                    )

            has_exact_match = any(r['match_type'] == 'exact' for r in results)
            max_semantic_hits = 2 if has_exact_match else top_k

            if vectors and max_semantic_hits > 0:
                semantic_hits = self.vector_store.query(vectors[idx], top_k=top_k)
                semantic_added = 0
                for hit in semantic_hits:
                    if semantic_added >= max_semantic_hits:
                        break
                    if hit['score'] < self.relevance_threshold:
                        continue
                    key = (hit['section'], hit['text'][:120])
                    if key in seen_keys:
                        continue
                    if hit['section'] in requested_sections and any(
                        r['match_type'] == 'exact' and r['section'] == hit['section']
                        for r in results
                    ):
                        continue
                    seen_keys.add(key)
                    results.append(hit)
                    semantic_added += 1

            all_results.append(results)
        return all_results
