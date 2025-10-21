/**
 * Validation middleware for API endpoints
 */
// Validation rules
export const ValidationRules = {
    displayName: {
        minLength: 2,
        maxLength: 20,
        pattern: /^[a-zA-Z0-9\s\-_]+$/,
    },
    lobbyName: {
        minLength: 3,
        maxLength: 50,
        pattern: /^[a-zA-Z0-9\s\-_]+$/,
    },
    password: {
        minLength: 8,
        maxLength: 100,
    },
    capacity: {
        min: 2,
        max: 6,
    },
    message: {
        maxLength: 1000,
    },
};
// Validation middleware factory
export function validateBody(rules) {
    return (req, res, next) => {
        const errors = [];
        Object.entries(rules).forEach(([field, rule]) => {
            const value = req.body[field];
            // Check required fields
            if (rule.required && (value === undefined || value === null || value === '')) {
                errors.push({
                    field,
                    message: `${field} is required`,
                });
                return;
            }
            // Skip validation if field is not provided and not required
            if (value === undefined || value === null || value === '') {
                return;
            }
            // String validations
            if (typeof value === 'string') {
                if (rule.minLength && value.length < rule.minLength) {
                    errors.push({
                        field,
                        message: `${field} must be at least ${rule.minLength} characters long`,
                    });
                }
                if (rule.maxLength && value.length > rule.maxLength) {
                    errors.push({
                        field,
                        message: `${field} must not exceed ${rule.maxLength} characters`,
                    });
                }
                if (rule.pattern && !rule.pattern.test(value)) {
                    errors.push({
                        field,
                        message: `${field} contains invalid characters`,
                    });
                }
            }
            // Number validations
            if (typeof value === 'number' || (typeof value === 'string' && !isNaN(Number(value)))) {
                const numValue = Number(value);
                if (rule.min !== undefined && numValue < rule.min) {
                    errors.push({
                        field,
                        message: `${field} must be at least ${rule.min}`,
                    });
                }
                if (rule.max !== undefined && numValue > rule.max) {
                    errors.push({
                        field,
                        message: `${field} must not exceed ${rule.max}`,
                    });
                }
            }
            // Custom validation function
            if (rule.validate && typeof rule.validate === 'function') {
                const customError = rule.validate(value, req.body);
                if (customError) {
                    errors.push({
                        field,
                        message: customError,
                    });
                }
            }
        });
        if (errors.length > 0) {
            const response = {
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Validation failed',
                },
                timestamp: new Date().toISOString(),
            };
            res.status(400).json(response);
            return;
        }
        next();
    };
}
// Rate limiting middleware
export function rateLimit(maxRequests, windowMs) {
    const requests = new Map();
    return (req, res, next) => {
        const key = req.ip || req.connection.remoteAddress || 'unknown';
        const now = Date.now();
        let userRequests = requests.get(key);
        if (!userRequests || now > userRequests.resetTime) {
            userRequests = {
                count: 0,
                resetTime: now + windowMs,
            };
        }
        userRequests.count++;
        if (userRequests.count > maxRequests) {
            const response = {
                success: false,
                error: {
                    code: 'RATE_LIMIT_EXCEEDED',
                    message: 'Too many requests, please try again later',
                },
                timestamp: new Date().toISOString(),
            };
            res.status(429).json(response);
            return;
        }
        requests.set(key, userRequests);
        next();
    };
}
// Sanitize input middleware
export function sanitizeInput(req, res, next) {
    const sanitizeString = (str) => {
        return str
            .trim()
            .replace(/[<>]/g, '') // Remove potential HTML tags
            .slice(0, 1000); // Limit length
    };
    // Sanitize body
    if (req.body && typeof req.body === 'object') {
        Object.keys(req.body).forEach(key => {
            if (typeof req.body[key] === 'string') {
                req.body[key] = sanitizeString(req.body[key]);
            }
        });
    }
    // Sanitize query parameters
    if (req.query && typeof req.query === 'object') {
        Object.keys(req.query).forEach(key => {
            if (typeof req.query[key] === 'string') {
                req.query[key] = sanitizeString(req.query[key]);
            }
        });
    }
    next();
}
// Error handling middleware
export function errorHandler(err, req, res, next) {
    console.error('Unhandled error:', err);
    const response = {
        success: false,
        error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: process.env['NODE_ENV'] === 'development' ? err.message : 'Internal server error',
        },
        timestamp: new Date().toISOString(),
    };
    res.status(500).json(response);
}
// Not found middleware
export function notFoundHandler(req, res) {
    const response = {
        success: false,
        error: {
            code: 'ENDPOINT_NOT_FOUND',
            message: 'The requested endpoint does not exist',
        },
        timestamp: new Date().toISOString(),
    };
    res.status(404).json(response);
}
