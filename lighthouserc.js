module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      url: process.env.CI ? [
        'http://localhost:5173',
        'http://localhost:5173/lobby-discovery',
        'http://localhost:5173/create-lobby',
        'http://localhost:5173/profile-settings'
      ] : [
        'http://localhost:5173'
      ],
      startServerCommand: 'npm run dev',
      startServerReadyPattern: 'Local:.*:(\\d+)',
      startServerReadyTimeout: 60000,
    },
    assert: {
      assertions: {
        // Performance budgets based on constitution requirements
        'categories:performance': ['error', { minScore: 0.8 }],
        'categories:accessibility': ['error', { minScore: 0.9 }],
        'categories:best-practices': ['error', { minScore: 0.85 }],
        'categories:seo': ['error', { minScore: 0.85 }],
        'categories:pwa': 'off', // PWA not required for this project

        // Core Web Vitals - Constitution requirements
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
        'first-input-delay': ['error', { maxNumericValue: 100 }],

        // Additional performance metrics
        'first-contentful-paint': ['error', { maxNumericValue: 1800 }],
        'speed-index': ['error', { maxNumericValue: 3000 }],
        'total-blocking-time': ['error', { maxNumericValue: 300 }],

        // Bundle size budgets
        'resource-summary:javascript': ['error', { maxNumericValue: 500000 }], // 500KB
        'resource-summary:css': ['error', { maxNumericValue: 100000 }], // 100KB
        'resource-summary:image': ['error', { maxNumericValue: 1000000 }], // 1MB

        // Accessibility requirements
        'aria-hidden-focus': ['error', { minScore: 1 }],
        'color-contrast': ['error', { minScore: 1 }],
        'image-alt': ['error', { minScore: 1 }],
        'label': ['error', { minScore: 1 }],
        'tabindex': ['error', { minScore: 1 }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: './lighthouse-ci-reports',
      reportFilenamePattern: '%%PATHNAME%%-%%DATETIME%%-report.%%EXTENSION%%',
    },
    server: {
      // Server configuration for CI environment
    },
    wizard: {
      recipes: ['performance'],
    },
  },
};