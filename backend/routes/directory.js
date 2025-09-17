const express = require('express');
const db = require('../db');
const router = express.Router();

// Get all faculty (for directory)
router.get('/faculty', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.name, u.email, d.designation, d.office, u.department, u.phone
       FROM users u
       JOIN directory d ON u.id = d.user_id
       WHERE u.role = 'faculty'`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch faculty', details: err.message });
  }
});

// Get all students (admin only, for dashboard)
router.get('/students', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, name, email, department, phone FROM users WHERE role = 'student'`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch students', details: err.message });
  }
});

module.exports = router;
