import { query, generateId, safeJson } from '../config/db.js';

const formatPayment = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    transactionId: row.transactionId,
    receiptNumber: row.receiptNumber,
    booking: row.bookingId ? { _id: row.bookingId, bookingId: row.bookingId } : null,
    amount: Number(row.amount || 0),
    paymentMethod: row.paymentMethod,
    paymentType: row.paymentType,
    status: row.status,
    notes: row.notes,
    customer: safeJson(row.customer_json, {}),
    createdAt: row.createdAt,
  };
};

export const getPaymentStatistics = async (req, res, next) => {
  try {
    const rows = await query('SELECT amount, status, createdAt FROM payments');
    const today = new Date().toISOString().split('T')[0];

    let totalCollected = 0;
    let pendingPayments = 0;
    let refunds = 0;
    let todayCollection = 0;

    for (const r of rows) {
      const amt = Number(r.amount || 0);
      if (r.status === 'paid') {
        totalCollected += amt;
        if (String(r.createdAt || '').startsWith(today)) todayCollection += amt;
      } else if (r.status === 'pending' || r.status === 'processing') {
        pendingPayments += amt;
      } else if (r.status === 'refunded') {
        refunds += amt;
      }
    }

    res.status(200).json({
      success: true,
      data: {
        totalRevenue: Math.max(0, totalCollected - refunds),
        totalCollected,
        pendingPayments,
        refunds,
        todayCollection,
        outstandingAmount: pendingPayments,
        charts: {
          monthlyRevenue: [],
          dailyCollections: [],
          methodDistribution: [],
          statusDistribution: [],
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllPayments = async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM payments ORDER BY createdAt DESC');
    const data = rows.map(formatPayment);
    res.status(200).json({
      success: true,
      data,
      pagination: { total: data.length, page: 1, limit: 20, totalPages: 1 },
    });
  } catch (error) {
    next(error);
  }
};

export const getPaymentById = async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM payments WHERE id = ? LIMIT 1', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Payment not found' });
    res.status(200).json({ success: true, data: formatPayment(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const recordCashPayment = async (req, res, next) => {
  try {
    const id = generateId();
    const transactionId = `CASH-${Math.floor(100000 + Math.random() * 900000)}`;
    const receiptNumber = `RCP-${Math.floor(10000 + Math.random() * 90000)}`;
    const { bookingId, amount, paymentMethod = 'cash', notes, customer } = req.body;

    await query(
      `INSERT INTO payments (id, transactionId, receiptNumber, bookingId, amount, paymentMethod, paymentType, status, notes, customer_json)
       VALUES (?, ?, ?, ?, ?, ?, 'rental', 'paid', ?, ?)`,
      [id, transactionId, receiptNumber, bookingId || null, Number(amount || 0), paymentMethod, notes || '', JSON.stringify(customer || {})]
    );
    const rows = await query('SELECT * FROM payments WHERE id = ? LIMIT 1', [id]);
    res.status(201).json({ success: true, data: formatPayment(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    await query("UPDATE payments SET status = 'paid' WHERE id = ?", [req.params.id]);
    const rows = await query('SELECT * FROM payments WHERE id = ? LIMIT 1', [req.params.id]);
    res.status(200).json({ success: true, data: formatPayment(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const initiateRefund = async (req, res, next) => {
  try {
    await query("UPDATE payments SET status = 'refunded' WHERE id = ?", [req.params.id]);
    const rows = await query('SELECT * FROM payments WHERE id = ? LIMIT 1', [req.params.id]);
    res.status(200).json({ success: true, data: formatPayment(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const getRefunds = async (req, res, next) => {
  try {
    const rows = await query("SELECT * FROM payments WHERE status IN ('refunded', 'refund_pending') ORDER BY createdAt DESC");
    res.status(200).json({ success: true, data: rows.map(formatPayment) });
  } catch (error) {
    next(error);
  }
};

export const getSecurityDeposits = async (req, res, next) => {
  try {
    const rows = await query("SELECT * FROM payments WHERE paymentType = 'security_deposit' ORDER BY createdAt DESC");
    res.status(200).json({ success: true, data: rows.map(formatPayment) });
  } catch (error) {
    next(error);
  }
};

export const settleSecurityDeposit = async (req, res, next) => {
  try {
    await query("UPDATE payments SET status = 'refunded' WHERE id = ?", [req.params.id]);
    const rows = await query('SELECT * FROM payments WHERE id = ? LIMIT 1', [req.params.id]);
    res.status(200).json({ success: true, data: formatPayment(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const initiateEsewa = async (req, res) => res.status(200).json({ success: true, message: 'eSewa initiated' });
export const verifyEsewa = async (req, res) => res.status(200).json({ success: true, message: 'eSewa verified' });
export const initiateKhalti = async (req, res) => res.status(200).json({ success: true, message: 'Khalti initiated' });
export const verifyKhalti = async (req, res) => res.status(200).json({ success: true, message: 'Khalti verified' });
export const initiateFonepay = async (req, res) => res.status(200).json({ success: true, message: 'Fonepay initiated' });
export const createPaymentSession = async (req, res) => res.status(200).json({ success: true, sessionId: generateId() });
export const getPaymentStatus = async (req, res) => res.status(200).json({ success: true, status: 'paid' });
