const { getDb } = require('../database/connection');
const { v4: uuidv4 } = require('uuid');

const Message = {
  create(conversationId, role, content) {
    const db = getDb();
    const id = uuidv4();
    db.run(
      'INSERT INTO messages (id, conversation_id, role, content) VALUES (?, ?, ?, ?)',
      [id, conversationId, role, content]
    );

    return {
      id,
      conversation_id: conversationId,
      role,
      content,
      created_at: new Date().toISOString(),
    };
  },

  findByConversation(conversationId) {
    const db = getDb();
    return db.all(
      `SELECT id, conversation_id, role, content, created_at
       FROM messages
       WHERE conversation_id = ?
       ORDER BY created_at ASC`,
      [conversationId]
    );
  },

  findLatest(conversationId) {
    const db = getDb();
    return db.get(
      `SELECT id, conversation_id, role, content, created_at
       FROM messages
       WHERE conversation_id = ?
       ORDER BY created_at DESC
       LIMIT 1`,
      [conversationId]
    );
  },

  countByConversation(conversationId) {
    const db = getDb();
    const row = db.get(
      'SELECT COUNT(*) as count FROM messages WHERE conversation_id = ?',
      [conversationId]
    );
    return row ? row.count : 0;
  },
};

module.exports = Message;
