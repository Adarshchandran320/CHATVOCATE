import hashlib
import json
import os
import tempfile
import unittest
from io import StringIO
from pathlib import Path
from unittest.mock import patch

import pymupdf
from django.core.management import CommandError, call_command
from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from ipc.models import IPCSection
from rag.document_loader import PageContent, ScannedPDFError, load_ipc_pdf
from rag.retriever import IPCRetriever
from rag.text_splitter import parse_ipc_sections, split_ipc_pages
from rag.vector_store import IPCVectorStore


def fake_embed_texts(texts):
    """Deterministic offline bag-of-words hashed embedding for unit/verification tests."""
    import re

    stop_words = {
        'the', 'of', 'and', 'to', 'in', 'a', 'or', 'for', 'is', 'be', 'by', 'any',
        'with', 'that', 'such', 'which', 'whoever', 'shall', 'may', 'what', 'how',
        'do', 'i', 'explain', 'meaning', 'section', 'under', 'punished', 'punishment',
    }
    dim = 128
    vectors = []
    for text in texts:
        vec = [0.0] * dim
        tokens = [
            tok for tok in re.findall(r'[a-z0-9]+', text.lower())
            if tok not in stop_words and len(tok) > 1
        ]
        if not tokens:
            vec[0] = 1.0
        else:
            for tok in tokens:
                idx = int.from_bytes(hashlib.sha256(tok.encode('utf-8')).digest()[:2], 'big') % dim
                vec[idx] += 1.0
        norm = sum(x * x for x in vec) ** 0.5 or 1.0
        vectors.append([x / norm for x in vec])
    return vectors


def _create_sample_pdf(path, pages):
    doc = pymupdf.open()
    for page_text in pages:
        page = doc.new_page()
        if page_text:
            page.insert_text((72, 72), page_text)
    doc.save(path)
    doc.close()


class DocumentLoaderAndSplitterTests(TestCase):
    """Offline unit tests for PDF inspection, section parsing, and chunking."""

    def test_scanned_pdf_detection_raises_error(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            pdf_path = Path(tmpdir) / 'scanned.pdf'
            _create_sample_pdf(pdf_path, ['', '   ', ''])
            with self.assertRaises(ScannedPDFError):
                load_ipc_pdf(pdf_path)

    def test_parses_multiline_bracketed_and_multipage_sections_skipping_toc(self):
        pages = [
            PageContent(page_number=1, text='1\nTHE INDIAN PENAL CODE\nARRANGEMENT OF SECTIONS\n302. Punishment for murder.', filename='ipc.pdf', is_toc=True),
            PageContent(
                page_number=15,
                text=(
                    '15\nTHE INDIAN PENAL CODE\nACT NO. 45 OF 1860\n'
                    '2[304A. Causing death by negligence.—Whoever causes the death of any person '
                    'by doing any rash or negligent act shall be punished with imprisonment.\n'
                    '75. Enhanced punishment for certain offences under Chapter XII or Chapter XVII after\n'
                    'previous conviction.—Whoever, having been convicted, shall be punished.\n'
                    '________________________________________________\n'
                    '1. Subs. by Act 26 of 1955.\n'
                ),
                filename='ipc.pdf',
            ),
            PageContent(
                page_number=90,
                text=(
                    '90\n390. Robbery.—In all robbery there is either theft or extortion.\n'
                    'When theft is robbery.—Theft is robbery if the offender causes hurt.'
                ),
                filename='ipc.pdf',
            ),
            PageContent(
                page_number=91,
                text=(
                    '91\nWhen extortion is robbery.—Extortion is robbery if the offender is in presence.\n'
                    '392. Punishment for robbery.—Whoever commits robbery shall be punished up to ten years.'
                ),
                filename='ipc.pdf',
            ),
        ]

        sections = parse_ipc_sections(pages)
        by_num = {s.section_number: s for s in sections}

        self.assertIn('304A', by_num)
        self.assertIn('75', by_num)
        self.assertNotIn('1', by_num)  # footnote must not parse as section 1
        self.assertIn('390', by_num)
        self.assertIn('When extortion is robbery', by_num['390'].full_text)
        self.assertEqual(by_num['390'].page, 90)
        self.assertIn('392', by_num)

    def test_long_section_splits_with_overlap_and_missing_headings_use_fixed_window_fallback(self):
        long_body = ' '.join([f'Clause {i} regarding culpable homicide and murder.' for i in range(180)])
        pages = [
            PageContent(
                page_number=72,
                text=f'72\n302. Punishment for murder.—{long_body}',
                filename='ipc.pdf',
            ),
            PageContent(
                page_number=99,
                text='99\nAPPENDIX\nGeneral statutory schedule appendix without any numbered section headings present here. ' * 8,
                filename='ipc.pdf',
            ),
        ]

        with self.assertLogs('rag.text_splitter', level='WARNING') as cm:
            chunks, sections = split_ipc_pages(pages, max_chunk_chars=600, chunk_overlap=100)

        sec_302_chunks = [c for c in chunks if c.section == '302']
        fallback_chunks = [c for c in chunks if c.page == 99]

        self.assertGreater(len(sec_302_chunks), 1)
        for chunk in sec_302_chunks:
            self.assertEqual(chunk.page, 72)
            self.assertEqual(chunk.filename, 'ipc.pdf')
            self.assertTrue(chunk.text.startswith('Section 302. Punishment for murder.'))
        self.assertGreaterEqual(len(fallback_chunks), 1)
        self.assertTrue(any('99' in msg for msg in cm.output))
        self.assertEqual(len(sections), 1)

    def test_real_ipc_pdf_parses_without_duplicates_and_includes_key_sections(self):
        from django.conf import settings

        if not settings.IPC_PDF_PATH.exists():
            self.skipTest('Supplied ipc.pdf not present.')

        pages = load_ipc_pdf(settings.IPC_PDF_PATH)
        chunks, sections = split_ipc_pages(pages)
        by_num = {s.section_number: s for s in sections}

        self.assertEqual(len(pages), 112)
        self.assertEqual(len(sections), len(by_num))
        self.assertGreaterEqual(len(sections), 500)
        self.assertGreaterEqual(len(chunks), len(sections))
        for required in ('1', '4', '75', '124A', '300', '302', '304A', '304B', '378', '390', '392', '499', '511'):
            self.assertIn(required, by_num)


class IngestAndRetrieverTests(APITestCase):
    """Offline tests for ingest_ipc idempotency, IPCSection API, and hybrid retriever."""

    def setUp(self):
        self.tmpdir = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.pdf_path = Path(self.tmpdir.name) / 'ipc_test.pdf'
        self.chroma_dir = Path(self.tmpdir.name) / 'chroma_db'
        _create_sample_pdf(
            self.pdf_path,
            [
                '1\nTHE INDIAN PENAL CODE\nARRANGEMENT OF SECTIONS\n302. Punishment for murder.',
                (
                    '15\nTHE INDIAN PENAL CODE\nACT NO. 45 OF 1860\n'
                    '302. Punishment for murder.--Whoever commits murder shall be punished with death, '
                    'or imprisonment for life, and shall also be liable to fine.\n'
                    '378. Theft.--Whoever, intending to take dishonestly any movable property out of the '
                    'possession of any person without that person consent, moves that property, commits theft.\n'
                    '390. Robbery.--In all robbery there is either theft or extortion.\n'
                    '392. Punishment for robbery.--Whoever commits robbery shall be punished with rigorous '
                    'imprisonment for a term which may extend to ten years, and shall also be liable to fine.'
                ),
            ],
        )

    def tearDown(self):
        IPCVectorStore.reset_cache()
        self.tmpdir.cleanup()

    def test_ingest_ipc_is_idempotent_and_populates_sqlite_and_chroma(self):
        out1 = StringIO()
        with patch('rag.embeddings.embed_texts', side_effect=fake_embed_texts):
            call_command(
                'ingest_ipc',
                pdf=str(self.pdf_path),
                chroma_dir=str(self.chroma_dir),
                stdout=out1,
            )

        first_db_count = IPCSection.objects.count()
        store = IPCVectorStore(persist_directory=self.chroma_dir)
        first_chroma_count = store.count()

        self.assertEqual(first_db_count, 4)
        self.assertEqual(first_chroma_count, 4)

        out2 = StringIO()
        with patch('rag.embeddings.embed_texts', side_effect=fake_embed_texts):
            call_command(
                'ingest_ipc',
                pdf=str(self.pdf_path),
                chroma_dir=str(self.chroma_dir),
                stdout=out2,
            )

        self.assertEqual(IPCSection.objects.count(), first_db_count)
        self.assertEqual(store.count(), first_chroma_count)

    def test_retriever_combines_exact_lookup_and_vector_search_with_threshold(self):
        with patch('rag.embeddings.embed_texts', side_effect=fake_embed_texts):
            call_command(
                'ingest_ipc',
                pdf=str(self.pdf_path),
                chroma_dir=str(self.chroma_dir),
                stdout=StringIO(),
            )

            retriever = IPCRetriever(
                vector_store=IPCVectorStore(persist_directory=self.chroma_dir),
                embed_fn=fake_embed_texts,
                relevance_threshold=0.25,
            )

            exact_results = retriever.retrieve('What is Section 302?')
            self.assertGreaterEqual(len(exact_results), 1)
            self.assertEqual(exact_results[0]['section'], '302')
            self.assertEqual(exact_results[0]['match_type'], 'exact')
            self.assertEqual(exact_results[0]['document'], 'ipc_test.pdf')

            theft_results = retriever.retrieve('Explain the meaning of theft')
            self.assertTrue(any(r['section'] == '378' for r in theft_results))

            unrelated_results = retriever.retrieve('How do I bake sourdough bread?')
            self.assertEqual(unrelated_results, [])

    def test_retriever_limits_extra_semantic_hits_to_two_when_exact_match_exists(self):
        with patch('rag.embeddings.embed_texts', side_effect=fake_embed_texts):
            call_command(
                'ingest_ipc',
                pdf=str(self.pdf_path),
                chroma_dir=str(self.chroma_dir),
                stdout=StringIO(),
            )

            retriever = IPCRetriever(
                vector_store=IPCVectorStore(persist_directory=self.chroma_dir),
                embed_fn=fake_embed_texts,
                relevance_threshold=0.0,
            )

            results = retriever.retrieve('What is Section 302?', top_k=5)
            exact_hits = [r for r in results if r['match_type'] == 'exact']
            semantic_hits = [r for r in results if r['match_type'] == 'semantic']
            self.assertEqual(len(exact_hits), 1)
            self.assertEqual(exact_hits[0]['section'], '302')
            self.assertLessEqual(len(semantic_hits), 2)

    def test_eval_retrieval_command_prints_ranges_and_summary(self):
        out = StringIO()
        with patch('rag.embeddings.embed_texts', side_effect=fake_embed_texts):
            call_command(
                'ingest_ipc',
                pdf=str(self.pdf_path),
                chroma_dir=str(self.chroma_dir),
                stdout=StringIO(),
            )
            call_command(
                'eval_retrieval',
                chroma_dir=str(self.chroma_dir),
                stdout=out,
            )

        output = out.getvalue()
        self.assertIn('=== IN-SCOPE QUESTIONS ===', output)
        self.assertIn('=== OUT-OF-SCOPE QUESTIONS ===', output)
        self.assertIn('In-scope top semantic score range:', output)
        self.assertIn('Out-of-scope top semantic score range:', output)
        self.assertIn('Section 378 in theft top hits:', output)

    def test_ipc_sections_api_list_lookup_and_detail(self):
        with patch('rag.embeddings.embed_texts', side_effect=fake_embed_texts):
            call_command(
                'ingest_ipc',
                pdf=str(self.pdf_path),
                chroma_dir=str(self.chroma_dir),
                stdout=StringIO(),
            )

        list_url = reverse('ipc:section-list')
        resp_all = self.client.get(list_url)
        self.assertEqual(resp_all.status_code, status.HTTP_200_OK)
        self.assertEqual(len(resp_all.data['results']), 4)

        resp_filtered = self.client.get(f'{list_url}?section=302')
        self.assertEqual(resp_filtered.status_code, status.HTTP_200_OK)
        self.assertEqual(len(resp_filtered.data['results']), 1)
        sec_id = resp_filtered.data['results'][0]['id']

        detail_url = reverse('ipc:section-detail', kwargs={'pk': sec_id})
        resp_detail = self.client.get(detail_url)
        self.assertEqual(resp_detail.status_code, status.HTTP_200_OK)
        self.assertEqual(resp_detail.data['section_number'], '302')
        self.assertEqual(resp_detail.data['title'], 'Punishment for murder')

    def test_run_golden_evaluates_recall_and_refusals_and_exits_nonzero_on_failure(self):
        from django.conf import settings
        from rag.prompts import INSUFFICIENT_CONTEXT_REFUSAL
        from rag.rag_pipeline import RAGPipeline

        golden_file = settings.BASE_DIR / 'rag' / 'eval' / 'golden_questions.json'
        golden_data = json.loads(golden_file.read_text(encoding='utf-8'))
        self.assertGreaterEqual(len(golden_data), 25)

        class _FakeLLM:
            def __init__(self, reply_fn):
                self.reply_fn = reply_fn

            def generate(self, messages, model=None):
                return self.reply_fn(messages)

        class _FakeRetriever:
            def __init__(self, mapping):
                self.mapping = mapping

            def retrieve(self, query, top_k=5):
                return list(self.mapping.get(query, []))

        with patch('rag.embeddings.embed_texts', side_effect=fake_embed_texts):
            call_command(
                'ingest_ipc',
                pdf=str(self.pdf_path),
                chroma_dir=str(self.chroma_dir),
                stdout=StringIO(),
            )

        sample_golden = Path(self.tmpdir.name) / 'sample_golden.json'
        sample_golden.write_text(
            json.dumps([
                {'question': 'Q1', 'expected_sections': ['302']},
                {'question': 'Q2', 'expected': 'refusal'},
            ]),
            encoding='utf-8',
        )

        # 1. Passing case: 100% recall + refusal matches
        passing_pipeline = RAGPipeline(
            retriever=_FakeRetriever({
                'Q1': [{'section': '302', 'page': 72, 'score': 1.0, 'document': 'ipc.pdf', 'text': 'Murder.'}],
                'Q2': [],
            }),
            llm_client=_FakeLLM(lambda _m: json.dumps({'answer': 'Section 302...', 'cited_sections': ['302']})),
        )
        out_ok = StringIO()
        with patch('ipc.management.commands.run_golden.Command._build_pipeline', return_value=passing_pipeline):
            call_command(
                'run_golden',
                file=str(sample_golden),
                chroma_dir=str(self.chroma_dir),
                stdout=out_ok,
            )
        self.assertIn('[PASS] Q1', out_ok.getvalue())
        self.assertIn('[PASS] Q2', out_ok.getvalue())
        self.assertIn('In-scope top-5 recall (full): 1/1 (100.0%', out_ok.getvalue())

        # 2. Refusal leak fails nonzero even when recall is 100%
        leak_pipeline = RAGPipeline(
            retriever=_FakeRetriever({
                'Q1': [{'section': '302', 'page': 72, 'score': 1.0, 'document': 'ipc.pdf', 'text': 'Murder.'}],
                'Q2': [{'section': '50', 'page': 21, 'score': 0.4, 'document': 'ipc.pdf', 'text': 'Section.'}],
            }),
            llm_client=_FakeLLM(lambda _m: json.dumps({'answer': 'Leaked answer.', 'cited_sections': ['50']})),
        )
        with patch('ipc.management.commands.run_golden.Command._build_pipeline', return_value=leak_pipeline):
            with self.assertRaises(CommandError):
                call_command(
                    'run_golden',
                    file=str(sample_golden),
                    chroma_dir=str(self.chroma_dir),
                    stdout=StringIO(),
                )

        # 3. Recall below 90% fails nonzero
        low_recall_pipeline = RAGPipeline(
            retriever=_FakeRetriever({
                'Q1': [{'section': '999', 'page': 1, 'score': 0.8, 'document': 'ipc.pdf', 'text': 'Wrong.'}],
                'Q2': [],
            }),
            llm_client=_FakeLLM(lambda _m: json.dumps({'answer': INSUFFICIENT_CONTEXT_REFUSAL, 'cited_sections': []})),
        )
        with patch('ipc.management.commands.run_golden.Command._build_pipeline', return_value=low_recall_pipeline):
            with self.assertRaises(CommandError):
                call_command(
                    'run_golden',
                    file=str(sample_golden),
                    chroma_dir=str(self.chroma_dir),
                    stdout=StringIO(),
                )


@unittest.skipUnless(
    os.getenv('RUN_REAL_EMBEDDINGS_TESTS') == '1' and bool(os.getenv('OPENAI_API_KEY')),
    'Requires RUN_REAL_EMBEDDINGS_TESTS=1 and OPENAI_API_KEY for live OpenAI embeddings.',
)
class IPCRealEmbeddingsIntegrationTests(TestCase):
    """Live integration test against real OpenAI embeddings and persisted ChromaDB."""

    EXAMPLE_QUESTIONS = [
        'What does Section 302 describe in the supplied IPC document?',
        'Explain the meaning of theft.',
        'What does the supplied document say about robbery?',
        'Explain the difference between theft and robbery.',
        'What is the meaning of culpable homicide in the document?',
        'How do I file a GST tax return online?',
        'What is its punishment under Section 379?',
    ]

    def test_real_embeddings_retrieval_for_example_questions(self):
        from django.conf import settings
        from rag.document_loader import load_ipc_pdf
        from rag.text_splitter import split_ipc_pages

        store = IPCVectorStore(persist_directory=settings.CHROMA_PERSIST_DIR)
        if store.count() == 0:
            call_command('ingest_ipc')
        elif IPCSection.objects.count() == 0:
            _, sections = split_ipc_pages(load_ipc_pdf(settings.IPC_PDF_PATH))
            IPCSection.objects.bulk_create(
                [
                    IPCSection(
                        section_number=s.section_number,
                        title=s.title,
                        full_text=s.full_text,
                        page=s.page,
                        document_name=s.filename,
                    )
                    for s in sections
                ]
            )

        retriever = IPCRetriever(vector_store=store)
        print('\n=== REAL EMBEDDINGS RETRIEVAL RESULTS ===')
        for question in self.EXAMPLE_QUESTIONS:
            passages = retriever.retrieve(question)
            refs = [
                f"Sec {p['section']} (p.{p['page']}, {p['match_type']}, score={p['score']:.3f})"
                for p in passages
            ]
            print(f'Q: {question}\n  -> {refs}')
        self.assertGreater(len(retriever.retrieve(self.EXAMPLE_QUESTIONS[0])), 0)
