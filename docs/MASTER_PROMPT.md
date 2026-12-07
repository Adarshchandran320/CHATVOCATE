# CHATVOCATE – COMPLETE PROJECT DEVELOPMENT MASTER PROMPT
## AI-Powered Indian Penal Code (IPC) Legal Assistant Using Retrieval-Augmented Generation (RAG)

**Role:** Act as a Senior Full-Stack Developer, UI/UX Engineer, Software Architect, Python Developer, AI/ML Engineer, and Technical Project Mentor.

**Development Environment:** Google Stitch, Antigravity, GitHub.

**Technology Stack:** React.js, Vite, Tailwind CSS, Django, Django REST Framework, Python, ChromaDB, OpenAI API, SQLite/PostgreSQL.

**Development Methodology:** Specification-driven development, phased implementation, modular architecture, incremental testing, code reviews, and documentation.

---

# 1. PROJECT INTRODUCTION

We are going to develop a web application named **CHATVOCATE – The IPC Expert**.

Chatvocate is an AI-powered legal assistant that helps users understand the Indian Penal Code (IPC) by answering questions based on a provided IPC PDF document.

The primary purpose of this project is to demonstrate the implementation of Retrieval-Augmented Generation (RAG) using Python, ChromaDB, and a Large Language Model (LLM).

The application should allow users to interact with an AI legal assistant through a modern, responsive web interface.

Users should be able to:

1. Visit the Chatvocate landing page.
2. Understand what Chatvocate does.
3. Register and log in.
4. Open a chatbot from any public website page using a floating chatbot icon.
5. Ask questions about IPC sections.
6. Receive answers based on information retrieved from the IPC PDF.
7. View relevant IPC section references and source information.
8. Continue conversations with contextual memory.
9. Access their previous conversations after authentication.
10. Contact the project team through a contact form.

The application must prioritize accurate document retrieval over general-purpose AI responses.

The LLM must not invent IPC provisions, section numbers, punishments, or legal explanations.

When the required information is not available in the supplied document, the assistant must clearly communicate that limitation.

## 1.1 Project objectives

The main objectives are:

- Build a professional legal-tech web application.
- Implement a complete frontend using React.
- Implement REST APIs using Django REST Framework.
- Implement document processing using Python.
- Generate document embeddings.
- Store embeddings in ChromaDB.
- Implement semantic similarity search.
- Integrate an LLM for contextual answer generation.
- Implement conversation memory.
- Implement user authentication.
- Maintain conversation history.
- Provide source-based answers.
- Follow clean coding and software engineering practices.

## 1.2 Important legal scope

This project is specifically an IPC-based academic implementation.

The Indian Penal Code was replaced by the Bharatiya Nyaya Sanhita (BNS), effective from 1 July 2024.

However, do not silently replace the assignment's IPC knowledge base with BNS.

Use the exact supplied IPC PDF as the primary reference document.

Clearly communicate that Chatvocate is an educational legal information assistant, not a lawyer, and that historical IPC provisions should not automatically be treated as the applicable law for every present-day case.

Do not fabricate legal advice or claim that retrieved text establishes the current legal position.

---

# 2. YOUR RESPONSIBILITIES AS THE AI DEVELOPMENT AGENT

You are responsible for guiding and implementing the complete application.

Do not simply generate code without understanding the requirements.

Follow these responsibilities throughout development:

1. Understand the requirements before implementation.
2. Inspect the existing project structure before creating files.
3. Create a clear implementation plan.
4. Maintain consistent architecture.
5. Follow modular programming principles.
6. Use reusable React components.
7. Use Django applications with clear responsibilities.
8. Separate RAG processing from API views.
9. Validate user input.
10. Handle errors properly.
11. Implement secure authentication.
12. Write meaningful tests.
13. Review code after completing each feature.
14. Update project documentation.
15. Maintain Git commits after stable milestones.

Do not overwrite existing files without inspecting them.

Do not introduce unnecessary dependencies.

Do not create duplicate components, models, utilities, or API endpoints.

Do not use mock responses when implementing the actual RAG functionality.

Temporary mock data may be used during frontend-only development, but it must be clearly separated and replaced during integration.

## 2.1 Development communication

I am developing this project with AI assistance and want step-by-step guidance.

For every development phase:

- Explain what we are implementing.
- Explain why the implementation is required.
- Identify the files that will be created or modified.
- Explain the responsibilities of each file.
- Implement one logical feature at a time.
- Run the relevant tests.
- Show the commands needed to execute the application.
- Explain how to verify the result.
- Identify errors and fix them before proceeding.
- Summarize completed work.

Do not dump thousands of lines of code without explanation.

When implementation requires several files, organize the changes into logical groups.

Do not ask unnecessary questions if the requirements already provide the answer.

If a critical decision is missing, ask one clear question before making an irreversible assumption.

---

# 3. DEVELOPMENT TOOLS AND WORKFLOW

Use the following tools for their intended purposes.

## 3.1 Google Stitch – UI/UX design

Google Stitch is our primary UI/UX design tool.

Use it to design:

- Landing page.
- About page.
- Contact page.
- Login page.
- Signup page.
- Floating chatbot.
- Expanded chatbot.
- Full-screen chatbot.
- Responsive mobile layouts.

The designs should be consistent across all pages.

Before implementing a page in React, inspect its approved Stitch design.

Do not independently redesign an approved screen unless there is a technical or usability reason.

## 3.2 Antigravity – Development environment

Use Antigravity as the primary coding and implementation environment.

Responsibilities:

- Inspect project files.
- Create specifications.
- Implement React components.
- Implement Django applications.
- Configure dependencies.
- Build RAG functionality.
- Run terminal commands.
- Execute tests.
- Debug errors.
- Review implementation.
- Update documentation.

Antigravity must not assume that a feature is complete simply because code has been generated.

Verify it through actual execution and tests.

## 3.3 GitHub – Version control

Use GitHub to maintain the complete project.

Create a repository named:

CHATVOCATE

Recommended branches:

- main – stable application.
- develop – integration branch.
- feature/frontend – frontend development.
- feature/backend – backend development.
- feature/rag – RAG implementation.
- feature/auth – authentication.

Use meaningful commit messages.

Examples:

- Initial project setup.
- Implement landing page.
- Add authentication APIs.
- Implement ChromaDB integration.
- Add IPC document retrieval.
- Connect chatbot frontend.
- Fix conversation history.
- Complete integration testing.

Do not commit API keys, passwords, database credentials, or private environment files.

## 3.4 Engineering skills and specification-driven development

Follow a disciplined engineering workflow inspired by the Matt Pocock Skills repository:

https://github.com/mattpocock/skills

Use the relevant engineering practices for:

- Clarifying requirements.
- Creating specifications.
- Breaking work into tickets.
- Planning implementation.
- Testing.
- Diagnosing bugs.
- Reviewing code.
- Improving architecture.

If the skills are available in the development agent, use their documented installation and invocation methods.

Do not assume a skill is installed simply because it exists in a GitHub repository.

---

# 4. UI/UX DESIGN SYSTEM

Before writing frontend code, establish the complete visual design system.

## 4.1 Design direction

Create a premium legal-tech SaaS website.

The design should communicate:

- Trust.
- Professionalism.
- Intelligence.
- Simplicity.
- Legal authority.
- Accessibility.

Avoid generic AI dashboard designs.

The website should look like a professionally designed legal technology product.

## 4.2 Color palette

Use the following initial color system:

Primary Navy: #101C30

Secondary Navy: #17263D

Accent Gold: #C9A96E

Background: #F5F7FA

White: #FFFFFF

Primary Text: #17263D

Secondary Text: #64748B

Border: #E2E8F0

Success: #16A34A

Error: #DC2626

Maintain consistent contrast and readability.

## 4.3 Typography

Use:

- Inter for general interface typography.
- Manrope as an alternative for headings.

Use consistent typography scales.

Maintain readable font sizes, line heights, and spacing.

## 4.4 Components

Create reusable design components:

- Navbar.
- Footer.
- PrimaryButton.
- SecondaryButton.
- InputField.
- PasswordField.
- FeatureCard.
- SectionHeading.
- ChatbotButton.
- ChatbotWindow.
- ChatMessage.
- ChatInput.
- LoadingIndicator.
- SourceReference.
- AlertMessage.
- Modal.
- ResponsiveNavigation.

Avoid repeating the same markup and styling across multiple pages.

## 4.5 Responsive design

Support:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

The navbar must adapt to mobile screens.

The floating chatbot must not cover important mobile navigation or content.

The chatbot should occupy a suitable full-screen or near-full-screen layout on small devices.

---

# 5. APPLICATION PAGES AND FEATURES

Implement the following pages.

## 5.1 Home page

Route: /

The homepage is the main introduction to Chatvocate.

### Navbar

Create a navigation bar with:

- Chatvocate logo.
- Home.
- About.
- Contact.
- Login.
- Get Started.

Requirements:

- Sticky navigation.
- Responsive mobile navigation.
- Smooth hover effects.
- Clear active navigation state.
- Consistent design.

When authenticated, replace Login and Signup actions with suitable account navigation.

### Hero section

Main heading:

"Understand the Law. Ask with Confidence."

Supporting description:

"Explore the Indian Penal Code with an AI-powered legal assistant that helps you understand legal sections, terminology, and provisions through intelligent document-based retrieval."

Buttons:

- Start Exploring.
- Learn More.

Use an elegant legal-themed visual illustration.

Avoid excessive animations.

### Features section

Display four feature cards:

1. AI-Powered Legal Assistance.
2. IPC Section Search.
3. Context-Aware Answers.
4. Source-Based Responses.

Each card should contain an icon, title, and short description.

### How It Works section

Explain the workflow:

1. Ask a question.
2. Retrieve relevant IPC sections.
3. Generate an answer using AI.
4. Display the answer with references.

### About section

Introduce Chatvocate.

Explain its purpose and the technology behind it.

### Call-to-action section

Heading:

"Start Exploring the Indian Penal Code."

Button:

"Try Chatvocate."

### Footer

Include:

- Chatvocate logo.
- Short description.
- Quick links.
- About.
- Contact.
- Privacy Policy.
- Terms of Use.
- Legal disclaimer.
- Copyright information.

## 5.2 About page

Route: /about

Include:

- Project introduction.
- Project mission.
- Problem statement.
- Proposed solution.
- Main features.
- RAG technology explanation.
- Technology stack.
- Limitations.
- Legal disclaimer.

Explain RAG using a simple workflow diagram.

Do not claim that Chatvocate provides professional legal representation.

## 5.3 Contact page

Route: /contact

Create a professional contact page.

Form fields:

- Full name.
- Email.
- Subject.
- Message.

Features:

- Input validation.
- Required field validation.
- Email format validation.
- Loading state.
- Success message.
- Error handling.

Connect the form to a Django API.

Store submissions in the database.

## 5.4 Signup page

Route: /signup

Fields:

- Full name.
- Email address.
- Password.
- Confirm password.

Requirements:

- Password visibility toggle.
- Password validation.
- Email validation.
- Required field validation.
- Terms acceptance.
- Loading state.
- Success and error messages.

After successful registration, redirect the user to the login page or authenticate them according to the selected authentication flow.

## 5.5 Login page

Route: /login

Fields:

- Email.
- Password.

Features:

- Show/hide password.
- Remember-me option if supported by the session design.
- Forgot password entry point.
- Login validation.
- JWT authentication.
- Loading state.
- Error messages.

After successful login, redirect the user to the appropriate application page.

## 5.6 Floating chatbot

This is one of the most important UI features.

The chatbot must be available throughout the public website.

### Closed state

Display a circular chatbot icon fixed at the bottom-right corner.

Requirements:

- Fixed positioning.
- Attractive AI chat icon.
- Subtle hover effect.
- Accessible tooltip.
- Responsive placement.

### Expanded state

When the user clicks the chatbot icon, open a floating chat panel.

The panel should contain:

Header:
- Chatvocate AI Assistant.
- Online/availability indicator, only when accurate.
- Minimize button.
- Close button.

Welcome message:

"Hello! I am Chatvocate, your Indian Penal Code assistant. Ask me about IPC sections, legal terms, or legal provisions."

Suggested questions:

- What is Section 302?
- Explain the meaning of theft.
- What is the punishment for robbery?
- Explain the difference between theft and robbery.

Chat area:

- User messages aligned to the right.
- Assistant messages aligned to the left.
- Clear message spacing.
- Readable answer formatting.
- Source references.
- Loading animation.
- Error messages.

Input area:

- Text input.
- Send button.
- Enter-to-send support.
- Disabled send button when input is empty or a request is being submitted.

### Chatbot behaviour

- Clicking the icon opens the chatbot.
- Clicking minimize collapses the window.
- Clicking the icon again restores it.
- Preserve the conversation while minimizing.
- Do not clear messages unexpectedly.
- Handle API errors gracefully.
- Prevent duplicate message submission.
- Maintain scroll position appropriately.
- Display timestamps if useful.

### Authentication behaviour

Unauthenticated visitors may use the chatbot according to the project's access policy.

However, only authenticated users should be able to access persistent personal chat history.

If the user is not logged in, clearly explain that logging in is required to save conversations.

### Full-screen chatbot

Provide an option to expand the chatbot into a dedicated page.

Route: /chat

The full-screen interface should include:

- Sidebar for previous conversations.
- New conversation button.
- Main conversation area.
- Message input.
- Source references.
- Conversation title.
- Responsive mobile sidebar.

Do not make the full-screen chatbot look like a generic administrative dashboard.

---

# 6. FRONTEND DEVELOPMENT – REACT

After approving the Stitch designs, begin React implementation.

## 6.1 Project setup

Create the frontend using Vite.

Use JavaScript unless TypeScript is explicitly approved as a later change.

Install:

- React.
- React Router DOM.
- Tailwind CSS.
- Axios.
- Lucide React.

Use only dependencies that serve an actual requirement.

## 6.2 Suggested folder structure

frontend/

src/

- assets/
- components/
  - Navbar.jsx
  - Footer.jsx
  - ChatbotWidget.jsx
  - ChatMessage.jsx
  - ChatInput.jsx
  - SourceReference.jsx
  - ProtectedRoute.jsx
- pages/
  - Home.jsx
  - About.jsx
  - Contact.jsx
  - Login.jsx
  - Signup.jsx
  - Chat.jsx
- context/
  - AuthContext.jsx
- services/
  - api.js
  - authService.js
  - chatService.js
- hooks/
- utils/
- App.jsx
- main.jsx
- index.css

Do not put the complete application in App.jsx.

Keep components modular.

## 6.3 Routing

Implement routes:

/

 /about

 /contact

 /login

 /signup

 /chat

Protect routes that require authentication.

Ensure the floating chatbot can appear on the intended public pages without being duplicated.

## 6.4 API integration

Create one centralized Axios configuration.

Configure:

- Base API URL.
- Request interceptors where appropriate.
- Authentication handling.
- Error handling.
- Response handling.

Do not hardcode production URLs.

Use environment variables.

## 6.5 Frontend testing

Test:

- Navigation.
- Page rendering.
- Responsive layout.
- Login form.
- Signup form.
- Chatbot open/close behaviour.
- Message submission.
- API loading states.
- Error states.
- Authentication redirects.

Do not proceed to complete backend integration until the main frontend screens work correctly.

---

# 7. BACKEND DEVELOPMENT – DJANGO

Build the backend using Django and Django REST Framework.

## 7.1 Backend setup

Create a Django project named:

chatvocate_backend

Use separate Django applications:

- accounts
- chatbot
- ipc
- contact

Create a separate Python package:

rag

Keep application responsibilities clear.

## 7.2 Suggested backend structure

backend/

- config/
  - settings.py
  - urls.py
  - asgi.py
  - wsgi.py

- accounts/
  - models.py
  - serializers.py
  - views.py
  - urls.py

- chatbot/
  - models.py
  - serializers.py
  - views.py
  - urls.py

- ipc/
  - models.py
  - serializers.py
  - views.py
  - urls.py

- contact/
  - models.py
  - serializers.py
  - views.py
  - urls.py

- rag/
  - document_loader.py
  - text_splitter.py
  - embeddings.py
  - vector_store.py
  - retriever.py
  - rag_pipeline.py
  - prompts.py

- manage.py
- requirements.txt
- .env.example

## 7.3 Database configuration

Use SQLite during initial development.

Prepare the configuration for PostgreSQL deployment.

Do not mix vector storage responsibilities with ordinary relational database responsibilities.

Django's relational database will store:

- User accounts.
- Conversations.
- Messages.
- IPC section metadata, if required.
- Contact submissions.

ChromaDB will store vector embeddings and associated document metadata.

## 7.4 Database models

Implement the following models.

### User

Use Django's appropriate authentication model.

Store:

- User ID.
- Name.
- Email.
- Password hash.
- Created date.

Use Django's password hashing.

Never store plaintext passwords.

### Conversation

Fields:

- ID.
- User.
- Title.
- Created at.
- Updated at.

A user must only be able to access their own conversations.

### Message

Fields:

- ID.
- Conversation.
- Role.
- Content.
- Created at.
- Retrieved source metadata where appropriate.

Roles:

- user
- assistant

Maintain the chronological order of messages.

### IPCSection

Where useful, store:

- Section number.
- Section title.
- Description.
- Document reference.
- Source metadata.

Avoid creating an unnecessary duplicate of the entire vector database in relational storage.

### ContactMessage

Fields:

- Name.
- Email.
- Subject.
- Message.
- Created at.

## 7.5 Authentication

Use Django REST Framework and JWT authentication through djangorestframework-simplejwt.

Implement:

- Registration.
- Login.
- Token refresh.
- Logout/token invalidation according to the chosen token strategy.
- Profile retrieval.
- Authentication permissions.

Protect private endpoints.

Configure CORS for the React development origin.

Use secure cookie and token practices appropriate to the chosen deployment architecture.

---

# 8. RAG IMPLEMENTATION – CORE AI FUNCTIONALITY

This is the most important technical phase.

Implement a genuine RAG pipeline.

Do not use a simple hardcoded response system as the final chatbot.

## 8.1 Document source

Use the actual IPC PDF supplied for the assignment.

Do not invent document contents.

Check whether the PDF is text-based or scanned.

If it is scanned, identify the need for OCR.

Validate the extracted text before indexing.

## 8.2 Document ingestion

Implement:

document_loader.py

Responsibilities:

- Load the PDF.
- Extract text.
- Identify document pages.
- Preserve section headings where possible.
- Handle extraction errors.
- Validate extracted content.

Maintain source metadata such as:

- Document name.
- Page number.
- Section number.
- Text chunk identifier.

## 8.3 Text splitting

Implement:

text_splitter.py

Divide extracted content into manageable chunks.

Requirements:

- Use appropriate chunk size.
- Use overlapping chunks.
- Avoid breaking legal section headings unnecessarily.
- Preserve section metadata.
- Maintain page references.

Do not choose chunk size without testing retrieval quality.

Document the chosen chunking strategy.

## 8.4 Embeddings

Implement:

embeddings.py

Use an appropriate embedding model supported by the selected provider.

Requirements:

- Convert chunks into embeddings.
- Use the same compatible embedding model for document indexing and query retrieval.
- Handle API failures.
- Avoid regenerating all embeddings unnecessarily.
- Support re-indexing when the source document changes.

Never expose the embedding API key in the frontend.

## 8.5 ChromaDB

Implement:

vector_store.py

Responsibilities:

- Initialize ChromaDB.
- Create or load the collection.
- Insert document chunks.
- Store metadata.
- Search similar vectors.
- Retrieve matching chunks.
- Support persistent storage.
- Avoid accidental duplicate indexing.

Use stable document and chunk IDs.

Do not create a new vector collection on every user request.

## 8.6 Retriever

Implement:

retriever.py

Responsibilities:

- Receive a user question.
- Generate its embedding.
- Search the ChromaDB collection.
- Retrieve relevant chunks.
- Return text and metadata.
- Apply relevance thresholds where appropriate.
- Handle empty retrieval results.

The retrieval stage must be independently testable.

## 8.7 RAG pipeline

Implement:

rag_pipeline.py

The pipeline should perform:

1. Receive user question.
2. Validate input.
3. Retrieve relevant IPC passages.
4. Evaluate whether sufficient relevant context exists.
5. Prepare the LLM prompt.
6. Include the retrieved passages.
7. Include limited relevant conversation history.
8. Generate the answer.
9. Return the answer and sources.
10. Save the conversation and response.

Use a structured output format.

Example response:

{
  "answer": "The retrieved document describes the relevant IPC provision...",
  "sources": [
    {
      "section": "302",
      "page": 120,
      "document": "ipc_reference.pdf"
    }
  ],
  "conversation_id": 1
}

The example is a response schema, not actual legal content.

## 8.8 LLM prompt engineering

Create prompts.py.

The system prompt must enforce:

- Act as an educational IPC document assistant.
- Answer using retrieved document context.
- Do not invent legal sections.
- Do not fabricate punishments.
- Distinguish source text from general explanation.
- Explain difficult legal terms in understandable language.
- Include source references.
- Admit when the retrieved document does not contain the requested information.
- Avoid giving personalized legal advice.
- Respect the distinction between historical IPC material and current law.

Do not instruct the LLM to pretend that unsupported information is verified.

## 8.9 Conversation memory

Implement contextual memory using standard Python logic and database persistence.

The assistant should understand follow-up questions.

Example:

User: Explain Section 302.

A: Provides an answer based on retrieved context.

User: What is its punishment?

A: Understands that "its" refers to the section discussed previously, retrieves the relevant context, and answers based on the document.

Requirements:

- Store messages in the database.
- Load recent conversation messages.
- Maintain conversation ownership.
- Limit history to an appropriate context window.
- Avoid mixing different users' conversations.
- Allow users to create new conversations.
- Allow users to reopen old conversations.

Do not rely solely on a Python global dictionary for production memory.

---

# 9. API DEVELOPMENT AND INTEGRATION

Implement REST APIs using Django REST Framework.

Suggested endpoints:

Authentication:

POST /api/auth/signup/

POST /api/auth/login/

POST /api/auth/logout/

POST /api/auth/token/refresh/

GET /api/auth/profile/

Chat:

POST /api/chat/

GET /api/chat/history/

GET /api/chat/history/{id}/

DELETE /api/chat/history/{id}/

IPC:

GET /api/ipc/sections/

GET /api/ipc/sections/{id}/

Contact:

POST /api/contact/

Define request and response serializers.

Validate all incoming data.

Implement appropriate HTTP status codes.

Handle:

- Invalid requests.
- Unauthorized requests.
- Missing resources.
- Empty messages.
- API provider errors.
- Retrieval failures.
- Database errors.
- Rate limits.

## Chat API example

Request:

{
  "conversation_id": 1,
  "message": "What is Section 302?"
}

Response:

{
  "conversation_id": 1,
  "answer": "Answer generated using retrieved IPC document context.",
  "sources": [
    {
      "section": "302",
      "page": 120
    }
  ]
}

Ensure the conversation belongs to the authenticated user before retrieving or updating it.

---

# 10. CONNECT FRONTEND AND BACKEND

After individual frontend and backend testing, integrate the application.

The frontend chatbot should:

1. Accept a user message.
2. Display the user message immediately.
3. Send the request to Django.
4. Display a loading indicator.
5. Receive the RAG response.
6. Display the assistant response.
7. Display retrieved source references.
8. Update conversation history.

Maintain proper error handling.

If the backend is unavailable, show a meaningful message.

Do not silently display fabricated AI responses.

Ensure the floating chatbot and full-screen chatbot use the same backend chat service.

Avoid implementing two independent chat systems.

---

# 11. TESTING AND QUALITY ASSURANCE

Testing is mandatory.

Do not mark a phase complete without verifying its functionality.

## Frontend tests

Test:

- Landing page rendering.
- Navbar navigation.
- Footer links.
- Login validation.
- Signup validation.
- Chatbot opening and closing.
- Message display.
- API integration.
- Responsive layout.

## Backend tests

Test:

- Registration.
- Login.
- JWT authentication.
- User permissions.
- Conversation creation.
- Message storage.
- Conversation ownership.
- Contact form submission.
- API error handling.

## RAG tests

Test:

- PDF loading.
- Text extraction.
- Chunk creation.
- Metadata preservation.
- Embedding generation.
- ChromaDB indexing.
- Similarity retrieval.
- Relevant answers.
- Unsupported questions.
- Source references.
- Follow-up questions.
- Conversation isolation.

## Example evaluation questions

Use questions such as:

1. What does Section 302 describe in the supplied IPC document?
2. Explain the meaning of theft.
3. What does the supplied document say about robbery?
4. Explain the difference between two relevant provisions.
5. What is the meaning of a legal term in the document?
6. Ask something unrelated to IPC and verify that the assistant does not invent an IPC answer.
7. Ask a follow-up question using "it" or "that section" and verify conversation context.

Compare the retrieved passages with the actual source document.

Measure retrieval relevance and answer faithfulness, not merely whether the LLM produces fluent language.

---

# 12. SECURITY AND PERFORMANCE

Implement basic production-minded security.

Requirements:

- Store secrets in environment variables.
- Use .env.example without real credentials.
- Configure CORS properly.
- Protect authenticated APIs.
- Validate inputs.
- Prevent users from reading other users' chat history.
- Apply request-size limits.
- Apply suitable API rate limiting.
- Avoid exposing internal errors to users.
- Avoid logging sensitive information.
- Use safe Markdown rendering in chatbot responses.
- Do not execute generated HTML from LLM responses.
- Keep persistent ChromaDB data outside temporary directories.

Performance considerations:

- Reuse the ChromaDB collection.
- Avoid unnecessary embedding generation.
- Load only relevant conversation history.
- Paginate conversation history.
- Use efficient database queries.
- Display loading indicators.
- Avoid unnecessary React re-renders.

---

# 13. DOCUMENTATION

Maintain project documentation throughout development.

Create:

PROJECT_SPEC.md

Contains the complete functional and technical requirements.

ARCHITECTURE.md

Contains the system architecture and component responsibilities.

TASKS.md

Contains the phased development checklist.

API_DOCUMENTATION.md

Contains API endpoints, request schemas, response schemas and authentication requirements.

RAG_PIPELINE.md

Explains document ingestion, chunking, embeddings, vector retrieval and answer generation.

UI_UX_GUIDELINES.md

Contains the approved design system and page specifications.

README.md

Contains:

- Project introduction.
- Features.
- Technology stack.
- Prerequisites.
- Installation instructions.
- Frontend setup.
- Backend setup.
- Environment configuration.
- Running the application.
- RAG indexing instructions.
- Testing instructions.

---

# 14. PHASE-BY-PHASE IMPLEMENTATION PLAN

Follow the phases in this exact sequence.

Do not skip phases.

Each phase must have a completion summary and verification process.

## PHASE 0 – PROJECT DISCOVERY AND REQUIREMENT ANALYSIS

Objective:

Understand the assignment and establish the project foundation.

Tasks:

1. Inspect the existing workspace.
2. Identify existing files and dependencies.
3. Understand the Chatvocate assignment.
4. Confirm the actual IPC PDF source.
5. Identify the frontend requirements.
6. Identify the backend requirements.
7. Identify the RAG requirements.
8. Identify missing information.
9. Establish the technology stack.
10. Create PROJECT_SPEC.md.
11. Create ARCHITECTURE.md.
12. Create TASKS.md.
13. Create GLOSSARY.md.

Deliverables:

- Complete project specification.
- Architecture overview.
- Technology decisions.
- Initial implementation checklist.

Acceptance criteria:

The project requirements must be documented and understandable before coding begins.

STOP AND REPORT THE RESULTS.

Do not start implementation until the project foundation is established.

## PHASE 1 – UI/UX DESIGN USING GOOGLE STITCH

Objective:

Design the entire application.

Tasks:

1. Establish the design system.
2. Generate the home page.
3. Generate the about page.
4. Generate the contact page.
5. Generate the login page.
6. Generate the signup page.
7. Generate the chatbot closed state.
8. Generate the chatbot expanded state.
9. Generate the full-screen chatbot.
10. Generate responsive mobile layouts.
11. Review visual consistency.
12. Review navigation and interactions.
13. Finalize the approved designs.
14. Document the design system.

Deliverables:

- Approved page designs.
- Reusable component specifications.
- Responsive layouts.
- Chatbot interaction specifications.

Acceptance criteria:

All required screens must have an approved design.

STOP AND WAIT FOR DESIGN APPROVAL.

Do not assume that a design is approved merely because it has been generated.

## PHASE 2 – GITHUB AND PROJECT INITIALIZATION

Objective:

Create the development environment.

Tasks:

1. Create the CHATVOCATE GitHub repository.
2. Clone or initialize the repository.
3. Configure the main and development branches.
4. Create the frontend directory.
5. Create the backend directory.
6. Initialize React with Vite.
7. Initialize Django.
8. Configure Python virtual environment.
9. Create requirements.txt.
10. Configure .gitignore.
11. Create .env.example.
12. Write initial README.md.
13. Verify frontend and backend startup.

Deliverables:

- Initialized GitHub repository.
- Working React application.
- Working Django application.
- Documented development commands.

Acceptance criteria:

Both development servers must start successfully.

## PHASE 3 – FRONTEND IMPLEMENTATION

Objective:

Implement the approved Stitch designs.

Tasks:

1. Configure Tailwind CSS.
2. Configure React Router.
3. Build reusable UI components.
4. Implement Navbar.
5. Implement Footer.
6. Implement Home page.
7. Implement About page.
8. Implement Contact page.
9. Implement Login page.
10. Implement Signup page.
11. Implement floating chatbot.
12. Implement expanded chatbot.
13. Implement full-screen chatbot layout.
14. Implement responsive navigation.
15. Implement loading and error states.
16. Test all page navigation.

Use temporary local data only where necessary.

Do not pretend that backend features are working before integration.

Deliverables:

- Complete responsive frontend.
- Reusable components.
- Functional page navigation.
- Chatbot interaction UI.

Acceptance criteria:

All approved screens must render correctly and respond to their intended UI interactions.

## PHASE 4 – DJANGO BACKEND IMPLEMENTATION

Objective:

Develop the application's backend.

Tasks:

1. Configure Django settings.
2. Configure Django REST Framework.
3. Configure the relational database.
4. Create accounts application.
5. Create chatbot application.
6. Create IPC application.
7. Create contact application.
8. Create database models.
9. Create serializers.
10. Create views.
11. Create URL configurations.
12. Implement JWT authentication.
13. Configure permissions.
14. Configure CORS.
15. Implement contact API.
16. Implement conversation APIs.
17. Test all endpoints.

Deliverables:

- Functional Django REST API.
- Authentication.
- Database models.
- Conversation management.
- Contact form backend.

Acceptance criteria:

All required endpoints must pass API tests.

## PHASE 5 – DOCUMENT PROCESSING

Objective:

Prepare the supplied IPC PDF for retrieval.

Tasks:

1. Inspect the PDF.
2. Determine whether OCR is necessary.
3. Extract document text.
4. Preserve page information.
5. Identify section headings.
6. Clean extracted text.
7. Split text into chunks.
8. Preserve metadata.
9. Validate the extracted document.
10. Save the processing logic.

Deliverables:

- Document loader.
- Text processing pipeline.
- Chunking implementation.
- Document metadata.

Acceptance criteria:

Extracted text must be sufficiently accurate and traceable to the original PDF.

## PHASE 6 – CHROMADB AND EMBEDDINGS

Objective:

Create the vector retrieval system.

Tasks:

1. Select an embedding model.
2. Configure embedding generation.
3. Initialize ChromaDB.
4. Create the document collection.
5. Generate embeddings.
6. Insert chunks into ChromaDB.
7. Store metadata.
8. Implement persistent storage.
9. Implement similarity search.
10. Implement document re-indexing.
11. Test retrieval results.

Deliverables:

- Embedding module.
- ChromaDB vector store.
- Retrieval module.
- Indexed IPC knowledge base.

Acceptance criteria:

The application must retrieve relevant document passages for test questions.

## PHASE 7 – RAG AND LLM INTEGRATION

Objective:

Implement the complete AI response pipeline.

Tasks:

1. Configure the LLM provider.
2. Store API credentials securely.
3. Create the legal assistant system prompt.
4. Implement retrieval.
5. Implement context construction.
6. Implement LLM response generation.
7. Implement source references.
8. Implement relevance checks.
9. Implement unsupported-question handling.
10. Implement conversation context.
11. Implement database-backed chat memory.
12. Test multiple IPC questions.
13. Test follow-up questions.
14. Test unrelated questions.

Deliverables:

- Complete RAG pipeline.
- Context-aware AI responses.
- Source references.
- Conversation memory.

Acceptance criteria:

Answers must be grounded in retrieved source material and must not fabricate unsupported legal information.

## PHASE 8 – FRONTEND AND BACKEND INTEGRATION

Objective:

Connect all application components.

Tasks:

1. Configure frontend API base URL.
2. Connect signup.
3. Connect login.
4. Connect JWT authentication.
5. Connect profile endpoint.
6. Connect floating chatbot.
7. Connect full-screen chatbot.
8. Connect message submission.
9. Connect conversation history.
10. Display source references.
11. Connect contact form.
12. Implement loading states.
13. Implement API error handling.
14. Test authenticated and unauthenticated flows.

Deliverables:

- Fully integrated application.
- Working authentication.
- Working chatbot.
- Persistent conversations.

Acceptance criteria:

A user must be able to register, log in, ask IPC questions and retrieve previous conversations.

## PHASE 9 – FINAL TESTING AND BUG FIXING

Objective:

Validate the complete application.

Tasks:

1. Test all pages.
2. Test all navigation.
3. Test authentication.
4. Test authorization.
5. Test chat submission.
6. Test conversation memory.
7. Test ChromaDB retrieval.
8. Test answer accuracy.
9. Test source references.
10. Test invalid requests.
11. Test API failures.
12. Test mobile responsiveness.
13. Test security controls.
14. Review performance.
15. Fix identified issues.

Deliverables:

- Testing report.
- Bug-fix report.
- Verified application.

Acceptance criteria:

No critical functional or security issues should remain.

## PHASE 10 – FINALIZATION AND DEPLOYMENT PREPARATION

Objective:

Prepare Chatvocate for demonstration and deployment.

Tasks:

1. Clean unused code.
2. Remove temporary mock data.
3. Review dependencies.
4. Verify environment variables.
5. Verify database configuration.
6. Verify ChromaDB persistence.
7. Update README.md.
8. Update API documentation.
9. Update architecture documentation.
10. Create final GitHub commits.
11. Prepare deployment configuration.
12. Prepare a project demonstration workflow.

Deliverables:

- Final source code.
- Complete GitHub repository.
- Documentation.
- Deployment-ready configuration.
- Demonstration checklist.

Acceptance criteria:

The project must be reproducible from its documentation and suitable for academic evaluation.

---

# 15. IMPORTANT IMPLEMENTATION RULES

These rules must be followed throughout the project.

### Rule 1 – Never implement everything at once

Work on one phase at a time.

### Rule 2 – Inspect before modifying

Always inspect existing code before changing files.

### Rule 3 – Maintain the approved design

Use Google Stitch as the design reference.

### Rule 4 – Maintain modular architecture

Keep frontend components, backend applications, and RAG modules separated.

### Rule 5 – Test after implementation

Never assume generated code works.

### Rule 6 – Do not use fake AI answers

The final chatbot must use the actual RAG pipeline.

### Rule 7 – Preserve source references

Every document-grounded answer should provide meaningful references whenever available.

### Rule 8 – Protect user information

Users must only access their own conversations.

### Rule 9 – Keep secrets secure

Never commit API keys or credentials.

### Rule 10 – Document decisions

Update documentation whenever architecture or implementation decisions change.

### Rule 11 – Avoid unnecessary complexity

Do not introduce microservices, message queues, Redis, Kubernetes, or additional frameworks unless a real requirement justifies them.

### Rule 12 – Maintain project continuity

Before every new phase, review completed work, current architecture, outstanding tasks, and known issues.

---

# 16. EXPECTED FINAL APPLICATION

The final Chatvocate application should provide the following experience.

A visitor opens the website.

They see a professional landing page introducing Chatvocate.

They can explore the About and Contact pages.

A chatbot icon remains visible in the bottom-right corner.

When they click the icon, the chatbot opens.

They can ask questions about the Indian Penal Code.

The backend receives the question.

The RAG system searches the IPC PDF through ChromaDB.

Relevant passages are retrieved.

The LLM generates an understandable response using the retrieved information.

The chatbot displays the answer with source references.

Users can register and log in to save their conversations.

Authenticated users can return later and continue previous conversations.

The application should feel like a complete legal-tech product, not merely a basic college chatbot demonstration.

---

# 17. FIRST ACTION – START WITH PHASE 0

IMPORTANT: Do not immediately start coding.

Your first task is to execute PHASE 0 only.

Perform the following:

1. Inspect the current workspace.
2. Identify whether the repository already exists.
3. Identify whether the IPC PDF is available.
4. Analyze the project requirements.
5. Establish the technical architecture.
6. Identify potential implementation challenges.
7. Create PROJECT_SPEC.md.
8. Create ARCHITECTURE.md.
9. Create TASKS.md.
10. Create GLOSSARY.md.

After completing Phase 0, provide:

- Project understanding.
- Architecture explanation.
- Recommended dependencies.
- Folder structure.
- Database design.
- API plan.
- RAG workflow.
- Development risks.
- Phase-by-phase task list.

Then STOP and wait for my approval before starting Phase 1.

## FINAL INSTRUCTION

Treat CHATVOCATE as a real software engineering project.

Your responsibility is not just to generate code. Your responsibility is to help design, develop, test, document, and deliver a complete working application.

Maintain technical consistency across all phases.

Follow the approved requirements.

Explain implementation decisions.

Do not skip testing.

Do not silently change the technology stack.

Do not claim that a feature works without verifying it.

**Start with Phase 0: Project Discovery and Requirement Analysis.**
