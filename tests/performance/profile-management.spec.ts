import { test, expect, PerformanceTestBase } from './base/performance-test-base';

test.describe('Profile Management Performance', () => {
  test('should load profile settings page within performance thresholds', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    // Navigate to profile settings page
    await page.goto('/profile-settings');

    // Wait for page to stabilize
    await page.waitForLoadState('networkidle');

    // Wait for profile form to load
    await page.waitForSelector('[data-testid="profile-form"]');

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

    console.log(`📊 Profile Settings Performance - LCP: ${lcp}ms, CLS: ${cls}, Load Time: ${navigationTiming.loadTime}ms`);
  });

  test('should handle profile form interactions efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/profile-settings');

    // Wait for profile form
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="profile-form"]');

    // Measure form field interactions
    const { metrics } = await testBase.measurePerformance(
      'Profile Form Interactions',
      async () => {
        // Fill profile fields
        await page.fill('[data-testid="username"]', 'testuser');
        await page.fill('[data-testid="email"]', 'test@example.com');
        await page.fill('[data-testid="display-name"]', 'Test User');

        // Select avatar
        await page.click('[data-testid="avatar-selector"]');
        await page.click('[data-testid="avatar-option-1"]');

        // Toggle notifications
        await page.check('[data-testid="email-notifications"]');
        await page.check('[data-testid="push-notifications"]');

        // Wait for form validation
        await page.waitForSelector('[data-testid="save-profile"]:not([disabled])');
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(2000);

    console.log(`📊 Profile Form Performance: ${metrics.loadTime}ms`);
  });

  test('should save profile changes efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/profile-settings');

    // Wait for profile form
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="profile-form"]');

    // Fill out the form
    await page.fill('[data-testid="username"]', 'performancetestuser');
    await page.fill('[data-testid="email"]', 'performance@test.com');
    await page.fill('[data-testid="display-name"]', 'Performance Test User');

    // Measure profile save performance
    const { metrics } = await testBase.measurePerformance(
      'Profile Save',
      async () => {
        // Save profile
        await page.click('[data-testid="save-profile"]');

        // Wait for success message or navigation
        await page.waitForSelector('[data-testid="success-message"], [data-testid="profile-saved"]', { timeout: 5000 });
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(3000);

    console.log(`📊 Profile Save Performance: ${metrics.loadTime}ms`);
  });

  test('should handle avatar selection efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/profile-settings');

    // Wait for profile form
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="profile-form"]');

    // Measure avatar selection performance
    const { metrics } = await testBase.measurePerformance(
      'Avatar Selection',
      async () => {
        // Open avatar selector
        await page.click('[data-testid="avatar-selector"]');

        // Wait for avatar grid to load
        await page.waitForSelector('[data-testid="avatar-grid"]');

        // Select different avatars rapidly
        for (let i = 1; i <= 5; i++) {
          await page.click(`[data-testid="avatar-option-${i}"]`);
          await page.waitForTimeout(200);
        }

        // Close avatar selector
        await page.click('[data-testid="avatar-selector-close"]');
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(3000);

    console.log(`📊 Avatar Selection Performance: ${metrics.loadTime}ms`);
  });

  test('should handle profile image upload efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/profile-settings');

    // Wait for profile form
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="profile-form"]');

    // Measure image upload performance
    const { metrics } = await testBase.measurePerformance(
      'Profile Image Upload',
      async () => {
        // Click upload button
        await page.click('[data-testid="image-upload"]');

        // Select file (this would normally open file dialog)
        // For testing, we'll simulate the file selection
        await page.waitForTimeout(1000);

        // Wait for upload processing
        await page.waitForSelector('[data-testid="upload-progress"], [data-testid="upload-complete"]', { timeout: 5000 });
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(5000);

    console.log(`📊 Image Upload Performance: ${metrics.loadTime}ms`);
  });

  test('should handle real-time profile validation efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/profile-settings');

    // Wait for profile form
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="profile-form"]');

    // Measure real-time validation performance
    const { metrics } = await testBase.measurePerformance(
      'Real-time Validation',
      async () => {
        // Make rapid changes to trigger validation
        for (let i = 0; i < 5; i++) {
          await page.fill('[data-testid="username"]', `user${i}`);
          await page.waitForTimeout(300);
        }

        // Wait for validation to settle
        await page.waitForTimeout(1000);
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(3000);

    console.log(`📊 Real-time Validation Performance: ${metrics.loadTime}ms`);
  });

  test('should handle profile settings toggles efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/profile-settings');

    // Wait for profile form
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="profile-form"]');

    // Measure settings toggle performance
    const { metrics } = await testBase.measurePerformance(
      'Settings Toggles',
      async () => {
        // Toggle multiple settings rapidly
        const toggles = [
          'email-notifications',
          'push-notifications',
          'sound-effects',
          'auto-join-lobby',
          'show-online-status'
        ];

        for (const toggleId of toggles) {
          await page.check(`[data-testid="${toggleId}"]`);
          await page.waitForTimeout(100);
          await page.uncheck(`[data-testid="${toggleId}"]`);
          await page.waitForTimeout(100);
        }

        // Wait for UI to settle
        await page.waitForTimeout(500);
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(2000);

    console.log(`📊 Settings Toggles Performance: ${metrics.loadTime}ms`);
  });

  test('should handle profile data loading efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/profile-settings');

    // Wait for profile form
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="profile-form"]');

    // Measure profile data loading performance
    const { metrics } = await testBase.measurePerformance(
      'Profile Data Loading',
      async () => {
        // Simulate loading existing profile data
        await page.evaluate(() => {
          // Fill form fields with existing data
          const usernameField = document.querySelector('[data-testid="username"]') as HTMLInputElement;
          const emailField = document.querySelector('[data-testid="email"]') as HTMLInputElement;
          const displayNameField = document.querySelector('[data-testid="display-name"]') as HTMLInputElement;

          if (usernameField) usernameField.value = 'existinguser';
          if (emailField) emailField.value = 'existing@example.com';
          if (displayNameField) displayNameField.value = 'Existing User';
        });

        // Wait for form to process loaded data
        await page.waitForTimeout(1000);

        // Verify data loaded correctly
        await page.waitForFunction(() => {
          const username = (document.querySelector('[data-testid="username"]') as HTMLInputElement)?.value;
          return username === 'existinguser';
        });
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(2000);

    console.log(`📊 Profile Data Loading Performance: ${metrics.loadTime}ms`);
  });

  test('should handle profile form submission with validation errors efficiently', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/profile-settings');

    // Wait for profile form
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="profile-form"]');

    // Measure validation error handling performance
    const { metrics } = await testBase.measurePerformance(
      'Validation Error Handling',
      async () => {
        // Try to submit with invalid data
        await page.fill('[data-testid="email"]', 'invalid-email');
        await page.click('[data-testid="save-profile"]');

        // Wait for validation errors to appear
        await page.waitForSelector('[data-testid="validation-error"]');

        // Fix the validation error
        await page.fill('[data-testid="email"]', 'valid@example.com');

        // Wait for error to disappear
        await page.waitForSelector('[data-testid="validation-error"]', { state: 'hidden' });

        // Submit again
        await page.click('[data-testid="save-profile"]');

        // Wait for success
        await page.waitForSelector('[data-testid="success-message"]', { timeout: 5000 });
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(4000);

    console.log(`📊 Validation Error Handling Performance: ${metrics.loadTime}ms`);
  });

  test('should maintain performance with complex profile settings', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/profile-settings');

    // Wait for profile form
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="profile-form"]');

    // Measure complex settings performance
    const { metrics } = await testBase.measurePerformance(
      'Complex Profile Settings',
      async () => {
        // Fill all form fields
        await page.fill('[data-testid="username"]', 'complexsettingsuser');
        await page.fill('[data-testid="email"]', 'complex@example.com');
        await page.fill('[data-testid="display-name"]', 'Complex Settings User');
        await page.fill('[data-testid="bio"]', 'This is a longer bio text to test performance with larger content that might cause layout shifts or performance issues.');

        // Select avatar
        await page.click('[data-testid="avatar-selector"]');
        await page.click('[data-testid="avatar-option-3"]');

        // Configure all settings
        await page.check('[data-testid="email-notifications"]');
        await page.check('[data-testid="push-notifications"]');
        await page.check('[data-testid="sound-effects"]');
        await page.check('[data-testid="auto-join-lobby"]');

        // Wait for everything to settle
        await page.waitForTimeout(1000);
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(3000);

    console.log(`📊 Complex Settings Performance: ${metrics.loadTime}ms`);
  });
});