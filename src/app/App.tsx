import { useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppRouter } from './providers/router';
import { Navigation } from '../shared/ui/Navigation';
import { ErrorBoundary, AsyncErrorBoundary } from '../shared/ui/ErrorBoundary';
import { PerformanceMonitor, measureWebVitals } from '../shared/lib/performance';
import { initializeAnalytics, AnalyticsManager } from '../shared/lib/analytics';

// Create React Query client with error handling
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors
        if (error && typeof error === 'object' && 'status' in error) {
          const status = (error as any).status;
          if (status >= 400 && status < 500) {
            return false;
          }
        }
        return failureCount < 3;
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
    mutations: {
      retry: false,
    },
  },
});

// Error handler for React Query
const handleQueryError = (error: Error) => {
  console.error('React Query Error:', error);
  // Here you could integrate with error reporting service
};

function App() {
  useEffect(() => {
    // Initialize performance monitoring
    const monitor = PerformanceMonitor.getInstance();

    // Measure Web Vitals
    measureWebVitals().then((metrics) => {
      console.log('Web Vitals:', metrics);
      monitor.recordMetric('webVitalsRenderTime', metrics.renderTime);
      monitor.recordMetric('webVitalsMemoryUsage', metrics.memoryUsage);
      monitor.recordMetric('webVitalsBundleSize', metrics.bundleSize);
    });

    // Track page visibility changes for performance monitoring
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        monitor.recordMetric('pageVisible', Date.now());
      } else {
        monitor.recordMetric('pageHidden', Date.now());
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Initialize analytics (placeholder for actual analytics service)
    const initializeAnalytics = () => {
      // Here you would initialize your analytics service (e.g., Google Analytics, Mixpanel, etc.)
      console.log('Analytics initialized');

      // Track initial page view
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('config', 'GA_MEASUREMENT_ID', {
          page_title: document.title,
          page_location: window.location.href,
        });
      }
    };

    initializeAnalytics();

    // Track initial page view
    const analytics = AnalyticsManager.getInstance();
    analytics.pageView('app_loaded', {
      userAgent: navigator.userAgent,
      language: navigator.language,
      screenResolution: `${screen.width}x${screen.height}`,
    });

    // Cleanup function
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      monitor.cleanup();
    };
  }, []);

  return (
    <ErrorBoundary
      enableErrorReporting={true}
      showErrorDetails={process.env.NODE_ENV === 'development'}
      onError={(error, errorInfo, errorId) => {
        console.error('App Error Boundary:', { error, errorInfo, errorId });
      }}
    >
      <AsyncErrorBoundary
        onReset={() => {
          queryClient.clear();
        }}
      >
        <QueryClientProvider client={queryClient}>
          <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <div className="App">
              <ErrorBoundary>
                <Navigation />
              </ErrorBoundary>
              <main id="main-content">
                <ErrorBoundary>
                  <AppRouter />
                </ErrorBoundary>
              </main>
            </div>
          </Router>
        </QueryClientProvider>
      </AsyncErrorBoundary>
    </ErrorBoundary>
  );
}

export default App;