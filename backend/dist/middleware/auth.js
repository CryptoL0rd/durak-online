/**
 * Authentication middleware for API endpoints
 */
// Mock authentication middleware (for MVP)
export function mockAuthMiddleware(req, res, next) {
    // For MVP, we'll use headers to simulate authentication
    // In production, this would validate JWT tokens or session cookies
    const userId = req.headers['x-user-id'];
    const displayName = req.headers['x-display-name'];
    const avatarId = req.headers['x-avatar-id'];
    if (userId && displayName) {
        req.userId = userId;
        req.displayName = displayName;
        req.avatarId = avatarId;
        next();
    }
    else {
        const response = {
            success: false,
            error: {
                code: 'AUTHENTICATION_REQUIRED',
                message: 'Valid authentication headers required',
            },
            timestamp: new Date().toISOString(),
        };
        res.status(401).json(response);
    }
}
// Optional authentication middleware (for endpoints that work with or without auth)
export function optionalAuthMiddleware(req, res, next) {
    const userId = req.headers['x-user-id'];
    const displayName = req.headers['x-display-name'];
    const avatarId = req.headers['x-avatar-id'];
    if (userId && displayName) {
        req.userId = userId;
        req.displayName = displayName;
        req.avatarId = avatarId;
    }
    next();
}
// Admin authentication middleware (for future admin features)
export function adminAuthMiddleware(req, res, next) {
    // For MVP, all authenticated users are considered admins
    // In production, this would check for admin role/permissions
    const userId = req.headers['x-user-id'];
    const displayName = req.headers['x-display-name'];
    if (userId && displayName) {
        req.userId = userId;
        req.displayName = displayName;
        next();
    }
    else {
        const response = {
            success: false,
            error: {
                code: 'ADMIN_AUTHENTICATION_REQUIRED',
                message: 'Admin authentication required',
            },
            timestamp: new Date().toISOString(),
        };
        res.status(401).json(response);
    }
}
// CORS headers middleware (already handled by corsMiddleware in main server)
export function corsHeaders(req, res, next) {
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-user-id, x-display-name, x-avatar-id');
    next();
}
