import { test, expect, PerformanceTestBase } from './base/performance-test-base';

test.describe('Lobby Discovery Performance', () => {
  test('should load lobby discovery page within performance thresholds', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    // Navigate to lobby discovery page
    await page.goto('/lobby-discovery');

    // Wait for page to stabilize
    await page.waitForLoadState('networkidle');

    // Measure LCP
    const lcp = await performanceMonitor.waitForLCP(2500);

    // Measure CLS
    const cls = await performanceMonitor.waitForCLS(0.1);

    // Get navigation timing
    const navigationTiming = await performanceMonitor.getNavigationTiming();

    // Validate thresholds
    expect(lcp).toBeLessThanOrEqual(2500);
    expect(cls).toBeLessThanOrEqual(0.1);
    expect(navigationTiming.loadTime).toBeLessThanOrEqual(3000);

    console.log(`📊 Lobby Discovery Performance - LCP: ${lcp}ms, CLS: ${cls}, Load Time: ${navigationTiming.loadTime}ms`);
  });

  test('should filter and sort lobbies within performance budget', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby-discovery');

    // Wait for initial load
    await page.waitForLoadState('networkidle');

    // Measure filtering performance
    const { metrics: filterMetrics } = await testBase.measurePerformance(
      'Lobby Filtering',
      async () => {
        // Click filter controls (adjust selectors based on your UI)
        await page.click('[data-testid="lobby-filter-difficulty"]');
        await page.click('[data-testid="lobby-filter-players"]');

        // Wait for filtered results
        await page.waitForSelector('[data-testid="lobby-list"]');
      }
    );

    // Measure sorting performance
    const { metrics: sortMetrics } = await testBase.measurePerformance(
      'Lobby Sorting',
      async () => {
        // Click sort controls
        await page.click('[data-testid="lobby-sort-created"]');
        await page.click('[data-testid="lobby-sort-players"]');

        // Wait for sorted results
        await page.waitForSelector('[data-testid="lobby-list"]');
      }
    );

    // Validate performance
    expect(filterMetrics.loadTime).toBeLessThanOrEqual(1000);
    expect(sortMetrics.loadTime).toBeLessThanOrEqual(1000);

    console.log(`📊 Filter Performance: ${filterMetrics.loadTime}ms, Sort Performance: ${sortMetrics.loadTime}ms`);
  });

  test('should handle pagination efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby-discovery');

    await page.waitForLoadState('networkidle');

    // Measure pagination performance
    const { metrics } = await testBase.measurePerformance(
      'Lobby Pagination',
      async () => {
        // Navigate to page 2
        await page.click('[data-testid="pagination-next"]');
        await page.waitForSelector('[data-testid="lobby-list"]');

        // Navigate to page 3
        await page.click('[data-testid="pagination-next"]');
        await page.waitForSelector('[data-testid="lobby-list"]');
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(1500);

    console.log(`📊 Pagination Performance: ${metrics.loadTime}ms`);
  });

  test('should handle real-time lobby updates efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby-discovery');

    await page.waitForLoadState('networkidle');

    // Simulate WebSocket connection and lobby updates
    const { metrics } = await testBase.measurePerformance(
      'Real-time Lobby Updates',
      async () => {
        // Wait for multiple lobby updates (simulated)
        await page.waitForTimeout(2000);

        // Check that lobby list is still responsive
        await page.click('[data-testid="lobby-filter-difficulty"]');
        await page.waitForSelector('[data-testid="lobby-list"]');
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(1000);

    console.log(`📊 Real-time Updates Performance: ${metrics.loadTime}ms`);
  });

  test('should handle search functionality within performance budget', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby-discovery');

    await page.waitForLoadState('networkidle');

    // Measure search performance
    const { metrics } = await testBase.measurePerformance(
      'Lobby Search',
      async () => {
        // Type in search box
        await page.fill('[data-testid="lobby-search"]', 'test lobby');
        await page.waitForSelector('[data-testid="lobby-list"]');

        // Clear search
        await page.fill('[data-testid="lobby-search"]', '');
        await page.waitForSelector('[data-testid="lobby-list"]');
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(1000);

    console.log(`📊 Search Performance: ${metrics.loadTime}ms`);
  });

  test('should maintain performance with many lobbies', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby-discovery');

    await page.waitForLoadState('networkidle');

    // Wait for lobby list to render
    await page.waitForSelector('[data-testid="lobby-list"]');

    // Measure rendering performance with potentially many items
    const { metrics } = await testBase.measurePerformance(
      'Large Lobby List Rendering',
      async () => {
        // Scroll through lobby list
        await page.evaluate(() => {
          window.scrollTo(0, document.body.scrollHeight);
        });

        await page.waitForTimeout(1000);

        // Scroll back to top
        await page.evaluate(() => {
          window.scrollTo(0, 0);
        });
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(2000);

    console.log(`📊 Large List Performance: ${metrics.loadTime}ms`);
  });
});