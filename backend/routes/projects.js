const express = require('express');
const db = require('../db');
const router = express.Router();

// Get all projects (students/faculty)
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.id, p.title, p.description, p.year, u.name AS faculty
       FROM projects p
       LEFT JOIN users u ON p.faculty_id = u.id`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch projects', details: err.message });
  }
});

// Add a new project (faculty only)
router.post('/', async (req, res) => {
  const { title, description, year, faculty_id, student_ids } = req.body;
  if (!title || !faculty_id || !Array.isArray(student_ids)) {
    return res.status(400).json({ error: 'Title, faculty_id, and student_ids are required.' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO projects (title, description, year, faculty_id) VALUES (?, ?, ?, ?)',
      [title, description || null, year || null, faculty_id]
    );
    const projectId = result.insertId;
    // Assign students to project
    for (const sid of student_ids) {
      await db.query('INSERT INTO projects_students (project_id, student_id) VALUES (?, ?)', [projectId, sid]);
    }
    res.json({ message: 'Project added', project_id: projectId });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add project', details: err.message });
  }
});

module.exports = router;
