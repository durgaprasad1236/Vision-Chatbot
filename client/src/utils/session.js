const SESSION_KEY = 'chatbot_session_id';

function generateUUID() {
  return crypto.randomUUID();
}

export function getSessionId() {
  let sessionId = localStorage.getItem(SESSION_KEY);

  if (!sessionId) {
    sessionId = generateUUID();
    localStorage.setItem(SESSION_KEY, sessionId);
  }

  return sessionId;
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}
