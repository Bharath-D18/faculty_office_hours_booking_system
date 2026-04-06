const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticate, authorize } = require('../middleware/auth');
const { register, login, getMe, changePassword } = require('../controllers/authController');
const { getAvailableSlots, getMySlots, createSlot, updateSlot, deleteSlot, getFacultyList } = require('../controllers/slotsController');
const { bookAppointment, getMyAppointments, cancelAppointment, getAppointmentById } = require('../controllers/appointmentsController');
const { getAllUsers, toggleUserActive, getDashboardStats, getAllAppointments } = require('../controllers/adminController');
const { getNotifications, markAllRead } = require('../controllers/notificationsController');

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
  }
  next();
};

// ===================== AUTH ROUTES =====================
router.post('/auth/register', [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').isIn(['student', 'faculty']).withMessage('Role must be student or faculty'),
  validate
], register);

router.post('/auth/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  validate
], login);

router.get('/auth/me', authenticate, getMe);
router.put('/auth/change-password', authenticate, [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 8 }),
  validate
], changePassword);

// ===================== SLOT ROUTES =====================
router.get('/slots/faculty-list', authenticate, getFacultyList);
router.get('/slots/available', authenticate, getAvailableSlots);
router.get('/slots/my-slots', authenticate, authorize('faculty'), getMySlots);
router.post('/slots', authenticate, authorize('faculty'), [
  body('slotDate').optional().isDate().withMessage('Valid date required'),
  body('startTime').optional().matches(/^\d{2}:\d{2}?/).withMessage('Valid start time required (HH:MM)'),
  body('endTime').optional().matches(/^\d{2}:\d{2}?/).withMessage('Valid end time required (HH:MM)'),
  validate
], createSlot);
router.put('/slots/:slotId', authenticate, authorize('faculty'), updateSlot);
router.delete('/slots/:slotId', authenticate, authorize('faculty'), deleteSlot);

// ===================== APPOINTMENT ROUTES =====================
router.post('/appointments', authenticate, authorize('student'), [
  body('slotId').isUUID().withMessage('Valid slot ID required'),
  body('purpose').trim().isLength({ min: 5, max: 255 }).withMessage('Purpose must be 5-255 characters'),
  validate
], bookAppointment);

router.get('/appointments/my', authenticate, getMyAppointments);
router.get('/appointments/:id', authenticate, getAppointmentById);
router.put('/appointments/:id/cancel', authenticate, authorize('student'), cancelAppointment);

// ===================== NOTIFICATION ROUTES =====================
router.get('/notifications', authenticate, getNotifications);
router.put('/notifications/mark-read', authenticate, markAllRead);

// ===================== ADMIN ROUTES =====================
router.get('/admin/users', authenticate, authorize('admin'), getAllUsers);
router.put('/admin/users/:userId/toggle-active', authenticate, authorize('admin'), toggleUserActive);
router.get('/admin/stats', authenticate, authorize('admin'), getDashboardStats);
router.get('/admin/appointments', authenticate, authorize('admin'), getAllAppointments);

module.exports = router;
