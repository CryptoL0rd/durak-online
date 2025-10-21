/**
 * Security middleware configuration for Durak Online backend
 * Implements comprehensive security measures including CORS, CSRF, rate limiting, and more
 */
import cors from 'cors';
import helmet from 'helmet';
import csurf from 'csurf';
import rateLimit from 'express-rate-limit';
// CORS configuration
export const corsOptions = {
    origin: (origin, callback) => {
        // Allow requests from the frontend domain and localhost for development
        const allowedOrigins = [
            'http://localhost:3000',
            'http://localhost:3001',
            'http://127.0.0.1:3000',
            'http://127.0.0.1:3001',
            'http://192.168.1.41:3000',
            'http://192.168.1.41:3001',
            // Allow local network IPs for development
            /^http:\/\/192\.168\.\d+\.\d+:300?$/,
            /^http:\/\/10\.\d+\.\d+\.\d+:300?$/,
            /^http:\/\/172\.(1[6-9]|2[0-9]|3[0-1])\.\d+\.\d+:300?$/,
            'https://your-frontend-domain.pages.dev', // Replace with actual frontend Cloudflare Pages domain
        ];
        // Allow requests with no origin (mobile apps, Postman, etc.)
        if (!origin)
            return callback(null, true);
        // Check if origin matches any of the allowed patterns
        const isAllowed = allowedOrigins.some(allowed => {
            if (typeof allowed === 'string') {
                return allowed === origin;
            }
            // Handle regex patterns for IP ranges
            if (allowed instanceof RegExp) {
                return allowed.test(origin);
            }
            return false;
        });
        if (isAllowed) {
            callback(null, true);
        }
        else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-CSRF-Token', 'x-user-id', 'X-User-ID'],
    exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
};
// CORS middleware
export const corsMiddleware = cors(corsOptions);
// Security headers with Helmet
export const helmetMiddleware = helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'", "ws://localhost:3001", "wss://your-backend-domain.com"], // Update this if your worker has a specific domain
            frameSrc: ["'none'"],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: [],
        },
    },
    crossOriginEmbedderPolicy: false,
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
    },
});
// CSRF protection middleware
export const csrfProtection = csurf({
    cookie: {
        key: '_csrf',
        secure: process.env['NODE_ENV'] === 'production',
        httpOnly: true,
        sameSite: 'strict',
    },
    value: (req) => {
        return req.headers['x-csrf-token'];
    },
});
// Rate limiting configurations
export const authRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts per window
    message: {
        error: 'Too many authentication attempts, please try again later',
    },
    standardHeaders: true,
    legacyHeaders: false,
});
export const apiRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per window per IP
    message: {
        error: 'Too many API requests, please try again later',
    },
    standardHeaders: true,
    legacyHeaders: false,
});
export const gameRateLimit = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 30, // 30 game actions per minute
    message: {
        error: 'Too many game actions, please slow down',
    },
    standardHeaders: true,
    legacyHeaders: false,
});
// Request sanitization middleware
export const sanitizeRequest = (req, res, next) => {
    // Remove potentially dangerous characters from string inputs
    const sanitizeString = (str) => {
        return str.replace(/[<>]/g, '');
    };
    // Recursively sanitize object properties
    const sanitizeObject = (obj) => {
        if (typeof obj === 'string') {
            return sanitizeString(obj);
        }
        if (Array.isArray(obj)) {
            return obj.map(sanitizeObject);
        }
        if (obj && typeof obj === 'object') {
            const sanitized = {};
            for (const [key, value] of Object.entries(obj)) {
                sanitized[key] = sanitizeObject(value);
            }
            return sanitized;
        }
        return obj;
    };
    if (req.body && typeof req.body === 'object') {
        req.body = sanitizeObject(req.body);
    }
    if (req.query && typeof req.query === 'object') {
        req.query = sanitizeObject(req.query);
    }
    next();
};
// SQL injection prevention middleware
export const preventSqlInjection = (req, res, next) => {
    const sqlPatterns = [
        /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/gi,
        /(--|#|\/\*|\*\/)/g,
        /(\bor\b|\band\b)\s+\d+\s*=\s*\d+/gi,
        /('|(\\)')|(;|(\|\|))/g,
    ];
    const checkValue = (value) => {
        if (typeof value === 'string') {
            return sqlPatterns.some(pattern => pattern.test(value));
        }
        if (typeof value === 'object' && value !== null) {
            return Object.values(value).some(checkValue);
        }
        return false;
    };
    if (req.body && checkValue(req.body)) {
        return res.status(400).json({
            error: 'Invalid input detected',
            code: 'INVALID_INPUT',
        });
    }
    if (req.query && checkValue(req.query)) {
        return res.status(400).json({
            error: 'Invalid query parameters detected',
            code: 'INVALID_QUERY',
        });
    }
    next();
};
// Input validation middleware
export const validateInput = (req, res, next) => {
    // Check for required fields in sensitive operations
    if (req.method === 'POST' || req.method === 'PUT') {
        const maxBodySize = 1024 * 1024; // 1MB limit
        if (JSON.stringify(req.body).length > maxBodySize) {
            return res.status(413).json({
                error: 'Request body too large',
                code: 'PAYLOAD_TOO_LARGE',
            });
        }
    }
    // Validate content type for requests with body
    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
        const contentType = req.headers['content-type'];
        if (!contentType || !contentType.includes('application/json')) {
            return res.status(400).json({
                error: 'Content-Type must be application/json',
                code: 'INVALID_CONTENT_TYPE',
            });
        }
    }
    next();
};
// Error handler for CSRF errors
export const handleCsrfError = (err, req, res, next) => {
    if (err.code === 'EBADCSRFTOKEN') {
        res.status(403).json({
            error: 'Invalid CSRF token',
            code: 'INVALID_CSRF_TOKEN',
        });
    }
    else {
        next(err);
    }
};
// Security middleware array for easy application
export const securityMiddleware = [
    corsMiddleware,
    helmetMiddleware,
    sanitizeRequest,
    preventSqlInjection,
    validateInput,
];
