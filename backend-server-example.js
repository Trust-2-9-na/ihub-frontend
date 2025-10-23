// Quick Backend Server Setup for IHMS
// This is a minimal example to get the cohort creation working

const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 9000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend server is running' });
});

// Mock cohort data storage (replace with real database)
let cohorts = [];
let nextId = 1;

// GET /api/admin/cohorts - List cohorts
app.get('/api/admin/cohorts', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.page_size) || 10;
  
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedCohorts = cohorts.slice(startIndex, endIndex);
  
  res.json({
    data: {
      cohort_count: cohorts.length,
      cohorts: paginatedCohorts,
      page: page,
      page_size: pageSize
    },
    status: 'success',
    status_code: 200
  });
});

// POST /api/admin/cohorts - Create cohort
app.post('/api/admin/cohorts', (req, res) => {
  try {
    const { name, description, start_date, end_date } = req.body;
    
    // Validation
    if (!name || !description || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, description, start_date, end_date'
      });
    }
    
    // Create new cohort
    const newCohort = {
      cohort_id: nextId++,
      name,
      description,
      start_date,
      end_date,
      created_at: new Date().toISOString(),
      created_by: 'admin', // In real app, get from auth token
      is_archived: false,
      users: []
    };
    
    cohorts.push(newCohort);
    
    res.status(201).json({
      success: true,
      data: newCohort,
      message: 'Cohort created successfully'
    });
    
  } catch (error) {
    console.error('Error creating cohort:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error: ' + error.message
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log(`📊 Cohorts API: http://localhost:${PORT}/api/admin/cohorts`);
});

module.exports = app;
