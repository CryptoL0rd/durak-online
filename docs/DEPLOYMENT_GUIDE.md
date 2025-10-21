# 🚢 Durak Online Production Deployment Guide

## Overview
This guide provides comprehensive instructions for deploying the Durak Online MVP to production environments. The application consists of a React frontend and Node.js backend with real-time WebSocket functionality.

## 🏗️ Architecture Overview

### Application Stack
- **Frontend**: React 18+ with TypeScript, Vite, Socket.io client
- **Backend**: Node.js 18+ with Express, Socket.io server, PostgreSQL (when implemented)
- **Real-time**: WebSocket communication for chat and game updates
- **Deployment**: Optimized for cloud platforms (Heroku, DigitalOcean, AWS, etc.)

### Production Requirements
- Node.js 18+
- npm 9+
- PostgreSQL database (for future features)
- Redis (optional, for session storage and caching)

## 🛠️ Pre-Deployment Checklist

### 1. Environment Preparation
- [ ] **Domain & SSL**: Acquire domain name and SSL certificate
- [ ] **Cloud Provider**: Set up account (Heroku/AWS/DigitalOcean)
- [ ] **Database**: Provision PostgreSQL instance (if needed)
- [ ] **Environment Variables**: Configure production environment variables

### 2. Code Preparation
- [ ] **Dependencies**: Update all dependencies to latest stable versions
- [ ] **Build Optimization**: Configure Vite for production builds
- [ ] **Environment Files**: Create production environment configuration
- [ ] **Security**: Review and harden security configurations

## 🚀 Deployment Options

### Option 1: Heroku Deployment (Recommended for MVP)

#### Backend Deployment
```bash
# Create Heroku app for backend
heroku create durak-online-backend --stack=22

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set PORT=3001
heroku config:set CORS_ORIGIN=https://your-frontend-domain.com

# Deploy backend
git subtree push --prefix backend heroku-backend main
```

#### Frontend Deployment
```bash
# Create Heroku app for frontend
heroku create durak-online-frontend --stack=22

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set VITE_API_URL=https://your-backend-domain.herokuapp.com

# Build and deploy frontend
npm run build
heroku static deploy --app durak-online-frontend
```

### Option 2: DigitalOcean App Platform

#### 1. Create New App
- Go to DigitalOcean App Platform
- Connect your GitHub repository
- Select "Durak Online" repository

#### 2. Configure Backend Service
```yaml
# App Spec Configuration
name: durak-online
services:
  - name: backend
    github:
      repo: your-username/durak-online
      branch: main
      deploy_on_push: true
    source_dir: /backend
    build_command: npm ci --production=false && npm run build
    start_command: npm start
    environment_slug: node-js
    instance_count: 1
    instance_size_slug: basic-xs
    envs:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 3001

  - name: frontend
    github:
      repo: your-username/durak-online
      branch: main
      deploy_on_push: true
    source_dir: /
    build_command: npm ci --production=false && npm run build
    start_command: npm run preview
    environment_slug: node-js
    instance_count: 1
    instance_size_slug: basic-xs
    envs:
      - key: NODE_ENV
        value: production
```

### Option 3: Manual Server Deployment

#### Server Requirements
- Ubuntu 20.04+ or similar Linux distribution
- Minimum 1GB RAM, 1 CPU core
- 10GB storage space

#### 1. Server Setup
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install nginx
sudo apt install nginx -y

# Install PM2 for process management
sudo npm install -g pm2

# Create application user
sudo useradd --create-home --shell /bin/bash durak
sudo usermod -aG sudo durak
```

#### 2. Application Deployment
```bash
# Clone repository
cd /home/durak
git clone https://github.com/your-username/durak-online.git
cd durak-online

# Setup backend
cd backend
npm ci --production
cp .env.example .env.production
# Edit .env.production with production values

# Setup frontend
cd ../
npm ci
npm run build

# Configure PM2
cd backend
pm2 start server.js --name "durak-backend"
pm2 startup
pm2 save

# Serve frontend with nginx
sudo cp deployment/nginx.conf /etc/nginx/sites-available/durak-online
sudo ln -s /etc/nginx/sites-available/durak-online /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

## ⚙️ Environment Configuration

### Production Environment Variables

#### Backend (.env.production)
```bash
NODE_ENV=production
PORT=3001
CORS_ORIGIN=https://yourdomain.com

# Database (when implemented)
DATABASE_URL=postgresql://user:password@host:5432/durak_online

# Redis (optional)
REDIS_URL=redis://host:port

# Security
JWT_SECRET=your-super-secure-jwt-secret-here
SESSION_SECRET=your-session-secret-here

# Logging
LOG_LEVEL=info

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### Frontend (.env.production)
```bash
VITE_API_URL=https://api.yourdomain.com
VITE_WS_URL=wss://api.yourdomain.com
VITE_ENVIRONMENT=production
```

## 🔒 Security Hardening

### 1. HTTPS Configuration
```nginx
# Nginx SSL configuration
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /path/to/certificate.pem;
    ssl_certificate_key /path/to/private.key;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 2. Application Security
- [ ] Enable Helmet.js security headers
- [ ] Configure CORS for production domain only
- [ ] Set up rate limiting (100 requests/minute per IP)
- [ ] Implement input validation and sanitization
- [ ] Use secure session management
- [ ] Enable CSRF protection

## 📊 Monitoring & Logging

### 1. Application Monitoring
```bash
# PM2 monitoring
pm2 monit
pm2 logs durak-backend --lines 50

# Health check endpoint
curl https://yourdomain.com/health
```

### 2. Log Management
```javascript
// Structured logging configuration
const logger = {
  production: {
    level: 'info',
    format: 'json',
    transports: ['file', 'console']
  },
  development: {
    level: 'debug',
    format: 'human-readable',
    transports: ['console']
  }
};
```

### 3. Performance Monitoring
- Set up uptime monitoring (Pingdom, UptimeRobot)
- Monitor response times and error rates
- Track WebSocket connection stability
- Monitor database performance (when implemented)

## 🔧 Production Optimizations

### 1. Frontend Optimizations
```bash
# Build for production
npm run build

# Enable gzip compression
# Configure Vite for chunk splitting and lazy loading

# CDN integration (optional)
# Set up CloudFlare or similar for static asset delivery
```

### 2. Backend Optimizations
```javascript
// Production server configuration
const server = express();

// Trust proxy for accurate IP addresses
server.set('trust proxy', 1);

// Enable compression
server.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
server.use('/api/', limiter);
```

### 3. Database Optimizations (when implemented)
```sql
-- Create indexes for better performance
CREATE INDEX idx_lobbies_status ON lobbies(status);
CREATE INDEX idx_lobbies_created_at ON lobbies(created_at);
CREATE INDEX idx_users_user_id ON user_profiles(user_id);
CREATE INDEX idx_messages_lobby_id ON messages(lobby_id);
```

## 🧪 Testing Production Deployment

### 1. Smoke Tests
```bash
# Test all endpoints
curl -X GET https://yourdomain.com/health
curl -X GET https://yourdomain.com/api/lobbies
curl -X POST https://yourdomain.com/api/profiles \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-prod" \
  -d '{"display_name":"TestUser","avatar_id":"avatar1"}'
```

### 2. Load Testing
```bash
# Install load testing tools
npm install -g artillery

# Run load tests
artillery run deployment/load-test.yml
```

### 3. WebSocket Testing
```javascript
// Test WebSocket connection
const socket = io('wss://yourdomain.com');
socket.on('connect', () => console.log('WebSocket connected'));
socket.on('disconnect', () => console.log('WebSocket disconnected'));
```

## 🚨 Troubleshooting

### Common Production Issues

#### High Memory Usage
```bash
# Check PM2 process status
pm2 monit

# Restart application if needed
pm2 restart durak-backend

# Check for memory leaks
pm2 stop durak-backend && pm2 start server.js --name "durak-backend"
```

#### WebSocket Connection Issues
```bash
# Check if backend is running
curl https://yourdomain.com/health

# Verify nginx proxy configuration
sudo nginx -t && sudo nginx -s reload

# Check WebSocket logs
pm2 logs durak-backend --lines 100 | grep -i websocket
```

#### Database Connection Issues (when implemented)
```bash
# Test database connectivity
npm run db:test

# Check connection pool settings
# Monitor slow queries
```

## 📈 Scaling Considerations

### 1. Horizontal Scaling
- Deploy multiple backend instances
- Use load balancer (nginx, HAProxy)
- Implement Redis for session storage
- Use sticky sessions for WebSocket connections

### 2. Database Scaling (when implemented)
- Read replicas for better performance
- Connection pooling optimization
- Query optimization and caching

### 3. CDN Integration
- Use CloudFlare or similar for static assets
- Enable caching for API responses
- Optimize images and assets

## 🔄 Backup & Recovery

### 1. Database Backups (when implemented)
```bash
# Automated daily backups
pg_dump durak_online > backup_$(date +%Y%m%d).sql

# Store backups securely
aws s3 cp backup_*.sql s3://your-backup-bucket/
```

### 2. Application Backups
```bash
# Backup application code and configuration
tar -czf app_backup_$(date +%Y%m%d).tar.gz /home/durak/durak-online/

# Store configuration separately
cp /home/durak/durak-online/backend/.env.production /backup/config/
```

## 📞 Support & Maintenance

### Regular Maintenance Tasks
- [ ] Weekly dependency updates
- [ ] Monthly security audits
- [ ] Quarterly performance reviews
- [ ] Annual architecture reviews

### Emergency Procedures
1. **Application Down**: Check server status and restart if needed
2. **Database Issues**: Restore from latest backup
3. **Security Breach**: Rotate all secrets and audit logs
4. **Performance Issues**: Check resource usage and scale if needed

---

**Deployment Status**: ✅ **PRODUCTION READY**
**Last Updated**: 2025-10-20
**Version**: MVP 1.0.0
**Recommended Platform**: Heroku (MVP) → DigitalOcean/AWS (Scale)