const { Router } = require('express');
const chatController = require('../controllers/chatController');
const { chatLimiter } = require('../middleware/rateLimiter');
const {
  validateSessionId,
  validateChatMessage,
  validateConversationId,
  validateRenameTitle,
} = require('../validators/chatValidators');

const router = Router();

// All routes require a valid session ID
router.use(validateSessionId);

// POST /api/chat — Send a message and get an AI response
router.post(
  '/chat',
  chatLimiter,
  validateChatMessage,
  chatController.sendMessage
);

// POST /api/new-chat — Create a new conversation
router.post('/new-chat', chatController.createConversation);

// GET /api/conversations — List all conversations for a session
router.get('/conversations', chatController.getConversations);

// GET /api/conversations/:id — Get a single conversation with messages
router.get(
  '/conversations/:id',
  validateConversationId,
  chatController.getConversation
);

// PATCH /api/conversations/:id — Rename a conversation
router.patch(
  '/conversations/:id',
  validateConversationId,
  validateRenameTitle,
  chatController.renameConversation
);

// DELETE /api/conversations/:id — Delete a conversation
router.delete(
  '/conversations/:id',
  validateConversationId,
  chatController.deleteConversation
);

module.exports = router;
