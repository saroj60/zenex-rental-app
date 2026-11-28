import { query, generateId, safeJson } from '../config/db.js';
import { formatVehicle } from './vehicleController.js';

export const formatBooking = (row, vehicleMap = {}, driverMap = {}) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    bookingId: row.bookingId,
    vehicle: vehicleMap[row.vehicleId] || (row.vehicleId ? { _id: row.vehicleId } : null),
    driver: driverMap[row.driverId] || (row.driverId ? { _id: row.driverId } : null),
    userId: row.userId,
    rentalType: row.rentalType,
    pickupLocation: safeJson(row.pickupLocation_json, {}),
    dropoffLocation: safeJson(row.dropoffLocation_json, {}),
    startDate: row.startDate,
    endDate: row.endDate,
    pickupTime: row.pickupTime,
    returnTime: row.returnTime,
    customerDetails: safeJson(row.customerDetails_json, {}),
    pricing: safeJson(row.pricing_json, {}),
    status: row.status,
    paymentStatus: row.paymentStatus,
    paymentMethod: row.paymentMethod,
    notes: row.notes,
    createdAt: row.createdAt,
  };
};

export const calculatePrice = async (req, res, next) => {
  try {
    const { vehicleId, rentalType = 'with_driver', startDate, endDate } = req.body;
    const rows = await query('SELECT * FROM vehicles WHERE id = ? LIMIT 1', [vehicleId]);
    const v = formatVehicle(rows[0]);
    const days = Math.max(
      1,
      Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) || 1
    );
    const dailyRate =
      rentalType === 'self_drive'
        ? v?.pricing?.dailySelfDrive || 7000
        : v?.pricing?.dailyWithDriver || 8500;
    const baseRentalAmount = dailyRate * days;
    res.status(200).json({
      success: true,
      data: {
        durationDays: days,
        dailyRate,
        baseRentalAmount,
        grandTotal: baseRentalAmount,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const validateBooking = async (req, res) => {
  res.status(200).json({ success: true, valid: true });
};

export const createBooking = async (req, res, next) => {
  try {
    const body = req.body;
    const id = generateId();
    const bookingId = `NCR-${Math.floor(10000 + Math.random() * 90000)}`;

    const vehRows = await query('SELECT * FROM vehicles WHERE id = ? LIMIT 1', [body.vehicleId]);
    const vehicle = formatVehicle(vehRows[0]);
    const days = Math.max(
      1,
      Math.ceil((new Date(body.endDate) - new Date(body.startDate)) / (1000 * 60 * 60 * 24)) || 1
    );
    const dailyRate =
      body.rentalType === 'self_drive'
        ? vehicle?.pricing?.dailySelfDrive || 7000
        : vehicle?.pricing?.dailyWithDriver || 8500;
    const baseRental = dailyRate * days;
    const additionalCharges =
      body.pickupLocation?.name !== body.dropoffLocation?.name ? 2500 : 0;
    const grandTotal = baseRental + additionalCharges;

    await query(
      `INSERT INTO bookings (
        id, bookingId, vehicleId, userId, rentalType,
        pickupLocation_json, dropoffLocation_json, startDate, endDate,
        pickupTime, returnTime, customerDetails_json, pricing_json,
        status, paymentStatus, paymentMethod, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        bookingId,
        body.vehicleId || null,
        body.customerDetails?.userId || null,
        body.rentalType || 'with_driver',
        JSON.stringify(body.pickupLocation || {}),
        JSON.stringify(body.dropoffLocation || {}),
        body.startDate,
        body.endDate,
        body.pickupTime || '09:00 AM',
        body.returnTime || '06:00 PM',
        JSON.stringify(body.customerDetails || {}),
        JSON.stringify({ dailyRate, durationDays: days, baseRental, additionalCharges, grandTotal }),
        'pending',
        'pending',
        body.paymentMethod || 'cash',
        body.notes || '',
      ]
    );

    const rows = await query('SELECT * FROM bookings WHERE id = ? LIMIT 1', [id]);
    const vehicleMap = vehicle ? { [vehicle.id]: vehicle } : {};
    res.status(201).json({
      success: true,
      data: formatBooking(rows[0], vehicleMap),
    });
  } catch (error) {
    next(error);
  }
};

export const getBookingStatistics = async (req, res, next) => {
  try {
    const rows = await query('SELECT status, COUNT(*) AS cnt FROM bookings GROUP BY status');
    const stats = { total: 0, pending: 0, confirmed: 0, ongoing: 0, completed: 0, cancelled: 0 };
    for (const r of rows) {
      stats[r.status] = r.cnt;
      stats.total += r.cnt;
    }
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

export const getAllBookings = async (req, res, next) => {
  try {
    const [bRows, vRows, dRows] = await Promise.all([
      query('SELECT * FROM bookings ORDER BY createdAt DESC'),
      query('SELECT * FROM vehicles'),
      query('SELECT * FROM drivers'),
    ]);
    const vehicleMap = Object.fromEntries(vRows.map((v) => [v.id, formatVehicle(v)]));
    const driverMap = Object.fromEntries(dRows.map((d) => [d.id, { _id: d.id, id: d.id, name: d.name, phone: d.phone }]));
    const data = bRows.map((b) => formatBooking(b, vehicleMap, driverMap));
    res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

export const getBookingCalendar = async (req, res, next) => {
  try {
    const rows = await query('SELECT id, bookingId, startDate, endDate, status FROM bookings');
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
};

export const getBooking = async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM bookings WHERE id = ? OR bookingId = ? LIMIT 1', [
      req.params.id,
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    res.status(200).json({ success: true, data: formatBooking(rows[0]) });
  } catch (error) {
    next(error);
  }
};

const setBookingStatus = async (req, res, next, status) => {
  try {
    await query('UPDATE bookings SET status = ? WHERE id = ?', [status, req.params.id]);
    const rows = await query('SELECT * FROM bookings WHERE id = ? LIMIT 1', [req.params.id]);
    res.status(200).json({ success: true, data: formatBooking(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const confirmBooking = (req, res, next) => setBookingStatus(req, res, next, 'confirmed');
export const rejectBooking = (req, res, next) => setBookingStatus(req, res, next, 'rejected');
export const cancelBooking = (req, res, next) => setBookingStatus(req, res, next, 'cancelled');

export const assignDriver = async (req, res, next) => {
  try {
    await query('UPDATE bookings SET driverId = ? WHERE id = ?', [req.body.driverId || null, req.params.id]);
    const rows = await query('SELECT * FROM bookings WHERE id = ? LIMIT 1', [req.params.id]);
    res.status(200).json({ success: true, data: formatBooking(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const removeDriver = async (req, res, next) => {
  try {
    await query('UPDATE bookings SET driverId = NULL WHERE id = ?', [req.params.id]);
    const rows = await query('SELECT * FROM bookings WHERE id = ? LIMIT 1', [req.params.id]);
    res.status(200).json({ success: true, data: formatBooking(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const assignVehicle = async (req, res, next) => {
  try {
    await query('UPDATE bookings SET vehicleId = ? WHERE id = ?', [req.body.vehicleId || null, req.params.id]);
    const rows = await query('SELECT * FROM bookings WHERE id = ? LIMIT 1', [req.params.id]);
    res.status(200).json({ success: true, data: formatBooking(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const recordPayment = async (req, res, next) => {
  try {
    await query("UPDATE bookings SET paymentStatus = 'paid' WHERE id = ?", [req.params.id]);
    const rows = await query('SELECT * FROM bookings WHERE id = ? LIMIT 1', [req.params.id]);
    res.status(200).json({ success: true, data: formatBooking(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const updateBookingStatus = async (req, res, next) => {
  return setBookingStatus(req, res, next, req.body.status || 'confirmed');
};

export const getMyBookings = async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM bookings WHERE userId = ? ORDER BY createdAt DESC', [req.user.id]);
    res.status(200).json({ success: true, data: rows.map((b) => formatBooking(b)) });
  } catch (error) {
    next(error);
  }
};
