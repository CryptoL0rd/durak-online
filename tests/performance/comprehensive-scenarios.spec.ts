import { test, expect, PerformanceTestBase } from './base/performance-test-base';

test.describe('Comprehensive Performance Scenarios', () => {
  test('should handle concurrent user sessions efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    // Simulate multiple concurrent sessions
    const { metrics } = await testBase.measurePerformance(
      'Concurrent Sessions',
      async () => {
        // Open multiple tabs/windows
        const newPage1 = await page.context().newPage();
        const newPage2 = await page.context().newPage();

        // Navigate all pages to different sections
        await Promise.all([
          page.goto('/lobby-discovery'),
          newPage1.goto('/create-lobby'),
          newPage2.goto('/profile-settings')
        ]);

        // Wait for all pages to load
        await Promise.all([
          page.waitForLoadState('networkidle'),
          newPage1.waitForLoadState('networkidle'),
          newPage2.waitForLoadState('networkidle')
        ]);

        // Perform actions on each page simultaneously
        await Promise.all([
          page.click('[data-testid="lobby-filter-difficulty"]'),
          newPage1.fill('[data-testid="lobby-name"]', 'Concurrent Test Lobby'),
          newPage2.fill('[data-testid="username"]', 'concurrentuser')
        ]);

        // Close additional pages
        await newPage1.close();
        await newPage2.close();

        // Wait for cleanup
        await page.waitForTimeout(1000);
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(5000);

    console.log(`📊 Concurrent Sessions Performance: ${metrics.loadTime}ms`);
  });

  test('should handle large-scale lobby operations efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby-discovery');

    // Simulate large number of lobby operations
    const { metrics } = await testBase.measurePerformance(
      'Large-scale Lobby Operations',
      async () => {
        // Simulate creating multiple lobbies
        for (let i = 0; i < 3; i++) {
          await page.goto('/create-lobby');

          await page.fill('[data-testid="lobby-name"]', `Stress Test Lobby ${i}`);
          await page.fill('[data-testid="lobby-max-players"]', '4');
          await page.selectOption('[data-testid="lobby-difficulty"]', 'medium');
          await page.click('[data-testid="create-lobby-button"]');

          // Wait for creation and navigate back
          await page.waitForTimeout(1000);
          await page.goto('/lobby-discovery');
          await page.waitForLoadState('networkidle');
        }

        // Test filtering with many lobbies
        await page.click('[data-testid="lobby-filter-difficulty"]');
        await page.waitForSelector('[data-testid="lobby-list"]');
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(10000);

    console.log(`📊 Large-scale Operations Performance: ${metrics.loadTime}ms`);
  });

  test('should handle memory leaks during extended usage', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    // Monitor memory usage during extended usage
    const { metrics } = await testBase.measurePerformance(
      'Extended Usage Memory Test',
      async () => {
        // Record initial memory metrics
        const initialMemory = await page.evaluate(() => (performance as any).memory?.usedJSHeapSize || 0);

        // Simulate extended usage (30 minutes of activity)
        for (let cycle = 0; cycle < 10; cycle++) {
          // Navigate through all major flows
          await page.goto('/lobby-discovery');
          await page.waitForLoadState('networkidle');
          await page.click('[data-testid="lobby-filter-difficulty"]');

          await page.goto('/create-lobby');
          await page.waitForLoadState('networkidle');
          await page.fill('[data-testid="lobby-name"]', `Memory Test ${cycle}`);
          await page.fill('[data-testid="lobby-max-players"]', '4');

          await page.goto('/profile-settings');
          await page.waitForLoadState('networkidle');
          await page.fill('[data-testid="username"]', `memoryuser${cycle}`);

          // Force garbage collection if available
          await page.evaluate(() => {
            if (window.gc) {
              window.gc();
            }
          });
        }

        // Check final memory usage
        const finalMemory = await page.evaluate(() => (performance as any).memory?.usedJSHeapSize || 0);
        const memoryIncrease = finalMemory - initialMemory;

        console.log(`📊 Memory usage - Initial: ${initialMemory}, Final: ${finalMemory}, Increase: ${memoryIncrease}`);

        // Memory increase should be reasonable (less than 50MB for this test)
        expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024);
      }
    );

    console.log(`📊 Extended Usage Test completed successfully`);
  });

  test('should handle network interruptions gracefully', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby-discovery');
    await page.waitForLoadState('networkidle');

    // Test network interruption recovery
    const { metrics } = await testBase.measurePerformance(
      'Network Interruption Recovery',
      async () => {
        // Simulate network offline
        await page.context().setOffline(true);

        // Try to perform actions while offline
        await page.click('[data-testid="lobby-filter-difficulty"]', { timeout: 1000 }).catch(() => {
          // Expected to potentially fail while offline
        });

        // Restore network connection
        await page.context().setOffline(false);

        // Wait for recovery
        await page.waitForLoadState('networkidle');

        // Verify functionality is restored
        await page.click('[data-testid="lobby-filter-difficulty"]');
        await page.waitForSelector('[data-testid="lobby-list"]');
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(5000);

    console.log(`📊 Network Recovery Performance: ${metrics.loadTime}ms`);
  });

  test('should handle rapid navigation between sections', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    // Test rapid navigation performance
    const { metrics } = await testBase.measurePerformance(
      'Rapid Navigation',
      async () => {
        const routes = [
          '/lobby-discovery',
          '/create-lobby',
          '/profile-settings',
          '/lobby-discovery',
          '/create-lobby',
          '/profile-settings'
        ];

        // Navigate rapidly between routes
        for (const route of routes) {
          await page.goto(route);
          await page.waitForLoadState('domcontentloaded');
        }

        // Final wait for complete stabilization
        await page.waitForLoadState('networkidle');
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(8000);

    console.log(`📊 Rapid Navigation Performance: ${metrics.loadTime}ms`);
  });

  test('should handle real-time updates during high load', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby-discovery');
    await page.waitForLoadState('networkidle');

    // Simulate high load with real-time updates
    const { metrics } = await testBase.measurePerformance(
      'High Load Real-time Updates',
      async () => {
        // Simulate WebSocket events (lobby updates)
        await page.evaluate(() => {
          const messageList = document.querySelector('[data-testid="lobby-list"]');
          if (messageList) {
            // Simulate rapid lobby updates
            for (let i = 0; i < 20; i++) {
              setTimeout(() => {
                const lobbyItem = document.createElement('div');
                lobbyItem.setAttribute('data-testid', 'lobby-item');
                lobbyItem.textContent = `Updated Lobby ${i}`;
                messageList.appendChild(lobbyItem);
              }, i * 100);
            }
          }
        });

        // Perform user interactions during updates
        for (let i = 0; i < 5; i++) {
          await page.click('[data-testid="lobby-filter-difficulty"]');
          await page.waitForTimeout(200);
          await page.fill('[data-testid="lobby-search"]', `search${i}`);
          await page.waitForTimeout(200);
          await page.fill('[data-testid="lobby-search"]', '');
        }

        // Wait for all updates to complete
        await page.waitForTimeout(3000);
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(6000);

    console.log(`📊 High Load Updates Performance: ${metrics.loadTime}ms`);
  });

  test('should handle form validation under stress', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/create-lobby');

    // Stress test form validation
    const { metrics } = await testBase.measurePerformance(
      'Stress Form Validation',
      async () => {
        // Rapid form changes to trigger validation
        const inputs = [
          { selector: '[data-testid="lobby-name"]', values: ['a', 'ab', 'abc', 'test lobby name with many characters'] },
          { selector: '[data-testid="lobby-max-players"]', values: ['1', '2', '10', '4'] }
        ];

        for (let cycle = 0; cycle < 5; cycle++) {
          for (const input of inputs) {
            for (const value of input.values) {
              await page.fill(input.selector, value);
              await page.waitForTimeout(50); // Very rapid changes
            }
          }
        }

        // Final valid form submission
        await page.fill('[data-testid="lobby-name"]', 'Final Valid Lobby');
        await page.fill('[data-testid="lobby-max-players"]', '4');
        await page.selectOption('[data-testid="lobby-difficulty"]', 'medium');

        // Wait for validation to settle
        await page.waitForTimeout(1000);
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(4000);

    console.log(`📊 Stress Validation Performance: ${metrics.loadTime}ms`);
  });

  test('should handle browser back/forward navigation efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    // Test browser navigation performance
    const { metrics } = await testBase.measurePerformance(
      'Browser Navigation',
      async () => {
        // Navigate through pages
        await page.goto('/lobby-discovery');
        await page.waitForLoadState('networkidle');

        await page.goto('/create-lobby');
        await page.waitForLoadState('networkidle');

        await page.goto('/profile-settings');
        await page.waitForLoadState('networkidle');

        // Test back navigation
        await page.goBack();
        await page.waitForLoadState('networkidle');

        await page.goBack();
        await page.waitForLoadState('networkidle');

        // Test forward navigation
        await page.goForward();
        await page.waitForLoadState('networkidle');

        await page.goForward();
        await page.waitForLoadState('networkidle');

        // Final stabilization
        await page.waitForTimeout(1000);
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(6000);

    console.log(`📊 Browser Navigation Performance: ${metrics.loadTime}ms`);
  });

  test('should handle accessibility features without performance impact', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby-discovery');

    // Test accessibility features performance
    const { metrics } = await testBase.measurePerformance(
      'Accessibility Features',
      async () => {
        // Test keyboard navigation
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Enter');

        // Test screen reader announcements (simulated)
        await page.evaluate(() => {
          // Simulate ARIA live region updates
          const liveRegion = document.createElement('div');
          liveRegion.setAttribute('aria-live', 'polite');
          liveRegion.textContent = 'Lobby list updated';
          document.body.appendChild(liveRegion);
        });

        // Test high contrast mode (simulated)
        await page.evaluate(() => {
          document.body.classList.add('high-contrast');
        });

        // Wait for all accessibility updates
        await page.waitForTimeout(1000);
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(3000);

    console.log(`📊 Accessibility Features Performance: ${metrics.loadTime}ms`);
  });

  test('should handle error scenarios efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    // Test error handling performance
    const { metrics } = await testBase.measurePerformance(
      'Error Scenario Handling',
      async () => {
        // Test 404 error
        await page.goto('/non-existent-page');
        await page.waitForTimeout(1000);

        // Test network error simulation
        await page.goto('/lobby-discovery');
        await page.waitForLoadState('networkidle');

        // Simulate API errors
        await page.evaluate(() => {
          // Simulate error states
          const errorElement = document.createElement('div');
          errorElement.setAttribute('data-testid', 'error-message');
          errorElement.textContent = 'Connection error occurred';
          document.body.appendChild(errorElement);
        });

        // Test error recovery
        await page.reload();
        await page.waitForLoadState('networkidle');

        // Wait for error recovery
        await page.waitForTimeout(1000);
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(5000);

    console.log(`📊 Error Handling Performance: ${metrics.loadTime}ms`);
  });

  test('should handle data persistence and caching efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby-discovery');

    // Test caching and data persistence performance
    const { metrics } = await testBase.measurePerformance(
      'Data Persistence and Caching',
      async () => {
        // First visit - should load fresh
        await page.waitForLoadState('networkidle');

        // Navigate away and back - should use cache
        await page.goto('/create-lobby');
        await page.waitForLoadState('networkidle');

        await page.goto('/lobby-discovery');
        await page.waitForLoadState('networkidle');

        // Test local storage operations
        await page.evaluate(() => {
          // Simulate local storage operations
          localStorage.setItem('testKey', 'testValue');
          localStorage.getItem('testKey');
          localStorage.removeItem('testKey');
        });

        // Wait for caching mechanisms to settle
        await page.waitForTimeout(1000);
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(4000);

    console.log(`📊 Caching Performance: ${metrics.loadTime}ms`);
  });

  test('should handle internationalization efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/lobby-discovery');

    // Test i18n performance impact
    const { metrics } = await testBase.measurePerformance(
      'Internationalization Performance',
      async () => {
        // Simulate language switching
        await page.evaluate(() => {
          // Simulate i18n library operations
          const translations = {
            en: { 'lobby.title': 'Game Lobbies', 'lobby.create': 'Create Lobby' },
            es: { 'lobby.title': 'Salas de Juego', 'lobby.create': 'Crear Sala' },
            fr: { 'lobby.title': 'Salles de Jeu', 'lobby.create': 'Créer une Salle' }
          };

          // Simulate rapid language changes
          for (const [lang, keys] of Object.entries(translations)) {
            // Update DOM with translated content
            const titleElement = document.querySelector('[data-testid="page-title"]');
            if (titleElement) {
              titleElement.textContent = keys['lobby.title'];
            }
          }
        });

        // Test with different text directions and lengths
        await page.evaluate(() => {
          // Test RTL languages
          document.body.setAttribute('dir', 'rtl');
          setTimeout(() => {
            document.body.setAttribute('dir', 'ltr');
          }, 500);
        });

        // Wait for layout recalculations
        await page.waitForTimeout(1500);
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(3000);

    console.log(`📊 Internationalization Performance: ${metrics.loadTime}ms`);
  });
});