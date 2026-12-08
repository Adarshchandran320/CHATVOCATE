from dataclasses import dataclass
import logging
import re

from .document_loader import PageContent

logger = logging.getLogger('rag.text_splitter')

_HEADING_START_RE = re.compile(r'^(?:\d+\[|\[)?(\d+[A-Z]?)\.\s+(.+)$')
_TITLE_END_RE = re.compile(r'^(.+?)\.(?:—|--|-)\s*(.*)$')
_REPEALED_END_RE = re.compile(r'^(\[(?:Repealed|Omitted|Rep\.).*?\])$', re.IGNORECASE)


@dataclass(frozen=True)
class ParsedSection:
    """Structured representation of a single IPC section."""

    section_number: str
    title: str
    full_text: str
    page: int
    filename: str


@dataclass(frozen=True)
class TextChunk:
    """Chunk ready for embedding and vector indexing."""

    chunk_id: str
    text: str
    section: str
    title: str
    page: int
    filename: str


def _match_section_heading(lines: list[str], idx: int) -> tuple[str, str] | None:
    """Detect whether line `idx` starts a statutory IPC section heading."""
    line = lines[idx].strip()
    start_match = _HEADING_START_RE.match(line)
    if not start_match:
        return None

    sec_num = start_match.group(1)
    first_rest = start_match.group(2).strip()

    # Check 1..3 line window in case the section title wraps onto subsequent lines.
    combined_parts = [first_rest]
    for offset in range(0, 3):
        if idx + offset >= len(lines):
            break
        if offset > 0:
            next_line = lines[idx + offset].strip()
            if not next_line:
                break
            if _HEADING_START_RE.match(next_line):
                break
            combined_parts.append(next_line)

        candidate = ' '.join(combined_parts)
        title_match = _TITLE_END_RE.match(candidate)
        if title_match:
            title = re.sub(r'\s+', ' ', title_match.group(1)).strip()
            return sec_num, title

        repeal_match = _REPEALED_END_RE.match(candidate)
        if repeal_match and offset == 0:
            return sec_num, repeal_match.group(1).strip()

    return None


def parse_ipc_sections(pages: list[PageContent]) -> list[ParsedSection]:
    """Parse IPC sections across non-TOC pages, handling multi-line titles and multi-page bodies."""
    sections: list[ParsedSection] = []
    current_sec: str | None = None
    current_title: str = ''
    current_page: int = 1
    current_filename: str = 'ipc.pdf'
    current_lines: list[str] = []

    def flush_current():
        if current_sec is None:
            return
        full_text = '\n'.join(current_lines).strip()
        if full_text:
            sections.append(
                ParsedSection(
                    section_number=current_sec,
                    title=current_title[:500],
                    full_text=full_text,
                    page=current_page,
                    filename=current_filename,
                )
            )

    for page in pages:
        if page.is_toc or not page.text.strip():
            continue

        lines = page.text.splitlines()
        for idx, raw_line in enumerate(lines):
            heading = _match_section_heading(lines, idx)
            if heading:
                flush_current()
                current_sec, current_title = heading
                current_page = page.page_number
                current_filename = page.filename
                current_lines = [raw_line.strip()]
            elif current_sec is not None:
                stripped = raw_line.strip()
                if stripped:
                    current_lines.append(stripped)

    flush_current()
    return sections


def _split_with_overlap(text: str, max_chars: int, overlap: int) -> list[str]:
    """Split long text on word boundaries with overlap."""
    if len(text) <= max_chars:
        return [text]

    parts: list[str] = []
    start = 0
    step_min = max(1, max_chars - overlap)
    while start < len(text):
        end = min(len(text), start + max_chars)
        if end < len(text):
            split_at = text.rfind(' ', start + step_min // 2, end)
            if split_at > start:
                end = split_at
        piece = text[start:end].strip()
        if piece:
            parts.append(piece)
        if end >= len(text):
            break
        next_start = max(start + 1, end - overlap)
        # Align the overlap start to a word boundary so chunks never begin mid-word.
        if next_start > 0 and text[next_start - 1] != ' ':
            next_space = text.find(' ', next_start, end)
            if next_space != -1:
                next_start = next_space + 1
        start = next_start
    return parts


def split_ipc_pages(
    pages: list[PageContent],
    max_chunk_chars: int = 1400,
    chunk_overlap: int = 200,
) -> tuple[list[TextChunk], list[ParsedSection]]:
    """
    Split IPC pages by section boundary first, with fixed-window fallback
    for body pages that contain no detectable section headings.
    """
    chunks: list[TextChunk] = []
    sections: list[ParsedSection] = []

    current_sec: str | None = None
    current_title: str = ''
    current_start_page: int = 1
    current_filename: str = 'ipc.pdf'
    current_lines: list[str] = []
    pages_with_headings: set[int] = set()

    def flush_section():
        nonlocal current_sec, current_lines
        if current_sec is None:
            return
        full_text = '\n'.join(current_lines).strip()
        if not full_text:
            current_sec = None
            current_lines = []
            return
        sections.append(
            ParsedSection(
                section_number=current_sec,
                title=current_title[:500],
                full_text=full_text,
                page=current_start_page,
                filename=current_filename,
            )
        )
        prefix_re = re.compile(rf'^Section\s+{re.escape(current_sec)}\.', re.IGNORECASE)
        sub_chunks = _split_with_overlap(full_text, max_chunk_chars, chunk_overlap)
        for c_idx, piece in enumerate(sub_chunks):
            if prefix_re.match(piece.lstrip()):
                chunk_text = piece
            else:
                chunk_text = f'Section {current_sec}. {current_title}. {piece}'
            chunks.append(
                TextChunk(
                    chunk_id=f'{current_filename}::sec_{current_sec}::p{current_start_page}::c{c_idx}',
                    text=chunk_text,
                    section=current_sec,
                    title=current_title[:500],
                    page=current_start_page,
                    filename=current_filename,
                )
            )
        current_sec = None
        current_lines = []

    for page in pages:
        if page.is_toc or not page.text.strip():
            continue

        lines = page.text.splitlines()
        page_has_heading = any(_match_section_heading(lines, i) is not None for i in range(len(lines)))

        if not page_has_heading and (
            current_sec is None
            or re.search(r'^\s*(?:APPENDIX|SCHEDULE)\b', page.text, re.IGNORECASE | re.MULTILINE)
        ):
            flush_section()
            current_sec = None
            logger.warning(
                'No section headings detected on page %d (%s); falling back to fixed-window chunking.',
                page.page_number,
                page.filename,
            )
            windows = _split_with_overlap(page.text.strip(), max_chunk_chars, chunk_overlap)
            for w_idx, window in enumerate(windows):
                chunks.append(
                    TextChunk(
                        chunk_id=f'{page.filename}::p{page.page_number}::w{w_idx}',
                        text=window,
                        section='unsectioned',
                        title='Unsectioned Page Excerpt',
                        page=page.page_number,
                        filename=page.filename,
                    )
                )
            continue

        for idx, raw_line in enumerate(lines):
            heading = _match_section_heading(lines, idx)
            if heading:
                pages_with_headings.add(page.page_number)
                flush_section()
                current_sec, current_title = heading
                current_start_page = page.page_number
                current_filename = page.filename
                current_lines = [raw_line.strip()]
            elif current_sec is not None:
                stripped = raw_line.strip()
                if stripped:
                    current_lines.append(stripped)

    flush_section()
    return chunks, sections
