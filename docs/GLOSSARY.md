# CHATVOCATE Glossary

Canonical definitions for domain, product, architecture, and API terms used across CHATVOCATE specifications, backend apps, RAG modules, and frontend components.

---

## 1. Domain & Legal Scope Terms

- **IPC (Indian Penal Code, 1860)**: The criminal code forming the sole knowledge base of CHATVOCATE, supplied as a single reference PDF (`backend/rag/data/ipc.pdf`).
- **BNS (Bharatiya Nyaya Sanhita, 2023)**: The criminal code that replaced the IPC effective **1 July 2024**. Out of scope for the supplied document: CHATVOCATE does not map IPC sections to BNS provisions from model memory and must state once when asked about current/post-2024 law that the IPC was replaced by the BNS from 1 July 2024.
- **CrPC / BNSS**: The Code of Criminal Procedure (1973) and Bharatiya Nagarik Suraksha Sanhita (2023). Procedural rules outside the supplied IPC PDF; treated as out of scope.
- **Educational Legal Information Assistant**: The required product framing for CHATVOCATE. It explains statutory text for educational study and explicitly disclaims legal advice, legal representation, or an attorney-client relationship.
- **Source Reference (Citation)**: Structured metadata attached to a grounded assistant answer, formatted in the UI as `SEC. <section> · PAGE <page> · <document>` (for example, `SEC. 302 · PAGE 120 · ipc.pdf`).

---

## 2. Product & User Roles

- **Guest (Unauthenticated Visitor)**: A visitor browsing public routes (`/`, `/about`, `/contact`, `/login`, `/signup`) without a signed-in session. May ask IPC questions in the Floating Chatbot Widget up to the IP-based rate limit (`20 requests/hour`), with unsaved browser-only tab history. Cannot access `/chat` or `/api/chat/history/`.
- **Authenticated User**: A registered user signed in via email and password (`accounts.User`). Receives persisted conversation history across both the Floating Chatbot Widget and `/chat`, and a higher rate limit (`100 requests/hour` per user).
- **Floating Chatbot Widget**: The single persistent chat trigger (`48px` circular button at bottom-right) and expandable panel (`380×600px` on desktop, full-screen on mobile) rendered across public routes (`/`, `/about`, `/contact`). Uses the unified `/api/chat/` backend endpoint. For logged-in users, stores its active `conversation_id` in `sessionStorage` for tab continuity and provides a `"New chat"` button without auto-resuming older conversations.
- **Full-Screen Chat (`/chat`)**: Protected route for authenticated users displaying a conversation history sidebar (`+ New Conversation`, previous conversations, delete action), active reading column, source chips, and bottom input bar.

---

## 3. Backend Applications & Modules

- **`accounts` app**: Django app owning the custom `User` model (`email` as login field, `full_name`, password hash, `created_at`; no `username`) and JWT authentication endpoints (`/api/auth/signup/`, `/api/auth/login/`, `/api/auth/logout/`, `/api/auth/token/refresh/`, `/api/auth/profile/`).
- **`ipc` app**: Django app owning the `IPCSection` SQLite table—the relational source of truth for parsed IPC section number, title, full statutory text, page number, and source filename—and read-only section lookup endpoints (`/api/ipc/sections/`, `/api/ipc/sections/{id}/`).
- **`chatbot` app**: Django app owning `Conversation` and `Message` models, ownership checks, rate limiting, and unified chat + history endpoints (`/api/chat/`, `/api/chat/history/`, `/api/chat/history/{id}/`).
- **`contact` app**: Django app owning the `ContactMessage` model and `POST /api/contact/` endpoint for storing visitor correspondence for review in Django Admin.
- **`rag` package (`backend/rag/`)**: Pure Python retrieval-augmented generation package separated from Django HTTP views. Contains PDF inspection/loading (`document_loader.py`), section-aware splitting (`text_splitter.py`), OpenAI embedding client (`embeddings.py`), persisted ChromaDB store (`vector_store.py`), hybrid retriever (`retriever.py`), query-rewriting & generation pipeline (`rag_pipeline.py`), and grounded system/rewrite prompts (`prompts.py`).

---

## 4. Data & Retrieval Concepts

- **Supplied IPC PDF (`backend/rag/data/ipc.pdf`)**: The authoritative source document ingested by `python manage.py ingest_ipc`. Must be text-based; if detected as scanned/image-only during ingestion, ingestion halts and reports that OCR is required.
- **Section-Boundary Chunking**: Splitting strategy that segments extracted PDF text by IPC section boundaries first, splitting overly long sections with overlap while keeping `section`, `page`, and `filename` metadata on every chunk, and falling back to fixed-size overlapping windows only on pages where headings cannot be detected.
- **Ingestion Command (`ingest_ipc`)**: Single Django management command (`python manage.py ingest_ipc`) that validates the PDF, extracts text, populates `ipc.IPCSection` rows in SQLite, generates embeddings, and upserts chunks into local persisted ChromaDB with stable IDs.
- **Conversation Memory Window**: The last **6 messages** of the active thread (loaded from the database for authenticated users, or passed from browser state for guests) used to rewrite follow-up questions before retrieval.
- **Standalone Query Rewriting**: Pre-retrieval step that resolves pronouns or ellipsis in follow-up questions (e.g., `"What is its punishment?"` → `"What is the punishment under Section 302?"`) using the 6-message memory window before running section lookup and vector search.
- **Hybrid Retrieval**: Combined lookup strategy triggered when a rewritten query explicitly names an IPC section number: fetches the exact section from `ipc.IPCSection` and runs ChromaDB similarity search for surrounding context.
- **Retrieval Confidence Threshold**: Minimum similarity/relevance score required before passing chunks to the LLM. If retrieved context falls below the threshold, the pipeline declines to answer from model memory and states that the supplied IPC document does not contain the requested information.

---

## 5. Authentication & Rate-Limiting Terms

- **Remember Me Token Split**: When **Remember me** is checked on `/login`, the JWT refresh token is stored in `localStorage`; when unchecked, the refresh token is stored in `sessionStorage`. The JWT access token always stays in JavaScript memory only.
- **Guest IP Rate Limit**: `20 requests/hour` per client IP on `POST /api/chat/` for unauthenticated requests. Exceeding it returns HTTP `429`, which the widget displays inline while keeping the input enabled and preserving the user's typed text.
- **Authenticated User Rate Limit**: `100 requests/hour` per user on `POST /api/chat/`.
- **UI Terminology Rule ("No Tech Text")**: Technology names (`React`, `Django`, `ChromaDB`, `OpenAI`, `RAG`, `embeddings`, `JWT`) must never appear in visible UI copy on any page; plain user-facing language is used instead.
