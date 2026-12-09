import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ChatInput from '../components/ChatInput';
import ChatMessage from '../components/ChatMessage';
import LoadingIndicator from '../components/LoadingIndicator';
import {
  SUGGESTED_PROMPTS,
  WELCOME_MESSAGE,
  createMessageId,
} from '../constants/chat';
import { useAuth } from '../context/useAuth';
import { WIDGET_CONVERSATION_KEY } from '../services/api';
import {
  deleteConversation,
  fetchConversation,
  fetchHistory,
  parseChatError,
  sendChatMessage,
} from '../services/chatService';

export default function ChatPage() {
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [activeMessages, setActiveMessages] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isLoadingThread, setIsLoadingThread] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [chatError, setChatError] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const inFlightRef = useRef(false);
  const messagesEndRef = useRef(null);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const activeConversation = conversations.find((c) => c.id === activeId) || null;
  const displayTitle = activeConversation?.title || 'New Conversation';
  const displayHeaderTitle = activeConversation?.headerTitle || 'NEW IPC INQUIRY';

  const loadConversationThread = useCallback(async (id) => {
    setIsLoadingThread(true);
    setChatError(null);
    try {
      const detail = await fetchConversation(id);
      setActiveId(detail.id);
      setActiveMessages(detail.messages);
      setConversations((prev) =>
        prev.map((c) => (c.id === detail.id ? { ...c, ...detail } : c))
      );
    } catch (err) {
      setChatError(parseChatError(err));
    } finally {
      setIsLoadingThread(false);
    }
  }, []);

  const loadHistory = useCallback(
    async ({ selectFirst = true } = {}) => {
      setIsLoadingHistory(true);
      setHistoryError('');
      try {
        const list = await fetchHistory();
        setConversations(list);
        if (selectFirst && list.length > 0) {
          await loadConversationThread(list[0].id);
        } else if (selectFirst) {
          setActiveId(null);
          setActiveMessages([]);
        }
      } catch (err) {
        setHistoryError(parseChatError(err).message);
      } finally {
        setIsLoadingHistory(false);
      }
    },
    [loadConversationThread]
  );

  useEffect(() => {
    let active = true;

    fetchHistory()
      .then(async (list) => {
        if (!active) return;
        setConversations(list);
        if (list.length > 0) {
          try {
            const detail = await fetchConversation(list[0].id);
            if (!active) return;
            setActiveId(detail.id);
            setActiveMessages(detail.messages);
            setConversations((prev) =>
              prev.map((c) => (c.id === detail.id ? { ...c, ...detail } : c))
            );
          } catch (err) {
            if (active) setChatError(parseChatError(err));
          }
        }
      })
      .catch((err) => {
        if (active) setHistoryError(parseChatError(err).message);
      })
      .finally(() => {
        if (active) setIsLoadingHistory(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeId, activeMessages.length, isSending, chatError]);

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
    if (isSending) return;
    setActiveId(null);
    setActiveMessages([]);
    setChatError(null);
    setConfirmDeleteId(null);
    setDrawerOpen(false);
  };

  const handleSelectConversation = async (id) => {
    if (isSending) return;
    setConfirmDeleteId(null);
    setDrawerOpen(false);
    await loadConversationThread(id);
  };

  const handleConfirmDelete = async (id) => {
    if (deletingId) return;
    setDeletingId(id);
    setHistoryError('');
    try {
      await deleteConversation(id);
      try {
        if (window.sessionStorage.getItem(WIDGET_CONVERSATION_KEY) === String(id)) {
          window.sessionStorage.removeItem(WIDGET_CONVERSATION_KEY);
        }
      } catch {
        // Ignore storage unavailability.
      }

      const remaining = conversations.filter((c) => c.id !== id);
      setConversations(remaining);
      setConfirmDeleteId(null);

      if (activeId === id) {
        if (remaining.length > 0) {
          await loadConversationThread(remaining[0].id);
        } else {
          setActiveId(null);
          setActiveMessages([]);
          setChatError(null);
        }
      }
    } catch (err) {
      setHistoryError(parseChatError(err).message);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSendMessage = async (queryText) => {
    if (inFlightRef.current || isSending) return false;
    inFlightRef.current = true;
    setChatError(null);

    const userMessage = {
      id: createMessageId('user'),
      role: 'user',
      content: queryText,
      sources: [],
    };

    const previousId = activeId;
    setActiveMessages((prev) => [...prev, userMessage]);
    setIsSending(true);

    try {
      const response = await sendChatMessage({
        message: queryText,
        conversationId: previousId,
      });

      const assistantMessage = {
        id: createMessageId('assistant'),
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
      };
      setActiveMessages((prev) => [...prev, assistantMessage]);

      const nextConversationId = response.conversationId ?? previousId;
      if (!previousId && nextConversationId) {
        setActiveId(nextConversationId);
      }

      // Sync sidebar list & backend-generated title.
      try {
        const updatedList = await fetchHistory();
        setConversations(updatedList);
      } catch {
        // Non-blocking: active chat already updated.
      }

      return true;
    } catch (err) {
      setActiveMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
      setChatError(parseChatError(err));
      return false;
    } finally {
      inFlightRef.current = false;
      setIsSending(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const sidebarContent = (isMobileDrawer = false) => (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col min-h-0 flex-1">
        <div
          className={`${
            isMobileDrawer ? 'h-14 px-4' : 'h-16 px-5'
          } border-b border-primary/15 flex items-center justify-between shrink-0`}
        >
          <Link to="/" className="font-headline italic text-headline-sm text-primary">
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
            <span className="font-label text-label-sm uppercase text-secondary">IPC</span>
          )}
        </div>

        <div className="p-4 border-b border-primary/15 shrink-0">
          <button
            type="button"
            onClick={handleNewConversation}
            disabled={isSending}
            className="w-full inline-flex items-center justify-center gap-2 bg-transparent text-primary border border-primary/25 px-4 py-2.5 rounded-sm font-label text-label-sm lg:text-label-md uppercase hover:border-primary transition-colors duration-state-change disabled:opacity-40"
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

        <div className="px-4 py-3 shrink-0">
          <span className="font-label text-label-sm uppercase text-secondary">
            PREVIOUS CONVERSATIONS
          </span>
        </div>

        {historyError && (
          <div className="px-4 pb-3 flex flex-col gap-2">
            <p role="alert" className="font-label text-label-sm uppercase text-error">
              {historyError}
            </p>
            <button
              type="button"
              onClick={() => loadHistory({ selectFirst: conversations.length === 0 })}
              className="self-start font-label text-label-sm uppercase text-primary border-b border-primary/40 hover:border-primary"
            >
              RETRY
            </button>
          </div>
        )}

        <nav aria-label="Conversation History" className="flex flex-col overflow-y-auto flex-1">
          {isLoadingHistory ? (
            <div className="px-4 py-4">
              <LoadingIndicator label="LOADING HISTORY" />
            </div>
          ) : conversations.length === 0 ? (
            <p className="px-4 py-3 font-body text-body-sm text-secondary">
              No saved conversations yet.
            </p>
          ) : (
            conversations.map((conv) => {
              const isActive = conv.id === activeId;
              const isConfirming = confirmDeleteId === conv.id;
              const isDeletingThis = deletingId === conv.id;

              return (
                <div
                  key={conv.id}
                  className={`border-l-2 transition-colors duration-state-change ${
                    isActive
                      ? 'border-primary bg-surface-raised'
                      : 'border-transparent hover:bg-surface'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSelectConversation(conv.id)}
                      className="flex-1 min-w-0 text-left flex flex-col gap-1"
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

                    {!isConfirming && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(conv.id)}
                        aria-label={`Delete ${conv.title}`}
                        title="Delete conversation"
                        className="p-1 text-secondary hover:text-primary transition-colors duration-state-change shrink-0"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          aria-hidden="true"
                        >
                          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
                        </svg>
                      </button>
                    )}
                  </div>

                  {isConfirming && (
                    <div className="px-4 pb-3 flex items-center gap-3">
                      <span className="font-label text-label-sm uppercase text-secondary">
                        Delete?
                      </span>
                      <button
                        type="button"
                        onClick={() => handleConfirmDelete(conv.id)}
                        disabled={isDeletingThis}
                        aria-label="Confirm delete conversation"
                        className="font-label text-label-sm uppercase text-error hover:opacity-80 disabled:opacity-40"
                      >
                        {isDeletingThis ? 'DELETING...' : 'CONFIRM'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={isDeletingThis}
                        aria-label="Cancel delete"
                        className="font-label text-label-sm uppercase text-secondary hover:text-primary"
                      >
                        CANCEL
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </nav>
      </div>

      <div className="p-4 border-t border-primary/15 flex items-center justify-between shrink-0">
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
            {displayHeaderTitle}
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
            {displayTitle}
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
            {isLoadingThread ? (
              <div className="self-start">
                <LoadingIndicator bordered label="Loading Conversation" />
              </div>
            ) : activeMessages.length === 0 ? (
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
                      disabled={isSending}
                      className="border border-primary/20 px-3 py-1.5 rounded-sm font-label text-label-sm uppercase text-primary text-left hover:border-primary transition-colors duration-state-change disabled:opacity-40"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeMessages.map((msg) => (
                <ChatMessage
                  key={msg.id}
                  role={msg.role}
                  content={msg.content}
                  sources={msg.sources}
                  showAssistantLabel={msg.role === 'assistant'}
                />
              ))
            )}

            {isSending && (
              <div className="self-start">
                <LoadingIndicator bordered label="Retrieving IPC Sections" />
              </div>
            )}

            {chatError && (
              <div
                role="alert"
                className="border border-error/40 bg-surface px-4 py-3 rounded-sm font-body text-body-md text-primary"
              >
                {chatError.message}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Fixed Bottom Input Bar */}
        <div className="sticky bottom-0 z-20 border-t border-primary/15 bg-background px-4 md:px-8 py-3 md:py-5">
          <div className="max-w-[720px] mx-auto flex flex-col gap-2">
            <ChatInput onSubmit={handleSendMessage} disabled={isSending || isLoadingThread} />
            <p className="font-body text-body-sm text-secondary text-center">
              Chatvocate is an educational legal information assistant, not a lawyer.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
