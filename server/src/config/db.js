import mysql from 'mysql2/promise';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

let pool = null;

export const generateId = () => crypto.randomBytes(12).toString('hex');

export const safeJson = (value, fallback = null) => {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

export const getPool = () => {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST || '127.0.0.1',
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || 'u786674613_zenexcar',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return pool;
};

export const query = async (sql, params = []) => {
  const [rows] = await getPool().execute(sql, params);
  return rows;
};

export const isDbUnavailableError = (err) =>
  Boolean(
    err &&
      [
        'ER_ACCESS_DENIED_ERROR',
        'ER_BAD_DB_ERROR',
        'ER_NO_SUCH_TABLE',
        'ECONNREFUSED',
        'ETIMEDOUT',
        'ENOTFOUND',
      ].includes(err.code)
  );

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    phone VARCHAR(40),
    password VARCHAR(255) NOT NULL,
    role ENUM('customer', 'staff', 'admin', 'driver') NOT NULL DEFAULT 'customer',
    avatar TEXT,
    isVerified TINYINT(1) NOT NULL DEFAULT 0,
    address_json LONGTEXT,
    drivingLicense_json LONGTEXT,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS vehicles (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(180) NOT NULL,
    brand VARCHAR(100) NOT NULL,
    category VARCHAR(80) NOT NULL DEFAULT 'suv',
    modelYear INT NOT NULL DEFAULT 2024,
    registrationNumber VARCHAR(60) NULL UNIQUE,
    images_json LONGTEXT NOT NULL,
    seats INT NOT NULL DEFAULT 5,
    transmission VARCHAR(40) NOT NULL DEFAULT 'Automatic',
    fuelType VARCHAR(40) NOT NULL DEFAULT 'Petrol',
    hasAC TINYINT(1) NOT NULL DEFAULT 1,
    pricing_json LONGTEXT NOT NULL,
    specifications_json LONGTEXT,
    features_json LONGTEXT,
    suitableFor_json LONGTEXT,
    description TEXT,
    status VARCHAR(40) NOT NULL DEFAULT 'available',
    isFeatured TINYINT(1) NOT NULL DEFAULT 0,
    rating DECIMAL(3,2) NOT NULL DEFAULT 4.80,
    reviewCount INT NOT NULL DEFAULT 0,
    ownershipType VARCHAR(40) NOT NULL DEFAULT 'company',
    documents_json LONGTEXT,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS drivers (
    id VARCHAR(36) PRIMARY KEY,
    driverId VARCHAR(40) NOT NULL,
    name VARCHAR(150) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    email VARCHAR(190),
    avatar TEXT,
    licenseNumber VARCHAR(80),
    licenseExpiry DATE NULL,
    licenseVerified TINYINT(1) NOT NULL DEFAULT 1,
    experienceYears INT NOT NULL DEFAULT 3,
    languages_json LONGTEXT,
    status VARCHAR(40) NOT NULL DEFAULT 'available',
    rating DECIMAL(3,2) NOT NULL DEFAULT 4.90,
    totalTrips INT NOT NULL DEFAULT 0,
    dailyAllowance DECIMAL(10,2) NOT NULL DEFAULT 1500.00,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS bookings (
    id VARCHAR(36) PRIMARY KEY,
    bookingId VARCHAR(40) NOT NULL UNIQUE,
    vehicleId VARCHAR(36) NULL,
    driverId VARCHAR(36) NULL,
    userId VARCHAR(36) NULL,
    rentalType VARCHAR(40) NOT NULL DEFAULT 'with_driver',
    pickupLocation_json LONGTEXT,
    dropoffLocation_json LONGTEXT,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    pickupTime VARCHAR(30) DEFAULT '09:00 AM',
    returnTime VARCHAR(30) DEFAULT '06:00 PM',
    customerDetails_json LONGTEXT,
    pricing_json LONGTEXT,
    status VARCHAR(40) NOT NULL DEFAULT 'pending',
    paymentStatus VARCHAR(40) NOT NULL DEFAULT 'pending',
    paymentMethod VARCHAR(40) DEFAULT 'cash',
    notes TEXT,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS payments (
    id VARCHAR(36) PRIMARY KEY,
    transactionId VARCHAR(60) NOT NULL UNIQUE,
    receiptNumber VARCHAR(60),
    bookingId VARCHAR(36) NULL,
    userId VARCHAR(36) NULL,
    amount DECIMAL(12,2) NOT NULL DEFAULT 0,
    paymentMethod VARCHAR(40) NOT NULL DEFAULT 'cash',
    paymentType VARCHAR(40) NOT NULL DEFAULT 'rental',
    status VARCHAR(40) NOT NULL DEFAULT 'paid',
    notes TEXT,
    customer_json LONGTEXT,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS maintenance (
    id VARCHAR(36) PRIMARY KEY,
    vehicleId VARCHAR(36) NULL,
    title VARCHAR(180) NOT NULL,
    description TEXT,
    type VARCHAR(60) DEFAULT 'service',
    cost DECIMAL(12,2) DEFAULT 0,
    status VARCHAR(40) DEFAULT 'scheduled',
    scheduledDate DATE NULL,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS reviews (
    id VARCHAR(36) PRIMARY KEY,
    vehicleId VARCHAR(36) NULL,
    userId VARCHAR(36) NULL,
    customerName VARCHAR(120) NOT NULL,
    rating INT NOT NULL DEFAULT 5,
    comment TEXT,
    tripRoute VARCHAR(160),
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS newsletters (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(190) NOT NULL UNIQUE,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
];

const ensureDefaultUsers = async () => {
  const existing = await query('SELECT COUNT(*) AS cnt FROM users');
  if ((existing[0]?.cnt || 0) === 0) {
    const adminHash = await bcrypt.hash('adminpassword123', 10);
    const custHash = await bcrypt.hash('customerpassword123', 10);
    await query(
      `INSERT INTO users (id, name, email, phone, password, role, isVerified) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [generateId(), 'Saroj Bhagat', 'admin@nepalonwheel.com', '+977 9815769007', adminHash, 'admin', 1]
    );
    await query(
      `INSERT INTO users (id, name, email, phone, password, role, isVerified) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [generateId(), 'Demo Customer', 'customer@nepalonwheel.com', '+977 9815769007', custHash, 'customer', 1]
    );
  }
};

export const connectDB = async () => {
  try {
    const p = getPool();
    await p.query('SELECT 1');
    for (const stmt of SCHEMA_STATEMENTS) {
      await p.query(stmt);
    }
    await ensureDefaultUsers();
    console.log(`MySQL Connected: ${process.env.MYSQL_HOST || '127.0.0.1'}/${process.env.MYSQL_DATABASE || 'u786674613_zenexcar'}`);
  } catch (error) {
    console.error(`MySQL Connection Error: ${error.message}`);
  }
};
