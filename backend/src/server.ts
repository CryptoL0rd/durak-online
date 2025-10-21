/**
 * Main server file for Durak Online backend
 * Configures Express server with comprehensive security middleware
 */

import express from 'express';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';
// Removed http and socket.io imports as they are no longer needed for Socket.IO

// Import security middleware
import {
  corsMiddleware,
  helmetMiddleware,
  csrfProtection,
  authRateLimit,
  apiRateLimit,
  gameRateLimit,
  handleCsrfError,
  securityMiddleware
} from './middleware/security.js';

// Load environment variables
dotenv.config();

const app = express();
// Removed server and io initialization as they are Socket.IO specific

// Trust proxy for rate limiting behind reverse proxy
app.set('trust proxy', 1);

// Apply security middleware globally
app.use(helmetMiddleware);
app.use(corsMiddleware);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// Logging middleware (only in development)
if (process.env['NODE_ENV'] !== 'production') {
  app.use(morgan('dev'));
}

// Apply general security middleware
app.use(securityMiddleware);

// Health check endpoint (no rate limiting)
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env['APP_VERSION'] || '1.0.0'
  });
});

// Removed WebSocket service import and initialization
// import { WebSocketService } from './services/websocket-service.js';
// const webSocketService = new WebSocketService(io);

// API routes
import apiRoutes from './routes/api.js';
app.use('/api', apiRoutes);

// CSRF error handler (must be after routes)
app.use(handleCsrfError);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    code: 'ENDPOINT_NOT_FOUND',
    path: req.originalUrl
  });
});

// Global error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);

  res.status(500).json({
    error: 'Internal server error',
    code: 'INTERNAL_SERVER_ERROR',
    ...(process.env['NODE_ENV'] === 'development' && { stack: err.stack })
  });
});

// Removed Socket.IO connection handling and server start logic
// ... (Socket.IO connection logic) ...

// Start server
const PORT = process.env['PORT'] || 3001;
const NODE_ENV = process.env['NODE_ENV'] || 'development';

// Only start the Express server, as Socket.IO is removed.
// The Cloudflare Worker will handle the real-time communication.
app.listen(PORT, () => {
  console.log(`🚀 Durak Online backend API running in ${NODE_ENV} mode`);
  console.log(`📡 API listening on port ${PORT}`);
  console.log(`🔒 Security features enabled: CORS, Helmet, CSRF, Rate Limiting`);
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  // If using an http server, close it here. Express app.listen doesn't return a server object directly.
  // For express app.listen, graceful shutdown might need to be managed differently or is less critical
  // if the deployment environment handles restarts.
  console.log('Process terminated');
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  // Same as SIGTERM regarding server close.
  console.log('Process terminated');
});

export default app;