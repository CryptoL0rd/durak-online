import { chromium, FullConfig, ConsoleMessage } from '@playwright/test';

async function globalSetup(config: FullConfig) {
  // Launch browser with CDP enabled for performance monitoring
  const browser = await chromium.launch({
    args: [
      '--enable-gpu',
      '--disable-web-security',
      '--disable-features=VizDisplayCompositor'
    ]
  });

  // Create a new page for setup tasks
  const page = await browser.newPage();

  // Navigate to the application and wait for it to be ready
  await page.goto(config.projects[0].use.baseURL || 'http://localhost:5173');
  await page.waitForLoadState('networkidle');

  // Store browser instance for tests to use
  (global as any).__BROWSER__ = browser;
  (global as any).__TEST_PAGE__ = page;

  // Setup performance monitoring
  await setupPerformanceMonitoring(page);

  console.log('🚀 Performance testing environment ready');
}

async function setupPerformanceMonitoring(page: any) {
  // Enable performance monitoring via CDP
  const client = await page.context().newCDPSession(page);

  await client.send('Performance.enable');
  await client.send('Runtime.enable');

  // Set up console logging for performance metrics
  page.on('console', (msg: ConsoleMessage) => {
    if (msg.type() === 'error') {
      console.error('Page Error:', msg.text());
    }
  });

  // Monitor performance metrics
  client.on('Performance.metrics', (params: any) => {
    console.log('Performance Metrics:', params);
  });
}

export default globalSetup;