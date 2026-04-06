const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '../../faculty_booking.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const query = async (text, params = []) => {
  try {
    const cleanText = text.trim();
    if (cleanText.toUpperCase().startsWith('SELECT') ||
        cleanText.toUpperCase().startsWith('WITH')) {
      const stmt = db.prepare(cleanText);
      const rows = stmt.all(...params);
      return { rows, rowCount: rows.length };
    } else {
      const stmt = db.prepare(cleanText);
      const result = stmt.run(...params);
      return { rows: [], rowCount: result.changes };
    }
  } catch (err) {
    console.error('Database query error:', err.message);
    throw err;
  }
};

const getClient = () => {
  let inTransaction = false;
  return {
    query: async (text, params = []) => {
      const cleanText = text.trim();
      if (cleanText === 'BEGIN') { db.prepare('BEGIN').run(); return { rows: [], rowCount: 0 }; }
      if (cleanText === 'COMMIT') { db.prepare('COMMIT').run(); return { rows: [], rowCount: 0 }; }
      if (cleanText === 'ROLLBACK') { db.prepare('ROLLBACK').run(); return { rows: [], rowCount: 0 }; }
      return query(text, params);
    },
    release: () => {}
  };
};

console.log('✅ SQLite database connected');
module.exports = { query, getClient, db };