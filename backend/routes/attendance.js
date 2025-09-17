const express = require('express');
const db = require('../db');
const router = express.Router();

// Get attendance for a student (student view)
router.get('/student/:student_id', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT a.id, a.date, a.status, u.name AS marked_by
       FROM attendance a
       JOIN users u ON a.faculty_id = u.id
       WHERE a.student_id = ?
       ORDER BY a.date DESC`,
      [req.params.student_id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch attendance', details: err.message });
  }
});

// Mark attendance (faculty only)
router.post('/mark', async (req, res) => {
  const { student_id, faculty_id, date, status } = req.body;
  if (!student_id || !faculty_id || !date || !status) {
    return res.status(400).json({ error: 'All fields required.' });
  }
  try {
    await db.query(
      'INSERT INTO attendance (student_id, faculty_id, date, status) VALUES (?, ?, ?, ?)',
      [student_id, faculty_id, date, status]
    );
    res.json({ message: 'Attendance marked.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark attendance', details: err.message });
  }
});

module.exports = router;
