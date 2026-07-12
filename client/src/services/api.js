import axios from 'axios';
import { getSessionId } from '../utils/session';

const client = axios.create({
  baseURL: '/api',
  timeout: 35000,
  headers: { 'Content-Type': 'application/json' },
});

// Inject sessionId into every request automatically
client.interceptors.request.use((config) => {
  const sessionId = getSessionId();

  if (config.method === 'get' || config.method === 'delete') {
    config.params = { ...config.params, sessionId };
  } else {
    config.data = { ...config.data, sessionId };
  }

  return config;
});

// Unwrap the response envelope — return data.data or throw a useful error
client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      'Something went wrong. Please try again.';

    return Promise.reject(new Error(message));
  }
);

export async function sendMessage(conversationId, message) {
  return client.post('/chat', { conversationId, message });
}

export async function createChat() {
  return client.post('/new-chat');
}

export async function getConversations(search = '') {
  const params = search ? { search } : {};
  return client.get('/conversations', { params });
}

export async function getConversation(id) {
  return client.get(`/conversations/${id}`);
}

export async function renameConversation(id, title) {
  return client.patch(`/conversations/${id}`, { title });
}

export async function deleteConversation(id) {
  return client.delete(`/conversations/${id}`);
}
