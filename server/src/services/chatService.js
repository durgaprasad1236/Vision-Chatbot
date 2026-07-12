const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { getCompletion } = require('./groqService');
const generateTitle = require('../utils/generateTitle');
const AppError = require('../utils/AppError');

const chatService = {
  /**
   * Handles sending a message: stores it, gets AI reply, stores that too.
   * Generates a title on the first message of a conversation.
   */
  async sendMessage(conversationId, sessionId, content) {
    let conversation = Conversation.findById(conversationId);

    if (!conversation) {
      throw AppError.notFound('Conversation not found.');
    }

    if (conversation.session_id !== sessionId) {
      throw AppError.badRequest('Conversation does not belong to this session.');
    }

    // Store the user's message
    const userMessage = Message.create(conversationId, 'user', content);

    // Load full conversation history for context
    const history = Message.findByConversation(conversationId);
    const formattedHistory = history.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    // Get AI response
    const aiContent = await getCompletion(formattedHistory);
    const aiMessage = Message.create(conversationId, 'assistant', aiContent);

    // Generate a title after the first user message
    const messageCount = Message.countByConversation(conversationId);
    if (messageCount === 2 && conversation.title === 'New Conversation') {
      const title = await generateTitle(content);
      Conversation.rename(conversationId, title);
      conversation = Conversation.findById(conversationId);
    }

    return {
      conversation,
      userMessage,
      aiMessage,
    };
  },

  createConversation(sessionId) {
    return Conversation.create(sessionId, 'New Conversation');
  },

  getConversations(sessionId) {
    return Conversation.findBySession(sessionId);
  },

  getConversation(conversationId, sessionId) {
    const conversation = Conversation.findById(conversationId);

    if (!conversation) {
      throw AppError.notFound('Conversation not found.');
    }

    if (conversation.session_id !== sessionId) {
      throw AppError.badRequest('Conversation does not belong to this session.');
    }

    const messages = Message.findByConversation(conversationId);
    return { conversation, messages };
  },

  renameConversation(conversationId, sessionId, newTitle) {
    const conversation = Conversation.findById(conversationId);

    if (!conversation) {
      throw AppError.notFound('Conversation not found.');
    }

    if (conversation.session_id !== sessionId) {
      throw AppError.badRequest('Conversation does not belong to this session.');
    }

    return Conversation.rename(conversationId, newTitle);
  },

  deleteConversation(conversationId, sessionId) {
    const conversation = Conversation.findById(conversationId);

    if (!conversation) {
      throw AppError.notFound('Conversation not found.');
    }

    if (conversation.session_id !== sessionId) {
      throw AppError.badRequest('Conversation does not belong to this session.');
    }

    // Messages are cascade-deleted by the foreign key constraint
    return Conversation.remove(conversationId);
  },

  searchConversations(sessionId, query) {
    return Conversation.search(sessionId, query);
  },
};

module.exports = chatService;
