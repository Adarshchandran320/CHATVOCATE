from django.core.management.base import BaseCommand

from rag.rag_pipeline import RAGPipeline, is_out_of_scope_query


class Command(BaseCommand):
    """Run a single-turn IPC question through the live RAG pipeline and print passages, answer, and sources."""

    help = 'Ask a question through the live RAGPipeline and inspect retrieved passages, answer, and sources.'

    def add_arguments(self, parser):
        parser.add_argument('question', type=str, help='Question to send to the RAG pipeline.')

    def handle(self, *args, **options):
        question = options['question']
        pipeline = RAGPipeline()

        self.stdout.write(f'=== QUESTION: {question} ===')
        if is_out_of_scope_query(question):
            self.stdout.write('Retrieved passages: (skipped - matched explicit out-of-scope rule)')
        else:
            passages = pipeline.retriever.retrieve(question, top_k=5)
            self.stdout.write(f'Retrieved passages ({len(passages)}):')
            for idx, p in enumerate(passages, start=1):
                snippet = (p.get('text') or '').replace('\n', ' ')[:200]
                self.stdout.write(
                    f"  {idx}. Sec {p.get('section')} | p.{p.get('page')} | score={p.get('score', 0.0):.4f} "
                    f"| {p.get('match_type')} | {snippet}"
                )

        result = pipeline.run(question)
        self.stdout.write(f"\nAnswer:\n{result['answer']}")
        self.stdout.write(f"\nSources: {result['sources']}\n")
