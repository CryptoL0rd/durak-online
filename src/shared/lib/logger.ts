// Logging infrastructure for the application

// Log levels
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  FATAL = 4,
}

// Log entry interface
export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, any>;
  error?: Error;
  userId?: string;
  sessionId?: string;
}

// Logger configuration
export interface LoggerConfig {
  minLevel: LogLevel;
  enableConsole: boolean;
  enableRemote: boolean;
  remoteEndpoint?: string;
  bufferSize: number;
  flushInterval: number;
}

// Default configuration
const DEFAULT_CONFIG: LoggerConfig = {
  minLevel: LogLevel.DEBUG, // Set to INFO in production via configureLogger
  enableConsole: true, // Set to false in production via configureLogger
  enableRemote: false, // Enable in production via configureLogger
  bufferSize: 100,
  flushInterval: 5000, // 5 seconds
};

// Global configuration instance
let loggerConfig: LoggerConfig = { ...DEFAULT_CONFIG };

// Log buffer for batching
class LogBuffer {
  private logs: LogEntry[] = [];
  private flushTimer: NodeJS.Timeout | null = null;

  add(log: LogEntry): void {
    this.logs.push(log);

    if (this.logs.length >= loggerConfig.bufferSize) {
      this.flush();
    } else if (!this.flushTimer) {
      this.flushTimer = setTimeout(() => this.flush(), loggerConfig.flushInterval);
    }
  }

  flush(): void {
    if (this.logs.length === 0) return;

    const logsToSend = [...this.logs];
    this.logs = [];

    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }

    if (loggerConfig.enableRemote && loggerConfig.remoteEndpoint) {
      this.sendToRemote(logsToSend).catch(console.error);
    }
  }

  private async sendToRemote(logs: LogEntry[]): Promise<void> {
    try {
      await fetch(loggerConfig.remoteEndpoint!, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ logs }),
      });
    } catch (error) {
      console.error('Failed to send logs to remote endpoint:', error);
    }
  }

  destroy(): void {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
    }
    this.flush();
  }
}

// Global log buffer instance
const logBuffer = new LogBuffer();

// Configure logger
export const configureLogger = (config: Partial<LoggerConfig>) => {
  loggerConfig = { ...loggerConfig, ...config };
};

// Format log message for console output
const formatForConsole = (entry: LogEntry): string => {
  const levelName = LogLevel[entry.level];
  const timestamp = new Date(entry.timestamp).toISOString();
  let message = `[${timestamp}] ${levelName}: ${entry.message}`;

  if (entry.context) {
    message += ` | Context: ${JSON.stringify(entry.context)}`;
  }

  if (entry.error) {
    message += ` | Error: ${entry.error.message}`;
    if (entry.error.stack) {
      message += `\n${entry.error.stack}`;
    }
  }

  return message;
};

// Main logger class
export class Logger {
  private context: Record<string, any> = {};

  constructor(context?: Record<string, any>) {
    if (context) {
      this.context = context;
    }
  }

  // Create a child logger with additional context
  child(context: Record<string, any>): Logger {
    return new Logger({ ...this.context, ...context });
  }

  // Debug level logging
  debug(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.DEBUG, message, context);
  }

  // Info level logging
  info(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.INFO, message, context);
  }

  // Warning level logging
  warn(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.WARN, message, context);
  }

  // Error level logging
  error(message: string, error?: Error, context?: Record<string, any>): void {
    this.log(LogLevel.ERROR, message, context, error);
  }

  // Fatal level logging
  fatal(message: string, error?: Error, context?: Record<string, any>): void {
    this.log(LogLevel.FATAL, message, context, error);
  }

  // Generic logging method
  private log(
    level: LogLevel,
    message: string,
    context?: Record<string, any>,
    error?: Error
  ): void {
    if (level < loggerConfig.minLevel) {
      return;
    }

    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      context: { ...this.context, ...context },
      error,
    };

    // Console output
    if (loggerConfig.enableConsole) {
      const formattedMessage = formatForConsole(entry);

      switch (level) {
        case LogLevel.DEBUG:
          console.debug(formattedMessage);
          break;
        case LogLevel.INFO:
          console.info(formattedMessage);
          break;
        case LogLevel.WARN:
          console.warn(formattedMessage);
          break;
        case LogLevel.ERROR:
        case LogLevel.FATAL:
          console.error(formattedMessage);
          break;
      }
    }

    // Add to buffer for remote logging
    logBuffer.add(entry);
  }
}

// Create default logger instance
export const logger = new Logger();

// Convenience functions for common logging patterns
export const logUtils = {
  // Log API request
  logApiRequest: (method: string, url: string, context?: Record<string, any>) => {
    logger.info(`API Request: ${method} ${url}`, context);
  },

  // Log API response
  logApiResponse: (method: string, url: string, status: number, duration?: number) => {
    const context = { status, duration };
    if (status >= 400) {
      logger.error(`API Response: ${method} ${url} - Status ${status}`, undefined, context);
    } else {
      logger.info(`API Response: ${method} ${url} - Status ${status}`, context);
    }
  },

  // Log WebSocket event
  logWebSocketEvent: (event: string, data?: any) => {
    logger.debug(`WebSocket: ${event}`, { data });
  },

  // Log game event
  logGameEvent: (event: string, gameId?: string, context?: Record<string, any>) => {
    logger.info(`Game Event: ${event}`, { gameId, ...context });
  },

  // Log user action
  logUserAction: (action: string, userId?: string, context?: Record<string, any>) => {
    logger.info(`User Action: ${action}`, { userId, ...context });
  },

  // Log error with additional context
  logError: (message: string, error: Error, context?: Record<string, any>) => {
    logger.error(message, error, context);
  },
};

// Graceful shutdown handler for browser environment
export const setupLoggerShutdown = () => {
  const shutdown = () => {
    logBuffer.destroy();
  };

  // Use browser event listeners instead of process
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', shutdown);
    window.addEventListener('unload', shutdown);
  }
};