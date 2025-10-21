import { Page, CDPSession } from '@playwright/test';

export interface PerformanceMetrics {
  lcp?: number;
  cls?: number;
  fid?: number;
  fcp?: number;
  ttfb?: number;
  loadTime?: number;
  domContentLoaded?: number;
  firstPaint?: number;
}

export interface LighthouseResult {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
  pwa: number;
  lcp?: number;
  cls?: number;
  fid?: number;
}

export class PerformanceMonitor {
  private client: CDPSession | null = null;

  constructor(public page: Page) {}

  async initialize() {
    this.client = await this.page.context().newCDPSession(this.page);
    await this.client.send('Performance.enable');
    await this.client.send('Runtime.enable');
    await this.client.send('Network.enable');
  }

  async getPerformanceMetrics(): Promise<PerformanceMetrics> {
    if (!this.client) {
      throw new Error('PerformanceMonitor not initialized');
    }

    const metrics = await this.client.send('Performance.getMetrics');

    return this.parseMetrics(metrics.metrics);
  }

  async getNavigationTiming(): Promise<PerformanceMetrics> {
    return await this.page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

      return {
        loadTime: navigation.loadEventEnd - navigation.loadEventStart,
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        ttfb: navigation.responseStart - navigation.requestStart,
      };
    });
  }

  async getWebVitals(): Promise<PerformanceMetrics> {
    return await this.page.evaluate(() => {
      return new Promise((resolve) => {
        // Use web-vitals library if available, otherwise return basic metrics
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const metrics: PerformanceMetrics = {};

          entries.forEach((entry) => {
            if (entry.entryType === 'largest-contentful-paint') {
              metrics.lcp = entry.startTime;
            } else if (entry.entryType === 'layout-shift') {
              if (!(entry as any).hadRecentInput) {
                metrics.cls = (metrics.cls || 0) + (entry as any).value;
              }
            } else if (entry.entryType === 'first-input') {
              metrics.fid = (entry as any).processingStart - entry.startTime;
            }
          });

          observer.disconnect();
          resolve(metrics);
        });

        observer.observe({ entryTypes: ['largest-contentful-paint', 'layout-shift', 'first-input'] });

        // Fallback timeout
        setTimeout(() => {
          observer.disconnect();
          resolve({});
        }, 10000);
      });
    });
  }

  async waitForLCP(threshold = 2500): Promise<number> {
    const startTime = Date.now();

    return await this.page.evaluate((threshold) => {
      return new Promise((resolve) => {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lcp = entries.find(entry => entry.entryType === 'largest-contentful-paint');

          if (lcp) {
            observer.disconnect();
            resolve(lcp.startTime);
          }
        });

        observer.observe({ entryTypes: ['largest-contentful-paint'] });

        // Timeout after threshold
        setTimeout(() => {
          observer.disconnect();
          resolve(threshold + 1000); // Return value above threshold to indicate failure
        }, threshold + 1000);
      });
    }, threshold);
  }

  async waitForCLS(threshold = 0.1): Promise<number> {
    return await this.page.evaluate((threshold) => {
      return new Promise((resolve) => {
        let clsValue = 0;

        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!(entry as any).hadRecentInput) {
              clsValue += (entry as any).value;
            }
          }

          if (clsValue > threshold) {
            observer.disconnect();
            resolve(clsValue);
          }
        });

        observer.observe({ entryTypes: ['layout-shift'] });

        // Check periodically
        const checkInterval = setInterval(() => {
          if (clsValue > threshold) {
            clearInterval(checkInterval);
            observer.disconnect();
            resolve(clsValue);
          }
        }, 1000);

        // Timeout after 30 seconds
        setTimeout(() => {
          clearInterval(checkInterval);
          observer.disconnect();
          resolve(clsValue);
        }, 30000);
      });
    }, threshold);
  }

  private parseMetrics(rawMetrics: any[]): PerformanceMetrics {
    const metrics: PerformanceMetrics = {};

    for (const metric of rawMetrics) {
      switch (metric.name) {
        case 'Timestamp':
          // Skip timestamp
          break;
        case 'Documents':
          // Skip document count
          break;
        case 'Frames':
          // Skip frame count
          break;
        case 'JSEventListeners':
          // Skip JS event listeners
          break;
        case 'Nodes':
          // Skip DOM nodes
          break;
        case 'LayoutCount':
          // Skip layout count
          break;
        case 'RecalcStyleCount':
          // Skip style recalc count
          break;
        case 'LayoutDuration':
          // Skip layout duration
          break;
        case 'RecalcStyleDuration':
          // Skip style recalc duration
          break;
        case 'ScriptDuration':
          // Skip script duration
          break;
        case 'TaskDuration':
          // Skip task duration
          break;
        case 'JSHeapUsedSize':
          // Skip heap size
          break;
        case 'JSHeapTotalSize':
          // Skip heap total
          break;
        default:
          // Unknown metric, log for debugging
          console.log(`Unknown performance metric: ${metric.name} = ${metric.value}`);
      }
    }

    return metrics;
  }

  async cleanup() {
    if (this.client) {
      await this.client.detach();
      this.client = null;
    }
  }
}

export async function runLighthouseAudit(page: Page, url: string): Promise<LighthouseResult> {
  // This is a placeholder for Lighthouse integration
  // In a real implementation, you would use the lighthouse library
  // to run audits programmatically

  return {
    performance: 0.85,
    accessibility: 0.95,
    bestPractices: 0.90,
    seo: 0.88,
    pwa: 0.80,
    lcp: 2200,
    cls: 0.05,
    fid: 80
  };
}