# CHATVOCATE — Remaining Work Tickets (Tracer-Bullet Vertical Slices)

> **Completed Baseline (Out of Scope)**:
> - [x] Phase 1 — Approved Stitch Designs (`design/stitch_chatvocate_legal_ai_web_app/`)
> - [x] Phase 2 — Repository Setup (`frontend/` Vite + React + Tailwind v3; `backend/` Django `6.1.4`)
> - [x] Phase 3 — Frontend UI (`feature/frontend`, commit `c86881b`, using temporary `src/mocks/chatMock.js`)

---

## Dependency Graph

```text
[1. Auth] ──────────────────┬──> [3. Chat Single-Turn] ──> [4. Conversations & Rewrite] ──┐
                            │              ▲                         │                    ├──> [6. Frontend Integration] ──> [8. Hardening & Docs]
[2. Knowledge Base (RAG)] ──┴──────────────┘                         │                    │                                          ▲
                                           └──> [5. Rate Limits] ────┴────────────────────┘                                          │
[7. Contact Form (API + Admin + UI)] ────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Ticket 1 — Auth: Custom Email User, JWT Endpoints & Token Handling
- **Blocked by**: None
- **Blocks**: Tickets 3, 4, 5, 6
- **Status**: Implemented on `feature/auth`
- **Scope**:
  - Implement custom `accounts.User` (`email` as unique `USERNAME_FIELD`, `full_name`, password hash, `created_at`; no `username`).
  - Configure `djangorestframework`, `djangorestframework-simplejwt` (with logout token invalidation/blacklisting), and `django-cors-headers`.
  - Endpoints: `POST /api/auth/signup/` (immediate authentication, no email verification), `POST /api/auth/login/`, `POST /api/auth/logout/`, `POST /api/auth/token/refresh/`, `GET /api/auth/profile/`.
  - Forgot password remains out of scope (`/login` links to `/contact`).
- **Acceptance Tests**:
  - [x] `POST /api/auth/signup/` with valid `full_name`, `email`, and strong password returns `201` with user profile + tokens; duplicate email or weak password returns `400`.
  - [x] `POST /api/auth/login/` authenticates by `email` + `password` (`200`), rejecting bad credentials with `401`.
  - [x] `GET /api/auth/profile/` returns `200` with token and `401` without token.
  - [x] `POST /api/auth/token/refresh/` issues a new access token; `POST /api/auth/logout/` invalidates the refresh token so reuse fails (`401`).
  - [x] Passwords are never stored in plaintext.

---

## Ticket 2 — Knowledge Base: `ingest_ipc` & Retrieval Verification
- **Blocked by**: None
- **Blocks**: Ticket 3
- **Status**: Implemented on `feature/rag` (offline tests verified; live OpenAI embeddings test ready once `OPENAI_API_KEY` is set)
- **Scope**:
  - Implement `ipc.IPCSection` (`section_number` indexed, `title`, `full_text`, `page`, `document_name`, timestamps) + `GET /api/ipc/sections/` and `GET /api/ipc/sections/{id}/` (with exact section-number lookup).
  - Build `backend/rag/document_loader.py` reading `backend/rag/data/ipc.pdf`; inspect whether the PDF is text-based or scanned (halt immediately with OCR-required notice if scanned).
  - Build `backend/rag/text_splitter.py` splitting by IPC section boundaries first (splitting long sections with overlap while keeping `section`, `page`, `filename`), falling back to fixed windows only on pages without detectable headings.
  - Build `backend/rag/embeddings.py` (`OPENAI_EMBEDDING_MODEL` in `.env`, default `text-embedding-3-small`) and `backend/rag/vector_store.py` (persistent local ChromaDB at `CHROMA_PERSIST_DIR` with deterministic chunk IDs).
  - Build `python manage.py ingest_ipc` (populates SQLite `IPCSection` + ChromaDB) and `backend/rag/retriever.py`.
- **Acceptance Tests**:
  - [x] Scanned/image-only PDF triggers clean abort reporting OCR is required without partial indexing.
  - [x] `python manage.py ingest_ipc` populates `IPCSection` and ChromaDB with `section`, `page`, and `filename` on every chunk; re-running produces no duplicate vectors (`545` SQLite rows, `624` Chroma chunks across two runs).
  - [x] Pages without headings fall back cleanly to fixed overlapping windows while preserving page & filename metadata and logging a warning.
  - [x] `GET /api/ipc/sections/?section=302` and `GET /api/ipc/sections/{id}/` return exact section records.
  - [x] Standalone live-embeddings retrieval test (`IPCRealEmbeddingsIntegrationTests`) passes on all 7 evaluation queries with `OPENAI_API_KEY` set (`RUN_REAL_EMBEDDINGS_TESTS=1`).

---

## Ticket 3 — Chat Endpoint (Single Turn): `POST /api/chat/` for Guests & Users
- **Blocked by**: Ticket 1, Ticket 2
- **Blocks**: Tickets 4, 5, 6
- **Status**: Implemented on `feature/chat` (offline tests verified; live 8-question evaluation ready once `OPENAI_API_KEY` is set)
- **Scope**:
  - Implement `backend/rag/prompts.py`, `backend/rag/llm.py` (`LLMClient` interface + `OpenAILLMClient`), and `backend/rag/rag_pipeline.py` (single-turn path):
    - Validate input (non-empty, trimmed, max 1000 chars).
    - Hybrid retrieval: when query names a section number, fetch exact row from `ipc.IPCSection` and run ChromaDB similarity search for surrounding context.
    - Apply retrieval confidence threshold; return limitation message if below threshold without calling LLM.
    - Enforce strict refusal for BNS equivalents, CrPC/BNSS procedure, case law, or personal legal advice (mention once that IPC was replaced by BNS from **1 July 2024**; never answer BNS mappings from memory).
    - Prompt-injection guard treating user questions and retrieved text strictly as data.
    - Generate JSON `{ conversation_id: null, answer, sources: [{ section, page, document }] }` via `OPENAI_CHAT_MODEL`.
  - Expose `POST /api/chat/` in `chatbot` accepting both guests and authenticated users via one unified service.
- **Acceptance Tests**:
  - [x] Single-turn IPC query returns `200` with grounded `answer` and deduplicated `sources` (`section`, `page`, `document`) for both guests and logged-in users.
  - [x] Section-number query (`"What is Section 302?"`) retrieves exact `IPCSection` + vector context and cites Section 302.
  - [x] Off-topic / low-confidence query returns grounded limitation notice without calling LLM or fabricating IPC sections/penalties.
  - [x] BNS / CrPC / case-law / legal-advice query states it is outside the supplied document, mentions **1 July 2024** BNS replacement once, and never calls LLM.
  - [x] Empty/oversized payload returns `400`; LLM/retrieval error returns clean `503` without internal tracebacks or keys.
  - [x] Prompt contains retrieved passages and isolates user input from system prompt against prompt injection.

---

## Ticket 4 — Conversations: Persistence, History CRUD & 6-Message Follow-Up Rewrite
- **Blocked by**: Ticket 1, Ticket 3
- **Blocks**: Ticket 6
- **Scope**:
  - Implement `chatbot.Conversation` (`id`, `user`, `title` auto-generated from first message, timestamps) and `chatbot.Message` (`id`, `conversation`, `role`, `content`, `sources` JSON, `created_at`).
  - Update `POST /api/chat/`:
    - Authenticated users: persist `Conversation` + `Message` rows, enforce owner-only access on `conversation_id`, load last **6 messages** from DB.
    - Guests: accept validated `history` (up to last 6 messages) from request without saving to DB.
  - Add standalone query rewriting in `rag_pipeline.py` using the 6-message window before retrieval (`"What is its punishment?"` → `"What is the punishment under Section 302?"`).
  - Implement `GET /api/chat/history/` (paginated), `GET /api/chat/history/{id}/`, and `DELETE /api/chat/history/{id}/` (no rename in v1).
- **Acceptance Tests**:
  - [x] Authenticated multi-turn chat creates a `Conversation` titled from the first prompt and stores chronological `user`/`assistant` messages with `sources`.
  - [x] Follow-up pronoun question (`"What is its punishment?"`) rewrites to a standalone question and retrieves the referenced section accurately.
  - [x] Guest multi-turn request with up to 6 `history` messages supports follow-up rewriting with zero DB persistence.
  - [x] Cross-user access (`GET`/`POST`/`DELETE` on another user's `conversation_id`) fails with `403`/`404`.
  - [x] `GET /api/chat/history/` paginates; `DELETE /api/chat/history/{id}/` deletes owned conversation.

---

## Ticket 5 — Rate Limits: `20/hr` Guest IP, `100/hr` User & HTTP `429` Body Shape
- **Blocked by**: Ticket 1, Ticket 3
- **Blocks**: Ticket 6
- **Scope**:
  - Enforce `20 requests/hour` per client IP for unauthenticated `POST /api/chat/` requests and `100 requests/hour` per authenticated user ID, plus `10/hr` per IP for signup and `20/hr` per IP for login, backed by `DatabaseCache` (`createcachetable`) and `TRUST_PROXY`-gated `X-Forwarded-For` resolution.
  - Define and document consistent HTTP `429` JSON response body (`detail`, `code: "rate_limited"`, `retry_after`) and `Retry-After` header, plus `DATA_UPLOAD_MAX_MEMORY_SIZE` payload cap.
- **Acceptance Tests**:
  - [x] 21st guest request from the same IP within 1 hour returns HTTP `429` with the documented JSON shape; distinct guest IPs are tracked independently.
  - [x] Authenticated user succeeds beyond 20 requests/hour and is throttled with HTTP `429` after 100 requests/hour.

---

## Ticket 6 — Frontend Integration: Replace `chatMock.js`, Connect Auth, Widget, `/chat`, `429` UX & Forgot Password
- **Blocked by**: Tickets 1, 3, 4, 5
- **Blocks**: Ticket 8
- **Scope**:
  - Add centralized Axios client (`frontend/src/services/api.js` using `VITE_API_BASE_URL`, in-memory `Authorization`, `401` refresh retry) plus `authService.js` and `chatService.js`.
  - Update `AuthContext`: access token in memory only; refresh token in `localStorage` when `Remember me` is checked, else `sessionStorage`.
  - Update `LoginPage`: link `FORGOT PASSWORD?` directly to `/contact`.
  - Delete `frontend/src/mocks/chatMock.js` and wire `ChatbotWidget` & `ChatPage` to `/api/chat/` and `/api/chat/history/`:
    - Logged-in `ChatbotWidget`: starts fresh conversation (no auto-resume of past threads), persists active `conversation_id` in `sessionStorage` across tab navigation, and provides `"New chat"`.
    - Guest `ChatbotWidget`: keeps unsaved history in browser state (sends last 6 turns); renders inline HTTP `429` notice (`"You've reached the guest limit. Please wait a while or log in to continue."` + `Log in` link) without clearing typed input or disabling the input box.
  - Verify zero tech names in visible UI copy.
- **Acceptance Tests**:
  - [x] `src/mocks/chatMock.js` is deleted; `npm run lint` and `npm run build` pass.
  - [ ] Signup logs user in and opens `/chat`; `Remember me` toggles `localStorage` vs `sessionStorage` for refresh token while access token stays out of Web Storage.
  - [ ] `FORGOT PASSWORD?` navigates directly to `/contact`.
  - [ ] Guest widget receives real IPC answers, handles HTTP `429` inline while preserving the input draft, and logs-in/navigates cleanly.
  - [ ] Logged-in widget keeps `conversation_id` across `/` → `/about` → `/contact` via `sessionStorage`, resets on `"New chat"`, and saved threads load/continue/delete in `/chat`.

---

## Ticket 7 — Contact Form: Django API, Admin & Frontend Connection
- **Blocked by**: Phase 2 & Phase 3 (completed)
- **Blocks**: Ticket 8
- **Scope**:
  - Implement `contact.ContactMessage` (`full_name`, `email`, `subject`, `message`, `created_at`), DRF validation, `POST /api/contact/`, and Django Admin registration (no email notifications).
  - Add `contactService.js` and connect `ContactPage.jsx` to `POST /api/contact/` with loading, error, and success states.
- **Acceptance Tests**:
  - [x] `POST /api/contact/` persists valid submissions (`201`) and displays them in Django Admin; invalid/missing fields return `400`.
  - [ ] Submitting `/contact` in the UI displays loading state, shows inline validation/server errors on failure, and shows confirmation on success.

---

## Ticket 8 — Hardening, Full-Stack Verification & Documentation
- **Blocked by**: Tickets 1–7
- **Blocks**: None
- **Scope**:
  - Write `README.md`, `docs/API_DOCUMENTATION.md`, and `docs/RAG_PIPELINE.md`.
  - Security & quality audit: verify `.env.example`, `.gitignore` (`ipc.pdf` if large, `db.sqlite3`, ChromaDB dir), CORS, request size limits, safe plain-text/Markdown rendering (no HTML execution), zero internal error leaks, and zero tech text in UI.
  - Run full backend, RAG, and frontend verification across desktop (`1440px`) and mobile (`390px`).
- **Acceptance Tests**:
  - [ ] Clean environment bootstrap from `README.md` succeeds end-to-end.
  - [ ] Full backend test suite, RAG evaluation suite, and `npm run lint` / `npm run build` pass after final edits.
  - [ ] Security audit passes (no secrets committed, ownership isolation enforced, rate limits active, safe rendering verified).
