import api from './api';

export async function loginRequest({ email, password }) {
  const response = await api.post(
    '/auth/login/',
    { email, password },
    { _skipAuth: true }
  );
  return response.data;
}

export async function signupRequest({ fullName, email, password, confirmPassword }) {
  const response = await api.post(
    '/auth/signup/',
    {
      full_name: fullName,
      email,
      password,
      confirm_password: confirmPassword,
    },
    { _skipAuth: true }
  );
  return response.data;
}

export async function logoutRequest(refresh) {
  const response = await api.post('/auth/logout/', { refresh });
  return response.data;
}

export async function getProfileRequest() {
  const response = await api.get('/auth/profile/');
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

export function extractAuthErrors(error, fallbackMessage) {
  if (!error?.response) {
    return {
      fieldErrors: {},
      formError: 'UNABLE TO REACH SERVER. PLEASE CHECK YOUR CONNECTION AND TRY AGAIN.',
    };
  }

  const { status, data } = error.response;

  if (status === 429) {
    const retryAfter = Number(data?.retry_after || error.response.headers?.['retry-after'] || 60);
    const minutes = Math.max(1, Math.ceil(retryAfter / 60));
    return {
      fieldErrors: {},
      formError: `TOO MANY ATTEMPTS. PLEASE WAIT ${minutes} ${
        minutes === 1 ? 'MINUTE' : 'MINUTES'
      } AND TRY AGAIN.`,
    };
  }

  const fieldErrors = {};
  let formError = '';

  if (data && typeof data === 'object') {
    const fieldMap = {
      full_name: 'fullName',
      email: 'email',
      password: 'password',
      confirm_password: 'confirmPassword',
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
    formError = fallbackMessage;
  }

  return { fieldErrors, formError };
}
