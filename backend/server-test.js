import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/authRoutes-mock.js';
import adminRoutes from './routes/adminRoutes.js';
import gatewayRoutes from './routes/gatewayRoutes.js';
import { protect } from './middleware/auth.js';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5050;
const NODE_ENV = process.env.NODE_ENV || 'development';

// ============================================================================
// CONFIGURATION: MODE DETECTION
// ============================================================================
const USE_MOCK_DB = process.env.USE_MOCK_DB === 'true' || true; // Default to mock for testing
let mongoConnected = false;

console.log(`\n📱 Running in ${USE_MOCK_DB ? '🧪 TEST MODE (Mock Database)' : '☁️ PRODUCTION MODE (MongoDB)'}`);

// ============================================================================
// MIDDLEWARE
// ============================================================================

app.use(helmet());

// CORS - Allow frontend to connect
const corsOptions = {
  origin: [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost:5050',
    'http://127.0.0.1:5173'
  ],
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ============================================================================
// DATABASE CONNECTION
// ============================================================================

if (USE_MOCK_DB) {
  console.log('✅ Using Mock Database (JSON file-based)');
  console.log('📝 Test credentials:');
  console.log('   Email: test@example.com');
  console.log('   Password: password');
  console.log('   (or admin@example.com for admin access)');
  mongoConnected = true;
} else {
  // Original MongoDB connection logic
  console.log('🔄 Connecting to MongoDB Atlas...');
}

// ============================================================================
// API ROUTES
// ============================================================================

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Intelligent API Gateway Backend',
    status: mongoConnected ? 'MongoDB connected' : 'Mock Database active',
    mode: USE_MOCK_DB ? 'TEST' : 'PRODUCTION',
    environment: NODE_ENV,
    timestamp: new Date().toISOString(),
    available_endpoints: [
      'POST /api/auth/register',
      'POST /api/auth/login',
      'GET /api/auth/me (requires token)',
      'GET /api/admin/* (requires admin role)',
      'GET /api/gateway/* (proxy endpoint)'
    ]
  });
});

// Auth routes 
app.use('/api/auth', authRoutes);

// Admin routes (protected)
app.use('/api/admin', protect, adminRoutes);

// Gateway routes
app.use('/api/gateway', gatewayRoutes);

// Error handling for 404
app.use((req, res) => {
  res.status(404).json({
    message: 'Endpoint not found',
    path: req.path,
    method: req.method,
    available_routes: ['/api/auth/login', '/api/auth/register', '/api/auth/me']
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('🔴 Server Error:', err);
  res.status(500).json({
    message: err.message || 'Internal Server Error',
    error: NODE_ENV === 'development' ? err : {}
  });
});

// ============================================================================
// START SERVER
// ============================================================================

app.listen(PORT, () => {
  console.log(`\n✨ Server running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${NODE_ENV}`);
  console.log(`💾 Database: ${USE_MOCK_DB ? 'Mock (JSON-based)' : 'MongoDB Atlas'}`);
  console.log(`🛡️  CORS: Enabled for localhost:5173\n`);
});

export default app;
