import api from './api';

export async function submitContactMessage({
  name,
  email,
  subject,
  message,
  website = '',
}) {
  const response = await api.post(
    '/contact/',
    {
      name,
      email,
      subject,
      message,
      website,
    },
    { _skipAuth: true }
  );
  return response.data;
}

function firstMessage(value) {
  if (Array.isArray(value)) {
    return value.find((item) => typeof item === 'string' && item.trim()) || '';
  }
  if (typeof value === 'string') {
    return value;
  }
  return '';
}

export function extractContactErrors(error) {
  if (!error?.response) {
    return {
      fieldErrors: {},
      formError: 'UNABLE TO REACH SERVER. PLEASE CHECK YOUR CONNECTION AND TRY AGAIN.',
    };
  }

  const { status, data, headers } = error.response;

  if (status === 429) {
    const rawRetryAfter = data?.retry_after ?? headers?.['retry-after'] ?? 60;
    const retryAfterSeconds = Number.isFinite(Number(rawRetryAfter))
      ? Math.max(1, Number(rawRetryAfter))
      : 60;
    const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));
    const unit = minutes === 1 ? 'MINUTE' : 'MINUTES';
    return {
      fieldErrors: {},
      formError: `TOO MANY MESSAGES SENT. PLEASE WAIT ${minutes} ${unit} BEFORE TRYING AGAIN.`,
    };
  }

  const fieldErrors = {};
  let formError = '';

  if (data && typeof data === 'object') {
    const fieldMap = {
      name: 'fullName',
      email: 'email',
      subject: 'subject',
      message: 'message',
    };

    Object.entries(fieldMap).forEach(([apiKey, formKey]) => {
      const msg = firstMessage(data[apiKey]);
      if (msg) {
        fieldErrors[formKey] = msg.toUpperCase();
      }
    });

    const generalMsg = firstMessage(data.detail) || firstMessage(data.non_field_errors);
    if (generalMsg) {
      formError = generalMsg.toUpperCase();
    }
  }

  if (!formError && Object.keys(fieldErrors).length === 0) {
    formError = 'UNABLE TO SEND MESSAGE RIGHT NOW. PLEASE TRY AGAIN.';
  }

  return { fieldErrors, formError };
}
