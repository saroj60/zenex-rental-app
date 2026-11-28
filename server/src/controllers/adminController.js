import { query, generateId, safeJson } from '../config/db.js';
import { formatUser } from '../middleware/auth.js';

const formatDriver = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    driverId: row.driverId,
    name: row.name,
    phone: row.phone,
    email: row.email,
    avatar: row.avatar,
    licenseNumber: row.licenseNumber,
    licenseExpiry: row.licenseExpiry,
    licenseVerified: Boolean(row.licenseVerified),
    experienceYears: row.experienceYears,
    languages: safeJson(row.languages_json, ['Nepali', 'English']),
    status: row.status,
    rating: Number(row.rating || 4.9),
    totalTrips: row.totalTrips,
    dailyAllowance: Number(row.dailyAllowance || 1500),
    createdAt: row.createdAt,
  };
};

export const getDashboardData = async (req, res, next) => {
  try {
    const [vehRows, bookRows, custRows, drivRows, payRows] = await Promise.all([
      query('SELECT status, category FROM vehicles'),
      query('SELECT status FROM bookings'),
      query("SELECT COUNT(*) AS cnt FROM users WHERE role = 'customer'"),
      query('SELECT COUNT(*) AS cnt FROM drivers'),
      query("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE status = 'paid'"),
    ]);

    const totalVehicles = vehRows.length;
    const availableVehicles = vehRows.filter((v) => v.status === 'available').length;
    const rentedVehicles = vehRows.filter((v) => v.status === 'rented').length;

    const catCounts = {};
    for (const v of vehRows) {
      const c = v.category || 'other';
      catCounts[c] = (catCounts[c] || 0) + 1;
    }

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalVehicles,
          availableVehicles,
          rentedVehicles,
          totalBookings: bookRows.length,
          todayBookings: 0,
          totalCustomers: custRows[0]?.cnt || 0,
          totalDrivers: drivRows[0]?.cnt || 0,
          totalRevenue: Number(payRows[0]?.total || 0),
        },
        monthlyRevenue: [],
        bookingTrends: [],
        vehicleCategories: Object.entries(catCounts).map(([name, count]) => ({
          name,
          count,
          percentage: totalVehicles ? Math.round((count / totalVehicles) * 100) : 0,
          color: '#0755C9',
        })),
        bookingStatusDistribution: [],
        recentActivities: [],
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomers = async (req, res, next) => {
  try {
    const rows = await query("SELECT * FROM users WHERE role = 'customer' ORDER BY createdAt DESC");
    res.status(200).json({ success: true, data: rows.map(formatUser) });
  } catch (error) {
    next(error);
  }
};

export const verifyCustomerDoc = async (req, res, next) => {
  try {
    const isVerified = req.body.isVerified ? 1 : 0;
    await query('UPDATE users SET isVerified = ? WHERE id = ?', [isVerified, req.params.id]);
    const rows = await query('SELECT * FROM users WHERE id = ? LIMIT 1', [req.params.id]);
    res.status(200).json({ success: true, data: formatUser(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const getDrivers = async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM drivers ORDER BY createdAt DESC');
    res.status(200).json({ success: true, data: rows.map(formatDriver) });
  } catch (error) {
    next(error);
  }
};

export const getDriverById = async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM drivers WHERE id = ? LIMIT 1', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Driver not found' });
    res.status(200).json({ success: true, data: formatDriver(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const addDriver = async (req, res, next) => {
  try {
    const b = req.body;
    const id = generateId();
    const driverId = b.driverId || `DRV-${Math.floor(100 + Math.random() * 900)}`;
    await query(
      `INSERT INTO drivers (id, driverId, name, phone, email, avatar, licenseNumber, licenseExpiry, experienceYears, languages_json, status, dailyAllowance)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        driverId,
        b.name || 'New Driver',
        b.phone || '+977 9800000000',
        b.email || null,
        b.avatar || null,
        b.licenseNumber || null,
        b.licenseExpiry || null,
        Number(b.experienceYears || 3),
        JSON.stringify(b.languages || ['Nepali', 'English']),
        b.status || 'available',
        Number(b.dailyAllowance || 1500),
      ]
    );
    const rows = await query('SELECT * FROM drivers WHERE id = ? LIMIT 1', [id]);
    res.status(201).json({ success: true, data: formatDriver(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const updateDriver = async (req, res, next) => {
  try {
    const b = req.body;
    await query(
      `UPDATE drivers SET name = COALESCE(?, name), phone = COALESCE(?, phone), email = COALESCE(?, email),
       licenseNumber = COALESCE(?, licenseNumber), status = COALESCE(?, status) WHERE id = ?`,
      [b.name || null, b.phone || null, b.email || null, b.licenseNumber || null, b.status || null, req.params.id]
    );
    const rows = await query('SELECT * FROM drivers WHERE id = ? LIMIT 1', [req.params.id]);
    res.status(200).json({ success: true, data: formatDriver(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const deleteDriver = async (req, res, next) => {
  try {
    await query('DELETE FROM drivers WHERE id = ?', [req.params.id]);
    res.status(200).json({ success: true, message: 'Driver removed' });
  } catch (error) {
    next(error);
  }
};

export const getDriverStatistics = async (req, res, next) => {
  try {
    const rows = await query('SELECT status, COUNT(*) AS cnt FROM drivers GROUP BY status');
    const stats = { total: 0, available: 0, on_trip: 0, offline: 0 };
    for (const r of rows) {
      stats[r.status] = r.cnt;
      stats.total += r.cnt;
    }
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

export const updateDriverStatus = async (req, res, next) => {
  try {
    await query('UPDATE drivers SET status = ? WHERE id = ?', [req.body.status || 'available', req.params.id]);
    const rows = await query('SELECT * FROM drivers WHERE id = ? LIMIT 1', [req.params.id]);
    res.status(200).json({ success: true, data: formatDriver(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const verifyDriverLicense = async (req, res, next) => {
  try {
    await query('UPDATE drivers SET licenseVerified = ? WHERE id = ?', [req.body.verified ? 1 : 0, req.params.id]);
    const rows = await query('SELECT * FROM drivers WHERE id = ? LIMIT 1', [req.params.id]);
    res.status(200).json({ success: true, data: formatDriver(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const getDriverTrips = async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM bookings WHERE driverId = ? ORDER BY startDate DESC', [req.params.id]);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
};

export const assignDriverTrip = async (req, res, next) => {
  try {
    await query('UPDATE bookings SET driverId = ? WHERE id = ?', [req.params.id, req.body.bookingId]);
    res.status(200).json({ success: true, message: 'Driver assigned to trip' });
  } catch (error) {
    next(error);
  }
};

export const getMaintenance = async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM maintenance ORDER BY createdAt DESC');
    res.status(200).json({
      success: true,
      data: rows.map((r) => ({ ...r, _id: r.id })),
    });
  } catch (error) {
    next(error);
  }
};

export const addMaintenance = async (req, res, next) => {
  try {
    const id = generateId();
    const { vehicle, title, description, type, cost, status, scheduledDate } = req.body;
    await query(
      `INSERT INTO maintenance (id, vehicleId, title, description, type, cost, status, scheduledDate)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, vehicle || null, title || 'Service', description || '', type || 'service', Number(cost || 0), status || 'scheduled', scheduledDate || null]
    );
    const rows = await query('SELECT * FROM maintenance WHERE id = ? LIMIT 1', [id]);
    res.status(201).json({ success: true, data: { ...rows[0], _id: rows[0].id } });
  } catch (error) {
    next(error);
  }
};
