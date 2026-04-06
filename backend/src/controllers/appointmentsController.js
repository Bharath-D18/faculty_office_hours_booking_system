const { query, getClient } = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const { sendBookingConfirmation, sendCancellationEmail } = require('../services/emailService');

const bookAppointment = async (req, res) => {
  const client = getClient();
  try {
    client.query('BEGIN', []);
    const { slotId, purpose, notes } = req.body;
    const studentResult = await query('SELECT * FROM students WHERE user_id = ?', [req.user.user_id]);
    if (studentResult.rows.length === 0) return res.status(404).json({ success: false, message: 'Student profile not found' });
    const student = studentResult.rows[0];

    const slotResult = await query('SELECT * FROM office_slots WHERE slot_id = ?', [slotId]);
    if (slotResult.rows.length === 0) return res.status(404).json({ success: false, message: 'Slot not found' });
    const slot = slotResult.rows[0];
    if (slot.status !== 'AVAILABLE') return res.status(409).json({ success: false, message: 'Slot is unavailable. Please select another slot.' });

    const existingBooking = await query(`SELECT appointment_id FROM appointments WHERE student_id = ? AND slot_id = ? AND status != 'CANCELLED'`, [student.student_id, slotId]);
    if (existingBooking.rows.length > 0) return res.status(409).json({ success: false, message: 'You already have a booking for this slot' });

    const appointmentId = uuidv4();
    await query(`INSERT INTO appointments (appointment_id, student_id, faculty_id, slot_id, purpose, notes, status) VALUES (?, ?, ?, ?, ?, ?, 'CONFIRMED')`,
      [appointmentId, student.student_id, slot.faculty_id, slotId, purpose, notes||null]);
    await query(`UPDATE office_slots SET status = 'BOOKED' WHERE slot_id = ?`, [slotId]);
    await query(`INSERT INTO notifications (notification_id, user_id, appointment_id, type, message) VALUES (?, ?, ?, 'BOOKING_CONFIRMED', ?)`,
      [uuidv4(), req.user.user_id, appointmentId, `Your appointment on ${slot.slot_date} at ${slot.start_time} has been confirmed.`]);

    client.query('COMMIT', []);

    const facultyInfo = await query(`SELECT u.name AS faculty_name, u.email AS faculty_email FROM users u JOIN faculty f ON u.user_id = f.user_id WHERE f.faculty_id = ?`, [slot.faculty_id]);
    sendBookingConfirmation({ studentEmail: req.user.email, studentName: req.user.name, facultyName: facultyInfo.rows[0]?.faculty_name, appointmentId, date: slot.slot_date, startTime: slot.start_time, endTime: slot.end_time, purpose }).catch(() => {});

    res.status(201).json({ success: true, message: 'Appointment booked successfully!', data: { appointment_id: appointmentId, slot } });
  } catch (err) {
    client.query('ROLLBACK', []);
    console.error('Book appointment error:', err);
    res.status(500).json({ success: false, message: 'Failed to book appointment' });
  }
};

const getMyAppointments = async (req, res) => {
  try {
    const { status, upcoming } = req.query;
    let result;
    if (req.user.role === 'student') {
      const studentResult = await query('SELECT student_id FROM students WHERE user_id = ?', [req.user.user_id]);
      if (studentResult.rows.length === 0) return res.status(404).json({ success: false, message: 'Student profile not found' });
      const studentId = studentResult.rows[0].student_id;
      let sql = `SELECT a.*, os.slot_date, os.start_time, os.end_time, u.name AS faculty_name, f.department, f.designation, f.cabin_number
                 FROM appointments a JOIN office_slots os ON a.slot_id = os.slot_id
                 JOIN faculty f ON a.faculty_id = f.faculty_id JOIN users u ON f.user_id = u.user_id
                 WHERE a.student_id = ?`;
      const params = [studentId];
      if (status) { sql += ` AND a.status = ?`; params.push(status.toUpperCase()); }
      if (upcoming === 'true') { sql += ` AND os.slot_date >= date('now')`; }
      sql += ` ORDER BY os.slot_date ASC, os.start_time ASC`;
      result = await query(sql, params);
    } else if (req.user.role === 'faculty') {
      const facultyResult = await query('SELECT faculty_id FROM faculty WHERE user_id = ?', [req.user.user_id]);
      if (facultyResult.rows.length === 0) return res.status(404).json({ success: false, message: 'Faculty profile not found' });
      const facultyId = facultyResult.rows[0].faculty_id;
      let sql = `SELECT a.*, os.slot_date, os.start_time, os.end_time, u.name AS student_name, u.email AS student_email,
                 s.student_reg_no, s.department AS student_department, s.year_of_study
                 FROM appointments a JOIN office_slots os ON a.slot_id = os.slot_id
                 JOIN students s ON a.student_id = s.student_id JOIN users u ON s.user_id = u.user_id
                 WHERE a.faculty_id = ?`;
      const params = [facultyId];
      if (status) { sql += ` AND a.status = ?`; params.push(status.toUpperCase()); }
      if (upcoming === 'true') { sql += ` AND os.slot_date >= date('now')`; }
      sql += ` ORDER BY os.slot_date ASC, os.start_time ASC`;
      result = await query(sql, params);
    }
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Get appointments error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch appointments' });
  }
};

const cancelAppointment = async (req, res) => {
  const client = getClient();
  try {
    client.query('BEGIN', []);
    const { id } = req.params;
    const { reason } = req.body;
    const studentResult = await query('SELECT student_id FROM students WHERE user_id = ?', [req.user.user_id]);
    const studentId = studentResult.rows[0]?.student_id;
    const appointmentResult = await query(`SELECT a.*, os.slot_date, os.start_time FROM appointments a JOIN office_slots os ON a.slot_id = os.slot_id WHERE a.appointment_id = ? AND a.student_id = ?`, [id, studentId]);
    if (appointmentResult.rows.length === 0) return res.status(404).json({ success: false, message: 'Appointment not found' });
    const appointment = appointmentResult.rows[0];
    if (appointment.status === 'CANCELLED') return res.status(400).json({ success: false, message: 'Already cancelled' });
    await query(`UPDATE appointments SET status = 'CANCELLED', cancelled_at = datetime('now'), cancellation_reason = ? WHERE appointment_id = ?`, [reason||null, id]);
    await query(`UPDATE office_slots SET status = 'AVAILABLE' WHERE slot_id = ?`, [appointment.slot_id]);
    await query(`INSERT INTO notifications (notification_id, user_id, appointment_id, type, message) VALUES (?, ?, ?, 'BOOKING_CANCELLED', ?)`,
      [uuidv4(), req.user.user_id, id, `Your appointment on ${appointment.slot_date} at ${appointment.start_time} has been cancelled.`]);
    client.query('COMMIT', []);
    sendCancellationEmail({ studentEmail: req.user.email, studentName: req.user.name, date: appointment.slot_date, startTime: appointment.start_time }).catch(() => {});
    res.json({ success: true, message: 'Appointment cancelled successfully' });
  } catch (err) {
    client.query('ROLLBACK', []);
    console.error('Cancel error:', err);
    res.status(500).json({ success: false, message: 'Failed to cancel appointment' });
  }
};

const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(`SELECT a.*, os.slot_date, os.start_time, os.end_time, uf.name AS faculty_name, f.department, f.designation, f.cabin_number, us.name AS student_name, us.email AS student_email, s.student_reg_no
      FROM appointments a JOIN office_slots os ON a.slot_id = os.slot_id
      JOIN faculty f ON a.faculty_id = f.faculty_id JOIN users uf ON f.user_id = uf.user_id
      JOIN students s ON a.student_id = s.student_id JOIN users us ON s.user_id = us.user_id
      WHERE a.appointment_id = ?`, [id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) { res.status(500).json({ success: false, message: 'Failed to fetch appointment' }); }
};

module.exports = { bookAppointment, getMyAppointments, cancelAppointment, getAppointmentById };
