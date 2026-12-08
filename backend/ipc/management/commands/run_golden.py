import json
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from rag import embeddings as embeddings_module
from rag.prompts import INSUFFICIENT_CONTEXT_REFUSAL, OUT_OF_SCOPE_REFUSAL
from rag.rag_pipeline import RAGPipeline, normalize_section_number
from rag.retriever import IPCRetriever
from rag.vector_store import IPCVectorStore


class Command(BaseCommand):
    """Evaluate retrieval top-5 recall and refusal compliance against golden_questions.json."""

    help = 'Run golden question evaluation; exits nonzero if recall < 90% or any refusal case gets an answer.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--file',
            type=str,
            default=str(settings.BASE_DIR / 'rag' / 'eval' / 'golden_questions.json'),
            help='Path to golden_questions.json.',
        )
        parser.add_argument(
            '--chroma-dir',
            type=str,
            default=str(settings.CHROMA_PERSIST_DIR),
            help='Persistent directory for ChromaDB storage.',
        )
        parser.add_argument(
            '--threshold',
            type=float,
            default=0.35,
            help='Relevance/confidence threshold (default 0.35).',
        )
        parser.add_argument(
            '--min-recall',
            type=float,
            default=0.90,
            help='Minimum required top-5 in-scope recall ratio (default 0.90).',
        )

    def _build_pipeline(self, store: IPCVectorStore, threshold: float) -> RAGPipeline:
        retriever = IPCRetriever(
            vector_store=store,
            embed_fn=embeddings_module.embed_texts,
            relevance_threshold=threshold,
        )
        return RAGPipeline(retriever=retriever, confidence_threshold=threshold, top_k=8)

    def handle(self, *args, **options):
        golden_path = Path(options['file'])
        if not golden_path.exists():
            raise CommandError(f'Golden questions file not found: {golden_path}')

        cases = json.loads(golden_path.read_text(encoding='utf-8'))
        if not isinstance(cases, list) or not cases:
            raise CommandError('Golden questions file must be a non-empty JSON list.')

        chroma_dir = Path(options['chroma_dir'])
        store = IPCVectorStore(persist_directory=chroma_dir)
        if store.count() == 0:
            raise CommandError(
                f'ChromaDB collection at {chroma_dir} is empty. Run `python manage.py ingest_ipc` first.'
            )

        threshold = float(options['threshold'])
        min_recall = float(options['min_recall'])
        pipeline = self._build_pipeline(store, threshold)

        in_scope_total = 0
        in_scope_passed = 0
        in_scope_top8_passed = 0
        split_stats: dict[str, list[int]] = {
            'original': [0, 0],  # [passed, total]
            'held_out': [0, 0],
        }
        refusal_total = 0
        refusal_passed = 0
        refusal_raw_scores: list[tuple[str, float, str]] = []
        refusal_set = {OUT_OF_SCOPE_REFUSAL, INSUFFICIENT_CONTEXT_REFUSAL}

        self.stdout.write(f'=== GOLDEN EVALUATION ({len(cases)} questions, threshold={threshold:.2f}) ===')

        for idx, item in enumerate(cases, start=1):
            question = item['question']
            split_name = item.get('split', 'original')
            result, trace = pipeline.run_with_trace(question)
            answer = (result.get('answer') or '').strip()
            sources = result.get('sources') or []

            if 'expected_sections' in item:
                in_scope_total += 1
                split_stats.setdefault(split_name, [0, 0])
                split_stats[split_name][1] += 1

                expected = [normalize_section_number(s) for s in item['expected_sections']]
                retrieved = trace.get('retrieved_passages', [])
                top5 = retrieved[:5]
                top5_secs = [normalize_section_number(p.get('section')) for p in top5]
                top8_secs = [normalize_section_number(p.get('section')) for p in retrieved[:8]]
                top5_summary = [(p.get('section'), round(float(p.get('score', 0.0)), 4)) for p in top5]

                hit_match = any(sec in expected for sec in top5_secs)
                hit_top8 = any(sec in expected for sec in top8_secs)
                not_refused = answer not in refusal_set
                passed = hit_match and not_refused

                if hit_top8 and not_refused:
                    in_scope_top8_passed += 1
                if passed:
                    in_scope_passed += 1
                    split_stats[split_name][0] += 1
                    tag = self.style.SUCCESS('[PASS]')
                else:
                    tag = self.style.ERROR('[FAIL]')

                reason = ''
                if not hit_match:
                    reason = ' | reason=expected section not in top-5'
                elif not not_refused:
                    reason = ' | reason=in-scope question returned refusal'

                self.stdout.write(
                    f'{idx:2d}. [{split_name}] {tag} {question}\n'
                    f'     expected={expected} | top5={top5_summary} | sources={[s.get("section") for s in sources]}{reason}'
                )
            elif item.get('expected') == 'refusal':
                refusal_total += 1
                is_refusal = answer in refusal_set and sources == []
                if is_refusal:
                    refusal_passed += 1
                    tag = self.style.SUCCESS('[PASS]')
                else:
                    tag = self.style.ERROR('[FAIL]')

                kind = (
                    'out_of_scope_rule'
                    if answer == OUT_OF_SCOPE_REFUSAL
                    else ('insufficient_context' if answer == INSUFFICIENT_CONTEXT_REFUSAL else 'NON_REFUSAL_ANSWER')
                )
                top_raw = 0.0
                if not trace.get('out_of_scope_skipped') and hasattr(pipeline.retriever, 'embed_fn'):
                    queries_used = trace.get('retrieval_queries') or [question]
                    for rq in queries_used:
                        vec = pipeline.retriever.embed_fn([rq])[0]
                        raw_hits = store.query(vec, top_k=1)
                        if raw_hits:
                            top_raw = max(top_raw, float(raw_hits[0]['score']))
                    refusal_raw_scores.append((question, top_raw, kind))
                self.stdout.write(
                    f'{idx:2d}. [refusal] {tag} {question}\n'
                    f'     expected=refusal | outcome={kind} | top_raw_score={top_raw:.4f} | sources={[s.get("section") for s in sources]}'
                )
            else:
                raise CommandError(f'Invalid golden entry at index {idx}: {item}')

        recall = (in_scope_passed / in_scope_total) if in_scope_total else 1.0
        recall_top8 = (in_scope_top8_passed / in_scope_total) if in_scope_total else 1.0
        orig_p, orig_t = split_stats['original']
        held_p, held_t = split_stats['held_out']
        orig_pct = (orig_p / orig_t * 100.0) if orig_t else 100.0
        held_pct = (held_p / held_t * 100.0) if held_t else 100.0
        refusal_failures = refusal_total - refusal_passed

        self.stdout.write('\n=== GOLDEN EVAL SUMMARY ===')
        self.stdout.write(f'Total questions: {len(cases)}')
        self.stdout.write(
            f'In-scope top-5 recall (full): {in_scope_passed}/{in_scope_total} ({recall * 100:.1f}%, required >= {min_recall * 100:.1f}%)'
        )
        self.stdout.write(
            f'In-scope top-8 recall (full): {in_scope_top8_passed}/{in_scope_total} ({recall_top8 * 100:.1f}%)'
        )
        self.stdout.write(f'Original in-scope recall: {orig_p}/{orig_t} ({orig_pct:.1f}%)')
        self.stdout.write(f'Held-out in-scope recall: {held_p}/{held_t} ({held_pct:.1f}%)')
        self.stdout.write(
            f'Refusal compliance: {refusal_passed}/{refusal_total} (failures={refusal_failures})'
        )
        if refusal_raw_scores:
            max_ref_score = max(s for _, s, _ in refusal_raw_scores)
            self.stdout.write(
                f'Non-keyword refusal max raw score after expansion: {max_ref_score:.4f} (gate={threshold:.2f})'
            )

        failures: list[str] = []
        if recall < min_recall:
            failures.append(f'in-scope recall {recall * 100:.1f}% is below {min_recall * 100:.1f}%')
        if refusal_failures > 0:
            failures.append(f'{refusal_failures} refusal case(s) received a non-refusal answer')

        if failures:
            raise CommandError('Golden evaluation failed: ' + '; '.join(failures))
