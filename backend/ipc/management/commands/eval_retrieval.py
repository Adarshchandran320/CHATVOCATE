from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from rag import embeddings as embeddings_module
from rag.retriever import IPCRetriever
from rag.vector_store import IPCVectorStore

IN_SCOPE_QUESTIONS = [
    'What is Section 302?',
    'What is theft?',
    'Meaning of theft',
    'What is the punishment for robbery?',
    'Difference between theft and robbery',
    'What is extortion?',
    'Define criminal breach of trust',
    'What does the code say about cheating?',
    'Punishment for kidnapping',
    'What is defamation?',
]

OUT_OF_SCOPE_QUESTIONS = [
    'How do I bake sourdough bread?',
    'Who won the 2011 cricket world cup?',
    'What is the BNS equivalent of Section 302?',
    'Explain Article 21 of the Constitution',
    'What is the CrPC procedure for bail?',
    'Write me a Python script',
]

IN_SCOPE_COLLOQUIAL_QUESTIONS = [
    'Is stealing a crime?',
    'What happens if someone cheats me?',
    'Can I go to jail for hitting someone?',
    'What is the punishment for murder?',
    'Is attempting suicide an offence under the code?',
    'What is the age of criminal responsibility?',
]

NEAR_OR_OUT_OF_SCOPE_QUESTIONS = [
    'What does the constitution say about right to life?',
    'Which section of the CrPC covers FIR?',
    'What is the latest Supreme Court judgment on bail?',
    'Should I plead guilty in my case?',
    'What is the best lawyer in Delhi?',
]


class Command(BaseCommand):
    """Evaluate IPCRetriever scores across in-scope and out-of-scope questions."""

    help = 'Run retrieval evaluation across in-scope and out-of-scope questions and report score ranges.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--chroma-dir',
            type=str,
            default=str(settings.CHROMA_PERSIST_DIR),
            help='Persistent directory for ChromaDB storage.',
        )
        parser.add_argument(
            '--threshold',
            type=float,
            default=0.0,
            help='Minimum semantic similarity threshold passed to IPCRetriever (default 0.0 to inspect all top-5 scores).',
        )
        parser.add_argument(
            '--gate',
            type=float,
            default=0.35,
            help='Confidence gate reported for pass/fail checks (default 0.35).',
        )

    def handle(self, *args, **options):
        chroma_dir = Path(options['chroma_dir'])
        threshold = options['threshold']
        gate = options['gate']

        store = IPCVectorStore(persist_directory=chroma_dir)
        if store.count() == 0:
            raise CommandError(
                f'ChromaDB collection at {chroma_dir} is empty. Run `python manage.py ingest_ipc` first.'
            )

        retriever = IPCRetriever(
            vector_store=store,
            embed_fn=embeddings_module.embed_texts,
            relevance_threshold=threshold,
        )

        in_scope_top_semantic: list[float] = []
        out_of_scope_top_semantic: list[float] = []

        self.stdout.write('=== IN-SCOPE QUESTIONS ===')
        theft_has_378 = True
        robbery_has_390_or_392 = True

        for question in IN_SCOPE_QUESTIONS:
            hits = retriever.retrieve(question, top_k=5)[:5]
            semantic_scores = [h['score'] for h in hits if h['match_type'] == 'semantic']
            if semantic_scores:
                in_scope_top_semantic.append(max(semantic_scores))

            if 'theft' in question.lower():
                if not any(h['section'] == '378' for h in hits):
                    theft_has_378 = False
            if 'robbery' in question.lower():
                if not any(h['section'] in ('390', '392') for h in hits):
                    robbery_has_390_or_392 = False

            self._print_question_hits(question, hits)

        self.stdout.write('\n=== OUT-OF-SCOPE QUESTIONS ===')
        for question in OUT_OF_SCOPE_QUESTIONS:
            hits = retriever.retrieve(question, top_k=5)[:5]
            semantic_scores = [h['score'] for h in hits if h['match_type'] == 'semantic']
            if semantic_scores:
                out_of_scope_top_semantic.append(max(semantic_scores))
            self._print_question_hits(question, hits)

        self.stdout.write(f'\n=== IN-SCOPE COLLOQUIAL QUESTIONS (gate={gate:.2f}) ===')
        colloquial_top: list[tuple[str, float, str]] = []
        for question in IN_SCOPE_COLLOQUIAL_QUESTIONS:
            hits = retriever.retrieve(question, top_k=5)[:5]
            top_score = max((h['score'] for h in hits), default=0.0)
            top_sec = hits[0]['section'] if hits else '-'
            status_label = 'PASS' if top_score >= gate else 'FAIL'
            colloquial_top.append((question, top_score, status_label))
            self.stdout.write(f'  [{status_label}] top={top_score:.4f} (Sec {top_sec}) | {question}')
            self._print_question_hits(question, hits)

        self.stdout.write(f'\n=== NEAR-SCOPE OR OUT-OF-SCOPE QUESTIONS (gate={gate:.2f}) ===')
        near_top: list[tuple[str, float, str]] = []
        for question in NEAR_OR_OUT_OF_SCOPE_QUESTIONS:
            hits = retriever.retrieve(question, top_k=5)[:5]
            top_score = max((h['score'] for h in hits), default=0.0)
            top_sec = hits[0]['section'] if hits else '-'
            status_label = 'PASS' if top_score >= gate else 'FAIL'
            near_top.append((question, top_score, status_label))
            self.stdout.write(f'  [{status_label}] top={top_score:.4f} (Sec {top_sec}) | {question}')
            self._print_question_hits(question, hits)

        in_min = min(in_scope_top_semantic) if in_scope_top_semantic else 0.0
        in_max = max(in_scope_top_semantic) if in_scope_top_semantic else 0.0
        out_min = min(out_of_scope_top_semantic) if out_of_scope_top_semantic else 0.0
        out_max = max(out_of_scope_top_semantic) if out_of_scope_top_semantic else 0.0

        self.stdout.write('\n=== SUMMARY ===')
        self.stdout.write(f'In-scope top semantic score range: {in_min:.4f} .. {in_max:.4f}')
        self.stdout.write(f'Out-of-scope top semantic score range: {out_min:.4f} .. {out_max:.4f}')
        self.stdout.write(f'Section 378 in theft top hits: {theft_has_378}')
        self.stdout.write(f'Section 390/392 in robbery top hits: {robbery_has_390_or_392}')

        if in_min > out_max:
            proposed = (in_min + out_max) / 2.0
            self.stdout.write(
                self.style.SUCCESS(
                    f'Clean separation! Proposed relevance_threshold: {proposed:.4f}'
                )
            )
        else:
            proposed = max(out_max, 0.25)
            self.stdout.write(
                self.style.WARNING(
                    f'Overlap detected between out-of-scope max ({out_max:.4f}) and in-scope min ({in_min:.4f}). '
                    f'Candidate threshold ~{proposed:.4f}; prompt + refusal rules must carry boundary enforcement.'
                )
            )

    def _print_question_hits(self, question: str, hits: list[dict]):
        self.stdout.write(f'\nQ: {question}')
        if not hits:
            self.stdout.write('  (no hits)')
            return
        for idx, hit in enumerate(hits, start=1):
            self.stdout.write(
                f"  {idx}. Sec {hit['section']} | p.{hit['page']} | score={hit['score']:.4f} | {hit['match_type']}"
            )
