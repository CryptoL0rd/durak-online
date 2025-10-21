/**
 * User profile controller for handling user profile endpoints
 */
import { UserService } from '../services/user-service.js';
export class ProfileController {
    /**
     * PUT /api/profiles - Update user profile
     */
    static async updateProfile(req, res) {
        try {
            const payload = req.body;
            const userId = req.headers['x-user-id'];
            if (!userId) {
                const response = {
                    success: false,
                    error: {
                        code: 'AUTHENTICATION_REQUIRED',
                        message: 'User authentication required',
                    },
                    timestamp: new Date().toISOString(),
                };
                res.status(401).json(response);
                return;
            }
            // Validate display name if provided
            if (payload.display_name !== undefined) {
                if (payload.display_name.length < 2 || payload.display_name.length > 20) {
                    const response = {
                        success: false,
                        error: {
                            code: 'VALIDATION_ERROR',
                            message: 'Display name must be between 2 and 20 characters',
                            field: 'display_name',
                        },
                        timestamp: new Date().toISOString(),
                    };
                    res.status(400).json(response);
                    return;
                }
                // Check for invalid characters
                if (!/^[a-zA-Z0-9\s\-_]+$/.test(payload.display_name)) {
                    const response = {
                        success: false,
                        error: {
                            code: 'VALIDATION_ERROR',
                            message: 'Display name contains invalid characters',
                            field: 'display_name',
                        },
                        timestamp: new Date().toISOString(),
                    };
                    res.status(400).json(response);
                    return;
                }
                // Check if display name is already taken
                const isAvailable = await UserService.isDisplayNameAvailable(payload.display_name, userId);
                if (!isAvailable) {
                    const response = {
                        success: false,
                        error: {
                            code: 'DISPLAY_NAME_TAKEN',
                            message: 'This display name is already taken',
                            field: 'display_name',
                        },
                        timestamp: new Date().toISOString(),
                    };
                    res.status(409).json(response);
                    return;
                }
            }
            // Validate email if provided
            if (payload.email !== undefined && payload.email) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(payload.email)) {
                    const response = {
                        success: false,
                        error: {
                            code: 'VALIDATION_ERROR',
                            message: 'Invalid email format',
                            field: 'email',
                        },
                        timestamp: new Date().toISOString(),
                    };
                    res.status(400).json(response);
                    return;
                }
            }
            // Update the user profile
            const updatedUser = await UserService.updateUser(userId, payload);
            const response = {
                success: true,
                data: updatedUser,
                timestamp: new Date().toISOString(),
            };
            res.json(response);
        }
        catch (error) {
            console.error('Error updating profile:', error);
            let statusCode = 500;
            let errorCode = 'INTERNAL_SERVER_ERROR';
            if (error instanceof Error) {
                switch (error.message) {
                    case 'USER_NOT_FOUND':
                        statusCode = 404;
                        errorCode = 'USER_NOT_FOUND';
                        break;
                    case 'DISPLAY_NAME_TAKEN':
                        statusCode = 409;
                        errorCode = 'DISPLAY_NAME_TAKEN';
                        break;
                }
            }
            const response = {
                success: false,
                error: {
                    code: errorCode,
                    message: error instanceof Error ? error.message : 'Failed to update profile',
                },
                timestamp: new Date().toISOString(),
            };
            res.status(statusCode).json(response);
        }
    }
    /**
     * GET /api/profiles/me - Get current user profile
     */
    static async getMyProfile(req, res) {
        try {
            const userId = req.headers['x-user-id'];
            if (!userId) {
                const response = {
                    success: false,
                    error: {
                        code: 'AUTHENTICATION_REQUIRED',
                        message: 'User authentication required',
                    },
                    timestamp: new Date().toISOString(),
                };
                res.status(401).json(response);
                return;
            }
            const user = await UserService.getUser(userId);
            if (!user) {
                const response = {
                    success: false,
                    error: {
                        code: 'USER_NOT_FOUND',
                        message: 'User not found',
                    },
                    timestamp: new Date().toISOString(),
                };
                res.status(404).json(response);
                return;
            }
            const response = {
                success: true,
                data: user,
                timestamp: new Date().toISOString(),
            };
            res.json(response);
        }
        catch (error) {
            console.error('Error getting profile:', error);
            const response = {
                success: false,
                error: {
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Failed to retrieve profile',
                },
                timestamp: new Date().toISOString(),
            };
            res.status(500).json(response);
        }
    }
    /**
     * POST /api/profiles - Create user profile
     */
    static async createProfile(req, res) {
        try {
            const payload = req.body;
            const userId = req.headers['x-user-id'];
            if (!userId) {
                const response = {
                    success: false,
                    error: {
                        code: 'AUTHENTICATION_REQUIRED',
                        message: 'User authentication required',
                    },
                    timestamp: new Date().toISOString(),
                };
                res.status(401).json(response);
                return;
            }
            // Validate required fields
            if (!payload.display_name) {
                const response = {
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Display name is required',
                        field: 'display_name',
                    },
                    timestamp: new Date().toISOString(),
                };
                res.status(400).json(response);
                return;
            }
            // Validate display name format
            if (payload.display_name.length < 2 || payload.display_name.length > 20) {
                const response = {
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Display name must be between 2 and 20 characters',
                        field: 'display_name',
                    },
                    timestamp: new Date().toISOString(),
                };
                res.status(400).json(response);
                return;
            }
            // Check if display name is available
            const isAvailable = await UserService.isDisplayNameAvailable(payload.display_name);
            if (!isAvailable) {
                const response = {
                    success: false,
                    error: {
                        code: 'DISPLAY_NAME_TAKEN',
                        message: 'This display name is already taken',
                        field: 'display_name',
                    },
                    timestamp: new Date().toISOString(),
                };
                res.status(409).json(response);
                return;
            }
            // Validate email if provided
            if (payload.email) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(payload.email)) {
                    const response = {
                        success: false,
                        error: {
                            code: 'VALIDATION_ERROR',
                            message: 'Invalid email format',
                            field: 'email',
                        },
                        timestamp: new Date().toISOString(),
                    };
                    res.status(400).json(response);
                    return;
                }
            }
            // Create the user profile
            const userProfile = await UserService.createUser({
                display_name: payload.display_name,
                avatar_id: payload.avatar_id,
                email: payload.email,
                preferences: payload.preferences,
            }, userId);
            const response = {
                success: true,
                data: userProfile,
                timestamp: new Date().toISOString(),
            };
            res.status(201).json(response);
        }
        catch (error) {
            console.error('Error creating profile:', error);
            const response = {
                success: false,
                error: {
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Failed to create profile',
                },
                timestamp: new Date().toISOString(),
            };
            res.status(500).json(response);
        }
    }
    /**
     * GET /api/profiles/search - Search users by display name
     */
    static async searchUsers(req, res) {
        try {
            const { query, limit = '10' } = req.query;
            if (!query) {
                const response = {
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Search query is required',
                    },
                    timestamp: new Date().toISOString(),
                };
                res.status(400).json(response);
                return;
            }
            const users = await UserService.searchUsers(query, parseInt(limit));
            const response = {
                success: true,
                data: users,
                timestamp: new Date().toISOString(),
            };
            res.json(response);
        }
        catch (error) {
            console.error('Error searching users:', error);
            const response = {
                success: false,
                error: {
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Failed to search users',
                },
                timestamp: new Date().toISOString(),
            };
            res.status(500).json(response);
        }
    }
}
