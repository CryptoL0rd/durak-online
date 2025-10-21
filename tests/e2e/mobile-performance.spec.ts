import { test, expect } from '@playwright/test';

test.describe('Mobile Performance', () => {
  test('should ensure good performance on emulated mobile devices', async ({ page }) => {
    // Configure the page to emulate a mobile device
    await page.goto('http://localhost:3002'); // Assuming frontend runs on port 3002

    // Emulate mobile device using viewport size and User-Agent override
    await page.setViewportSize({ width: 375, height: 812 }); // iPhone 12 dimensions
    await page.setExtraHTTPHeaders({
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 13_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.1.1 Mobile/15E148 Safari/604.1',
    });

    // Note: Playwright's capabilities for emulating specific network throttling parameters (throughput, latency)
    // through direct API calls are limited. For precise network simulation, external tools might be needed.
    // This test focuses on device emulation and performance metric collection.

    // --- Performance Assertions ---

    // Measure Largest Contentful Paint (LCP)
    // Use Playwright's built-in Performance API to get LCP
    const lcpResult = await page.evaluate(() => {
      // Ensure we are in the browser context for performance API
      // @ts-ignore
      const lcpEntry = performance.getEntriesByType('paint').find((p: PerformancePaintTiming) => p.name === 'largest-contentful-paint');
      return lcpEntry ? lcpEntry.startTime : null;
    });

    console.log(`LCP on mobile: ${lcpResult !== null ? lcpResult.toFixed(2) : 'N/A'}ms`);
    // Assert LCP is within acceptable limits for mobile (e.g., <= 3 seconds)
    expect(lcpResult).not.toBeNull();
    expect(lcpResult).toBeLessThan(3000); // Threshold of 3 seconds for LCP on mobile

    // Measure Cumulative Layout Shift (CLS)
    // Use Playwright's PerformanceObserver to capture CLS entries
    const clsResult = await page.evaluate(() => {
      return new Promise(resolve => {
        let clsSum = 0;
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          for (const entry of entries) {
            // PerformanceEntry objects for layout-shift have a 'value' property
            // and 'hadRecentInput' property. Cast to PerformanceEventTiming for these properties.
            const layoutShiftEntry = entry as PerformanceEventTiming;
            if (!layoutShiftEntry.hadRecentInput) {
              clsSum += layoutShiftEntry.value;
            }
          }
        });
        observer.observe({ type: 'layout-shift', buffered: true });

        // Stop observing and resolve after a short delay to capture initial shifts
        setTimeout(() => {
          observer.disconnect();
          resolve(clsSum);
        }, 2000); // Adjust delay as needed
      });
    });

    console.log(`CLS on mobile: ${clsResult.toFixed(4)}`);
    // Assert CLS is within acceptable limits (e.g., <= 0.1)
    expect(clsResult).toBeLessThanOrEqual(0.1); // Threshold of 0.1 for CLS

    // Add more mobile-specific performance checks if needed, e.g.,
    // - Time to Interactive (TTI)
    // - Total Blocking Time (TBT)
    // - Resource loading times for critical assets
  });
});