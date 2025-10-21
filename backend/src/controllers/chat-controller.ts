/**
 * Chat controller for handling chat message endpoints
 */

import { Request, Response } from 'express';
import { MessageService } from '../services/message-service.js';
import { UserService } from '../services/user-service.js';
import type {
  SendMessagePayload,
  ApiResponse,
  PaginatedResponse,
} from '../types/index.js';
import { MessageType } from '../types/index.js';

export class ChatController {
  /**
   * GET /api/lobbies/{id}/messages - Get chat messages
   */
  static async getMessages(req: Request, res: Response): Promise<void> {
    try {
      const { id: lobbyId } = req.params;
      const {
        limit = '50',
        before,
        after,
        messageType,
      } = req.query;

      if (!lobbyId) {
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

      const options: any = {
        limit: parseInt(limit as string),
      };

      if (before) options.before = before as string;
      if (after) options.after = after as string;
      if (messageType) options.messageType = messageType as any;

      const messages = await MessageService.getMessages(lobbyId, options);

      const response: PaginatedResponse<any> = {
        success: true,
        data: messages,
        pagination: {
          total: messages.length,
          page: 1,
          limit: parseInt(limit as string),
          hasMore: false, // For MVP, we'll keep it simple
        },
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error) {
      console.error('Error getting messages:', error);

      const response: ApiResponse = {
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to retrieve messages',
        },
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * POST /api/lobbies/{id}/messages - Send chat message
   */
  static async sendMessage(req: Request, res: Response): Promise<void> {
    try {
      const { id: lobbyId } = req.params;
      const payload: SendMessagePayload = req.body;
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

      if (!lobbyId) {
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

      // Update payload with lobby ID
      payload.lobby_id = lobbyId;

      // Send the message
      const message = await MessageService.sendMessage(payload, userId, displayName, user.avatar_id);

      const response: ApiResponse = {
        success: true,
        data: message,
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    } catch (error) {
      console.error('Error sending message:', error);

      let statusCode = 500;
      let errorCode = 'INTERNAL_SERVER_ERROR';

      if (error instanceof Error) {
        switch (error.message) {
          case 'MESSAGE_EMPTY':
            statusCode = 400;
            errorCode = 'VALIDATION_ERROR';
            break;
          case 'MESSAGE_TOO_LONG':
            statusCode = 413;
            errorCode = 'MESSAGE_TOO_LONG';
            break;
        }
      }

      const response: ApiResponse = {
        success: false,
        error: {
          code: errorCode,
          message: error instanceof Error ? error.message : 'Failed to send message',
        },
        timestamp: new Date().toISOString(),
      };

      res.status(statusCode).json(response);
    }
  }

  /**
   * POST /api/lobbies/{id}/messages/{messageId}/reactions - Add reaction
   */
  static async addReaction(req: Request, res: Response): Promise<void> {
    try {
      const { id: lobbyId, messageId } = req.params;
      const { emoji } = req.body;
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

      if (!lobbyId || !messageId || !emoji) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Lobby ID, message ID, and emoji are required',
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

      // Add the reaction
      const message = await MessageService.addReaction(messageId, userId, displayName, emoji);

      const response: ApiResponse = {
        success: true,
        data: message,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error) {
      console.error('Error adding reaction:', error);

      let statusCode = 500;
      let errorCode = 'INTERNAL_SERVER_ERROR';

      if (error instanceof Error) {
        switch (error.message) {
          case 'MESSAGE_NOT_FOUND':
            statusCode = 404;
            errorCode = 'MESSAGE_NOT_FOUND';
            break;
          case 'REACTION_EXISTS':
            statusCode = 409;
            errorCode = 'REACTION_EXISTS';
            break;
        }
      }

      const response: ApiResponse = {
        success: false,
        error: {
          code: errorCode,
          message: error instanceof Error ? error.message : 'Failed to add reaction',
        },
        timestamp: new Date().toISOString(),
      };

      res.status(statusCode).json(response);
    }
  }

  /**
   * DELETE /api/lobbies/{id}/messages/{messageId}/reactions/{emoji} - Remove reaction
   */
  static async removeReaction(req: Request, res: Response): Promise<void> {
    try {
      const { id: lobbyId, messageId, emoji } = req.params;
      const userId = req.headers['x-user-id'] as string;

      if (!userId) {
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

      if (!lobbyId || !messageId || !emoji) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Lobby ID, message ID, and emoji are required',
          },
          timestamp: new Date().toISOString(),
        };
        res.status(400).json(response);
        return;
      }

      // Remove the reaction
      const message = await MessageService.removeReaction(messageId, userId, emoji);

      const response: ApiResponse = {
        success: true,
        data: message,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error) {
      console.error('Error removing reaction:', error);

      let statusCode = 500;
      let errorCode = 'INTERNAL_SERVER_ERROR';

      if (error instanceof Error) {
        switch (error.message) {
          case 'MESSAGE_NOT_FOUND':
            statusCode = 404;
            errorCode = 'MESSAGE_NOT_FOUND';
            break;
        }
      }

      const response: ApiResponse = {
        success: false,
        error: {
          code: errorCode,
          message: error instanceof Error ? error.message : 'Failed to remove reaction',
        },
        timestamp: new Date().toISOString(),
      };

      res.status(statusCode).json(response);
    }
  }

  /**
   * PUT /api/lobbies/{id}/messages/{messageId} - Edit message
   */
  static async editMessage(req: Request, res: Response): Promise<void> {
    try {
      const { id: lobbyId, messageId } = req.params;
      const { content } = req.body;
      const userId = req.headers['x-user-id'] as string;

      if (!userId) {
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

      if (!lobbyId || !messageId || !content) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Lobby ID, message ID, and content are required',
          },
          timestamp: new Date().toISOString(),
        };
        res.status(400).json(response);
        return;
      }

      // Edit the message
      const message = await MessageService.editMessage(messageId, userId, content);

      const response: ApiResponse = {
        success: true,
        data: message,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error) {
      console.error('Error editing message:', error);

      let statusCode = 500;
      let errorCode = 'INTERNAL_SERVER_ERROR';

      if (error instanceof Error) {
        switch (error.message) {
          case 'MESSAGE_NOT_FOUND':
            statusCode = 404;
            errorCode = 'MESSAGE_NOT_FOUND';
            break;
          case 'UNAUTHORIZED':
            statusCode = 403;
            errorCode = 'UNAUTHORIZED';
            break;
          case 'MESSAGE_EMPTY':
          case 'MESSAGE_TOO_LONG':
            statusCode = 400;
            errorCode = 'VALIDATION_ERROR';
            break;
        }
      }

      const response: ApiResponse = {
        success: false,
        error: {
          code: errorCode,
          message: error instanceof Error ? error.message : 'Failed to edit message',
        },
        timestamp: new Date().toISOString(),
      };

      res.status(statusCode).json(response);
    }
  }
}