// Entry point for the backend server
const express = require('express');
const path = require('path');
const db = require('./db');
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../')));


// API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/directory', require('./routes/directory'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/labs', require('./routes/labs'));

// Health and DB test endpoints
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend running' });
});
app.get('/api/db-test', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT 1 AS test');
    res.json({ status: 'DB connected', result: rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'DB connection failed', details: err.message });
  }
});

// 404 for API
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Fallback to index.html for SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
