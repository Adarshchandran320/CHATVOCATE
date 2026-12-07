# CHATVOCATE — Project Specification

## 1. Product Overview

**CHATVOCATE** is an educational legal information web application for exploring the **Indian Penal Code (IPC)**. Users ask natural-language questions or look up specific IPC sections and receive plain-language explanations grounded strictly in a supplied IPC PDF (`backend/rag/data/ipc.pdf`), accompanied by verifiable section and page source references.

### 1.1 Legal Scope & Guardrails
- The supplied IPC PDF (`backend/rag/data/ipc.pdf`) is the sole knowledge base.
- CHATVOCATE is an **educational legal information assistant, not a lawyer**, and does not provide legal advice, legal representation, or an attorney-client relationship.
- For queries asking about **Bharatiya Nyaya Sanhita (BNS)** equivalents, **CrPC/BNSS** procedure, live court rulings/case law, or personal legal advice:
  1. State clearly that the topic is outside the supplied IPC document.
  2. Mention once that the IPC was replaced by the Bharatiya Nyaya Sanhita (BNS) effective **1 July 2024**.
  3. Do **not** invent or answer BNS mappings from model memory.
- If retrieval confidence is below the configured threshold, state clearly that the supplied IPC document does not contain the requested information.

### 1.2 Global UI Copy Override
- **No Tech Text in UI**: Technology names (`React`, `Django`, `ChromaDB`, `OpenAI`, `RAG`, `embeddings`, `JWT`) must **never** appear as visible text on any page. Use plain user-facing language throughout.
- **Design Source of Truth**: Section 4 of `docs/MASTER_PROMPT.md` is obsolete and superseded by `design/stitch_chatvocate_legal_ai_web_app/chatvocate_design_system.md` and the approved Stitch HTML exports (detailed in [UI_UX_GUIDELINES.md](file:///E:/Faith%20Infotech/RAG/chatvocate_legal_ai_web_app/CHATVOCATE/docs/UI_UX_GUIDELINES.md)).

---

## 2. Implementation Status & Remaining Scope

### Completed (Out of Remaining Scope)
- [x] **Phase 1 — Approved Stitch Designs**: Complete in `design/stitch_chatvocate_legal_ai_web_app/`.
- [x] **Phase 2 — Repository Setup**: Complete (`frontend/` Vite + React + Tailwind v3; `backend/` Django `6.1.4` with `accounts`, `chatbot`, `ipc`, `contact`, and `rag/`).
- [x] **Phase 3 — Frontend UI (`feature/frontend`, `c86881b`)**: Complete responsive pages (`/`, `/about`, `/contact`, `/login`, `/signup`, `/chat`), reusable components, floating + full-screen chat UI, and form validation using temporary mock data (`frontend/src/mocks/chatMock.js`).

### In Scope (Remaining Work)
- [ ] **Backend Apps & Models (`accounts`, `ipc`, `chatbot`, `contact`)**: Custom email-based `User`, `IPCSection`, `Conversation`, `Message`, `ContactMessage`, DRF serializers/permissions, CORS, and Django Admin views.
- [ ] **Document Ingestion (`ingest_ipc`) & RAG Pipeline (`backend/rag/`)**: Scanned-PDF guard, section-boundary splitting with page fallback, SQLite `IPCSection` upsert, OpenAI embeddings + persistent ChromaDB, 6-turn query rewriting, hybrid exact + semantic retrieval, confidence threshold, and strict BNS/out-of-scope refusal.
- [ ] **REST APIs & Rate Limiting**: Auth endpoints (`simplejwt`), unified `POST /api/chat/` (guest IP `20/hr`, authenticated `100/hr`), conversation history/delete endpoints, IPC section lookup endpoints, and Contact submission endpoint.
- [ ] **Frontend–Backend Integration (Phase 8)**: Replace `src/mocks/chatMock.js` with centralized Axios client (`VITE_API_BASE_URL`), wire in-memory access token + `localStorage`/`sessionStorage` refresh token split, point `FORGOT PASSWORD?` directly to `/contact`, add `sessionStorage` `conversation_id` tab continuity + `"New chat"` in `ChatbotWidget`, and render inline HTTP `429` notices without clearing input.
- [ ] **Testing & Verification**: Backend API tests, RAG retrieval/grounding/follow-up tests, and end-to-end integration tests.

---

## 3. Functional Requirements by Surface & Feature

### 3.1 Public Pages & Navigation
| Route | Page | Access | Functional Summary |
| :--- | :--- | :--- | :--- |
| `/` | Home | Public | Hero, Intro Statement, 4 Capabilities (`01`–`04`), 4-step How It Works, About Teaser, Final CTA, Footer, Floating Chatbot Widget. |
| `/about` | About | Public | Editorial overview (`01` Mission, `02` Problem Statement, `03` Proposed Solution, `04` Main Features, `05` How Chatvocate Answers You, `06` Limitations, `07` Legal Disclaimer & BNS notice), Footer, Floating Chatbot Widget. |
| `/contact` | Contact | Public | Correspondence form (`Full name`, `Email`, `Subject`, `Message`) with client & server validation, loading/error/success states, persisted to SQLite for review in Django Admin (no email notifications). |
| `/login` | Login | Public | Centered auth card (`Email`, `Password` with show/hide toggle, `Remember me`, `FORGOT PASSWORD?` linking directly to `/contact`, link to `/signup`). |
| `/signup` | Signup | Public | Centered auth card (`Full name`, `Email`, `Password` min 8 chars + 1 uppercase + 1 number, `Confirm password`, Terms acceptance checkbox). Logs user in immediately upon registration (no email verification). |
| `/chat` | Full-Screen Chat | Protected | Requires authentication (`ProtectedRoute`). Desktop sidebar + mobile slide-over drawer with `+ New Conversation`, previous conversations list (newest/updated first), delete conversation, reading column, source chips, and bottom input bar. |

### 3.2 Floating Chatbot Widget (Public Routes: `/`, `/about`, `/contact`)
- **Single Instance**: Rendered once in `PublicLayout` (desktop `380×600px` bottom-right panel; mobile full-screen panel) and hidden on `/login`, `/signup`, and `/chat`.
- **States**: Closed circular trigger (`ASK CHATVOCATE` tooltip) → Expanded panel with `Expand to /chat`, `Minimize` (preserves active tab state), `Close`, and `"New chat"` button.
- **Unified Chat Service**: Both the floating widget and `/chat` call the same backend endpoint (`POST /api/chat/`).
- **Guest Behavior**:
  - Allowed without logging in.
  - Rate-limited at **20 requests/hour per IP**.
  - Unsaved; conversation history stays in browser state for the tab, and the client sends up to the last **6 messages** with each request for follow-up rewriting.
  - Displays `"LOG IN TO SAVE CONVERSATIONS."` linking to `/login`.
  - On HTTP `429`, renders an inline assistant-style notice: *"You've reached the guest limit. Please wait a while or log in to continue."* with a `Log in` link, keeps the input enabled, and preserves the user's typed draft.
- **Authenticated Behavior**:
  - Rate-limited at **100 requests/hour per user**.
  - Starts a fresh conversation rather than auto-resuming the user's most recent saved thread.
  - Stores the active `conversation_id` in `sessionStorage` so navigating across `/`, `/about`, and `/contact` in the same browser tab preserves the widget thread; `"New chat"` clears the stored `conversation_id` to start a fresh thread.
  - Automatically persists messages in Django so the conversation appears in `/chat` history.

### 3.3 Full-Screen Chat (`/chat`)
- **Authenticated Only**: Unauthenticated visits redirect to `/login` and return to `/chat` after login.
- **Conversation Lifecycle**:
  - First user message auto-generates the conversation `title`.
  - Users can start a new conversation, open/continue any of their own saved conversations, or delete a conversation (`DELETE /api/chat/history/{id}/`). Renaming is out of scope for v1.
  - Strict ownership enforcement: users may only view, append to, or delete their own conversations.

### 3.4 Authentication & Session Handling (`accounts`)
- **Custom User Model**: `email` (unique, case-insensitive lookup, `USERNAME_FIELD`) + `full_name` + Django password hash + `created_at`. No `username` field.
- **JWT Strategy (`djangorestframework-simplejwt`)**:
  - Access token stored **in memory only** (never in `localStorage` or `sessionStorage`).
  - Refresh token stored in `localStorage` when **Remember me** is checked, or `sessionStorage` when unchecked.
  - Logout invalidates/blacklists the refresh token (or clears client session + server blacklist) and clears client tokens.
- **Forgot Password**: Out of scope for backend email/token reset; `/login` links `FORGOT PASSWORD?` directly to `/contact`.

---

## 4. Data & RAG Specification

### 4.1 Relational Database Models (SQLite in dev, PostgreSQL-ready)
1. **`accounts.User`**: `id`, `email` (unique), `full_name`, `password`, `is_active`, `is_staff`, `created_at`.
2. **`ipc.IPCSection`**: `id`, `section_number` (indexed, supports alphanumeric sections such as `124A`, `304B`, `498A`), `title`, `full_text`, `page`, `document_name`, `created_at`, `updated_at`. Relational source of truth for exact section metadata and text.
3. **`chatbot.Conversation`**: `id`, `user` (FK → `User`), `title`, `created_at`, `updated_at`.
4. **`chatbot.Message`**: `id`, `conversation` (FK → `Conversation`), `role` (`user` | `assistant`), `content`, `sources` (JSON list of `{ section, page, document }`), `created_at`. Ordered chronologically by `created_at`, `id`.
5. **`contact.ContactMessage`**: `id`, `full_name`, `email`, `subject`, `message`, `created_at`.

### 4.2 Document Ingestion (`python manage.py ingest_ipc`)
- **Source File**: `backend/rag/data/ipc.pdf` (commit if small; otherwise add to `.gitignore` and document placement in `README.md`).
- **Scanned PDF Check**: Inspect extracted character density per page before chunking. If the PDF is scanned/image-only, abort immediately and report clearly that OCR is required.
- **Parsing & Chunking**:
  1. Extract text per page preserving page numbers and filename.
  2. Detect IPC section headings and populate/upsert `ipc.IPCSection` rows in SQLite.
  3. Split chunks by **IPC section boundaries first**; split overly long sections into overlapping sub-chunks while preserving `section`, `page`, and `filename` metadata on every chunk.
  4. On pages where section headings cannot be detected, fall back to fixed-size overlapping text windows for those pages only.
- **Vector Indexing**:
  - Generate embeddings using OpenAI (`OPENAI_EMBEDDING_MODEL`, default `text-embedding-3-small`).
  - Upsert into persisted local ChromaDB (`CHROMA_PERSIST_DIR`, outside `/tmp`) using deterministic chunk IDs to prevent duplicate vectors on re-runs.

### 4.3 Query Processing & Answer Generation (`rag/rag_pipeline.py`)
1. **Input Validation**: Reject blank or oversized messages cleanly (HTTP `400`).
2. **History Loading**: Load the last **6 messages** (from DB for authenticated `conversation_id`, or validated request `history` for guests).
3. **Standalone Query Rewriting**: If history is present, rewrite the latest user query into a standalone question using those 6 messages via the configured OpenAI chat model (`OPENAI_CHAT_MODEL`).
4. **Hybrid Retrieval**:
   - Parse the rewritten question for explicit IPC section references (e.g., `"Section 302"` / `"304B"`).
   - If section number(s) are found, fetch exact matching record(s) from `ipc.IPCSection` **and** run ChromaDB semantic search for contextual chunks.
   - Otherwise, run ChromaDB semantic search (`top_k` configurable).
5. **Confidence Gate & Grounded Generation**:
   - Check relevance/distance against a configured threshold.
   - If below threshold, return a structured grounded refusal without calling free-form completion from model memory.
   - Otherwise, prompt `OPENAI_CHAT_MODEL` strictly with retrieved passages + exact section text, enforce educational framing + BNS/out-of-scope rules, and return standard JSON (`answer`, `sources`, `conversation_id`).

---

## 5. REST API Contract Summary

| Method & Path | Auth | Rate Limit | Purpose |
| :--- | :--- | :--- | :--- |
| `POST /api/auth/signup/` | Public | Default | Register (`full_name`, `email`, `password`) and return tokens + user profile. |
| `POST /api/auth/login/` | Public | Default | Authenticate by `email` + `password`; return tokens + user profile. |
| `POST /api/auth/logout/` | Authenticated | Default | Invalidate refresh token / sign out. |
| `POST /api/auth/token/refresh/` | Public (refresh token) | Default | Issue fresh access token. |
| `GET /api/auth/profile/` | Authenticated | Default | Return current user's profile (`id`, `full_name`, `email`). |
| `POST /api/chat/` | Optional (Guest or User) | Guest: `20/hr` per IP; User: `100/hr` per user | Process IPC query (`message`, optional `conversation_id` for users or `history` for guests); return `{ conversation_id, answer, sources }`. |
| `GET /api/chat/history/` | Authenticated | Default | List current user's conversations (paginated). |
| `GET /api/chat/history/{id}/` | Authenticated (Owner) | Default | Retrieve conversation metadata and chronological messages. |
| `DELETE /api/chat/history/{id}/` | Authenticated (Owner) | Default | Delete owned conversation. |
| `GET /api/ipc/sections/` | Public | Default | List or filter/search `IPCSection` records (supports `?section=` exact/prefix lookup). |
| `GET /api/ipc/sections/{id}/` | Public | Default | Retrieve single `IPCSection` detail. |
| `POST /api/contact/` | Public | Default | Validate and persist `ContactMessage`. |

---

## 6. Environment Variables (`backend/.env.example` & `frontend/.env.example`)
- **Backend**: `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `DATABASE_URL` (optional PostgreSQL override), `OPENAI_API_KEY`, `OPENAI_CHAT_MODEL`, `OPENAI_EMBEDDING_MODEL`, `CHROMA_PERSIST_DIR`, `IPC_PDF_PATH`.
- **Frontend**: `VITE_API_BASE_URL` (e.g. `http://localhost:8000/api`).

---

## 7. Security, Performance & Verification Criteria
- Never expose `OPENAI_API_KEY` or stack traces to clients; never commit `.env` or `db.sqlite3`.
- Render assistant responses safely as plain text / safe Markdown without executing HTML.
- Enforced test coverage required before completion:
  - Backend unit & API tests (`accounts`, `chatbot` ownership + HTTP `429` rate limits, `ipc` lookup, `contact` persistence).
  - RAG tests (PDF text check, section splitting, metadata preservation, ChromaDB persistence, exact + semantic retrieval, follow-up rewrite, confidence threshold, out-of-scope BNS refusal).
  - End-to-end integration tests across guest widget, signup/login (`Remember me` token storage), `/chat` persistence/deletion, and `/contact`.
