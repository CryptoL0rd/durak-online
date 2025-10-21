import { test as baseTest, expect } from '@playwright/test';
import { PerformanceMonitor, PerformanceMetrics } from '../utils/performance-utils';

interface PerformanceTestFixtures {
  performanceMonitor: PerformanceMonitor;
}

export const test = baseTest.extend<PerformanceTestFixtures>({
  performanceMonitor: async ({ page }, use) => {
    const monitor = new PerformanceMonitor(page);
    await monitor.initialize();

    await use(monitor);

    await monitor.cleanup();
  },
});

export { expect };

export class PerformanceTestBase {
  constructor(protected performanceMonitor: PerformanceMonitor) {}

  async measurePerformance<T>(
    testName: string,
    testFunction: () => Promise<T>
  ): Promise<{ result: T; metrics: PerformanceMetrics }> {
    console.log(`🕐 Starting performance measurement: ${testName}`);

    const startTime = Date.now();
    const startMetrics = await this.performanceMonitor.getPerformanceMetrics();

    // Execute the test function
    const result = await testFunction();

    const endTime = Date.now();
    const endMetrics = await this.performanceMonitor.getPerformanceMetrics();

    const executionTime = endTime - startTime;
    const navigationTiming = await this.performanceMonitor.getNavigationTiming();

    const metrics: PerformanceMetrics = {
      ...navigationTiming,
      loadTime: executionTime,
    };

    console.log(`✅ Completed: ${testName} (${executionTime}ms)`);

    return { result, metrics };
  }

  async validatePerformanceThresholds(
    metrics: PerformanceMetrics,
    thresholds = { lcp: 2500, cls: 0.1, loadTime: 3000 }
  ) {
    console.log('📊 Validating performance thresholds:', metrics);

    if (metrics.lcp && metrics.lcp > thresholds.lcp) {
      throw new Error(`LCP threshold exceeded: ${metrics.lcp}ms > ${thresholds.lcp}ms`);
    }

    if (metrics.cls && metrics.cls > thresholds.cls) {
      throw new Error(`CLS threshold exceeded: ${metrics.cls} > ${thresholds.cls}`);
    }

    if (metrics.loadTime && metrics.loadTime > thresholds.loadTime) {
      throw new Error(`Load time threshold exceeded: ${metrics.loadTime}ms > ${thresholds.loadTime}ms`);
    }

    console.log('✅ All performance thresholds met');
  }

  async waitForStablePerformance(timeout = 10000): Promise<void> {
    console.log(`⏳ Waiting for stable performance (timeout: ${timeout}ms)`);

    await new Promise(resolve => setTimeout(resolve, 2000));

    // Wait for any layout shifts to settle
    await this.performanceMonitor.page.waitForLoadState('networkidle');

    console.log('✅ Performance stabilized');
  }
}