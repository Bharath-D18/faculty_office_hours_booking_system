const { query } = require('../config/database');

const getAllUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    let sql = `SELECT u.user_id, u.name, u.email, u.role, u.is_active, u.created_at,
      CASE WHEN u.role = 'student' THEN s.student_reg_no WHEN u.role = 'faculty' THEN f.employee_id ELSE NULL END AS identifier,
      CASE WHEN u.role = 'student' THEN s.department WHEN u.role = 'faculty' THEN f.department ELSE NULL END AS department
      FROM users u LEFT JOIN students s ON u.user_id = s.user_id LEFT JOIN faculty f ON u.user_id = f.user_id WHERE 1=1`;
    const params = [];
    if (role) { sql += ` AND u.role = ?`; params.push(role); }
    if (search) { sql += ` AND (u.name LIKE ? OR u.email LIKE ?)`; params.push(`%${search}%`, `%${search}%`); }
    sql += ` ORDER BY u.created_at DESC`;
    const result = await query(sql, params);
    res.json({ success: true, data: result.rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Failed to fetch users' }); }
};

const toggleUserActive = async (req, res) => {
  try {
    const { userId } = req.params;
    const userResult = await query('SELECT is_active, name FROM users WHERE user_id = ?', [userId]);
    if (userResult.rows.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
    const newStatus = userResult.rows[0].is_active ? 0 : 1;
    await query('UPDATE users SET is_active = ? WHERE user_id = ?', [newStatus, userId]);
    res.json({ success: true, message: `User ${newStatus ? 'activated' : 'deactivated'} successfully`, data: { is_active: newStatus } });
  } catch (err) { res.status(500).json({ success: false, message: 'Failed to update user' }); }
};

const getDashboardStats = async (req, res) => {
  try {
    const users = await query(`SELECT COUNT(CASE WHEN role='student' THEN 1 END) AS students, COUNT(CASE WHEN role='faculty' THEN 1 END) AS faculty, COUNT(*) AS total FROM users WHERE is_active = 1`, []);
    const appointments = await query(`SELECT COUNT(*) AS total, COUNT(CASE WHEN status='CONFIRMED' THEN 1 END) AS confirmed, COUNT(CASE WHEN status='CANCELLED' THEN 1 END) AS cancelled FROM appointments`, []);
    const todayAppts = await query(`SELECT COUNT(*) AS count FROM appointments a JOIN office_slots os ON a.slot_id = os.slot_id WHERE os.slot_date = date('now') AND a.status = 'CONFIRMED'`, []);
    const activeSlots = await query(`SELECT COUNT(*) AS count FROM office_slots WHERE status = 'AVAILABLE' AND slot_date >= date('now')`, []);
    const recentActivity = await query(`SELECT a.appointment_id, a.status, a.created_at, us.name AS student_name, uf.name AS faculty_name, os.slot_date, os.start_time
      FROM appointments a JOIN students s ON a.student_id = s.student_id JOIN users us ON s.user_id = us.user_id
      JOIN faculty f ON a.faculty_id = f.faculty_id JOIN users uf ON f.user_id = uf.user_id
      JOIN office_slots os ON a.slot_id = os.slot_id ORDER BY a.created_at DESC LIMIT 10`, []);
    res.json({ success: true, data: { users: users.rows[0], appointments: appointments.rows[0], todayAppointments: todayAppts.rows[0].count, activeSlots: activeSlots.rows[0].count, recentActivity: recentActivity.rows } });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to fetch stats' }); }
};

const getAllAppointments = async (req, res) => {
  try {
    const { status, date } = req.query;
    let sql = `SELECT a.*, os.slot_date, os.start_time, os.end_time, us.name AS student_name, us.email AS student_email, uf.name AS faculty_name, f.department
      FROM appointments a JOIN office_slots os ON a.slot_id = os.slot_id
      JOIN students s ON a.student_id = s.student_id JOIN users us ON s.user_id = us.user_id
      JOIN faculty f ON a.faculty_id = f.faculty_id JOIN users uf ON f.user_id = uf.user_id WHERE 1=1`;
    const params = [];
    if (status) { sql += ` AND a.status = ?`; params.push(status.toUpperCase()); }
    if (date) { sql += ` AND os.slot_date = ?`; params.push(date); }
    sql += ` ORDER BY os.slot_date DESC, os.start_time DESC`;
    const result = await query(sql, params);
    res.json({ success: true, data: result.rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Failed to fetch appointments' }); }
};

module.exports = { getAllUsers, toggleUserActive, getDashboardStats, getAllAppointments };
