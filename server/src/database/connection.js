const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const config = require('../config/env');

const dbPath = path.resolve(__dirname, '../../', config.database.path);

let db = null;

/**
 * Wraps sql.js to provide a simpler query interface.
 * sql.js is a pure WASM SQLite — no native compilation needed.
 */
class Database {
  constructor(sqlDb) {
    this._db = sqlDb;
  }

  run(sql, params = []) {
    this._db.run(sql, params);
    this._save();
    return { changes: this._db.getRowsModified() };
  }

  get(sql, params = []) {
    const stmt = this._db.prepare(sql);
    stmt.bind(params);

    let row = null;
    if (stmt.step()) {
      row = stmt.getAsObject();
    }
    stmt.free();
    return row || null;
  }

  all(sql, params = []) {
    const stmt = this._db.prepare(sql);
    stmt.bind(params);

    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    stmt.free();
    return rows;
  }

  exec(sql) {
    this._db.exec(sql);
    this._save();
  }

  _save() {
    try {
      const data = this._db.export();
      const buffer = Buffer.from(data);
      fs.writeFileSync(dbPath, buffer);
    } catch (err) {
      console.error('Failed to save database:', err.message);
    }
  }

  close() {
    this._save();
    this._db.close();
  }
}

// Synchronous initialization — sql.js loads WASM at require time
let database = null;

function getDb() {
  if (database) return database;
  throw new Error('Database not initialized. Call initDatabase() first.');
}

async function initDatabase() {
  if (database) return database;

  const SQL = await initSqlJs();

  let sqlDb;
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    sqlDb = new SQL.Database(fileBuffer);
  } else {
    sqlDb = new SQL.Database();
  }

  database = new Database(sqlDb);

  // Enable foreign keys
  database.exec('PRAGMA foreign_keys = ON;');

  // Create tables
  database.exec(`
    CREATE TABLE IF NOT EXISTS conversations (
      id          TEXT PRIMARY KEY,
      session_id  TEXT NOT NULL,
      title       TEXT NOT NULL DEFAULT 'New Conversation',
      created_at  TEXT DEFAULT (datetime('now')),
      updated_at  TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_conversations_session
      ON conversations(session_id);

    CREATE INDEX IF NOT EXISTS idx_conversations_updated
      ON conversations(updated_at DESC);

    CREATE TABLE IF NOT EXISTS messages (
      id              TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      role            TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
      content         TEXT NOT NULL,
      created_at      TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (conversation_id)
        REFERENCES conversations(id)
        ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_messages_conversation
      ON messages(conversation_id);
  `);

  // Trigger to auto-update conversation timestamp on new message
  database.exec(`
    CREATE TRIGGER IF NOT EXISTS trg_update_conversation_timestamp
    AFTER INSERT ON messages
    BEGIN
      UPDATE conversations
      SET updated_at = datetime('now')
      WHERE id = NEW.conversation_id;
    END;
  `);

  // Graceful shutdown
  process.on('exit', () => {
    try { database.close(); } catch {}
  });

  if (config.isDev) {
    console.log('✅ Database initialized');
  }

  return database;
}

module.exports = { getDb, initDatabase };
