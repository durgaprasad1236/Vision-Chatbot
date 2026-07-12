const chatService = require('../services/chatService');
const apiResponse = require('../utils/apiResponse');

const chatController = {
  async sendMessage(req, res, next) {
    try {
      const { conversationId, message } = req.body;
      const result = await chatService.sendMessage(conversationId, req.sessionId, message);

      apiResponse.success(res, 'Message sent successfully.', result);
    } catch (err) {
      next(err);
    }
  },

  async createConversation(req, res, next) {
    try {
      const conversation = chatService.createConversation(req.sessionId);

      apiResponse.created(res, 'Conversation created.', { conversation });
    } catch (err) {
      next(err);
    }
  },

  async getConversations(req, res, next) {
    try {
      const { search } = req.query;

      const conversations = search
        ? chatService.searchConversations(req.sessionId, search)
        : chatService.getConversations(req.sessionId);

      apiResponse.success(res, 'Conversations retrieved.', { conversations });
    } catch (err) {
      next(err);
    }
  },

  async getConversation(req, res, next) {
    try {
      const { id } = req.params;
      const result = chatService.getConversation(id, req.sessionId);

      apiResponse.success(res, 'Conversation retrieved.', result);
    } catch (err) {
      next(err);
    }
  },

  async renameConversation(req, res, next) {
    try {
      const { id } = req.params;
      const { title } = req.body;
      const conversation = chatService.renameConversation(id, req.sessionId, title);

      apiResponse.success(res, 'Conversation renamed.', { conversation });
    } catch (err) {
      next(err);
    }
  },

  async deleteConversation(req, res, next) {
    try {
      const { id } = req.params;
      chatService.deleteConversation(id, req.sessionId);

      apiResponse.success(res, 'Conversation deleted.');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = chatController;
