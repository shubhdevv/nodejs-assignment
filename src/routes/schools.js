const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { pool } = require('../db');

const router = express.Router();

// POST /addSchool
router.post(
  '/addSchool',
  [
    body('name').isString().trim().notEmpty().isLength({ max: 255 }),
    body('address').isString().trim().notEmpty().isLength({ max: 255 }),
    body('latitude').isFloat({ min: -90, max: 90 }).toFloat(),
    body('longitude').isFloat({ min: -180, max: 180 }).toFloat(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, errors: errors.array() });
    }
    const { name, address, latitude, longitude } = req.body;
    try {
      const [result] = await pool.execute(
        'INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)',
        [name, address, latitude, longitude]
      );
      return res.status(201).json({
        ok: true,
        message: 'School added successfully',
        data: { id: result.insertId, name, address, latitude, longitude },
      });
    } catch (err) {
      console.error('DB insert error:', err);
      return res.status(500).json({ ok: false, message: 'Database error' });
    }
  }
);

// GET /listSchools?lat=..&lon=..
router.get(
  '/listSchools',
  [
    query('lat').exists().withMessage('lat is required').isFloat({ min: -90, max: 90 }).toFloat(),
    query('lon').exists().withMessage('lon is required').isFloat({ min: -180, max: 180 }).toFloat(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, errors: errors.array() });
    }
    const { lat, lon } = req.query;

     const sql = `
      SELECT
        id, name, address, latitude, longitude,
        (6371 * ACOS(
          COS(RADIANS(?)) * COS(RADIANS(latitude)) *
          COS(RADIANS(longitude) - RADIANS(?)) +
          SIN(RADIANS(?)) * SIN(RADIANS(latitude))
        )) AS distance_km
      FROM schools
      ORDER BY distance_km ASC, id ASC
    `;

    try {
      const [rows] = await pool.execute(sql, [lat, lon, lat]);
      return res.json({
        ok: true,
        count: rows.length,
        data: rows.map(r => ({
          id: r.id,
          name: r.name,
          address: r.address,
          latitude: Number(r.latitude),
          longitude: Number(r.longitude),
          distance_km: r.distance_km !== null ? Number(r.distance_km.toFixed(3)) : null,
        })),
      });
    } catch (err) {
      console.error('DB fetch error:', err);
      return res.status(500).json({ ok: false, message: 'Database error' });
    }
  }
);

module.exports = router;
