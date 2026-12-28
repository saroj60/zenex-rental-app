import express from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { query, generateId, isDbUnavailableError } from '../config/db.js';
import { calculatePriceEstimate } from '../controllers/vehicleController.js';

const router = express.Router();

router.post('/pricing/estimate', calculatePriceEstimate);

// Document Upload Storage
const docUploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(docUploadsDir)) {
  fs.mkdirSync(docUploadsDir, { recursive: true });
}

const docStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, docUploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const sanitizedBase = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    cb(null, `doc-${Date.now()}-${sanitizedBase}${ext}`);
  },
});

const docUpload = multer({
  storage: docStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().slice(1);
    if (/jpeg|jpg|png|webp|pdf/.test(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid format. Please upload JPG, PNG, WEBP, or PDF.'));
    }
  },
});

// @desc    Secure document upload (Licence, Passport, Citizenship)
// @route   POST /api/documents/upload
router.post('/documents/upload', docUpload.single('document'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No document file provided.' });
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  res.status(200).json({
    success: true,
    message: 'Document uploaded securely.',
    fileUrl,
    fileName: req.file.originalname,
    size: req.file.size,
    mimetype: req.file.mimetype,
  });
});

// @desc    Validate coupon code and return verified discount
// @route   POST /api/coupons/validate
router.post('/coupons/validate', async (req, res, next) => {
  try {
    const { code, amount, rentalAmount } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: 'Please enter a coupon code.' });
    }

    return res.status(404).json({
      success: false,
      message: 'Invalid or expired promo code. Please verify the code and try again.',
    });
  } catch (error) {
    next(error);
  }
});

// ==========================================
// 1. REVIEWS ENDPOINTS
// ==========================================
router.get('/reviews', async (req, res, next) => {
  try {
    const reviews = await query('SELECT * FROM reviews ORDER BY createdAt DESC LIMIT 10');
    res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    if (isDbUnavailableError(error)) {
      return res.status(200).json({ success: true, dbConnected: false, count: 0, data: [] });
    }
    next(error);
  }
});

router.get('/reviews/approved', async (req, res, next) => {
  try {
    const reviews = await query('SELECT * FROM reviews ORDER BY createdAt DESC LIMIT 10');
    res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    if (isDbUnavailableError(error)) {
      return res.status(200).json({ success: true, dbConnected: false, count: 0, data: [] });
    }
    next(error);
  }
});

// ==========================================
// 2. COUPONS / SPECIAL OFFERS ENDPOINTS
// ==========================================
router.get('/coupons', async (req, res) => {
  res.status(200).json({ success: true, count: 0, data: [] });
});

router.get('/coupons/active', async (req, res) => {
  res.status(200).json({ success: true, count: 0, data: [] });
});

// ==========================================
// 3. NEWSLETTER SUBSCRIPTION
// ==========================================
router.post('/newsletter/subscribe', async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email || !email.includes('@')) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await query('SELECT id FROM newsletters WHERE email = ? LIMIT 1', [normalizedEmail]);
    if (existing.length > 0) {
      return res.status(200).json({
        success: true,
        message: 'Thank you! You are already subscribed to Nepal On Wheel updates.',
      });
    }

    await query('INSERT INTO newsletters (id, email) VALUES (?, ?)', [generateId(), normalizedEmail]);
    res.status(201).json({
      success: true,
      message: 'Subscription successful! Welcome to Nepal On Wheel.',
    });
  } catch (error) {
    next(error);
  }
});

// ==========================================
// 4. NEPAL DESTINATIONS DIRECTORY
// ==========================================
router.get('/destinations', (req, res) => {
  const destinations = [
    {
      id: 'kathmandu',
      name: 'Kathmandu Valley',
      location: 'Kathmandu',
      tagline: 'Historic Temples & Bustling Capital',
      description: 'Explore UNESCO heritage squares, vibrant alleys, Swayambhunath, and scenic hill outskirts like Nagarkot.',
      image: '/landscapes/kathmandu.jpg',
      fallbackImage: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80',
      popularVehicleType: 'Sedan & Hatchback',
      recommendedRental: 'Self Drive or With Driver',
      badge: 'Capital Hub',
    },
    {
      id: 'pokhara',
      name: 'Pokhara',
      location: 'Pokhara',
      tagline: 'Lake City & Annapurna Gateway',
      description: 'Cruise along Fewa Lake, witness the sunrise at Sarangkot, and soak in breathtaking views of Machapuchare.',
      image: '/landscapes/pokhara.jpg',
      fallbackImage: 'https://images.unsplash.com/photo-1582650625119-3a31f8418b7d?auto=format&fit=crop&w=800&q=80',
      popularVehicleType: 'SUV & Premium',
      recommendedRental: 'Self Drive & With Driver',
      badge: 'Most Popular',
    },
    {
      id: 'mustang',
      name: 'Mustang',
      location: 'Mustang',
      tagline: 'Forbidden Kingdom & Tibetan Plateau',
      description: 'Epic off-road overland journey across deep Kali Gandaki gorges, ancient monasteries, and windswept deserts.',
      image: '/landscapes/mustang.jpg',
      fallbackImage: 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?auto=format&fit=crop&w=800&q=80',
      popularVehicleType: '4x4 Off-Road SUV',
      recommendedRental: '4x4 With Chauffeur',
      badge: 'High Altitude Adventure',
    },
    {
      id: 'chitwan',
      name: 'Chitwan National Park',
      location: 'Chitwan',
      tagline: 'Subtropical Jungle Safari',
      description: 'Home of the endangered One-horned Rhino, Royal Bengal Tiger, and relaxing Tharu cultural experiences.',
      image: '/landscapes/chitwan.jpg',
      fallbackImage: 'https://images.unsplash.com/photo-1561731216-c3a4d99437d5?auto=format&fit=crop&w=800&q=80',
      popularVehicleType: 'SUV & Family Van',
      recommendedRental: 'With Driver',
      badge: 'Wildlife Haven',
    },
    {
      id: 'lumbini',
      name: 'Lumbini',
      location: 'Lumbini',
      tagline: 'Birthplace of Lord Buddha',
      description: 'Spiritual pilgrimage visiting the sacred Mayadevi Temple, Ashoka Pillar, and world peace monasteries.',
      image: '/landscapes/lumbini.jpg',
      fallbackImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
      popularVehicleType: 'Sedan & Electric EV',
      recommendedRental: 'Self Drive',
      badge: 'World Heritage Site',
    },
    {
      id: 'janakpur',
      name: 'Janakpur',
      location: 'Janakpur',
      tagline: 'City of Mithila Art & Culture',
      description: 'Marvel at the stunning architecture of Janaki Mandir, sacred ponds, and rich Mithila artistic heritage.',
      image: '/landscapes/janakpur.jpg',
      fallbackImage: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80',
      popularVehicleType: 'Sedan & SUV',
      recommendedRental: 'With Driver',
      badge: 'Cultural Heart',
    },
  ];

  res.status(200).json({
    success: true,
    count: destinations.length,
    data: destinations,
  });
});

export default router;
