import { query, generateId, safeJson, isDbUnavailableError } from '../config/db.js';

export const formatVehicle = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    slug: row.slug,
    brand: row.brand,
    category: row.category,
    modelYear: row.modelYear,
    registrationNumber: row.registrationNumber || undefined,
    images: safeJson(row.images_json, ['/cars/creta.png']),
    seats: row.seats,
    transmission: row.transmission,
    fuelType: row.fuelType,
    hasAC: Boolean(row.hasAC),
    pricing: safeJson(row.pricing_json, {
      dailyWithDriver: 8500,
      dailySelfDrive: 7000,
      securityDeposit: 25000,
    }),
    specifications: safeJson(row.specifications_json, {}),
    features: safeJson(row.features_json, []),
    suitableFor: safeJson(row.suitableFor_json, []),
    description: row.description || '',
    status: row.status || 'available',
    isFeatured: Boolean(row.isFeatured),
    rating: Number(row.rating || 4.8),
    reviewCount: Number(row.reviewCount || 0),
    ownershipType: row.ownershipType || 'company',
    documents: safeJson(row.documents_json, {}),
    createdAt: row.createdAt,
  };
};

const OCCASION_CATALOG = [
  { id: 'wedding', title: 'Wedding & Marriage', badge: 'Luxury Convoy' },
  { id: 'family-trip', title: 'Family Trips & Vacations', badge: 'Spacious Comfort' },
  { id: 'airport-transfer', title: 'Airport Pickup & Drop', badge: '24/7 Punctual' },
  { id: 'tourism', title: 'Tourism & Sightseeing', badge: '4x4 Offroad' },
  { id: 'pilgrimage', title: 'Religious Trips & Pilgrimage', badge: 'Holy Circuits' },
  { id: 'corporate', title: 'Business & Corporate Travel', badge: 'Executive Class' },
  { id: 'special-celebration', title: 'Birthday & Special Celebrations', badge: 'Special Moments' },
  { id: 'festivals', title: 'Festivals & Family Gatherings', badge: 'Festive Season' },
  { id: 'events', title: 'Events & Parties', badge: 'VIP Logistics' },
  { id: 'medical-travel', title: 'Medical & Emergency Travel', badge: 'Priority Support' },
  { id: 'photoshoot', title: 'Photoshoots & Film Production', badge: 'Cinematic Ready' },
  { id: 'group-travel', title: 'Group Travel', badge: '14-16 Seaters' },
];

export const getVehicles = async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM vehicles ORDER BY isFeatured DESC, createdAt DESC');
    let list = rows.map(formatVehicle);

    const { category, transmission, fuelType, seats, search, maxPrice, occasion, sortBy } = req.query;
    if (category && category.toLowerCase() !== 'all') {
      list = list.filter((v) => (v.category || '').toLowerCase() === category.toLowerCase());
    }
    if (transmission && transmission.toLowerCase() !== 'all') {
      list = list.filter((v) => (v.transmission || '').toLowerCase() === transmission.toLowerCase());
    }
    if (fuelType && fuelType.toLowerCase() !== 'all') {
      list = list.filter((v) => (v.fuelType || '').toLowerCase() === fuelType.toLowerCase());
    }
    if (seats && seats !== 'all') {
      const minSeats = Number(seats);
      if (!Number.isNaN(minSeats)) list = list.filter((v) => (v.seats || 0) >= minSeats);
    }
    if (maxPrice) {
      const maxP = Number(maxPrice);
      if (!Number.isNaN(maxP)) {
        list = list.filter((v) => (v.pricing?.dailyWithDriver || 0) <= maxP);
      }
    }
    if (occasion) {
      list = list.filter((v) => (v.suitableFor || []).includes(occasion));
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (v) =>
          v.name.toLowerCase().includes(q) ||
          v.brand.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price_asc') {
      list.sort((a, b) => (a.pricing?.dailyWithDriver || 0) - (b.pricing?.dailyWithDriver || 0));
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => (b.pricing?.dailyWithDriver || 0) - (a.pricing?.dailyWithDriver || 0));
    } else if (sortBy === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    res.status(200).json({ success: true, count: list.length, data: list });
  } catch (error) {
    if (isDbUnavailableError(error)) {
      return res.status(200).json({ success: true, dbConnected: false, count: 0, data: [] });
    }
    next(error);
  }
};

export const getVehicle = async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM vehicles WHERE id = ? OR slug = ? LIMIT 1', [
      req.params.id,
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }
    res.status(200).json({ success: true, data: formatVehicle(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const rows = await query('SELECT DISTINCT category FROM vehicles');
    res.status(200).json({ success: true, data: rows.map((r) => r.category) });
  } catch (error) {
    next(error);
  }
};

export const createVehicle = async (req, res, next) => {
  try {
    const data = req.body;
    const reg = data.registrationNumber ? String(data.registrationNumber).trim().toUpperCase() : null;

    if (reg) {
      const dup = await query('SELECT id FROM vehicles WHERE LOWER(registrationNumber) = LOWER(?) LIMIT 1', [reg]);
      if (dup.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Vehicle with registration number "${reg}" is already registered.`,
        });
      }
    }

    const id = generateId();
    const baseSlug = (data.slug || data.name || 'vehicle')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'vehicle';
    let slug = baseSlug;
    const existingSlug = await query('SELECT id FROM vehicles WHERE slug = ? LIMIT 1', [slug]);
    if (existingSlug.length > 0) {
      slug = `${baseSlug}-${id.slice(-4)}`;
    }

    await query(
      `INSERT INTO vehicles (
        id, name, slug, brand, category, modelYear, registrationNumber,
        images_json, seats, transmission, fuelType, hasAC, pricing_json,
        specifications_json, features_json, suitableFor_json, description,
        status, isFeatured, ownershipType, documents_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        data.name || 'New Vehicle',
        slug,
        data.brand || 'Nepal On Wheel',
        (data.category || 'suv').toLowerCase(),
        Number(data.modelYear || 2024),
        reg,
        JSON.stringify(data.images?.length ? data.images : ['/cars/creta.png']),
        Number(data.seats || 5),
        data.transmission || 'Automatic',
        data.fuelType || 'Petrol',
        data.hasAC !== false ? 1 : 0,
        JSON.stringify(data.pricing || { dailyWithDriver: 8500, dailySelfDrive: 7000, securityDeposit: 25000 }),
        JSON.stringify(data.specifications || {}),
        JSON.stringify(data.features || []),
        JSON.stringify(data.suitableFor || []),
        data.description || '',
        data.status || 'available',
        data.isFeatured ? 1 : 0,
        data.ownershipType || 'company',
        JSON.stringify(data.documents || {}),
      ]
    );

    const rows = await query('SELECT * FROM vehicles WHERE id = ? LIMIT 1', [id]);
    res.status(201).json({
      success: true,
      message: 'Vehicle registered successfully',
      data: formatVehicle(rows[0]),
    });
  } catch (error) {
    next(error);
  }
};

export const updateVehicle = async (req, res, next) => {
  try {
    const existingRows = await query('SELECT * FROM vehicles WHERE id = ? LIMIT 1', [req.params.id]);
    if (existingRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }
    const existing = formatVehicle(existingRows[0]);
    const body = req.body;

    await query(
      `UPDATE vehicles SET
        name = ?, brand = ?, category = ?, modelYear = ?, registrationNumber = ?,
        images_json = ?, seats = ?, transmission = ?, fuelType = ?, hasAC = ?,
        pricing_json = ?, specifications_json = ?, features_json = ?,
        suitableFor_json = ?, description = ?, status = ?, isFeatured = ?
      WHERE id = ?`,
      [
        body.name ?? existing.name,
        body.brand ?? existing.brand,
        body.category ?? existing.category,
        Number(body.modelYear ?? existing.modelYear),
        body.registrationNumber !== undefined ? (body.registrationNumber || null) : (existing.registrationNumber || null),
        JSON.stringify(body.images ?? existing.images),
        Number(body.seats ?? existing.seats),
        body.transmission ?? existing.transmission,
        body.fuelType ?? existing.fuelType,
        body.hasAC !== undefined ? (body.hasAC ? 1 : 0) : (existing.hasAC ? 1 : 0),
        JSON.stringify(body.pricing ?? existing.pricing),
        JSON.stringify(body.specifications ?? existing.specifications),
        JSON.stringify(body.features ?? existing.features),
        JSON.stringify(body.suitableFor ?? existing.suitableFor),
        body.description ?? existing.description,
        body.status ?? existing.status,
        body.isFeatured !== undefined ? (body.isFeatured ? 1 : 0) : (existing.isFeatured ? 1 : 0),
        req.params.id,
      ]
    );

    const updated = await query('SELECT * FROM vehicles WHERE id = ? LIMIT 1', [req.params.id]);
    res.status(200).json({ success: true, data: formatVehicle(updated[0]) });
  } catch (error) {
    next(error);
  }
};

export const deleteVehicle = async (req, res, next) => {
  try {
    const result = await query('DELETE FROM vehicles WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }
    res.status(200).json({ success: true, message: 'Vehicle removed successfully' });
  } catch (error) {
    next(error);
  }
};

export const getFeaturedVehicles = async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM vehicles WHERE isFeatured = 1 ORDER BY rating DESC LIMIT 6');
    res.status(200).json({ success: true, data: rows.map(formatVehicle) });
  } catch (error) {
    if (isDbUnavailableError(error)) {
      return res.status(200).json({ success: true, dbConnected: false, data: [] });
    }
    next(error);
  }
};

export const checkAvailability = async (req, res, next) => {
  try {
    const rows = await query("SELECT COUNT(*) AS cnt FROM vehicles WHERE status = 'available'");
    res.status(200).json({ success: true, availableCount: rows[0]?.cnt || 0 });
  } catch (error) {
    if (isDbUnavailableError(error)) {
      return res.status(200).json({ success: true, dbConnected: false, availableCount: null });
    }
    next(error);
  }
};

export const getAvailableVehicles = async (req, res, next) => {
  try {
    return getVehicles(req, res, next);
  } catch (error) {
    next(error);
  }
};

export const getVehicleAvailability = async (req, res, next) => {
  try {
    const rows = await query(
      "SELECT startDate, endDate FROM bookings WHERE vehicleId = ? AND status IN ('confirmed', 'ongoing', 'pending')",
      [req.params.id]
    );
    res.status(200).json({ success: true, blockedDates: rows });
  } catch (error) {
    next(error);
  }
};

export const getVehicleReviews = async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM reviews WHERE vehicleId = ? ORDER BY createdAt DESC', [req.params.id]);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
};

export const getSimilarVehicles = async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM vehicles WHERE id != ? LIMIT 4', [req.params.id]);
    res.status(200).json({ success: true, data: rows.map(formatVehicle) });
  } catch (error) {
    next(error);
  }
};

export const calculatePriceEstimate = async (req, res, next) => {
  try {
    const { vehicleId, rentalType = 'with_driver', startDate, endDate } = req.body;
    const rows = await query('SELECT * FROM vehicles WHERE id = ? LIMIT 1', [vehicleId]);
    const vehicle = formatVehicle(rows[0]);
    const days = Math.max(
      1,
      Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) || 1
    );
    const dailyRate =
      rentalType === 'self_drive'
        ? vehicle?.pricing?.dailySelfDrive || 7000
        : vehicle?.pricing?.dailyWithDriver || 8500;
    const baseRentalAmount = dailyRate * days;
    const securityDeposit = rentalType === 'self_drive' ? vehicle?.pricing?.securityDeposit || 25000 : 0;

    res.status(200).json({
      success: true,
      data: {
        durationDays: days,
        dailyRate,
        baseRentalAmount,
        driverCharges: 0,
        discountAmount: 0,
        securityDeposit,
        estimatedTotal: baseRentalAmount + securityDeposit,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getOccasionsWithCounts = async (req, res, next) => {
  try {
    const rows = await query('SELECT suitableFor_json FROM vehicles');
    const counts = {};
    for (const r of rows) {
      const list = safeJson(r.suitableFor_json, []);
      for (const occ of list) {
        counts[occ] = (counts[occ] || 0) + 1;
      }
    }
    const data = OCCASION_CATALOG.map((o) => ({
      ...o,
      vehicleCount: counts[o.id] || 0,
    }));
    res.status(200).json({ success: true, data });
  } catch (error) {
    if (isDbUnavailableError(error)) {
      return res.status(200).json({ success: true, dbConnected: false, data: [] });
    }
    next(error);
  }
};
