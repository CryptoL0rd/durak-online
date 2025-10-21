import { test, expect, PerformanceTestBase } from './base/performance-test-base';

test.describe('Lobby Creation Performance', () => {
  test('should load lobby creation page within performance thresholds', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    // Navigate to lobby creation page
    await page.goto('/create-lobby');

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

    console.log(`📊 Lobby Creation Performance - LCP: ${lcp}ms, CLS: ${cls}, Load Time: ${navigationTiming.loadTime}ms`);
  });

  test('should handle form interactions within performance budget', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/create-lobby');

    // Wait for initial load
    await page.waitForLoadState('networkidle');

    // Measure form field interactions
    const { metrics } = await testBase.measurePerformance(
      'Lobby Creation Form',
      async () => {
        // Fill form fields
        await page.fill('[data-testid="lobby-name"]', 'Test Lobby');
        await page.fill('[data-testid="lobby-max-players"]', '4');
        await page.selectOption('[data-testid="lobby-difficulty"]', 'medium');
        await page.check('[data-testid="lobby-private"]');
        await page.fill('[data-testid="lobby-password"]', 'testpass');

        // Wait for form validation
        await page.waitForSelector('[data-testid="create-lobby-button"]:not([disabled])');
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(1500);

    console.log(`📊 Form Interaction Performance: ${metrics.loadTime}ms`);
  });

  test('should create lobby efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/create-lobby');

    await page.waitForLoadState('networkidle');

    // Fill out the form
    await page.fill('[data-testid="lobby-name"]', 'Performance Test Lobby');
    await page.fill('[data-testid="lobby-max-players"]', '4');
    await page.selectOption('[data-testid="lobby-difficulty"]', 'medium');

    // Measure lobby creation performance
    const { metrics } = await testBase.measurePerformance(
      'Lobby Creation Submission',
      async () => {
        // Submit form
        await page.click('[data-testid="create-lobby-button"]');

        // Wait for navigation or success state
        await page.waitForURL(/\/lobby\/\w+/, { timeout: 5000 });
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(2000);

    console.log(`📊 Lobby Creation Performance: ${metrics.loadTime}ms`);
  });

  test('should handle validation errors efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/create-lobby');

    await page.waitForLoadState('networkidle');

    // Measure validation performance
    const { metrics } = await testBase.measurePerformance(
      'Form Validation',
      async () => {
        // Try to submit empty form
        await page.click('[data-testid="create-lobby-button"]');

        // Wait for validation errors to appear
        await page.waitForSelector('[data-testid="validation-error"]');

        // Fix validation errors
        await page.fill('[data-testid="lobby-name"]', 'Valid Lobby Name');
        await page.waitForSelector('[data-testid="validation-error"]', { state: 'hidden' });
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(1000);

    console.log(`📊 Validation Performance: ${metrics.loadTime}ms`);
  });

  test('should handle real-time form updates efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/create-lobby');

    await page.waitForLoadState('networkidle');

    // Measure real-time updates performance
    const { metrics } = await testBase.measurePerformance(
      'Real-time Form Updates',
      async () => {
        // Make multiple rapid changes
        for (let i = 0; i < 5; i++) {
          await page.fill('[data-testid="lobby-name"]', `Test Lobby ${i}`);
          await page.waitForTimeout(100);
        }

        // Wait for any debounced validation
        await page.waitForTimeout(500);
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(2000);

    console.log(`📊 Real-time Updates Performance: ${metrics.loadTime}ms`);
  });

  test('should handle lobby settings changes efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/create-lobby');

    await page.waitForLoadState('networkidle');

    // Fill basic form first
    await page.fill('[data-testid="lobby-name"]', 'Settings Test Lobby');
    await page.fill('[data-testid="lobby-max-players"]', '4');

    // Measure settings changes performance
    const { metrics } = await testBase.measurePerformance(
      'Lobby Settings Changes',
      async () => {
        // Change difficulty multiple times
        await page.selectOption('[data-testid="lobby-difficulty"]', 'easy');
        await page.selectOption('[data-testid="lobby-difficulty"]', 'hard');
        await page.selectOption('[data-testid="lobby-difficulty"]', 'medium');

        // Toggle privacy settings
        await page.check('[data-testid="lobby-private"]');
        await page.uncheck('[data-testid="lobby-private"]');

        // Wait for UI to update
        await page.waitForTimeout(500);
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(1500);

    console.log(`📊 Settings Changes Performance: ${metrics.loadTime}ms`);
  });
});