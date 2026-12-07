import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ChatInput from '../components/ChatInput';
import ChatMessage from '../components/ChatMessage';
import LoadingIndicator from '../components/LoadingIndicator';
import { useAuth } from '../context/useAuth';
import {
  INITIAL_CONVERSATIONS,
  SUGGESTED_PROMPTS,
  WELCOME_MESSAGE,
  createMockId,
  getMockLegalReply,
} from '../mocks/chatMock';

export default function ChatPage() {
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS);
  const [activeId, setActiveId] = useState(INITIAL_CONVERSATIONS[0].id);
  const [isLoading, setIsLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const activeConversation =
    conversations.find((c) => c.id === activeId) || conversations[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeId, activeConversation?.messages?.length, isLoading]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const handleNewConversation = () => {
    const newId = createMockId('conv');
    const nextConv = {
      id: newId,
      title: 'New Conversation',
      headerTitle: 'NEW IPC INQUIRY',
      date: '07 Dec 2026',
      messages: [],
    };
    setConversations((prev) => [nextConv, ...prev]);
    setActiveId(newId);
    setDrawerOpen(false);
  };

  const handleSelectConversation = (id) => {
    setActiveId(id);
    setDrawerOpen(false);
  };

  const handleSendMessage = (queryText) => {
    const targetId = activeConversation.id;
    const userMessage = {
      id: createMockId('user'),
      role: 'user',
      content: queryText,
      sources: [],
    };

    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== targetId) return conv;
        const isFirstPrompt = conv.messages.length === 0;
        const shortTitle =
          queryText.length > 30 ? `${queryText.slice(0, 30)}...` : queryText;
        return {
          ...conv,
          title: isFirstPrompt ? shortTitle : conv.title,
          headerTitle: isFirstPrompt ? queryText.toUpperCase() : conv.headerTitle,
          messages: [...conv.messages, userMessage],
        };
      })
    );

    setIsLoading(true);
    window.setTimeout(() => {
      const reply = getMockLegalReply(queryText);
      const assistantMessage = {
        id: createMockId('assistant'),
        role: 'assistant',
        content: reply.paragraphs,
        sources: reply.sources,
      };
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === targetId
            ? { ...conv, messages: [...conv.messages, assistantMessage] }
            : conv
        )
      );
      setIsLoading(false);
    }, 650);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (isMobileDrawer = false) => (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col min-h-0">
        <div
          className={`${
            isMobileDrawer ? 'h-14 px-4' : 'h-16 px-5'
          } border-b border-primary/15 flex items-center justify-between`}
        >
          <Link
            to="/"
            className="font-headline italic text-headline-sm text-primary"
          >
            CHATVOCATE
          </Link>
          {isMobileDrawer ? (
            <button
              type="button"
              aria-label="Close history"
              onClick={() => setDrawerOpen(false)}
              className="p-1 text-primary"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          ) : (
            <span className="font-label text-label-sm uppercase text-secondary">
              IPC
            </span>
          )}
        </div>

        <div className="p-4 border-b border-primary/15">
          <button
            type="button"
            onClick={handleNewConversation}
            className="w-full inline-flex items-center justify-center gap-2 bg-transparent text-primary border border-primary/25 px-4 py-2.5 rounded-sm font-label text-label-sm lg:text-label-md uppercase hover:border-primary transition-colors duration-state-change"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>New Conversation</span>
          </button>
        </div>

        <div className="px-4 py-3">
          <span className="font-label text-label-sm uppercase text-secondary">
            PREVIOUS CONVERSATIONS
          </span>
        </div>

        <nav aria-label="Conversation History" className="flex flex-col overflow-y-auto">
          {conversations.map((conv) => {
            const isActive = conv.id === activeConversation.id;
            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => handleSelectConversation(conv.id)}
                className={`text-left border-l-2 px-4 py-3 flex flex-col gap-1 transition-colors duration-state-change ${
                  isActive
                    ? 'border-primary bg-surface-raised'
                    : 'border-transparent hover:bg-surface'
                }`}
              >
                <span
                  className={`font-label text-label-sm lg:text-label-md uppercase truncate ${
                    isActive ? 'text-primary' : 'text-secondary'
                  }`}
                >
                  {conv.title}
                </span>
                <span className="font-label text-label-sm uppercase text-secondary">
                  {conv.date}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-primary/15 flex items-center justify-between">
        <Link
          to="/about"
          className="font-label text-label-sm uppercase text-secondary hover:text-primary transition-colors duration-state-change"
        >
          About
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="font-label text-label-sm uppercase text-secondary hover:text-primary transition-colors duration-state-change"
        >
          Log Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex film-grain-subtle bg-background text-on-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 shrink-0 border-r border-primary/15 bg-background flex-col min-h-screen">
        {sidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over History Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Conversation History"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <aside className="w-72 bg-background border-r border-primary/20 min-h-screen flex flex-col">
            {sidebarContent(true)}
          </aside>
          <button
            type="button"
            aria-label="Close history overlay"
            onClick={() => setDrawerOpen(false)}
            className="flex-1 bg-background/80 cursor-default"
          />
        </div>
      )}

      {/* Main Editorial Reading Space */}
      <main className="flex-1 flex flex-col min-h-screen min-w-0">
        {/* Desktop Top Bar */}
        <header className="hidden lg:flex h-16 border-b border-primary/15 px-8 items-center justify-between gap-4">
          <h1 className="font-label text-label-lg uppercase text-primary truncate">
            {activeConversation.headerTitle}
          </h1>
          <span className="font-label text-label-sm uppercase text-secondary shrink-0">
            INDIAN PENAL CODE · SOURCE-CITED
          </span>
        </header>

        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex lg:hidden bg-background border-b border-primary/15 px-4 h-14 items-center justify-between gap-3">
          <button
            type="button"
            aria-label="Open conversation history"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
            className="p-1.5 -ml-1.5 text-primary"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h12M4 17h16" />
            </svg>
          </button>
          <h1 className="font-label text-label-sm uppercase text-primary truncate max-w-[210px]">
            {activeConversation.title}
          </h1>
          <Link
            to="/"
            className="font-label text-label-sm uppercase text-secondary hover:text-primary"
          >
            EXIT
          </Link>
        </header>

        {/* Centered Reading Column */}
        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 md:py-10">
          <div className="max-w-[720px] mx-auto flex flex-col gap-6 md:gap-8">
            {activeConversation.messages.length === 0 ? (
              <div className="flex flex-col gap-5">
                <ChatMessage
                  role="assistant"
                  content={WELCOME_MESSAGE.content}
                  showAssistantLabel
                />
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSendMessage(prompt)}
                      className="border border-primary/20 px-3 py-1.5 rounded-sm font-label text-label-sm uppercase text-primary text-left hover:border-primary transition-colors duration-state-change"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeConversation.messages.map((msg) => (
                <ChatMessage
                  key={msg.id}
                  role={msg.role}
                  content={msg.content}
                  sources={msg.sources}
                  showAssistantLabel={msg.role === 'assistant'}
                />
              ))
            )}

            {isLoading && (
              <div className="self-start">
                <LoadingIndicator bordered label="Retrieving IPC Sections" />
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Fixed Bottom Input Bar */}
        <div className="sticky bottom-0 z-20 border-t border-primary/15 bg-background px-4 md:px-8 py-3 md:py-5">
          <div className="max-w-[720px] mx-auto flex flex-col gap-2">
            <ChatInput onSubmit={handleSendMessage} disabled={isLoading} />
            <p className="font-body text-body-sm text-secondary text-center">
              Chatvocate is an educational legal information assistant, not a lawyer.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
