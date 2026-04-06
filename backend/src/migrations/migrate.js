const { db } = require('../config/database');

const createTables = () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      user_id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('student', 'faculty', 'admin')),
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS students (
      student_id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      user_id TEXT UNIQUE NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      student_reg_no TEXT UNIQUE,
      department TEXT,
      year_of_study INTEGER,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS faculty (
      faculty_id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      user_id TEXT UNIQUE NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      employee_id TEXT UNIQUE,
      department TEXT,
      designation TEXT,
      cabin_number TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS office_slots (
      slot_id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      faculty_id TEXT NOT NULL REFERENCES faculty(faculty_id) ON DELETE CASCADE,
      slot_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      status TEXT DEFAULT 'AVAILABLE' CHECK (status IN ('AVAILABLE', 'BOOKED', 'CANCELLED', 'COMPLETED')),
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS appointments (
      appointment_id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      student_id TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
      faculty_id TEXT NOT NULL REFERENCES faculty(faculty_id) ON DELETE CASCADE,
      slot_id TEXT NOT NULL REFERENCES office_slots(slot_id) ON DELETE CASCADE,
      purpose TEXT NOT NULL,
      notes TEXT,
      status TEXT DEFAULT 'CONFIRMED' CHECK (status IN ('CONFIRMED', 'CANCELLED', 'COMPLETED', 'PENDING')),
      cancelled_at TEXT,
      cancellation_reason TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      notification_id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      user_id TEXT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      appointment_id TEXT REFERENCES appointments(appointment_id) ON DELETE SET NULL,
      type TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      sent_via_email INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_office_slots_faculty ON office_slots(faculty_id);
    CREATE INDEX IF NOT EXISTS idx_office_slots_date ON office_slots(slot_date);
    CREATE INDEX IF NOT EXISTS idx_appointments_student ON appointments(student_id);
    CREATE INDEX IF NOT EXISTS idx_appointments_faculty ON appointments(faculty_id);
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
  `);

  console.log('✅ All tables created successfully');
};

try {
  createTables();
  console.log('✅ Migration complete');
  process.exit(0);
} catch (err) {
  console.error('❌ Migration error:', err.message);
  process.exit(1);
}
