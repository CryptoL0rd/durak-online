/**
 * Lobby controller for handling HTTP API endpoints
 */
import { LobbyService } from '../services/lobby-service.js';
import { UserService } from '../services/user-service.js';
export class LobbyController {
    /**
     * POST /api/lobbies - Create new lobby
     */
    static async createLobby(req, res) {
        try {
            const payload = req.body;
            const userId = req.headers['x-user-id'];
            const displayName = req.headers['x-display-name'];
            if (!userId || !displayName) {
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
            if (!payload.name || !payload.capacity) {
                const response = {
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Lobby name and capacity are required',
                    },
                    timestamp: new Date().toISOString(),
                };
                res.status(400).json(response);
                return;
            }
            // Validate capacity
            if (payload.capacity < 2 || payload.capacity > 6) {
                const response = {
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Lobby capacity must be between 2 and 6 players',
                    },
                    timestamp: new Date().toISOString(),
                };
                res.status(400).json(response);
                return;
            }
            // Check if user exists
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
            // Create the lobby
            const lobby = await LobbyService.createLobby(payload, userId);
            const response = {
                success: true,
                data: lobby,
                timestamp: new Date().toISOString(),
            };
            res.status(201).json(response);
        }
        catch (error) {
            console.error('Error creating lobby:', error);
            const response = {
                success: false,
                error: {
                    code: error instanceof Error ? error.message : 'INTERNAL_SERVER_ERROR',
                    message: 'Failed to create lobby',
                },
                timestamp: new Date().toISOString(),
            };
            res.status(500).json(response);
        }
    }
    /**
      * POST /api/lobbies/search - Advanced lobby search
      */
    static async searchLobbies(req, res) {
        try {
            const { criteria, pagination = { page: 1, limit: 20 }, includeMetadata = true } = req.body;
            // Validate criteria
            if (!criteria || typeof criteria !== 'object') {
                const response = {
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Search criteria is required',
                    },
                    timestamp: new Date().toISOString(),
                };
                res.status(400).json(response);
                return;
            }
            // Build search request for the service
            const searchRequest = {
                query: criteria.searchQuery,
                sortBy: criteria.sortBy || 'created_at',
                sortOrder: criteria.sortOrder || 'desc',
                limit: pagination.limit,
                offset: (pagination.page - 1) * pagination.limit,
            };
            // Add filters if provided
            if (criteria.status?.length || criteria.minCapacity || criteria.maxCapacity ||
                criteria.isPrivate !== undefined || criteria.createdAfter || criteria.createdBefore) {
                searchRequest.filters = {};
                if (criteria.status?.length) {
                    searchRequest.filters.status = criteria.status;
                }
                if (criteria.minCapacity || criteria.maxCapacity) {
                    searchRequest.filters.capacity = {};
                    if (criteria.minCapacity)
                        searchRequest.filters.capacity.min = criteria.minCapacity;
                    if (criteria.maxCapacity)
                        searchRequest.filters.capacity.max = criteria.maxCapacity;
                }
                if (criteria.isPrivate !== undefined) {
                    searchRequest.filters.isPrivate = criteria.isPrivate;
                }
                if (criteria.createdAfter || criteria.createdBefore) {
                    // For now, we'll handle date filtering in the search implementation
                    // The current type doesn't support dateRange, so we'll pass these as separate properties
                }
            }
            const lobbies = await LobbyService.searchLobbies(searchRequest);
            // Apply pagination
            const startIndex = (pagination.page - 1) * pagination.limit;
            const endIndex = startIndex + pagination.limit;
            const paginatedLobbies = lobbies.slice(startIndex, endIndex);
            // Build response with metadata if requested
            const response = {
                success: true,
                data: {
                    lobbies: paginatedLobbies,
                    metadata: includeMetadata ? {
                        totalCount: lobbies.length,
                        filteredCount: paginatedLobbies.length,
                        pageCount: Math.ceil(lobbies.length / pagination.limit),
                        currentPage: pagination.page,
                        hasNextPage: endIndex < lobbies.length,
                        hasPreviousPage: pagination.page > 1,
                    } : undefined,
                },
                timestamp: new Date().toISOString(),
            };
            res.json(response);
        }
        catch (error) {
            console.error('Error searching lobbies:', error);
            const response = {
                success: false,
                error: {
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Failed to search lobbies',
                },
                timestamp: new Date().toISOString(),
            };
            res.status(500).json(response);
        }
    }
    /**
      * GET /api/lobbies - List/search lobbies (basic)
      */
    static async listLobbies(req, res) {
        try {
            const { query, status, minCapacity, maxCapacity, sortBy = 'created_at', sortOrder = 'desc', limit = 20, offset = 0, } = req.query;
            const searchRequest = {
                query: query,
                sortBy: sortBy,
                sortOrder: sortOrder,
                limit: parseInt(limit),
                offset: parseInt(offset),
            };
            // Add filters if provided
            if (status || minCapacity || maxCapacity) {
                searchRequest.filters = {};
                if (status) {
                    searchRequest.filters.status = status;
                }
                if (minCapacity || maxCapacity) {
                    searchRequest.filters.capacity = {};
                    if (minCapacity)
                        searchRequest.filters.capacity.min = parseInt(minCapacity);
                    if (maxCapacity)
                        searchRequest.filters.capacity.max = parseInt(maxCapacity);
                }
            }
            const lobbies = await LobbyService.searchLobbies(searchRequest);
            const response = {
                success: true,
                data: lobbies,
                pagination: {
                    total: lobbies.length,
                    page: Math.floor(parseInt(offset) / parseInt(limit)) + 1,
                    limit: parseInt(limit),
                    hasMore: lobbies.length === parseInt(limit),
                },
                timestamp: new Date().toISOString(),
            };
            res.json(response);
        }
        catch (error) {
            console.error('Error listing lobbies:', error);
            const response = {
                success: false,
                error: {
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Failed to retrieve lobbies',
                },
                timestamp: new Date().toISOString(),
            };
            res.status(500).json(response);
        }
    }
    /**
     * GET /api/lobbies/{id} - Get lobby details
     */
    static async getLobby(req, res) {
        try {
            const { id } = req.params;
            if (!id) {
                const response = {
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Lobby ID is required',
                    },
                    timestamp: new Date().toISOString(),
                };
                res.status(400).json(response);
                return;
            }
            const lobby = await LobbyService.getLobby(id);
            if (!lobby) {
                const response = {
                    success: false,
                    error: {
                        code: 'LOBBY_NOT_FOUND',
                        message: 'Lobby not found',
                    },
                    timestamp: new Date().toISOString(),
                };
                res.status(404).json(response);
                return;
            }
            const response = {
                success: true,
                data: lobby,
                timestamp: new Date().toISOString(),
            };
            res.json(response);
        }
        catch (error) {
            console.error('Error getting lobby:', error);
            const response = {
                success: false,
                error: {
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Failed to retrieve lobby',
                },
                timestamp: new Date().toISOString(),
            };
            res.status(500).json(response);
        }
    }
    /**
     * POST /api/lobbies/{id}/join - Join lobby
     */
    static async joinLobby(req, res) {
        try {
            const { id } = req.params;
            const payload = req.body;
            const userId = req.headers['x-user-id'];
            const displayName = req.headers['x-display-name'];
            if (!userId || !displayName) {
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
            if (!id) {
                const response = {
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Lobby ID is required',
                    },
                    timestamp: new Date().toISOString(),
                };
                res.status(400).json(response);
                return;
            }
            // Update payload with lobby ID
            payload.lobby_id = id;
            // Check if user exists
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
            // Join the lobby
            const { lobby, player } = await LobbyService.joinLobby(payload, userId, displayName, user.avatar_id);
            const response = {
                success: true,
                data: {
                    lobby,
                    player,
                },
                timestamp: new Date().toISOString(),
            };
            res.json(response);
        }
        catch (error) {
            console.error('Error joining lobby:', error);
            let statusCode = 500;
            let errorCode = 'INTERNAL_SERVER_ERROR';
            if (error instanceof Error) {
                switch (error.message) {
                    case 'LOBBY_NOT_FOUND':
                        statusCode = 404;
                        errorCode = 'LOBBY_NOT_FOUND';
                        break;
                    case 'INCORRECT_PASSWORD':
                        statusCode = 403;
                        errorCode = 'INCORRECT_PASSWORD';
                        break;
                    case 'LOBBY_FULL':
                        statusCode = 409;
                        errorCode = 'LOBBY_FULL';
                        break;
                    case 'INVALID_LOBBY_STATUS':
                        statusCode = 409;
                        errorCode = 'INVALID_LOBBY_STATUS';
                        break;
                }
            }
            const response = {
                success: false,
                error: {
                    code: errorCode,
                    message: error instanceof Error ? error.message : 'Failed to join lobby',
                },
                timestamp: new Date().toISOString(),
            };
            res.status(statusCode).json(response);
        }
    }
}
