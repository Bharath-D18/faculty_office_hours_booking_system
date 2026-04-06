const { query } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

const getAvailableSlots = async (req, res) => {
  try {
    const { facultyId, date } = req.query;
    let sql = `SELECT os.slot_id, os.faculty_id, os.slot_date, os.start_time, os.end_time, os.status, os.notes,
               u.name AS faculty_name, f.department, f.designation, f.cabin_number
               FROM office_slots os
               JOIN faculty f ON os.faculty_id = f.faculty_id
               JOIN users u ON f.user_id = u.user_id
               WHERE os.status = 'AVAILABLE' AND os.slot_date >= date('now')`;
    const params = [];
    if (facultyId) { sql += ` AND os.faculty_id = ?`; params.push(facultyId); }
    if (date) { sql += ` AND os.slot_date = ?`; params.push(date); }
    sql += ` ORDER BY os.slot_date ASC, os.start_time ASC`;
    const result = await query(sql, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Get slots error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch slots' });
  }
};

const getMySlots = async (req, res) => {
  try {
    const facultyResult = await query('SELECT faculty_id FROM faculty WHERE user_id = ?', [req.user.user_id]);
    if (facultyResult.rows.length === 0) return res.status(404).json({ success: false, message: 'Faculty profile not found' });
    const facultyId = facultyResult.rows[0].faculty_id;
    const { date, status } = req.query;
    let sql = `SELECT os.*, COUNT(a.appointment_id) AS booking_count FROM office_slots os
               LEFT JOIN appointments a ON os.slot_id = a.slot_id AND a.status != 'CANCELLED'
               WHERE os.faculty_id = ?`;
    const params = [facultyId];
    if (date) { sql += ` AND os.slot_date = ?`; params.push(date); }
    if (status) { sql += ` AND os.status = ?`; params.push(status.toUpperCase()); }
    sql += ` GROUP BY os.slot_id ORDER BY os.slot_date ASC, os.start_time ASC`;
    const result = await query(sql, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Get my slots error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch slots' });
  }
};

const createSlot = async (req, res) => {
  try {
    const facultyResult = await query('SELECT faculty_id FROM faculty WHERE user_id = ?', [req.user.user_id]);
    if (facultyResult.rows.length === 0) return res.status(404).json({ success: false, message: 'Faculty profile not found' });
    const facultyId = facultyResult.rows[0].faculty_id;
    const { slotDate, startTime, endTime, notes, slots } = req.body;

    if (slots && Array.isArray(slots)) {
      const created = [];
      for (const slot of slots) {
        const overlap = await query(`SELECT slot_id FROM office_slots WHERE faculty_id = ? AND slot_date = ? AND NOT (end_time <= ? OR start_time >= ?) AND status != 'CANCELLED'`, [facultyId, slot.slotDate, slot.startTime, slot.endTime]);
        if (overlap.rows.length > 0) continue;
        const slotId = uuidv4();
        await query(`INSERT INTO office_slots (slot_id, faculty_id, slot_date, start_time, end_time, notes) VALUES (?, ?, ?, ?, ?, ?)`, [slotId, facultyId, slot.slotDate, slot.startTime, slot.endTime, slot.notes||null]);
        created.push({ slot_id: slotId, ...slot });
      }
      return res.status(201).json({ success: true, message: `${created.length} slots created`, data: created });
    }

    const overlap = await query(`SELECT slot_id FROM office_slots WHERE faculty_id = ? AND slot_date = ? AND NOT (end_time <= ? OR start_time >= ?) AND status != 'CANCELLED'`, [facultyId, slotDate, startTime, endTime]);
    if (overlap.rows.length > 0) return res.status(409).json({ success: false, message: 'Time slot overlaps with existing slot' });
    const slotId = uuidv4();
    await query(`INSERT INTO office_slots (slot_id, faculty_id, slot_date, start_time, end_time, notes) VALUES (?, ?, ?, ?, ?, ?)`, [slotId, facultyId, slotDate, startTime, endTime, notes||null]);
    res.status(201).json({ success: true, message: 'Slot created successfully', data: { slot_id: slotId } });
  } catch (err) {
    console.error('Create slot error:', err);
    res.status(500).json({ success: false, message: 'Failed to create slot' });
  }
};

const updateSlot = async (req, res) => {
  try {
    const { slotId } = req.params;
    const facultyResult = await query('SELECT faculty_id FROM faculty WHERE user_id = ?', [req.user.user_id]);
    const facultyId = facultyResult.rows[0]?.faculty_id;
    const slotResult = await query('SELECT * FROM office_slots WHERE slot_id = ? AND faculty_id = ?', [slotId, facultyId]);
    if (slotResult.rows.length === 0) return res.status(404).json({ success: false, message: 'Slot not found' });
    if (slotResult.rows[0].status === 'BOOKED') return res.status(400).json({ success: false, message: 'Cannot edit a booked slot' });
    const { slotDate, startTime, endTime, notes, status } = req.body;
    await query(`UPDATE office_slots SET slot_date = COALESCE(?, slot_date), start_time = COALESCE(?, start_time), end_time = COALESCE(?, end_time), notes = COALESCE(?, notes), status = COALESCE(?, status) WHERE slot_id = ?`,
      [slotDate||null, startTime||null, endTime||null, notes||null, status||null, slotId]);
    res.json({ success: true, message: 'Slot updated successfully' });
  } catch (err) { res.status(500).json({ success: false, message: 'Failed to update slot' }); }
};

const deleteSlot = async (req, res) => {
  try {
    const { slotId } = req.params;
    const facultyResult = await query('SELECT faculty_id FROM faculty WHERE user_id = ?', [req.user.user_id]);
    const facultyId = facultyResult.rows[0]?.faculty_id;
    const slotResult = await query('SELECT * FROM office_slots WHERE slot_id = ? AND faculty_id = ?', [slotId, facultyId]);
    if (slotResult.rows.length === 0) return res.status(404).json({ success: false, message: 'Slot not found' });
    if (slotResult.rows[0].status === 'BOOKED') return res.status(400).json({ success: false, message: 'Cannot delete a booked slot' });
    await query('DELETE FROM office_slots WHERE slot_id = ?', [slotId]);
    res.json({ success: true, message: 'Slot deleted successfully' });
  } catch (err) { res.status(500).json({ success: false, message: 'Failed to delete slot' }); }
};

const getFacultyList = async (req, res) => {
  try {
    const result = await query(`SELECT f.faculty_id, u.name, f.department, f.designation, f.cabin_number,
      COUNT(CASE WHEN os.status = 'AVAILABLE' AND os.slot_date >= date('now') THEN 1 END) AS available_slots
      FROM faculty f JOIN users u ON f.user_id = u.user_id
      LEFT JOIN office_slots os ON f.faculty_id = os.faculty_id
      WHERE u.is_active = 1 GROUP BY f.faculty_id, u.name, f.department, f.designation, f.cabin_number
      ORDER BY u.name ASC`, []);
    res.json({ success: true, data: result.rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Failed to fetch faculty list' }); }
};

module.exports = { getAvailableSlots, getMySlots, createSlot, updateSlot, deleteSlot, getFacultyList };
