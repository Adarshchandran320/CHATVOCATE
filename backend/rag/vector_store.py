import gc
from pathlib import Path
from typing import Any

import chromadb
from django.conf import settings


class IPCVectorStore:
    """Persistent ChromaDB wrapper that reuses one client/collection per persist path."""

    COLLECTION_NAME = 'ipc_sections'
    _instances: dict[str, tuple[Any, Any]] = {}

    def __init__(self, persist_directory: str | Path | None = None):
        target_dir = Path(persist_directory or settings.CHROMA_PERSIST_DIR).resolve()
        target_dir.mkdir(parents=True, exist_ok=True)
        self.persist_directory = str(target_dir)

    @classmethod
    def reset_cache(cls):
        """Stop and clear cached Chroma clients (used by test teardown)."""
        from chromadb.api.client import SharedSystemClient

        for client, _ in cls._instances.values():
            try:
                system = getattr(client, '_system', None)
                if system is not None:
                    system.stop()
            except Exception:
                pass
        try:
            SharedSystemClient.clear_system_cache()
        except Exception:
            pass
        cls._instances.clear()
        gc.collect()

    def get_collection(self):
        """Return or initialize the reusable persistent Chroma collection."""
        if self.persist_directory not in self._instances:
            client = chromadb.PersistentClient(path=self.persist_directory)
            collection = client.get_or_create_collection(
                name=self.COLLECTION_NAME,
                metadata={'hnsw:space': 'cosine'},
            )
            self._instances[self.persist_directory] = (client, collection)
        return self._instances[self.persist_directory][1]

    def upsert_chunks(self, chunks: list[Any], embeddings: list[list[float]]) -> int:
        """Upsert chunks with deterministic IDs and prune stale IDs from the same document."""
        if len(chunks) != len(embeddings):
            raise ValueError('Chunks and embeddings counts must match.')
        if not chunks:
            return 0

        collection = self.get_collection()
        ids = [c.chunk_id for c in chunks]
        documents = [c.text for c in chunks]
        metadatas = [
            {
                'section': str(c.section),
                'title': str(c.title),
                'page': int(c.page),
                'document': str(c.filename),
            }
            for c in chunks
        ]

        # Remove stale chunks belonging to the same source document when re-indexing.
        source_doc = str(chunks[0].filename)
        existing = collection.get(where={'document': source_doc}, include=[])
        existing_ids = set(existing.get('ids', []))
        stale_ids = list(existing_ids - set(ids))
        if stale_ids:
            collection.delete(ids=stale_ids)

        batch_size = 500
        for start in range(0, len(ids), batch_size):
            end = start + batch_size
            collection.upsert(
                ids=ids[start:end],
                documents=documents[start:end],
                embeddings=embeddings[start:end],
                metadatas=metadatas[start:end],
            )
        return len(ids)

    def query(self, query_embedding: list[float], top_k: int = 5) -> list[dict[str, Any]]:
        """Query ChromaDB and normalize distance into cosine similarity score [0..1]."""
        collection = self.get_collection()
        total = collection.count()
        if total == 0:
            return []

        result = collection.query(
            query_embeddings=[query_embedding],
            n_results=min(top_k, total),
            include=['documents', 'metadatas', 'distances'],
        )

        docs = result.get('documents', [[]])[0]
        metas = result.get('metadatas', [[]])[0]
        dists = result.get('distances', [[]])[0]

        passages: list[dict[str, Any]] = []
        for doc_text, meta, dist in zip(docs, metas, dists):
            similarity = max(0.0, 1.0 - float(dist))
            passages.append(
                {
                    'text': doc_text,
                    'section': meta.get('section', ''),
                    'title': meta.get('title', ''),
                    'page': int(meta.get('page', 0)),
                    'document': meta.get('document', 'ipc.pdf'),
                    'score': similarity,
                    'match_type': 'semantic',
                }
            )
        return passages

    def count(self) -> int:
        return self.get_collection().count()
