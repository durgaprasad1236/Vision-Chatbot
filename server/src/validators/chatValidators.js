const AppError = require('../utils/AppError');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_TITLE_LENGTH = 100;

function validateSessionId(req, _res, next) {
  const sessionId = req.body.sessionId || req.query.sessionId;

  if (!sessionId) {
    return next(AppError.badRequest('Session ID is required.'));
  }

  if (!UUID_REGEX.test(sessionId)) {
    return next(AppError.badRequest('Invalid session ID format.'));
  }

  req.sessionId = sessionId;
  next();
}

function validateChatMessage(req, _res, next) {
  const { message, conversationId } = req.body;

  if (!conversationId) {
    return next(AppError.badRequest('Conversation ID is required.'));
  }

  if (!message || typeof message !== 'string') {
    return next(AppError.badRequest('Message is required and must be a string.'));
  }

  const trimmed = message.trim();

  if (trimmed.length === 0) {
    return next(AppError.badRequest('Message cannot be empty.'));
  }

  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    return next(
      AppError.badRequest(`Message must be under ${MAX_MESSAGE_LENGTH} characters.`)
    );
  }

  req.body.message = trimmed;
  next();
}

function validateConversationId(req, _res, next) {
  const { id } = req.params;

  if (!id) {
    return next(AppError.badRequest('Conversation ID is required.'));
  }

  next();
}

function validateRenameTitle(req, _res, next) {
  const { title } = req.body;

  if (!title || typeof title !== 'string') {
    return next(AppError.badRequest('Title is required and must be a string.'));
  }

  const trimmed = title.trim();

  if (trimmed.length === 0) {
    return next(AppError.badRequest('Title cannot be empty.'));
  }

  if (trimmed.length > MAX_TITLE_LENGTH) {
    return next(
      AppError.badRequest(`Title must be under ${MAX_TITLE_LENGTH} characters.`)
    );
  }

  req.body.title = trimmed;
  next();
}

module.exports = {
  validateSessionId,
  validateChatMessage,
  validateConversationId,
  validateRenameTitle,
};
