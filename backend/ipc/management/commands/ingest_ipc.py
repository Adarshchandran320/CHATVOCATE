from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from ipc.models import IPCSection
from rag import embeddings as embeddings_module
from rag.document_loader import ScannedPDFError, load_ipc_pdf
from rag.text_splitter import split_ipc_pages
from rag.vector_store import IPCVectorStore


class Command(BaseCommand):
    """Ingest the IPC PDF into SQLite IPCSection rows and the persistent ChromaDB index."""

    help = 'Parse backend/rag/data/ipc.pdf into IPCSection records and index chunks into ChromaDB.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--pdf',
            type=str,
            default=str(settings.IPC_PDF_PATH),
            help='Path to the supplied IPC PDF file.',
        )
        parser.add_argument(
            '--chroma-dir',
            type=str,
            default=str(settings.CHROMA_PERSIST_DIR),
            help='Persistent directory for ChromaDB storage.',
        )

    def handle(self, *args, **options):
        pdf_path = Path(options['pdf'])
        chroma_dir = Path(options['chroma_dir'])

        try:
            pages = load_ipc_pdf(pdf_path)
        except (FileNotFoundError, ScannedPDFError) as exc:
            raise CommandError(str(exc)) from exc

        chunks, sections = split_ipc_pages(pages)
        if not sections and not chunks:
            raise CommandError('No sections or chunks could be extracted from the supplied PDF.')

        doc_name = pdf_path.name
        parsed_sec_numbers = [s.section_number for s in sections]

        with transaction.atomic():
            # Remove stale sections for this document before upserting parsed ones.
            IPCSection.objects.filter(document_name=doc_name).exclude(
                section_number__in=parsed_sec_numbers
            ).delete()

            for sec in sections:
                IPCSection.objects.update_or_create(
                    section_number=sec.section_number,
                    defaults={
                        'title': sec.title,
                        'full_text': sec.full_text,
                        'page': sec.page,
                        'document_name': sec.filename,
                    },
                )

        chunk_texts = [c.text for c in chunks]
        vectors = embeddings_module.embed_texts(chunk_texts)

        store = IPCVectorStore(persist_directory=chroma_dir)
        indexed_count = store.upsert_chunks(chunks, vectors)

        self.stdout.write(
            self.style.SUCCESS(
                f'Ingested {doc_name}: '
                f'{len(pages)} PDF pages, '
                f'{len(sections)} parsed sections, '
                f'{IPCSection.objects.count()} IPCSection rows in SQLite, '
                f'{indexed_count} chunks upserted, '
                f'{store.count()} total vectors in ChromaDB.'
            )
        )
