import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import {
  SUGGESTED_PROMPTS,
  WELCOME_MESSAGE,
  createMockId,
  getMockLegalReply,
} from '../mocks/chatMock';
import ChatInput from './ChatInput';
import ChatMessage from './ChatMessage';
import LoadingIndicator from './LoadingIndicator';

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const hasUserMessages = messages.some((m) => m.role === 'user');

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, isLoading]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const sendQuery = (queryText) => {
    const userMsg = {
      id: createMockId('widget-user'),
      role: 'user',
      content: queryText,
      sources: [],
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    window.setTimeout(() => {
      const reply = getMockLegalReply(queryText);
      const assistantMsg = {
        id: createMockId('widget-assistant'),
        role: 'assistant',
        content: reply.paragraphs,
        sources: reply.sources,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsLoading(false);
    }, 650);
  };

  const handleMinimize = () => {
    setIsOpen(false);
  };

  const handleClose = () => {
    setIsOpen(false);
    setIsLoading(false);
    setMessages([WELCOME_MESSAGE]);
  };

  const handleExpandToPage = () => {
    setIsOpen(false);
    navigate('/chat');
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-5 right-5 md:bottom-8 md:right-8 z-40 flex items-center gap-3 group">
        <span className="hidden md:inline-flex opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-state-change bg-background border border-primary/20 px-3 py-1.5 rounded-sm font-label text-label-sm uppercase text-primary pointer-events-none">
          ASK CHATVOCATE
        </span>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Ask Chatvocate"
          aria-expanded="false"
          className="inline-flex items-center justify-center w-12 h-12 bg-surface text-primary border border-primary/50 rounded-full hover:border-primary transition-colors duration-state-change"
        >
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            aria-hidden="true"
          >
            <path d="M4 5h16v11H8l-4 4V5z" strokeLinejoin="miter" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Chatvocate Assistant"
      className="fixed inset-0 z-50 p-2.5 bg-background film-grain flex flex-col md:inset-auto md:bottom-8 md:right-8 md:p-0 md:bg-transparent md:w-[380px] md:h-[600px] md:max-h-[calc(100vh-4rem)]"
    >
      <div className="flex-1 bg-surface border border-primary/20 rounded-sm flex flex-col justify-between overflow-hidden">
        {/* Panel Header */}
        <header className="px-4 py-3.5 md:py-3 border-b border-primary/15 bg-background flex items-center justify-between">
          <span className="font-label text-label-md uppercase text-primary tracking-widest">
            CHATVOCATE AI
          </span>
          <div className="flex items-center gap-3 text-secondary">
            <button
              type="button"
              onClick={handleExpandToPage}
              aria-label="Expand to full screen"
              title="Open full-screen chat"
              className="hover:text-primary transition-colors duration-state-change"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                aria-hidden="true"
              >
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={handleMinimize}
              aria-label="Minimize chat"
              title="Minimize"
              className="hover:text-primary transition-colors duration-state-change"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
              </svg>
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close chat"
              title="Close"
              className="hover:text-primary transition-colors duration-state-change"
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
          </div>
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              role={msg.role}
              content={msg.content}
              sources={msg.sources}
              compact
            />
          ))}

          {!hasUserMessages && !isLoading && (
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendQuery(prompt)}
                  className="border border-primary/20 px-2.5 md:px-3 py-1.5 rounded-sm font-label text-label-sm uppercase text-primary text-left hover:border-primary transition-colors duration-state-change"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {isLoading && (
            <div className="self-start">
              <LoadingIndicator bordered ariaLabel="Retrieving IPC sections" />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Guest Notice + Input + Disclaimer */}
        <div className="border-t border-primary/15 bg-background p-3 flex flex-col gap-2.5">
          {!isAuthenticated && (
            <div className="flex items-center justify-between">
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="font-label text-label-sm uppercase text-secondary hover:text-primary transition-colors duration-state-change"
              >
                LOG IN TO SAVE CONVERSATIONS.
              </Link>
            </div>
          )}

          <ChatInput onSubmit={sendQuery} disabled={isLoading} compact />

          <p className="font-body text-body-sm text-secondary text-center">
            Educational information, not legal advice.
          </p>
        </div>
      </div>
    </div>
  );
}
