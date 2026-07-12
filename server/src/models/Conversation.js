const { getDb } = require('../database/connection');
const { v4: uuidv4 } = require('uuid');

const Conversation = {
  create(sessionId, title = 'New Conversation') {
    const db = getDb();
    const id = uuidv4();
    db.run(
      'INSERT INTO conversations (id, session_id, title) VALUES (?, ?, ?)',
      [id, sessionId, title]
    );
    return this.findById(id);
  },

  findBySession(sessionId) {
    const db = getDb();
    return db.all(
      `SELECT id, session_id, title, created_at, updated_at
       FROM conversations
       WHERE session_id = ?
       ORDER BY updated_at DESC`,
      [sessionId]
    );
  },

  findById(id) {
    const db = getDb();
    return db.get(
      `SELECT id, session_id, title, created_at, updated_at
       FROM conversations
       WHERE id = ?`,
      [id]
    );
  },

  rename(id, title) {
    const db = getDb();
    db.run(
      "UPDATE conversations SET title = ?, updated_at = datetime('now') WHERE id = ?",
      [title, id]
    );
    return this.findById(id);
  },

  updateTimestamp(id) {
    const db = getDb();
    db.run(
      "UPDATE conversations SET updated_at = datetime('now') WHERE id = ?",
      [id]
    );
  },

  remove(id) {
    const db = getDb();
    const result = db.run('DELETE FROM conversations WHERE id = ?', [id]);
    return result.changes > 0;
  },

  search(sessionId, query) {
    const db = getDb();
    return db.all(
      `SELECT id, session_id, title, created_at, updated_at
       FROM conversations
       WHERE session_id = ? AND title LIKE ?
       ORDER BY updated_at DESC`,
      [sessionId, `%${query}%`]
    );
  },
};

module.exports = Conversation;
