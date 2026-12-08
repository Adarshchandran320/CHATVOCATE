# CHATVOCATE — System Architecture

## 1. High-Level Architecture

CHATVOCATE is a decoupled two-tier web application with an embedded Python RAG module:

```text
+-------------------------------------------------------------------+
|                        Frontend (frontend/)                       |
|  Vite + React + Tailwind v3 + React Router + Axios                |
|  - Public Pages: /, /about, /contact, /login, /signup             |
|  - Protected Page: /chat                                          |
|  - Single Persistent Floating ChatbotWidget on public routes      |
+---------------------------------+---------------------------------+
                                  | HTTPS / JSON (REST API)
                                  v
+-------------------------------------------------------------------+
|                   Backend API (backend/config/)                   |
|  Django 6.1.4 + Django REST Framework + SimpleJWT + CORS          |
|                                                                   |
|  +------------+  +------------+  +------------+  +-------------+  |
|  |  accounts  |  |  chatbot   |  |    ipc     |  |   contact   |  |
|  | CustomUser |  |Conv / Msg  |  | IPCSection |  |ContactMsg   |  |
|  | JWT Auth   |  |Rate Limits |  | ingest_ipc |  | Admin Inbox |  |
|  +------------+  +-----+------+  +-----+------+  +-------------+  |
|                        |               |                          |
|                        v               v                          |
|                +-------+---------------+-------+                  |
|                |   Relational DB (SQLite/PG)   |                  |
|                +-------------------------------+                  |
|                        |               ^                          |
|                        v               | exact section lookup     |
|  +-------------------------------------------------------------+  |
|  |                 RAG Package (backend/rag/)                  |  |
|  |  document_loader -> text_splitter -> embeddings             |  |
|  |  vector_store (ChromaDB) <-> retriever <-> rag_pipeline     |  |
|  |  prompts (strict grounding, query rewrite, BNS guardrail)   |  |
|  +------------------------------+------------------------------+  |
|                                 |                                 |
|          +----------------------+----------------------+          |
|          v                                             v          |
|  +---------------+                             +---------------+  |
|  | Local Chroma  |                             |  OpenAI API   |  |
|  | Persisted Dir |                             | Embed + Chat  |  |
|  +---------------+                             +---------------+  |
+-------------------------------------------------------------------+
```

---

## 2. Responsibility Boundaries

### 2.1 Frontend (`frontend/src/`)
- **`components/`**: Design-system UI primitives, `Navbar`, `Footer`, `PublicLayout`, `ChatbotWidget`, `ChatMessage`, `ChatInput`, `SourceReference`, `LoadingIndicator`, `ProtectedRoute`.
- **`pages/`**: Route-level views (`HomePage`, `AboutPage`, `ContactPage`, `LoginPage`, `SignupPage`, `ChatPage`).
- **`context/`**: `AuthContext` managing in-memory access token, `localStorage` vs. `sessionStorage` refresh token split, and authenticated user state.
- **`services/` (Phase 8)**: Centralized Axios client (`api.js`) with `VITE_API_BASE_URL`, `Authorization` injection, silent refresh on `401`, and typed service wrappers (`authService.js`, `chatService.js`, `contactService.js`).
- **`mocks/` (Phase 3 only)**: Temporary `chatMock.js`, deleted during Phase 8 backend integration.

### 2.2 Backend Django Apps (`backend/`)
- **`accounts/`**: Owns `User` (`email` as `USERNAME_FIELD`, `full_name`), registration, login, token refresh, logout, and profile retrieval. Never imports `rag/`.
- **`ipc/`**: Owns `IPCSection` SQLite table, exact section lookup/list APIs (`/api/ipc/sections/`), and the `ingest_ipc` management command orchestrating PDF validation, SQLite upsert, and ChromaDB indexing.
- **`chatbot/`**: Owns `Conversation` and `Message` models, owner-scoped history APIs, guest IP (`20/hr`) & user (`100/hr`) rate limiting, and the unified `POST /api/chat/` endpoint calling `rag.rag_pipeline`.
- **`contact/`**: Owns `ContactMessage` storage and `POST /api/contact/` validation; reviewed in Django Admin.

### 2.3 Pure Python RAG Package (`backend/rag/`)
Separated from HTTP serialization and Django views so retrieval can be tested independently:
- **`document_loader.py`**: Inspects `backend/rag/data/ipc.pdf`; verifies text-based extraction (halts and alerts if scanned/image-only); extracts text per page with page numbers and filename.
- **`text_splitter.py`**: Splits text by IPC section boundaries first, splits long sections with overlap keeping `section`, `page`, and `filename`, and falls back to fixed-size windows only on pages without detectable section headings.
- **`embeddings.py`**: Calls OpenAI embeddings (`OPENAI_EMBEDDING_MODEL`, default `text-embedding-3-small`).
- **`vector_store.py`**: Manages a persistent local ChromaDB client & single reusable collection (`CHROMA_PERSIST_DIR`), using deterministic chunk IDs to avoid duplicates and enable safe re-indexing.
- **`retriever.py`**: Embeds the rewritten query, queries ChromaDB, merges exact `ipc.IPCSection` matches when section numbers are mentioned, and enforces the minimum relevance threshold.
- **`prompts.py`**: Stores the standalone query-rewriting prompt and strictly grounded legal assistant system prompt (educational framing, citation requirement, out-of-scope BNS/CrPC/case-law refusal).
- **`rag_pipeline.py`**: Coordinates history loading (last 6 turns), query rewriting, hybrid retrieval, confidence gating, and OpenAI JSON answer generation (`OPENAI_CHAT_MODEL`).

---

## 3. Data Flows

### 3.1 Ingestion Flow (`python manage.py ingest_ipc`)
1. Load `backend/rag/data/ipc.pdf`.
2. Check extracted text density; abort cleanly if scanned.
3. Parse sections → upsert into `ipc.IPCSection` (SQLite).
4. Run section-boundary splitter (with fixed-window page fallback) → generate chunks with `{ section, page, filename, chunk_id }`.
5. Embed chunks via OpenAI and upsert into persistent ChromaDB collection.

### 3.2 Unified Chat Request Flow (`POST /api/chat/`)
1. **Rate Limit Check**: Guest IP (`20/hr`) or authenticated user (`100/hr`); return HTTP `429` if exceeded.
2. **Thread Resolution**:
   - Authenticated: load owned `Conversation` by `conversation_id` (or create a new one titled from the first message) and fetch its last 6 `Message` rows.
   - Guest: accept validated `history` array (up to last 6 turns) from request payload; nothing written to DB.
3. **Query Rewrite**: If history is non-empty, rewrite follow-up into a standalone question.
4. **Hybrid Retrieval**: Exact SQLite lookup on `ipc.IPCSection` when a section number is named + ChromaDB semantic search.
5. **Confidence Check & Generation**: If below threshold, return grounded limitation notice; otherwise generate answer from retrieved passages with citations.
6. **Persistence (Authenticated Only)**: Save `user` message and `assistant` message + `sources` to `chatbot.Message`; return JSON `{ conversation_id, answer, sources }`.

### 3.3 Rate Limiting, Proxy IP & Request Size Caps
- **Cache Backend (`DatabaseCache`)**: Django uses `django.core.cache.backends.db.DatabaseCache` (`django_cache_table`, initialized via `python manage.py createcachetable`) so throttle counters survive across multiple application worker processes without Redis. `LocMemCache` is per-process only and is unsuitable beyond single-process development.
- **Endpoints & Default Rates** (configurable via `CHAT_GUEST_THROTTLE_RATE`, `CHAT_USER_THROTTLE_RATE`, `SIGNUP_THROTTLE_RATE`, `LOGIN_THROTTLE_RATE`):
  - `POST /api/chat/` (guest): `20/hour` per client IP (`GuestChatThrottle`).
  - `POST /api/chat/` (authenticated): `100/hour` per user ID (`UserChatThrottle`).
  - `POST /api/auth/signup/`: `10/hour` per client IP (`SignupRateThrottle`).
  - `POST /api/auth/login/`: `20/hour` per client IP (`LoginRateThrottle`).
- **Proxy IP Resolution (`TRUST_PROXY`)**: Client IP is read from `REMOTE_ADDR` by default; `X-Forwarded-For` (left-most IP) is consulted only when `TRUST_PROXY=True` (behind a trusted reverse proxy).
- **HTTP `429` Response Shape**: Throttled requests return `{"detail": "...", "code": "rate_limited", "retry_after": <seconds>}` with a `Retry-After` header before touching retrieval or the LLM.
- **Request Size Cap**: `DATA_UPLOAD_MAX_MEMORY_SIZE` defaults to `32768` bytes (32 KB), rejecting oversized JSON payloads cleanly with HTTP `413` (`code: "payload_too_large"`) alongside the 1,000-character `message` validation limit.
