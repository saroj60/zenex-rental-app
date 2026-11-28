import express from 'express';
import {
  calculatePrice,
  validateBooking,
  createBooking,
  getMyBookings,
  getBooking,
  cancelBooking,
  getAllBookings,
  getBookingStatistics,
  getBookingCalendar,
  confirmBooking,
  rejectBooking,
  assignDriver,
  removeDriver,
  assignVehicle,
  recordPayment,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public & Customer Calculation & Validation
router.post('/calculate-price', calculatePrice);
router.post('/validate', validateBooking);
router.post('/', createBooking);

// Statistics and Calendar (Before :id param routes)
router.get('/statistics', protect, authorize('admin', 'staff'), getBookingStatistics);
router.get('/calendar', protect, authorize('admin', 'staff'), getBookingCalendar);

// Customer bookings
router.get('/my-bookings', protect, getMyBookings);

// Admin / Staff Booking Management
router.get('/', protect, authorize('admin', 'staff'), getAllBookings);
router.get('/:id', protect, authorize('admin', 'staff'), getBooking);

// Workflow Actions
router.patch('/:id/confirm', protect, authorize('admin', 'staff'), confirmBooking);
router.patch('/:id/reject', protect, authorize('admin', 'staff'), rejectBooking);
router.patch('/:id/cancel', protect, authorize('admin', 'staff'), cancelBooking);
router.post('/:id/cancel', protect, authorize('admin', 'staff'), cancelBooking);
router.patch('/:id/assign-driver', protect, authorize('admin', 'staff'), assignDriver);
router.patch('/:id/remove-driver', protect, authorize('admin', 'staff'), removeDriver);
router.patch('/:id/assign-vehicle', protect, authorize('admin', 'staff'), assignVehicle);
router.patch('/:id/payment', protect, authorize('admin', 'staff'), recordPayment);
router.patch('/:id/status', protect, authorize('admin', 'staff'), updateBookingStatus);
router.put('/:id/status', protect, authorize('admin', 'staff'), updateBookingStatus);

export default router;
