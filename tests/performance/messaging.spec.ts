import { test, expect, PerformanceTestBase } from './base/performance-test-base';

test.describe('Real-time Messaging Performance', () => {
  test('should load chat interface within performance thresholds', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    // Navigate to a lobby with chat (assuming we're already in a lobby context)
    await page.goto('/lobby/test-lobby-id');

    // Wait for page to stabilize
    await page.waitForLoadState('networkidle');

    // Wait for chat interface to load
    await page.waitForSelector('[data-testid="chat-container"]');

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

    console.log(`📊 Chat Interface Performance - LCP: ${lcp}ms, CLS: ${cls}, Load Time: ${navigationTiming.loadTime}ms`);
  });

  test('should handle message input efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby/test-lobby-id');

    // Wait for chat interface
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="chat-container"]');

    // Measure message input performance
    const { metrics } = await testBase.measurePerformance(
      'Message Input',
      async () => {
        // Type a message
        await page.fill('[data-testid="message-input"]', 'Test message for performance testing');

        // Wait for any real-time validation or preview
        await page.waitForTimeout(500);
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(1000);

    console.log(`📊 Message Input Performance: ${metrics.loadTime}ms`);
  });

  test('should send messages within performance budget', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby/test-lobby-id');

    // Wait for chat interface
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="chat-container"]');

    // Fill message input
    await page.fill('[data-testid="message-input"]', 'Performance test message');

    // Measure message sending performance
    const { metrics } = await testBase.measurePerformance(
      'Message Sending',
      async () => {
        // Send message
        await page.click('[data-testid="send-message-button"]');

        // Wait for message to appear in chat
        await page.waitForSelector('[data-testid="message-list"] [data-testid="message"]:last-child');
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(1500);

    console.log(`📊 Message Sending Performance: ${metrics.loadTime}ms`);
  });

  test('should handle multiple rapid messages efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby/test-lobby-id');

    // Wait for chat interface
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="chat-container"]');

    // Measure rapid message performance
    const { metrics } = await testBase.measurePerformance(
      'Rapid Messages',
      async () => {
        // Send multiple messages quickly
        for (let i = 0; i < 5; i++) {
          await page.fill('[data-testid="message-input"]', `Rapid message ${i}`);
          await page.click('[data-testid="send-message-button"]');
          await page.waitForTimeout(200);
        }

        // Wait for all messages to appear
        await page.waitForSelector('[data-testid="message"]:nth-child(5)');
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(3000);

    console.log(`📊 Rapid Messages Performance: ${metrics.loadTime}ms`);
  });

  test('should handle incoming messages efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby/test-lobby-id');

    // Wait for chat interface
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="chat-container"]');

    // Measure incoming message performance
    const { metrics } = await testBase.measurePerformance(
      'Incoming Messages',
      async () => {
        // Simulate incoming messages (this would normally come via WebSocket)
        // For testing, we'll simulate by directly adding to DOM
        await page.evaluate(() => {
          const messageList = document.querySelector('[data-testid="message-list"]');
          if (messageList) {
            for (let i = 0; i < 10; i++) {
              const messageEl = document.createElement('div');
              messageEl.setAttribute('data-testid', 'message');
              messageEl.textContent = `Incoming message ${i}`;
              messageList.appendChild(messageEl);
            }
          }
        });

        // Wait for DOM updates to settle
        await page.waitForTimeout(1000);

        // Scroll to bottom to trigger any scroll behaviors
        await page.evaluate(() => {
          const messageList = document.querySelector('[data-testid="message-list"]');
          if (messageList) {
            messageList.scrollTop = messageList.scrollHeight;
          }
        });
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(2000);

    console.log(`📊 Incoming Messages Performance: ${metrics.loadTime}ms`);
  });

  test('should handle chat scrolling efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby/test-lobby-id');

    // Wait for chat interface
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="chat-container"]');

    // Add many messages to test scrolling
    await page.evaluate(() => {
      const messageList = document.querySelector('[data-testid="message-list"]');
      if (messageList) {
        for (let i = 0; i < 50; i++) {
          const messageEl = document.createElement('div');
          messageEl.setAttribute('data-testid', 'message');
          messageEl.textContent = `Scroll test message ${i}`;
          messageList.appendChild(messageEl);
        }
      }
    });

    // Measure scrolling performance
    const { metrics } = await testBase.measurePerformance(
      'Chat Scrolling',
      async () => {
        // Scroll to bottom
        await page.evaluate(() => {
          const messageList = document.querySelector('[data-testid="message-list"]');
          if (messageList) {
            messageList.scrollTop = messageList.scrollHeight;
          }
        });

        await page.waitForTimeout(500);

        // Scroll back to top
        await page.evaluate(() => {
          const messageList = document.querySelector('[data-testid="message-list"]');
          if (messageList) {
            messageList.scrollTop = 0;
          }
        });

        await page.waitForTimeout(500);

        // Scroll to middle
        await page.evaluate(() => {
          const messageList = document.querySelector('[data-testid="message-list"]');
          if (messageList) {
            messageList.scrollTop = messageList.scrollHeight / 2;
          }
        });
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(2000);

    console.log(`📊 Chat Scrolling Performance: ${metrics.loadTime}ms`);
  });

  test('should handle emoji and rich text efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby/test-lobby-id');

    // Wait for chat interface
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="chat-container"]');

    // Measure rich text performance
    const { metrics } = await testBase.measurePerformance(
      'Rich Text Messages',
      async () => {
        // Type message with emoji
        await page.fill('[data-testid="message-input"]', 'Message with emoji 🚀 and more text');

        // Wait for input processing
        await page.waitForTimeout(500);

        // Send message
        await page.click('[data-testid="send-message-button"]');

        // Wait for message to appear
        await page.waitForSelector('[data-testid="message-list"] [data-testid="message"]:last-child');
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(1500);

    console.log(`📊 Rich Text Performance: ${metrics.loadTime}ms`);
  });

  test('should maintain performance during active chat session', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby/test-lobby-id');

    // Wait for chat interface
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="chat-container"]');

    // Simulate an active chat session
    const { metrics } = await testBase.measurePerformance(
      'Active Chat Session',
      async () => {
        // Simulate 2 minutes of active chatting
        for (let minute = 0; minute < 2; minute++) {
          for (let msg = 0; msg < 10; msg++) {
            await page.fill('[data-testid="message-input"]', `Active chat message ${minute}-${msg}`);
            await page.click('[data-testid="send-message-button"]');
            await page.waitForTimeout(1000); // Simulate realistic typing delay
          }
        }

        // Wait for all messages to settle
        await page.waitForTimeout(2000);
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(30000); // 30 seconds for 2 minutes of activity

    console.log(`📊 Active Chat Session Performance: ${metrics.loadTime}ms`);
  });
});