import { FullConfig } from '@playwright/test';

async function globalTeardown(config: FullConfig) {
  console.log('🧹 Cleaning up performance testing environment...');

  // Close browser if it exists
  const browser = (global as any).__BROWSER__;
  if (browser) {
    await browser.close();
    console.log('✅ Browser closed');
  }

  // Generate final performance report
  await generatePerformanceReport();
}

async function generatePerformanceReport() {
  // This could be extended to generate a comprehensive report
  console.log('📊 Performance test session completed');
  console.log('📄 Check test-results/ directory for detailed reports');
}

export default globalTeardown;