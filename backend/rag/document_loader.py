from dataclasses import dataclass
from pathlib import Path
import re

import pymupdf


class ScannedPDFError(RuntimeError):
    """Raised when the supplied PDF lacks extractable text and requires OCR."""


@dataclass(frozen=True)
class PageContent:
    """Extracted text and metadata for a single PDF page."""

    page_number: int
    text: str
    filename: str
    is_toc: bool = False


_FOOTNOTE_RULE_RE = re.compile(r'\n(?:[ \t]{20,}|_{10,})[ \t]*\n(?=\d+\.\s)', re.MULTILINE)
_LEADING_PAGE_NUM_RE = re.compile(r'^\s*\d+\s*\n+')


def clean_page_text(raw_text: str, page_number: int) -> str:
    """Remove leading page header number and trailing statutory footnotes."""
    text = raw_text.replace('\r\n', '\n').replace('\r', '\n')
    match = _LEADING_PAGE_NUM_RE.match(text)
    if match and match.group(0).strip() == str(page_number):
        text = text[match.end():]

    footnote_match = _FOOTNOTE_RULE_RE.search(text)
    if footnote_match:
        text = text[:footnote_match.start()]

    return text.strip()


def load_ipc_pdf(pdf_path: str | Path) -> list[PageContent]:
    """Load and validate text from the IPC PDF, flagging scanned documents."""
    path = Path(pdf_path)
    if not path.exists():
        raise FileNotFoundError(f'IPC PDF not found at {path}')

    doc = pymupdf.open(path)
    try:
        total_pages = len(doc)
        if total_pages == 0:
            raise ScannedPDFError('The supplied PDF contains zero pages.')

        raw_pages: list[tuple[int, str]] = []
        non_empty_pages = 0
        total_chars = 0

        for idx, page in enumerate(doc, start=1):
            raw_text = page.get_text('text') or ''
            stripped = raw_text.strip()
            if len(stripped) >= 30:
                non_empty_pages += 1
            total_chars += len(stripped)
            raw_pages.append((idx, raw_text))

        avg_chars = total_chars / total_pages
        if non_empty_pages == 0 or avg_chars < 50 or (non_empty_pages / total_pages) < 0.5:
            raise ScannedPDFError(
                'The supplied IPC PDF appears to be scanned or image-only '
                f'(extractable text on {non_empty_pages}/{total_pages} pages, avg {avg_chars:.1f} chars/page). '
                'OCR is required before ingestion.'
            )

        # Skip Arrangement of Sections pages when a formal statutory body start exists.
        has_toc_banner = any('ARRANGEMENT OF SECTIONS' in t for _, t in raw_pages[:15])
        body_start_page = 1
        if has_toc_banner:
            for pnum, raw_text in raw_pages:
                if 'ACT NO. 45 OF 1860' in raw_text or 'Preamble.—' in raw_text:
                    body_start_page = pnum
                    break

        pages: list[PageContent] = []
        for pnum, raw_text in raw_pages:
            is_toc = pnum < body_start_page
            cleaned = clean_page_text(raw_text, pnum)
            pages.append(
                PageContent(
                    page_number=pnum,
                    text=cleaned,
                    filename=path.name,
                    is_toc=is_toc,
                )
            )
        return pages
    finally:
        doc.close()
