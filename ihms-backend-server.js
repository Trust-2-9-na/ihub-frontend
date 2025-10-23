// IHMS Backend Server with Authentication Endpoints
// This server provides the API endpoints that the frontend expects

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

// Mock user data storage (replace with real database)
let users = [];
let nextUserId = 1;

// Initialize with sample users matching your database
users = [
  {
    user_id: 1,
    id: 'dd49567b-3041-4792-9168-5637d23518bd',
    username: 'sysadmin',
    email: 'sysadmin@domain.com',
    password: 'admin123', // In real app, this would be hashed
    role: 'admin',
    adminType: 'SystemAdmin',
    first_name: 'System',
    last_name: 'Admin',
    phone: '+1234567890',
    address: '123 Admin Street',
    bio: 'System Administrator',
    is_active: true,
    created_at: '2025-10-22T04:53:00.847Z',
    email_verified: true
  },
  {
    user_id: 2,
    id: '597a6bb5-692e-4b43-97a3-6fbd0217a802',
    username: 'tnachokwe',
    email: 'tnachokwe@gmail.com',
    password: 'password123', // In real app, this would be hashed
    role: 'supervisor',
    first_name: 'Tendai',
    last_name: 'Nachokwe',
    phone: '+1234567891',
    address: '456 Supervisor Avenue',
    bio: 'Experienced supervisor',
    department: 'Computer Science',
    organization: 'University of Technology',
    expertise: 'Software Engineering, Project Management',
    years_exp: 10,
    is_active: true,
    created_at: '2025-10-22T04:53:01.181Z',
    email_verified: true
  },
  {
    user_id: 3,
    id: '64fcb3e9-aea6-41aa-95c7-ee036a6ebfaa',
    username: 'phali',
    email: 'phali@gmail.com',
    password: 'password123', // In real app, this would be hashed
    role: 'student',
    first_name: 'Phali',
    last_name: 'Student',
    phone: '+1234567892',
    address: '789 Student Lane',
    bio: 'Computer Science student',
    school: 'University of Technology',
    program: 'Computer Science',
    year_of_study: '3rd Year',
    is_active: true,
    created_at: '2025-10-23T03:07:36.015Z',
    email_verified: false
  }
];

// Update nextUserId to continue from where we left off
nextUserId = 4;

// Helper function to generate JWT-like token
function generateToken(user) {
  // In a real app, use proper JWT library
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
    adminType: user.adminType,
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
  };
  return Buffer.from(JSON.stringify(payload)).toString('base64');
}

// POST /api/login - User login
app.post('/api/login', (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }
    
    // Find user by email
    const user = users.find(u => u.email === email);
    
    if (!user || user.password !== password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
    
    // Generate token
    const token = generateToken(user);
    
    res.json({
      success: true,
      data: {
        token,
        full_name: `${user.first_name} ${user.last_name}`,
        role: user.role,
        email: user.email
      },
      message: 'Login successful'
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/signup/student - Student signup
app.post('/api/signup/student', (req, res) => {
  try {
    const { first_name, last_name, email, password, school, role } = req.body;
    
    if (!first_name || !last_name || !email || !password || !school) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }
    
    // Check if user already exists
    if (users.find(u => u.email === email)) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists'
      });
    }
    
    // Create new user
    const newUser = {
      id: nextUserId++,
      first_name,
      last_name,
      email,
      password, // In real app, hash this
      school,
      role: role || 'student',
      created_at: new Date().toISOString(),
      is_verified: false
    };
    
    users.push(newUser);
    
    res.status(201).json({
      success: true,
      data: {
        email: newUser.email,
        profile_id: newUser.id,
        user_id: newUser.id,
        username: `${first_name} ${last_name}`
      },
      message: 'Student account created successfully. Please verify your email.'
    });
    
  } catch (error) {
    console.error('Student signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/signup/mentor - Mentor signup
app.post('/api/signup/mentor', (req, res) => {
  try {
    const { first_name, last_name, email, password, organization, role } = req.body;
    
    if (!first_name || !last_name || !email || !password || !organization) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }
    
    // Check if user already exists
    if (users.find(u => u.email === email)) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists'
      });
    }
    
    // Create new user
    const newUser = {
      id: nextUserId++,
      first_name,
      last_name,
      email,
      password, // In real app, hash this
      organization,
      role: role || 'mentor',
      created_at: new Date().toISOString(),
      is_verified: false
    };
    
    users.push(newUser);
    
    res.status(201).json({
      success: true,
      data: {
        email: newUser.email,
        profile_id: newUser.id,
        user_id: newUser.id,
        username: `${first_name} ${last_name}`
      },
      message: 'Mentor account created successfully. Please verify your email.'
    });
    
  } catch (error) {
    console.error('Mentor signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/signup/supervisor - Supervisor signup
app.post('/api/signup/supervisor', (req, res) => {
  try {
    const { first_name, last_name, email, password, organization } = req.body;
    
    if (!first_name || !last_name || !email || !password || !organization) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }
    
    // Check if user already exists
    if (users.find(u => u.email === email)) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists'
      });
    }
    
    // Create new user
    const newUser = {
      id: nextUserId++,
      first_name,
      last_name,
      email,
      password, // In real app, hash this
      organization,
      role: 'supervisor',
      created_at: new Date().toISOString(),
      is_verified: false
    };
    
    users.push(newUser);
    
    res.status(201).json({
      success: true,
      data: {
        email: newUser.email,
        profile_id: newUser.id,
        user_id: newUser.id,
        username: `${first_name} ${last_name}`
      },
      message: 'Supervisor account created successfully. Please verify your email.'
    });
    
  } catch (error) {
    console.error('Supervisor signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/auth/resend-verification - Resend verification email
app.post('/api/auth/resend-verification', (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }
    
    const user = users.find(u => u.email === email);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // In a real app, send actual verification email
    res.json({
      success: true,
      message: 'Verification email sent successfully'
    });
    
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/auth/check-verification - Check verification status
app.post('/api/auth/check-verification', (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }
    
    const user = users.find(u => u.email === email);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // For demo purposes, mark as verified
    user.is_verified = true;
    
    res.json({
      success: true,
      data: {
        verified: user.is_verified
      },
      message: 'Email verification status checked'
    });
    
  } catch (error) {
    console.error('Check verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Mock cohort data storage (replace with real database)
let cohorts = [];
let nextCohortId = 1;

// Initialize with some sample cohorts for testing
if (cohorts.length === 0) {
  cohorts = [
    {
      cohort_id: 1,
      name: 'Innovation Hub 2024 - Cohort A',
      description: 'First cohort of 2024 focusing on AI and machine learning projects',
      start_date: '2024-01-15',
      end_date: '2024-06-15',
      created_at: '2024-01-01T00:00:00.000Z',
      created_by: 'admin',
      is_archived: false,
      users: []
    },
    {
      cohort_id: 2,
      name: 'Innovation Hub 2024 - Cohort B',
      description: 'Second cohort of 2024 focusing on web development and mobile apps',
      start_date: '2024-03-01',
      end_date: '2024-08-01',
      created_at: '2024-02-15T00:00:00.000Z',
      created_by: 'admin',
      is_archived: false,
      users: []
    }
  ];
}

// Helper function to verify JWT-like token
function verifyToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  const token = authHeader.substring(7);
  try {
    // Decode the base64 token (in real app, use proper JWT verification)
    const payload = JSON.parse(Buffer.from(token, 'base64').toString());
    
    // Check if token is expired
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    
    return payload;
  } catch (error) {
    return null;
  }
}

// GET /api/student/cohorts - Get cohorts assigned to a student
app.get('/api/student/cohorts', (req, res) => {
  try {
    // Check authentication
    const user = verifyToken(req);
    if (!user) {
      // For testing purposes, allow unauthenticated access
      console.log('⚠️ Unauthenticated request to student cohorts - allowing for testing');
    } else {
      console.log('📋 Student cohorts request from user:', user.email, 'role:', user.role);
    }
    
    // In a real app, you would:
    // 1. Extract user ID from JWT token
    // 2. Query database for cohorts assigned to that student
    // 3. Return only the cohorts the student is enrolled in
    
    // For now, return all active cohorts as a mock
    const activeCohorts = cohorts.filter(cohort => !cohort.is_archived);
    
    res.json({
      success: true,
      data: activeCohorts,
      message: 'Student cohorts retrieved successfully'
    });
    
  } catch (error) {
    console.error('Error fetching student cohorts:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/admin/cohorts - List all cohorts (for admin)
app.get('/api/admin/cohorts', (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.page_size) || 10;
    
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedCohorts = cohorts.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      data: {
        cohort_count: cohorts.length,
        cohorts: paginatedCohorts,
        page: page,
        page_size: pageSize
      },
      message: 'Cohorts retrieved successfully'
    });
    
  } catch (error) {
    console.error('Error fetching cohorts:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/admin/cohorts - Create new cohort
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
      cohort_id: nextCohortId++,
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
      message: 'Internal server error'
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

// =====================================================
//                    PROFILE ENDPOINTS
// =====================================================

// GET /api/student/profile - Get student profile
app.get('/api/student/profile', (req, res) => {
  try {
    const { user_id } = req.query;
    
    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: 'user_id parameter is required'
      });
    }
    
    // Find user by user_id
    const user = users.find(u => u.user_id === parseInt(user_id));
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Return profile data
    res.json({
      success: true,
      data: {
        profile: {
          user_id: user.user_id,
          username: user.username,
          email: user.email,
          role: user.role,
          first_name: user.first_name,
          last_name: user.last_name,
          phone: user.phone,
          address: user.address,
          bio: user.bio,
          school: user.school,
          program: user.program,
          year_of_study: user.year_of_study,
          is_active: user.is_active,
          created_at: user.created_at
        }
      },
      message: 'Student profile retrieved successfully'
    });
    
  } catch (error) {
    console.error('Error fetching student profile:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/mentor/profile - Get mentor profile
app.get('/api/mentor/profile', (req, res) => {
  try {
    const { user_id } = req.query;
    
    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: 'user_id parameter is required'
      });
    }
    
    // Find user by user_id
    const user = users.find(u => u.user_id === parseInt(user_id));
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Return profile data
    res.json({
      success: true,
      data: {
        profile: {
          user_id: user.user_id,
          username: user.username,
          email: user.email,
          role: user.role,
          first_name: user.first_name,
          last_name: user.last_name,
          phone: user.phone,
          address: user.address,
          bio: user.bio,
          department: user.department,
          organization: user.organization,
          expertise: user.expertise,
          years_exp: user.years_exp,
          is_active: user.is_active,
          created_at: user.created_at
        }
      },
      message: 'Mentor profile retrieved successfully'
    });
    
  } catch (error) {
    console.error('Error fetching mentor profile:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/supervisor/profile - Get supervisor profile
app.get('/api/supervisor/profile', (req, res) => {
  try {
    const { user_id } = req.query;
    
    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: 'user_id parameter is required'
      });
    }
    
    // Find user by user_id
    const user = users.find(u => u.user_id === parseInt(user_id));
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Return profile data
    res.json({
      success: true,
      data: {
        profile: {
          user_id: user.user_id,
          username: user.username,
          email: user.email,
          role: user.role,
          first_name: user.first_name,
          last_name: user.last_name,
          phone: user.phone,
          address: user.address,
          bio: user.bio,
          department: user.department,
          organization: user.organization,
          expertise: user.expertise,
          years_exp: user.years_exp,
          is_active: user.is_active,
          created_at: user.created_at
        }
      },
      message: 'Supervisor profile retrieved successfully'
    });
    
  } catch (error) {
    console.error('Error fetching supervisor profile:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/admin/profile - Get admin profile
app.get('/api/admin/profile', (req, res) => {
  try {
    const { user_id } = req.query;
    
    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: 'user_id parameter is required'
      });
    }
    
    // Find user by user_id
    const user = users.find(u => u.user_id === parseInt(user_id));
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Return profile data
    res.json({
      success: true,
      data: {
        profile: {
          user_id: user.user_id,
          username: user.username,
          email: user.email,
          role: user.role,
          adminType: user.adminType,
          first_name: user.first_name,
          last_name: user.last_name,
          phone: user.phone,
          address: user.address,
          bio: user.bio,
          is_active: user.is_active,
          created_at: user.created_at
        }
      },
      message: 'Admin profile retrieved successfully'
    });
    
  } catch (error) {
    console.error('Error fetching admin profile:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT /api/student/profile - Update student profile
app.put('/api/student/profile', (req, res) => {
  try {
    const profileData = req.body;
    
    // For now, just return success (in real app, update database)
    res.json({
      success: true,
      profile: profileData,
      status: 'Profile updated successfully'
    });
    
  } catch (error) {
    console.error('Error updating student profile:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT /api/mentor/profile - Update mentor profile
app.put('/api/mentor/profile', (req, res) => {
  try {
    const profileData = req.body;
    
    // For now, just return success (in real app, update database)
    res.json({
      success: true,
      profile: profileData,
      status: 'Profile updated successfully'
    });
    
  } catch (error) {
    console.error('Error updating mentor profile:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT /api/supervisor/profile - Update supervisor profile
app.put('/api/supervisor/profile', (req, res) => {
  try {
    const profileData = req.body;
    
    // For now, just return success (in real app, update database)
    res.json({
      success: true,
      profile: profileData,
      status: 'Profile updated successfully'
    });
    
  } catch (error) {
    console.error('Error updating supervisor profile:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT /api/admin/profile - Update admin profile
app.put('/api/admin/profile', (req, res) => {
  try {
    const profileData = req.body;
    
    // For now, just return success (in real app, update database)
    res.json({
      success: true,
      profile: profileData,
      status: 'Profile updated successfully'
    });
    
  } catch (error) {
    console.error('Error updating admin profile:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Requested resource not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 IHMS Backend server running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log(`🔑 Login API: http://localhost:${PORT}/api/login`);
  console.log(`📝 Signup APIs:`);
  console.log(`   - Student: http://localhost:${PORT}/api/signup/student`);
  console.log(`   - Mentor: http://localhost:${PORT}/api/signup/mentor`);
  console.log(`   - Supervisor: http://localhost:${PORT}/api/signup/supervisor`);
  console.log(`📧 Verification APIs:`);
  console.log(`   - Resend: http://localhost:${PORT}/api/auth/resend-verification`);
  console.log(`   - Check: http://localhost:${PORT}/api/auth/check-verification`);
  console.log(`📊 Cohort APIs:`);
  console.log(`   - Student cohorts: http://localhost:${PORT}/api/student/cohorts`);
  console.log(`   - Admin cohorts: http://localhost:${PORT}/api/admin/cohorts`);
  console.log(`👤 Profile APIs:`);
  console.log(`   - Student profile: http://localhost:${PORT}/api/student/profile?user_id=3`);
  console.log(`   - Mentor profile: http://localhost:${PORT}/api/mentor/profile?user_id=2`);
  console.log(`   - Supervisor profile: http://localhost:${PORT}/api/supervisor/profile?user_id=2`);
  console.log(`   - Admin profile: http://localhost:${PORT}/api/admin/profile?user_id=1`);
});

module.exports = app;
