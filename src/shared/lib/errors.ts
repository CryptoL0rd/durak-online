// Error handling infrastructure for the application

import { logger } from './logger';

// Base error class
export abstract class AppError extends Error {
  abstract readonly name: string;
  abstract readonly statusCode: number;
  abstract readonly isOperational: boolean;

  constructor(
    message: string,
    public readonly code?: string,
    public readonly details?: Record<string, any>
  ) {
    super(message);
    // Stack trace will be captured automatically in most environments
  }
}

// Validation error
export class ValidationError extends AppError {
  readonly name = 'ValidationError';
  readonly statusCode = 400;
  readonly isOperational = true;

  constructor(
    message: string,
    public readonly field?: string,
    code?: string,
    details?: Record<string, any>
  ) {
    super(message, code, details);
  }
}

// Authentication error
export class AuthenticationError extends AppError {
  readonly name = 'AuthenticationError';
  readonly statusCode = 401;
  readonly isOperational = true;

  constructor(message: string = 'Authentication required', code?: string, details?: Record<string, any>) {
    super(message, code, details);
  }
}

// Authorization error
export class AuthorizationError extends AppError {
  readonly name = 'AuthorizationError';
  readonly statusCode = 403;
  readonly isOperational = true;

  constructor(message: string = 'Access denied', code?: string, details?: Record<string, any>) {
    super(message, code, details);
  }
}

// Not found error
export class NotFoundError extends AppError {
  readonly name = 'NotFoundError';
  readonly statusCode = 404;
  readonly isOperational = true;

  constructor(message: string = 'Resource not found', code?: string, details?: Record<string, any>) {
    super(message, code, details);
  }
}

// Conflict error (e.g., duplicate data)
export class ConflictError extends AppError {
  readonly name = 'ConflictError';
  readonly statusCode = 409;
  readonly isOperational = true;

  constructor(message: string = 'Resource conflict', code?: string, details?: Record<string, any>) {
    super(message, code, details);
  }
}

// Rate limit error
export class RateLimitError extends AppError {
  readonly name = 'RateLimitError';
  readonly statusCode = 429;
  readonly isOperational = true;

  constructor(
    message: string = 'Too many requests',
    public readonly retryAfter?: number,
    code?: string,
    details?: Record<string, any>
  ) {
    super(message, code, details);
  }
}

// External service error
export class ExternalServiceError extends AppError {
  readonly name = 'ExternalServiceError';
  readonly statusCode = 502;
  readonly isOperational = true;

  constructor(
    message: string = 'External service unavailable',
    public readonly service?: string,
    code?: string,
    details?: Record<string, any>
  ) {
    super(message, code, details);
  }
}

// Database error
export class DatabaseError extends AppError {
  readonly name = 'DatabaseError';
  readonly statusCode = 500;
  readonly isOperational = true;

  constructor(
    message: string = 'Database operation failed',
    public readonly operation?: string,
    code?: string,
    details?: Record<string, any>
  ) {
    super(message, code, details);
  }
}

// WebSocket error
export class WebSocketError extends AppError {
  readonly name = 'WebSocketError';
  readonly statusCode = 500;
  readonly isOperational = true;

  constructor(
    message: string = 'WebSocket operation failed',
    public readonly event?: string,
    code?: string,
    details?: Record<string, any>
  ) {
    super(message, code, details);
  }
}

// Game logic error
export class GameLogicError extends AppError {
  readonly name = 'GameLogicError';
  readonly statusCode = 400;
  readonly isOperational = true;

  constructor(
    message: string = 'Invalid game operation',
    public readonly gameState?: string,
    code?: string,
    details?: Record<string, any>
  ) {
    super(message, code, details);
  }
}

// Network error
export class NetworkError extends AppError {
  readonly name = 'NetworkError';
  readonly statusCode = 0; // Network errors don't have HTTP status codes
  readonly isOperational = true;

  constructor(
    message: string = 'Network request failed',
    public readonly url?: string,
    code?: string,
    details?: Record<string, any>
  ) {
    super(message, code, details);
  }
}

// Error factory functions for common scenarios
export const ErrorFactory = {
  validation: (field: string, message: string, value?: any) =>
    new ValidationError(message, field, 'VALIDATION_ERROR', { field, value }),

  required: (field: string) =>
    new ValidationError(`Field '${field}' is required`, field, 'REQUIRED_FIELD'),

  invalidFormat: (field: string, expectedFormat?: string) =>
    new ValidationError(
      `Field '${field}' has invalid format${expectedFormat ? `, expected: ${expectedFormat}` : ''}`,
      field,
      'INVALID_FORMAT',
      { expectedFormat }
    ),

  outOfRange: (field: string, min?: number, max?: number) =>
    new ValidationError(
      `Field '${field}' is out of range${min !== undefined ? `, minimum: ${min}` : ''}${max !== undefined ? `, maximum: ${max}` : ''}`,
      field,
      'OUT_OF_RANGE',
      { min, max }
    ),

  authentication: (message?: string) =>
    new AuthenticationError(message),

  authorization: (resource?: string, action?: string) =>
    new AuthorizationError(
      `Access denied for ${action || 'operation'}${resource ? ` on ${resource}` : ''}`,
      'ACCESS_DENIED',
      { resource, action }
    ),

  notFound: (resource: string, id?: string) =>
    new NotFoundError(`${resource}${id ? ` with id '${id}'` : ''} not found`, 'RESOURCE_NOT_FOUND', { resource, id }),

  conflict: (resource: string, reason?: string) =>
    new ConflictError(`${resource} already exists${reason ? `: ${reason}` : ''}`, 'RESOURCE_EXISTS', { resource, reason }),

  rateLimit: (retryAfter?: number) =>
    new RateLimitError('Too many requests, please try again later', retryAfter),

  externalService: (service: string, reason?: string) =>
    new ExternalServiceError(`${service} service unavailable${reason ? `: ${reason}` : ''}`, service),

  database: (operation: string, table?: string) =>
    new DatabaseError(`Failed to ${operation}${table ? ` ${table}` : ''}`, operation, 'DATABASE_ERROR', { operation, table }),

  websocket: (event?: string, reason?: string) =>
    new WebSocketError(`WebSocket ${event || 'operation'} failed${reason ? `: ${reason}` : ''}`, event),

  gameLogic: (operation: string, gameState?: string) =>
    new GameLogicError(`Invalid ${operation}`, gameState, 'INVALID_GAME_OPERATION', { operation, gameState }),

  network: (url?: string, reason?: string) =>
    new NetworkError(`Network request failed${reason ? `: ${reason}` : ''}`, url),
};

// Error boundary handler for React components
export interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: any;
}

// Global error handler
export class ErrorHandler {
  private static listeners: Array<(error: AppError) => void> = [];

  static addListener(listener: (error: AppError) => void): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  static handle(error: AppError): void {
    // Log the error
    logger.error(error.message, error, {
      statusCode: error.statusCode,
      code: error.code,
      details: error.details,
    });

    // Notify listeners
    this.listeners.forEach(listener => {
      try {
        listener(error);
      } catch (listenerError) {
        logger.error('Error in error handler listener', listenerError as Error);
      }
    });
  }

  static handleUnknown(error: unknown): AppError {
    if (error instanceof AppError) {
      this.handle(error);
      return error;
    }

    // Create a concrete error class for unknown errors
    const message = error instanceof Error ? error.message : 'Unknown error occurred';
    const unknownError = Object.assign(new Error(message), {
      name: 'UnknownError',
      statusCode: 500,
      isOperational: false,
      code: 'UNKNOWN_ERROR',
      details: { originalError: error }
    }) as AppError;

    this.handle(unknownError);
    return unknownError;
  }
}

// Utility functions for error handling
export const errorUtils = {
  // Check if error is operational (safe to show to user)
  isOperational: (error: Error): boolean => {
    return error instanceof AppError && error.isOperational;
  },

  // Get HTTP status code from error
  getStatusCode: (error: Error): number => {
    return error instanceof AppError ? error.statusCode : 500;
  },

  // Get error code
  getErrorCode: (error: Error): string | undefined => {
    return error instanceof AppError ? error.code : undefined;
  },

  // Check if error is retryable
  isRetryable: (error: Error): boolean => {
    if (!(error instanceof AppError)) return false;

    // Network errors and 5xx server errors are retryable
    if (error instanceof NetworkError) return true;
    if (error.statusCode >= 500) return true;
    if (error.statusCode === 429) return true; // Rate limit

    return false;
  },

  // Format error for user display
  formatForUser: (error: Error): string => {
    if (error instanceof ValidationError) {
      return error.field
        ? `${error.field}: ${error.message}`
        : error.message;
    }

    if (error instanceof AuthenticationError) {
      return 'Please log in to continue';
    }

    if (error instanceof AuthorizationError) {
      return 'You do not have permission to perform this action';
    }

    if (error instanceof NotFoundError) {
      return error.message;
    }

    if (error instanceof RateLimitError) {
      return 'Too many requests. Please wait a moment and try again.';
    }

    if (error instanceof NetworkError) {
      return 'Connection problem. Please check your internet connection and try again.';
    }

    // For operational errors, show the message, otherwise show generic message
    if (error instanceof AppError && error.isOperational) {
      return error.message;
    }

    return 'Something went wrong. Please try again later.';
  },
};