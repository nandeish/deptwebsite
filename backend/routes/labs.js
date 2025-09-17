const express = require('express');
const db = require('../db');
const router = express.Router();

// Get all labs
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT l.id, l.name, l.description, u.name AS incharge
       FROM labs l
       LEFT JOIN users u ON l.incharge_id = u.id`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch labs', details: err.message });
  }
});

// Update lab (faculty only)
router.put('/:id', async (req, res) => {
  const { name, description, incharge_id } = req.body;
  try {
    await db.query(
      'UPDATE labs SET name = ?, description = ?, incharge_id = ? WHERE id = ?',
      [name, description, incharge_id, req.params.id]
    );
    res.json({ message: 'Lab updated.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update lab', details: err.message });
  }
});

module.exports = router;
