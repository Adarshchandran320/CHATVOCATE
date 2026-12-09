import api from './api';

export function formatSourceLabel(source) {
  if (!source) return '';
  if (typeof source === 'string') return source;
  if (typeof source === 'object') {
    const sectionPart = source.section ? `SEC. ${source.section}` : '';
    const pagePart =
      source.page !== undefined && source.page !== null && source.page !== ''
        ? `PAGE ${source.page}`
        : '';
    const docPart = source.document || 'ipc.pdf';
    return [sectionPart, pagePart, docPart].filter(Boolean).join(' · ');
  }
  return String(source);
}

export function formatConversationDate(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function normalizeMessage(msg, index) {
  return {
    id: msg.id ?? `msg-${index}`,
    role: msg.role,
    content: msg.content ?? '',
    sources: Array.isArray(msg.sources) ? msg.sources : [],
    createdAt: msg.created_at || null,
  };
}

function normalizeConversationSummary(conv) {
  const title = conv.title || 'New Conversation';
  return {
    id: conv.id,
    title,
    headerTitle: title.toUpperCase(),
    date: formatConversationDate(conv.updated_at || conv.created_at),
    createdAt: conv.created_at || null,
    updatedAt: conv.updated_at || null,
  };
}

export async function sendChatMessage({ message, conversationId = null, history = [] }) {
  const payload = { message };

  if (conversationId !== null && conversationId !== undefined) {
    payload.conversation_id = conversationId;
  } else if (Array.isArray(history) && history.length > 0) {
    payload.history = history
      .filter((item) => item && (item.role === 'user' || item.role === 'assistant'))
      .slice(-6)
      .map((item) => ({
        role: item.role,
        content: Array.isArray(item.content)
          ? item.content.join('\n\n')
          : String(item.content ?? ''),
      }));
  }

  const response = await api.post('/chat/', payload);
  const data = response.data || {};
  return {
    answer: data.answer || '',
    sources: Array.isArray(data.sources) ? data.sources : [],
    conversationId: data.conversation_id ?? null,
  };
}

export async function fetchHistory() {
  const response = await api.get('/chat/history/');
  const data = response.data;
  const items = Array.isArray(data) ? data : data?.results || [];
  return items.map(normalizeConversationSummary);
}

export async function fetchConversation(conversationId) {
  const response = await api.get(`/chat/history/${conversationId}/`);
  const data = response.data || {};
  const summary = normalizeConversationSummary(data);
  return {
    ...summary,
    messages: Array.isArray(data.messages) ? data.messages.map(normalizeMessage) : [],
  };
}

export async function deleteConversation(conversationId) {
  await api.delete(`/chat/history/${conversationId}/`);
}

export function parseChatError(error) {
  if (!error?.response) {
    return {
      type: 'network',
      message:
        'Unable to reach the assistant right now. Please check your connection and try again.',
    };
  }

  const { status, data, headers } = error.response;

  if (status === 429) {
    const rawRetryAfter = data?.retry_after ?? headers?.['retry-after'] ?? 60;
    const retryAfterSeconds = Number.isFinite(Number(rawRetryAfter))
      ? Math.max(1, Number(rawRetryAfter))
      : 60;
    const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));
    const unit = minutes === 1 ? 'minute' : 'minutes';
    return {
      type: 'rate_limit',
      status: 429,
      retryAfterSeconds,
      minutes,
      message: `You've reached the guest limit. Please wait ${minutes} ${unit} or log in to continue.`,
    };
  }

  if (status >= 500) {
    return {
      type: 'server',
      status,
      message:
        'Something went wrong on our end while retrieving IPC sections. Please try again.',
    };
  }

  return {
    type: 'client',
    status,
    message:
      (typeof data?.detail === 'string' && data.detail) ||
      'Unable to process your request right now. Please try again.',
  };
}
