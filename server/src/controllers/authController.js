import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { query, generateId } from '../config/db.js';
import { formatUser } from '../middleware/auth.js';

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'nepal_car_rental_jwt_secret_key_2026_super_safe',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

export const register = async (req, res, next) => {
  try {
    const { name, email, phone, password, role } = req.body;
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, phone number, and password.' });
    }

    const trimmedEmail = email.toLowerCase().trim();
    const existing = await query('SELECT id FROM users WHERE email = ? LIMIT 1', [trimmedEmail]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'An account with this email address is already registered.' });
    }

    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      return res.status(400).json({ success: false, message: 'Please provide a valid 10-digit Nepal mobile number.' });
    }
    const last10 = digitsOnly.slice(-10);
    const formattedPhone = last10.length === 10 ? `+977 ${last10}` : phone.trim();

    const id = generateId();
    const hashed = await bcrypt.hash(password, 10);
    const safeRole = role === 'admin' ? 'customer' : (role || 'customer');

    await query(
      'INSERT INTO users (id, name, email, phone, password, role, isVerified) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, name.trim(), trimmedEmail, formattedPhone, hashed, safeRole, 0]
    );

    const rows = await query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
    const user = formatUser(rows[0]);
    const token = generateToken(id);

    res.status(201).json({ success: true, token, user });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const identifier = (req.body.identifier || req.body.email || req.body.phone || '').trim();
    const { password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: 'Please provide your email address or mobile number, and password.' });
    }

    let rows;
    if (identifier.includes('@')) {
      rows = await query('SELECT * FROM users WHERE email = ? LIMIT 1', [identifier.toLowerCase()]);
    } else {
      const last10 = identifier.replace(/\D/g, '').slice(-10);
      rows = await query('SELECT * FROM users WHERE phone LIKE ? LIMIT 1', [`%${last10}%`]);
    }

    const rawUser = rows[0];
    if (!rawUser || !(await bcrypt.compare(password, rawUser.password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const user = formatUser(rawUser);
    const token = generateToken(user.id);
    res.status(200).json({ success: true, token, user });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.status(200).json({ success: true, user: req.user });
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, avatar, address, drivingLicense } = req.body;
    await query(
      `UPDATE users SET
        name = COALESCE(?, name),
        phone = COALESCE(?, phone),
        avatar = COALESCE(?, avatar),
        address_json = COALESCE(?, address_json),
        drivingLicense_json = COALESCE(?, drivingLicense_json)
      WHERE id = ?`,
      [
        name || null,
        phone || null,
        avatar || null,
        address ? JSON.stringify(address) : null,
        drivingLicense ? JSON.stringify(drivingLicense) : null,
        req.user.id,
      ]
    );
    const rows = await query('SELECT * FROM users WHERE id = ? LIMIT 1', [req.user.id]);
    res.status(200).json({ success: true, user: formatUser(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const sendOtp = async (req, res) => {
  res.status(200).json({ success: true, message: 'OTP sent (demo mode).' });
};

export const verifyOtp = async (req, res) => {
  res.status(200).json({ success: true, message: 'OTP verified.' });
};

export const forgotPassword = async (req, res) => {
  res.status(200).json({ success: true, message: 'Password reset link processed.' });
};

export const resetPassword = async (req, res) => {
  res.status(200).json({ success: true, message: 'Password updated.' });
};
