/**
 * Lobby controller for handling HTTP API endpoints
 */

import { Request, Response } from 'express';
import { LobbyService } from '../services/lobby-service.js';
import { UserService } from '../services/user-service.js';
import type {
  CreateLobbyPayload,
  JoinLobbyPayload,
  LobbySearchRequest,
  ApiResponse,
  PaginatedResponse,
} from '../types/index.js';

export class LobbyController {
  /**
   * POST /api/lobbies - Create new lobby
   */
  static async createLobby(req: Request, res: Response): Promise<void> {
    try {
      const payload: CreateLobbyPayload = req.body;
      const userId = req.headers['x-user-id'] as string;
      const displayName = req.headers['x-display-name'] as string;

      if (!userId || !displayName) {
        const response: ApiResponse = {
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
        const response: ApiResponse = {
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
        const response: ApiResponse = {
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
        const response: ApiResponse = {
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

      const response: ApiResponse = {
        success: true,
        data: lobby,
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    } catch (error) {
      console.error('Error creating lobby:', error);

      const response: ApiResponse = {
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
   static async searchLobbies(req: Request, res: Response): Promise<void> {
     try {
       const {
         criteria,
         pagination = { page: 1, limit: 20 },
         includeMetadata = true
       } = req.body;

       // Validate criteria
       if (!criteria || typeof criteria !== 'object') {
         const response: ApiResponse = {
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
       const searchRequest: LobbySearchRequest = {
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
           if (criteria.minCapacity) searchRequest.filters.capacity.min = criteria.minCapacity;
           if (criteria.maxCapacity) searchRequest.filters.capacity.max = criteria.maxCapacity;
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
       const response: ApiResponse = {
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
     } catch (error) {
       console.error('Error searching lobbies:', error);

       const response: ApiResponse = {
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
   static async listLobbies(req: Request, res: Response): Promise<void> {
    try {
      const {
        query,
        status,
        minCapacity,
        maxCapacity,
        sortBy = 'created_at',
        sortOrder = 'desc',
        limit = 20,
        offset = 0,
      } = req.query;

      const searchRequest: LobbySearchRequest = {
        query: query as string,
        sortBy: sortBy as any,
        sortOrder: sortOrder as 'asc' | 'desc',
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      };

      // Add filters if provided
      if (status || minCapacity || maxCapacity) {
        searchRequest.filters = {};

        if (status) {
          searchRequest.filters.status = status as string[];
        }

        if (minCapacity || maxCapacity) {
          searchRequest.filters.capacity = {};
          if (minCapacity) searchRequest.filters.capacity.min = parseInt(minCapacity as string);
          if (maxCapacity) searchRequest.filters.capacity.max = parseInt(maxCapacity as string);
        }
      }

      const lobbies = await LobbyService.searchLobbies(searchRequest);

      const response: PaginatedResponse<any> = {
        success: true,
        data: lobbies,
        pagination: {
          total: lobbies.length,
          page: Math.floor(parseInt(offset as string) / parseInt(limit as string)) + 1,
          limit: parseInt(limit as string),
          hasMore: lobbies.length === parseInt(limit as string),
        },
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error) {
      console.error('Error listing lobbies:', error);

      const response: ApiResponse = {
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
  static async getLobby(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        const response: ApiResponse = {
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
        const response: ApiResponse = {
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

      const response: ApiResponse = {
        success: true,
        data: lobby,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error) {
      console.error('Error getting lobby:', error);

      const response: ApiResponse = {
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
  static async joinLobby(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const payload: JoinLobbyPayload = req.body;
      const userId = req.headers['x-user-id'] as string;
      const displayName = req.headers['x-display-name'] as string;

      if (!userId || !displayName) {
        const response: ApiResponse = {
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
        const response: ApiResponse = {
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
        const response: ApiResponse = {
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

      const response: ApiResponse = {
        success: true,
        data: {
          lobby,
          player,
        },
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error) {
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

      const response: ApiResponse = {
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