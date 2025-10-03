
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const router = express.Router();

const BCRYPT_ROUNDS = process.env.BCRYPT_ROUNDS ? Number(process.env.BCRYPT_ROUNDS) : 12;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Helper: check which password column exists in users table
let passwordColumn = null;
async function detectPasswordColumn() {
  if (passwordColumn) return passwordColumn;
  try {
    const [rows] = await db.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME IN ('password_hash','password') LIMIT 1`
    );
    if (rows && rows.length > 0) {
      passwordColumn = rows[0].COLUMN_NAME;
    } else {
      // default to password_hash
      passwordColumn = 'password_hash';
    }
  } catch (err) {
    console.error('Error detecting password column, defaulting to password_hash', err);
    passwordColumn = 'password_hash';
  }
  return passwordColumn;
}

function signToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

async function fetchUserByEmail(email) {
  const col = await detectPasswordColumn();
  const [rows] = await db.query(`SELECT id, username, email, bio, profile_picture_url, created_at, ${col} as password_hash FROM users WHERE email = ? LIMIT 1`, [email]);
  return rows[0];
}

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, email, password]
 *             properties:
 *               username: { type: string }
 *               email: { type: string }
 *               password: { type: string }
 *               bio: { type: string }
 *               profile_picture_url: { type: string }
 *     responses:
 *       201:
 *         description: Created user + token
 */
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, bio = null, profile_picture_url = null } = req.body;
    if (!username || !email || !password) return res.status(400).json({ error: 'username, email and password are required' });

    // simple validation
    if (password.length < 6) return res.status(400).json({ error: 'password must be >= 6 characters' });

    // detect password column
    const col = await detectPasswordColumn();

    // check unique email or username
    const [exist] = await db.query('SELECT id FROM users WHERE email = ? OR username = ? LIMIT 1', [email, username]);
    if (exist.length > 0) return res.status(400).json({ error: 'email or username already in use' });

    const hash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    // Insert using detected column
    const insertSql = `INSERT INTO users (username, email, ${col}, bio, profile_picture_url, created_at) VALUES (?, ?, ?, ?, ?, NOW())`;
    const params = [username, email, hash, bio, profile_picture_url];

    const [result] = await db.query(insertSql, params);
    const [rows] = await db.query('SELECT id, username, email, bio, profile_picture_url, created_at FROM users WHERE id = ?', [result.insertId]);
    const user = rows[0];

    const token = signToken(user);
    res.status(201).json({ user, token });
  } catch (err) {
    console.error('POST /auth/register error:', err);
    // common duplicate key detection
    if (err && err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'email or username already exists' });
    res.status(500).json({ error: 'Server error during register' });
  }
});

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login (email + password)
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email and password required' });

    const userRow = await fetchUserByEmail(email);
    if (!userRow) return res.status(400).json({ error: 'Invalid credentials' });

    const hash = userRow.password_hash;
    if (!hash) return res.status(500).json({ error: 'User has no password set (server misconfiguration)' });

    const match = await bcrypt.compare(password, hash);
    if (!match) return res.status(400).json({ error: 'Invalid credentials' });

    // fetch public user data
    const [rows] = await db.query('SELECT id, username, email, bio, profile_picture_url, created_at FROM users WHERE id = ?', [userRow.id]);
    const user = rows[0];
    const token = signToken(user);
    res.json({ user, token });
  } catch (err) {
    console.error('POST /auth/login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Return current user (needs Bearer token)
 *     tags: [Users]
 */
async function authMiddleware(req, res, next) {
  try {
    const auth = req.header('Authorization') || '';
    const m = auth.match(/^Bearer\s+(.+)$/i);
    if (!m) return res.status(401).json({ error: 'Authorization Bearer token required' });
    const token = m[1];
    const payload = jwt.verify(token, JWT_SECRET);
    // attach user
    req.user = payload;
    next();
  } catch (err) {
    console.error('Auth middleware error', err);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

router.get('/me', authMiddleware, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, username, email, bio, profile_picture_url, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!rows.length) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('GET /auth/me error', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
