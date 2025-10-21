/**
 * Error Boundary component for React application
 * Catches JavaScript errors anywhere in the child component tree
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from './Button';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo, errorId: string) => void;
  showErrorDetails?: boolean;
  enableErrorReporting?: boolean;
}

// Generate unique error ID
const generateErrorId = (): string => {
  return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Error reporting service (placeholder for actual implementation)
const reportError = (error: Error, errorInfo: ErrorInfo, errorId: string) => {
  console.group(`🚨 Error Boundary - ${errorId}`);
  console.error('Error:', error);
  console.error('Error Info:', errorInfo);
  console.error('Component Stack:', errorInfo.componentStack);
  console.groupEnd();

  // Here you would integrate with error reporting services like:
  // - Sentry
  // - LogRocket
  // - Bugsnag
  // - Custom logging service

  // Example integration:
  /*
  if (window.Sentry) {
    window.Sentry.captureException(error, {
      contexts: {
        react: {
          componentStack: errorInfo.componentStack,
        },
      },
      tags: {
        errorId,
        errorBoundary: 'true',
      },
    });
  }
  */

  // Store error in local storage for debugging (development only)
  if (process.env.NODE_ENV === 'development') {
    const errorData = {
      id: errorId,
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
    };

    const existingErrors = JSON.parse(localStorage.getItem('errorBoundary_logs') || '[]');
    existingErrors.push(errorData);

    // Keep only last 10 errors
    if (existingErrors.length > 10) {
      existingErrors.splice(0, existingErrors.length - 10);
    }

    localStorage.setItem('errorBoundary_logs', JSON.stringify(existingErrors));
  }
};

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private retryCount: number = 0;
  private maxRetries: number = 3;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
      errorId: generateErrorId(),
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      errorInfo,
    });

    // Report error if enabled
    if (this.props.enableErrorReporting !== false) {
      reportError(error, errorInfo, this.state.errorId);
    }

    // Call custom error handler
    this.props.onError?.(error, errorInfo, this.state.errorId);
  }

  handleRetry = () => {
    if (this.retryCount < this.maxRetries) {
      this.retryCount++;
      this.setState({
        hasError: false,
        error: null,
        errorInfo: null,
        errorId: '',
      });
    }
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="error-boundary">
          <div className="error-boundary__container">
            <div className="error-boundary__icon">⚠️</div>

            <h2 className="error-boundary__title">Something went wrong</h2>

            <p className="error-boundary__message">
              An unexpected error occurred while rendering this component.
            </p>

            {this.props.showErrorDetails && this.state.error && (
              <details className="error-boundary__details">
                <summary>Error Details</summary>
                <div className="error-boundary__error-info">
                  <div className="error-boundary__error-id">
                    <strong>Error ID:</strong> {this.state.errorId}
                  </div>
                  <div className="error-boundary__error-message">
                    <strong>Message:</strong> {this.state.error.message}
                  </div>
                  {this.state.error.stack && (
                    <div className="error-boundary__error-stack">
                      <strong>Stack Trace:</strong>
                      <pre>{this.state.error.stack}</pre>
                    </div>
                  )}
                  {this.state.errorInfo?.componentStack && (
                    <div className="error-boundary__component-stack">
                      <strong>Component Stack:</strong>
                      <pre>{this.state.errorInfo.componentStack}</pre>
                    </div>
                  )}
                </div>
              </details>
            )}

            <div className="error-boundary__actions">
              {this.retryCount < this.maxRetries && (
                <Button variant="secondary" onClick={this.handleRetry}>
                  Try Again ({this.maxRetries - this.retryCount} attempts left)
                </Button>
              )}

              <Button variant="primary" onClick={this.handleReload}>
                Reload Page
              </Button>
            </div>

            <div className="error-boundary__help">
              <p>If this problem persists, please contact support with the Error ID above.</p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Higher-order component for wrapping components with error boundary
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<ErrorBoundaryProps, 'children'>
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;

  return WrappedComponent;
}

// Hook for triggering error boundary (useful for async errors)
export function useErrorHandler() {
  return (error: Error) => {
    throw error;
  };
}

// Async error boundary for handling promise rejections
export class AsyncErrorBoundary extends Component<
  ErrorBoundaryProps & { onReset?: () => void },
  ErrorBoundaryState & { hasAsyncError: boolean }
> {
  constructor(props: ErrorBoundaryProps & { onReset?: () => void }) {
    super(props);
    this.state = {
      hasError: false,
      hasAsyncError: false,
      error: null,
      errorInfo: null,
      errorId: '',
    };
  }

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      error,
      errorId: generateErrorId(),
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      errorInfo,
    });

    if (this.props.enableErrorReporting !== false) {
      reportError(error, errorInfo, this.state.errorId);
    }

    this.props.onError?.(error, errorInfo, this.state.errorId);
  }

  componentDidMount() {
    // Listen for unhandled promise rejections
    window.addEventListener('unhandledrejection', this.handleAsyncError);
  }

  componentWillUnmount() {
    window.removeEventListener('unhandledrejection', this.handleAsyncError);
  }

  handleAsyncError = (event: PromiseRejectionEvent) => {
    this.setState({
      hasAsyncError: true,
      error: event.reason,
      errorId: generateErrorId(),
    });

    if (this.props.enableErrorReporting !== false) {
      reportError(event.reason, { componentStack: 'Async operation' }, this.state.errorId);
    }
  };

  handleRetry = () => {
    this.setState({
      hasError: false,
      hasAsyncError: false,
      error: null,
      errorInfo: null,
      errorId: '',
    });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError || this.state.hasAsyncError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="error-boundary error-boundary--async">
          <div className="error-boundary__container">
            <div className="error-boundary__icon">🚨</div>
            <h2 className="error-boundary__title">
              {this.state.hasAsyncError ? 'Async Operation Failed' : 'Component Error'}
            </h2>
            <p className="error-boundary__message">
              {this.state.hasAsyncError
                ? 'An error occurred during an async operation.'
                : 'An error occurred while rendering this component.'}
            </p>

            {this.props.showErrorDetails && this.state.error && (
              <div className="error-boundary__error-info">
                <div className="error-boundary__error-id">
                  <strong>Error ID:</strong> {this.state.errorId}
                </div>
                <div className="error-boundary__error-message">
                  <strong>Message:</strong> {this.state.error.message}
                </div>
              </div>
            )}

            <div className="error-boundary__actions">
              <Button variant="primary" onClick={this.handleRetry}>
                Try Again
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}