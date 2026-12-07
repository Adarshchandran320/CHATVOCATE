# CHATVOCATE — UI/UX Guidelines & Stitch Mapping

> **Design Source of Truth**: [chatvocate_design_system.md](file:///E:/Faith%20Infotech/RAG/chatvocate_legal_ai_web_app/CHATVOCATE/design/stitch_chatvocate_legal_ai_web_app/chatvocate_design_system.md). Section 4 of `docs/MASTER_PROMPT.md` is obsolete and must not be used.

---

## 1. Visual Design System Summary ("Editorial Legal Archive")

### 1.1 Color Tokens
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `background` | `#0E0E0E` | Primary canvas ground |
| `surface` | `#171717` | Cards, form panels, floating widget container |
| `surface-raised` | `#1F1F1F` | Assistant chat bubbles, active sidebar item, loading pills |
| `primary` / `on-background` | `#E9E2D3` | Warm cream primary ink, headlines, primary button fills |
| `on-primary` | `#0E0E0E` | Text inside primary cream buttons & user chat bubbles |
| `secondary` | `#8F8B82` | Muted stone captions, metadata, inactive nav links |
| `outline` | `#302E2B` | Hairline dividers (`border-primary/15`) |
| `error` | `#D9625B` | Inline validation errors only |
| `success` | `#7FB88A` | Inline form confirmation messages only |

### 1.2 Typography Voices
1. **Instrument Serif (Italic, Uppercase)**: Display titles (`display-lg` `72px`, `display-md` `48px`, `headline-lg` `36px`, mobile variants `32px`/`28px`/`24px`) and `CHATVOCATE` wordmark (`headline-sm` `24px`).
2. **JetBrains Mono (Uppercase, wide tracking)**: Navigation links, section numbers (`01`–`07`), buttons, form labels, and source chips (`label-lg` `12px`, `label-md` `11px`, `label-sm` `10px`).
3. **Inter**: All body prose, feature descriptions, and AI chat answers (`body-lg` `16px`, `body-md` `14px`, `body-sm` `12px`, `title-md` `18px`). Never use monospace for long-form prose or chat answers.

### 1.3 Surfaces, Shapes & Motion
- **Flat Tonal Hierarchy**: Zero drop shadows, zero `backdrop-blur` glassmorphism, zero gradients, zero neon accents. Subtle radial `.film-grain` overlay on dark canvases.
- **Architectural Radii**: `2px` (`rounded-sm`) to `4px` (`rounded-md`); `9999px` (`rounded-full`) used exclusively on the floating chat trigger button.
- **Icons**: Thin-stroke inline SVGs (`1.25px`–`1.5px` stroke).
- **Motion & Loading**: Crisp `120ms ease-out` state changes; loading states always use **three sequentially blinking small squares** (never bouncing dots).

### 1.4 Voice & No-Tech-Text Rule
- Tone is calm, scholarly, and transparent.
- Always state that CHATVOCATE is an educational legal information assistant, not a lawyer.
- Never display technology names (`React`, `Django`, `ChromaDB`, `OpenAI`, `RAG`, `embeddings`, `JWT`) anywhere in visible UI text.

---

## 2. Stitch Export Mapping (`design/stitch_chatvocate_legal_ai_web_app/`)

| Stitch Folder (`.../code.html`) | Target Route / Component | Notes |
| :--- | :--- | :--- |
| `home_desktop/code.html` & `home_mobile/code.html` | `/` (`HomePage`, `Navbar`, `Footer`, `FeatureCard`) | Desktop 12-col split; mobile `390px` places hero image between H1 and body copy; `pb-24` footer clearance for floating trigger. |
| `about_desktop/code.html` & `about_mobile/code.html` | `/about` (`AboutPage`, `SectionHeading`) | Numbered sections `01`–`07`; mobile uses stacked step pills with inverted `04` highlight. |
| `contact_desktop/code.html` & `contact_mobile/code.html` | `/contact` (`ContactPage`, `InputField`, `LoadingIndicator`) | 12-col correspondence split on desktop; single-column card on mobile; required & email validation, loading, error, and success states. |
| `login_desktop/code.html` & `login_mobile/code.html` | `/login` (`LoginPage`, `InputField`, `PasswordField`) | Centered `max-w-[440px]` card, faded right-edge / full-bleed background image, `Remember me`, `FORGOT PASSWORD?` → `/contact`. |
| `signup_desktop/code.html` & `signup_mobile/code.html` | `/signup` (`SignupPage`, `InputField`, `PasswordField`) | Centered `max-w-[440px]` card, password rules (`MIN 8 CHARACTERS · 1 UPPERCASE · 1 NUMBER`), confirm match, terms checkbox. |
| `floating_chatbot_states_desktop/code.html` | `ChatbotWidget` (desktop closed & `380×600px` expanded), `SourceReference`, `LoadingIndicator`, `ChatMessage`, `ChatInput` | Single instance rendered in `PublicLayout` for `/`, `/about`, `/contact`; includes expand-to-`/chat`, minimize, close, `"New chat"`, guest notice, and `429` inline handling. |
| `expanded_chatbot_mobile/code.html` | `ChatbotWidget` (mobile `<768px` expanded full-screen state) | Responsive CSS converts the same single `ChatbotWidget` instance into a full-screen panel on mobile (never duplicated). |
| `full_screen_chat_desktop/code.html` & `full_screen_chat_mobile/code.html` | `/chat` (`ChatPage`, `ProtectedRoute`, `ChatMessage`, `ChatInput`, `SourceReference`) | Protected route; desktop `w-72` sidebar + centered `max-w-[720px]` reading column; mobile top bar + slide-over history drawer + sticky bottom input (no floating button). |

---

## 3. Local Asset Mapping (`frontend/src/assets/`)

All hotlinked Stitch URLs are replaced with local files loaded from `frontend/src/assets/`:

| Expected Filename | Used On |
| :--- | :--- |
| `lady-justice.png` | Home hero visual |
| `particle-divider.png` | Home intro full-width divider |
| `halftone-eye.png` | Home ("How It Works"), About (`03 Proposed Solution`), Contact left column |
| `glowing-hands.png` | Home ("About Teaser") |
| `lady-justice-auth.png` | Login & Signup faded background layer |
