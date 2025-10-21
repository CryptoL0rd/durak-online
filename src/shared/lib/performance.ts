/**
 * Performance monitoring utilities for the Durak Online application
 * Provides metrics collection, performance tracking, and optimization insights
 */

// Performance metrics interface
export interface PerformanceMetrics {
  renderTime: number;
  memoryUsage: number;
  bundleSize: number;
  apiResponseTime: number;
  userInteractions: number;
}

// Performance observer for measuring render times
export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: Map<string, number> = new Map();
  private observers: PerformanceObserver[] = [];

  private constructor() {
    this.initializeObservers();
  }

  public static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  private initializeObservers(): void {
    // Observe navigation timing
    if ('performance' in window && 'PerformanceObserver' in window) {
      try {
        const navigationObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.entryType === 'navigation') {
              const navEntry = entry as PerformanceNavigationTiming;
              this.recordMetric('pageLoadTime', navEntry.loadEventEnd - navEntry.fetchStart);
              this.recordMetric('domContentLoaded', navEntry.domContentLoadedEventEnd - navEntry.fetchStart);
            }
          }
        });
        navigationObserver.observe({ entryTypes: ['navigation'] });
        this.observers.push(navigationObserver);
      } catch (error) {
        console.warn('Performance observer not supported:', error);
      }
    }
  }

  public recordMetric(name: string, value: number): void {
    this.metrics.set(name, value);
  }

  public getMetric(name: string): number | undefined {
    return this.metrics.get(name);
  }

  public getAllMetrics(): Record<string, number> {
    return Object.fromEntries(this.metrics);
  }

  public measureRenderTime(componentName: string, renderFn: () => void): void {
    const startTime = performance.now();
    renderFn();
    const endTime = performance.now();
    this.recordMetric(`renderTime:${componentName}`, endTime - startTime);
  }

  public measureAsyncOperation<T>(
    operationName: string,
    operation: () => Promise<T>
  ): Promise<T> {
    const startTime = performance.now();
    return operation().then((result) => {
      const endTime = performance.now();
      this.recordMetric(`asyncTime:${operationName}`, endTime - startTime);
      return result;
    });
  }

  public cleanup(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.metrics.clear();
  }
}

// React hook for performance monitoring
export function usePerformanceMonitor(componentName: string) {
  const monitor = PerformanceMonitor.getInstance();

  const measureRender = (renderFn: () => void) => {
    monitor.measureRenderTime(componentName, renderFn);
  };

  const measureAsync = <T>(operationName: string, operation: () => Promise<T>) => {
    return monitor.measureAsyncOperation(`${componentName}:${operationName}`, operation);
  };

  return { measureRender, measureAsync };
}

// Bundle size monitoring
export function getBundleSize(): number {
  if ('performance' in window && 'getEntriesByType' in performance) {
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const jsFiles = resources.filter(resource =>
      resource.name.includes('.js') && !resource.name.includes('node_modules')
    );

    return jsFiles.reduce((total, file) => total + (file.transferSize || 0), 0);
  }
  return 0;
}

// Memory usage monitoring
export function getMemoryUsage(): number {
  if ('memory' in performance) {
    return (performance as any).memory.usedJSHeapSize || 0;
  }
  return 0;
}

// Web Vitals monitoring with Core Web Vitals compliance
export interface CoreWebVitals {
  lcp: number; // Largest Contentful Paint (target: ≤ 2.5s)
  cls: number; // Cumulative Layout Shift (target: ≤ 0.1)
  fid: number; // First Input Delay (target: ≤ 100ms)
  fcp: number; // First Contentful Paint (target: ≤ 1.8s)
  ttfb: number; // Time to First Byte (target: ≤ 800ms)
}

export interface PerformanceThresholds {
  lcp: number; // ≤ 2.5s
  cls: number; // ≤ 0.1
  fid: number; // ≤ 100ms
  fcp: number; // ≤ 1.8s
  ttfb: number; // ≤ 800ms
}

// Default performance thresholds for Core Web Vitals
export const CORE_WEB_VITALS_THRESHOLDS: PerformanceThresholds = {
  lcp: 2500, // 2.5 seconds
  cls: 0.1,   // 0.1 cumulative layout shift score
  fid: 100,   // 100 milliseconds
  fcp: 1800,  // 1.8 seconds
  ttfb: 800,  // 800 milliseconds
};

export function measureWebVitals(): Promise<PerformanceMetrics & CoreWebVitals> {
  return new Promise((resolve) => {
    const metrics: PerformanceMetrics & CoreWebVitals = {
      renderTime: 0,
      memoryUsage: getMemoryUsage(),
      bundleSize: getBundleSize(),
      apiResponseTime: 0,
      userInteractions: 0,
      lcp: 0,
      cls: 0,
      fid: 0,
      fcp: 0,
      ttfb: 0,
    };

    // Track all Core Web Vitals
    const observers: PerformanceObserver[] = [];

    if ('PerformanceObserver' in window) {
      // First Contentful Paint (FCP)
      try {
        const fcpObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.entryType === 'paint' && entry.name === 'first-contentful-paint') {
              metrics.fcp = entry.startTime;
              metrics.renderTime = entry.startTime; // Also set as primary render time
            }
          }
        });
        fcpObserver.observe({ entryTypes: ['paint'] });
        observers.push(fcpObserver);
      } catch (e) {
        console.warn('FCP observer not supported');
      }

      // Largest Contentful Paint (LCP)
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          if (lastEntry) {
            metrics.lcp = lastEntry.startTime;
          }
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        observers.push(lcpObserver);
      } catch (e) {
        console.warn('LCP observer not supported');
      }

      // Cumulative Layout Shift (CLS)
      try {
        let clsValue = 0;
        const clsObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!(entry as any).hadRecentInput) {
              clsValue += (entry as any).value;
            }
          }
          metrics.cls = clsValue;
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
        observers.push(clsObserver);
      } catch (e) {
        console.warn('CLS observer not supported');
      }

      // First Input Delay (FID)
      try {
        const fidObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            metrics.fid = (entry as any).processingStart - entry.startTime;
          }
        });
        fidObserver.observe({ entryTypes: ['first-input'] });
        observers.push(fidObserver);
      } catch (e) {
        console.warn('FID observer not supported');
      }

      // Time to First Byte (TTFB) from navigation timing
      if ('performance' in window && 'getEntriesByType' in performance) {
        const navigationEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
        if (navigationEntries.length > 0) {
          const navEntry = navigationEntries[0];
          metrics.ttfb = navEntry.responseStart - navEntry.requestStart;
        }
      }

      // Clean up observers after a reasonable time
      setTimeout(() => {
        observers.forEach(observer => observer.disconnect());
        resolve(metrics);
      }, 5000);
    } else {
      resolve(metrics);
    }
  });
}

// Performance compliance checker
export function checkPerformanceCompliance(vitals: CoreWebVitals): {
  compliant: boolean;
  violations: string[];
  score: 'good' | 'needs-improvement' | 'poor';
} {
  const violations: string[] = [];
  let score: 'good' | 'needs-improvement' | 'poor' = 'good';

  // Check each Core Web Vital against thresholds
  if (vitals.lcp > CORE_WEB_VITALS_THRESHOLDS.lcp) {
    violations.push(`LCP (${vitals.lcp}ms) exceeds threshold (${CORE_WEB_VITALS_THRESHOLDS.lcp}ms)`);
    score = 'poor';
  }

  if (vitals.cls > CORE_WEB_VITALS_THRESHOLDS.cls) {
    violations.push(`CLS (${vitals.cls}) exceeds threshold (${CORE_WEB_VITALS_THRESHOLDS.cls})`);
    score = 'poor';
  }

  if (vitals.fid > CORE_WEB_VITALS_THRESHOLDS.fid) {
    violations.push(`FID (${vitals.fid}ms) exceeds threshold (${CORE_WEB_VITALS_THRESHOLDS.fid}ms)`);
    score = 'poor';
  }

  if (vitals.fcp > CORE_WEB_VITALS_THRESHOLDS.fcp) {
    violations.push(`FCP (${vitals.fcp}ms) exceeds threshold (${CORE_WEB_VITALS_THRESHOLDS.fcp}ms)`);
    if (score === 'good') score = 'needs-improvement';
  }

  if (vitals.ttfb > CORE_WEB_VITALS_THRESHOLDS.ttfb) {
    violations.push(`TTFB (${vitals.ttfb}ms) exceeds threshold (${CORE_WEB_VITALS_THRESHOLDS.ttfb}ms)`);
    if (score === 'good') score = 'needs-improvement';
  }

  return {
    compliant: violations.length === 0,
    violations,
    score
  };
}

// Automated performance testing reporter
export class PerformanceReporter {
  private static instance: PerformanceReporter;

  public static getInstance(): PerformanceReporter {
    if (!PerformanceReporter.instance) {
      PerformanceReporter.instance = new PerformanceReporter();
    }
    return PerformanceReporter.instance;
  }

  public async generatePerformanceReport(url?: string): Promise<{
    vitals: CoreWebVitals & PerformanceMetrics;
    compliance: ReturnType<typeof checkPerformanceCompliance>;
    timestamp: number;
  }> {
    const vitals = await measureWebVitals();
    const compliance = checkPerformanceCompliance(vitals);

    const report = {
      vitals,
      compliance,
      timestamp: Date.now()
    };

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.group('🚀 Performance Report');
      console.table(vitals);
      console.log('Compliance:', compliance);
      console.groupEnd();
    }

    // Fail build if performance thresholds are violated
    if (!compliance.compliant && process.env.NODE_ENV === 'production') {
      const errorMessage = `Performance thresholds violated:\n${compliance.violations.join('\n')}`;
      console.error('❌', errorMessage);
      throw new Error(errorMessage);
    }

    return report;
  }
}

export default PerformanceMonitor;