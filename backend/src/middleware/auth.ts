/**
 * Authentication middleware for API endpoints
 */

import { Request, Response, NextFunction } from 'express';
import type { ApiResponse } from '../types/index.js';

// Extend Request interface to include user information
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      displayName?: string;
      avatarId?: string;
    }
  }
}

// Mock authentication middleware (for MVP)
export function mockAuthMiddleware(req: Request, res: Response, next: NextFunction): void {
  // For MVP, we'll use headers to simulate authentication
  // In production, this would validate JWT tokens or session cookies

  const userId = req.headers['x-user-id'] as string;
  const displayName = req.headers['x-display-name'] as string;
  const avatarId = req.headers['x-avatar-id'] as string;

  if (userId && displayName) {
    req.userId = userId;
    req.displayName = displayName;
    req.avatarId = avatarId;
    next();
  } else {
    const response: ApiResponse = {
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
export function optionalAuthMiddleware(req: Request, res: Response, next: NextFunction): void {
  const userId = req.headers['x-user-id'] as string;
  const displayName = req.headers['x-display-name'] as string;
  const avatarId = req.headers['x-avatar-id'] as string;

  if (userId && displayName) {
    req.userId = userId;
    req.displayName = displayName;
    req.avatarId = avatarId;
  }

  next();
}

// Admin authentication middleware (for future admin features)
export function adminAuthMiddleware(req: Request, res: Response, next: NextFunction): void {
  // For MVP, all authenticated users are considered admins
  // In production, this would check for admin role/permissions

  const userId = req.headers['x-user-id'] as string;
  const displayName = req.headers['x-display-name'] as string;

  if (userId && displayName) {
    req.userId = userId;
    req.displayName = displayName;
    next();
  } else {
    const response: ApiResponse = {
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
export function corsHeaders(req: Request, res: Response, next: NextFunction): void {
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-user-id, x-display-name, x-avatar-id');
  next();
}