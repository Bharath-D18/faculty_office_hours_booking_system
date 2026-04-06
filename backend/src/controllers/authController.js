const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

const generateToken = (userId, role) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

const register = async (req, res) => {
  try {
    const { name, email, password, role, studentRegNo, department, yearOfStudy, employeeId, designation, cabinNumber } = req.body;
    const existing = await query('SELECT user_id FROM users WHERE email = ?', [email]);
    if (existing.rows.length > 0) return res.status(409).json({ success: false, message: 'Email already registered' });
    const passwordHash = await bcrypt.hash(password, 12);
    const userId = uuidv4();
    await query(`INSERT INTO users (user_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)`, [userId, name, email, passwordHash, role]);
    if (role === 'student') await query(`INSERT INTO students (student_id, user_id, student_reg_no, department, year_of_study) VALUES (?, ?, ?, ?, ?)`, [uuidv4(), userId, studentRegNo||null, department||null, yearOfStudy||null]);
    else if (role === 'faculty') await query(`INSERT INTO faculty (faculty_id, user_id, employee_id, department, designation, cabin_number) VALUES (?, ?, ?, ?, ?, ?)`, [uuidv4(), userId, employeeId||null, department||null, designation||null, cabinNumber||null]);
    const token = generateToken(userId, role);
    res.status(201).json({ success: true, message: 'Registration successful', data: { user: { userId, name, email, role }, token } });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Registration failed' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await query(`SELECT user_id, name, email, password_hash, role, is_active FROM users WHERE email = ?`, [email]);
    if (result.rows.length === 0) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    const user = result.rows[0];
    if (!user.is_active) return res.status(403).json({ success: false, message: 'Account deactivated.' });
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    let profile = {};
    if (user.role === 'student') { const sp = await query('SELECT * FROM students WHERE user_id = ?', [user.user_id]); if (sp.rows.length > 0) profile = sp.rows[0]; }
    else if (user.role === 'faculty') { const fp = await query('SELECT * FROM faculty WHERE user_id = ?', [user.user_id]); if (fp.rows.length > 0) profile = fp.rows[0]; }
    const token = generateToken(user.user_id, user.role);
    res.json({ success: true, message: 'Login successful', data: { user: { userId: user.user_id, name: user.name, email: user.email, role: user.role, profile }, token } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Login failed' });
  }
};

const getMe = async (req, res) => {
  try {
    let profile = {};
    if (req.user.role === 'student') { const sp = await query('SELECT * FROM students WHERE user_id = ?', [req.user.user_id]); if (sp.rows.length > 0) profile = sp.rows[0]; }
    else if (req.user.role === 'faculty') { const fp = await query('SELECT * FROM faculty WHERE user_id = ?', [req.user.user_id]); if (fp.rows.length > 0) profile = fp.rows[0]; }
    res.json({ success: true, data: { ...req.user, profile } });
  } catch (err) { res.status(500).json({ success: false, message: 'Failed to fetch profile' }); }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userResult = await query('SELECT password_hash FROM users WHERE user_id = ?', [req.user.user_id]);
    const isValid = await bcrypt.compare(currentPassword, userResult.rows[0].password_hash);
    if (!isValid) return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    const newHash = await bcrypt.hash(newPassword, 12);
    await query('UPDATE users SET password_hash = ? WHERE user_id = ?', [newHash, req.user.user_id]);
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) { res.status(500).json({ success: false, message: 'Failed to change password' }); }
};

module.exports = { register, login, getMe, changePassword };
