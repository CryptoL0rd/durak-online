# 🚀 Durak Online Performance Testing Framework

A comprehensive, automated performance testing infrastructure that validates constitution compliance requirements for the Durak Online gaming platform.

## 📋 Overview

This framework provides complete performance testing capabilities including:

- **Playwright Integration**: Browser automation with Chrome DevTools Protocol
- **Lighthouse CI**: Automated performance auditing and reporting
- **Real-time Monitoring**: Continuous performance metrics collection
- **Constitution Compliance**: Automated validation of LCP ≤ 2.5s and CLS ≤ 0.1 requirements
- **CI/CD Integration**: Performance gates for build and deployment pipelines
- **Comprehensive Testing**: User journey performance validation

## 🏗️ Architecture

```
tests/performance/
├── index.ts                          # Main framework entry point
├── README.md                         # This documentation
├── playwright.config.ts              # Playwright configuration
├── lighthouserc.js                   # Lighthouse CI configuration
├── constitution-compliance.ts        # Constitution validation logic
├── lighthouse-integration.ts         # Lighthouse automation
│
├── base/
│   └── performance-test-base.ts      # Base test class with utilities
│
├── utils/
│   └── performance-utils.ts          # Performance monitoring utilities
│
├── monitoring/
│   ├── performance-monitor.ts        # Real-time metrics collection
│   ├── alert-system.ts               # Performance alerting system
│   └── performance-dashboard.ts      # Web dashboard for metrics
│
└── [test-specs]/
    ├── lobby-discovery.spec.ts       # Lobby browsing performance
    ├── lobby-creation.spec.ts        # Lobby creation performance
    ├── messaging.spec.ts             # Real-time messaging performance
    ├── profile-management.spec.ts    # Profile management performance
    └── comprehensive-scenarios.spec.ts # Stress tests and edge cases
```

## 🎯 Constitution Requirements

The framework enforces these critical performance requirements:

| Metric | Threshold | Description |
|--------|-----------|-------------|
| **LCP** | ≤ 2.5s | Largest Contentful Paint |
| **CLS** | ≤ 0.1 | Cumulative Layout Shift |
| **Bundle Size** | ≤ 500KB | JavaScript bundle size |
| **Performance Score** | ≥ 80% | Lighthouse performance score |

## 🚀 Quick Start

### Prerequisites

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install --with-deps

# Install Lighthouse CI
npm install -g @lhci/cli@0.12.x
```

### Basic Usage

```bash
# Quick performance check
npm run constitution:validate

# Run all performance tests
npm run test:performance

# Run specific test suite
npx playwright test tests/performance/lobby-discovery.spec.ts

# Run Lighthouse CI audit
npm run lighthouse:ci

# Generate performance report
npm run constitution:report
```

### Advanced Usage

```bash
# Full performance testing suite
node -e "import('./tests/performance/index.ts').then(m => m.runPerformanceTests())"

# Quick compliance check
node -e "import('./tests/performance/index.ts').then(m => m.runQuickPerformanceCheck())"

# Stress testing (5 minutes)
node -e "import('./tests/performance/index.ts').then(m => m.runStressTest(300000))"
```

## 📊 Test Suites

### 1. Critical User Journeys

Tests for core user flows with performance validation:

- **Lobby Discovery**: Filtering, sorting, pagination, real-time updates
- **Lobby Creation**: Form interactions, validation, submission performance
- **Real-time Messaging**: Chat performance, rapid messaging, scrolling
- **Profile Management**: Settings changes, avatar selection, data persistence

### 2. Comprehensive Scenarios

Advanced testing scenarios:

- **Concurrent Sessions**: Multiple users, tabs, and windows
- **Large-scale Operations**: Stress testing with many lobbies/users
- **Memory Leak Detection**: Extended usage monitoring
- **Network Interruption Recovery**: Offline/online transitions
- **Rapid Navigation**: Fast switching between sections
- **Error Scenario Handling**: Graceful degradation testing

### 3. Lighthouse CI Integration

Automated Lighthouse auditing with:

- Performance score validation (≥ 80%)
- Core Web Vitals measurement (LCP, CLS, FID)
- Accessibility compliance (≥ 90%)
- Best practices validation (≥ 85%)
- Progressive Web App scoring

## 📈 Performance Monitoring

### Real-time Metrics Collection

```typescript
import { performanceMonitor } from './tests/performance/monitoring/performance-monitor';

// Start monitoring
performanceMonitor.startMonitoring();

// Record custom metrics
performanceMonitor.recordMetric({
  name: 'custom-metric',
  value: 123.45,
  url: '/current-page',
  tags: { category: 'user-interaction' }
});

// Get metrics
const recentMetrics = performanceMonitor.getMetrics({
  name: 'lcp',
  since: new Date(Date.now() - 3600000) // Last hour
});
```

### Alert System

```typescript
import { alertSystem } from './tests/performance/monitoring/alert-system';

// Configure alerts
alertSystem.configureAlert('lcp', {
  enabled: true,
  threshold: 2500,
  channels: [
    { type: 'console', config: {} },
    { type: 'file', config: { path: 'lcp-alerts.log' } }
  ]
});

// Listen for alerts
alertSystem.on('alertProcessed', (alert) => {
  console.log(`🚨 Alert: ${alert.message}`);
});
```

### Dashboard

```typescript
import { performanceDashboard } from './tests/performance/monitoring/performance-dashboard';

// Start web dashboard (port 3001)
performanceDashboard.start();

// Get dashboard data
const data = performanceDashboard.getDashboardData();

// Export HTML dashboard
const html = performanceDashboard.exportDashboardData('html');
```

## 🔧 CI/CD Integration

### GitHub Actions

The framework includes pre-configured GitHub Actions workflow (`.github/workflows/performance-tests.yml`):

```yaml
name: Performance Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

jobs:
  performance-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm run test:performance:all
```

### GitLab CI

GitLab pipeline configuration (`.gitlab-ci.yml`):

```yaml
stages:
  - validate
  - test
  - performance
  - deploy

performance-gate:
  stage: validate
  script:
    - npm ci
    - npm run ci:performance-gate
```

### Jenkins

Jenkins pipeline (Jenkinsfile):

```groovy
pipeline {
    stages {
        stage('Performance Gate') {
            steps {
                sh 'npm run ci:performance-gate'
            }
        }
        stage('Deploy') {
            steps {
                // Only deploy if performance tests pass
                sh 'npm run deploy'
            }
        }
    }
}
```

## 📋 Configuration

### Playwright Configuration

```typescript
// playwright.config.ts
export default defineConfig({
  testDir: './tests/performance',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    launchOptions: {
      args: [
        '--enable-gpu',
        '--disable-web-security'
      ]
    }
  }
});
```

### Lighthouse Configuration

```javascript
// lighthouserc.js
module.exports = {
  ci: {
    collect: {
      url: ['http://localhost:5173'],
      startServerCommand: 'npm run dev'
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.8 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }]
      }
    }
  }
};
```

## 🎛️ Performance Thresholds

### Core Web Vitals

| Metric | Good | Needs Improvement | Poor |
|--------|------|------------------|------|
| LCP | ≤ 2.5s | 2.5s - 4.0s | > 4.0s |
| CLS | ≤ 0.1 | 0.1 - 0.25 | > 0.25 |
| FID | ≤ 100ms | 100ms - 300ms | > 300ms |

### Bundle Size Budgets

- **JavaScript**: ≤ 500KB (constitution requirement)
- **CSS**: ≤ 100KB
- **Images**: ≤ 1MB total
- **Total Assets**: ≤ 2MB

### Lighthouse Scores

- **Performance**: ≥ 80% (constitution requirement)
- **Accessibility**: ≥ 90%
- **Best Practices**: ≥ 85%
- **SEO**: ≥ 85%

## 📊 Reporting

### Performance Reports

Reports are generated in multiple formats:

1. **JSON Reports**: Detailed metrics and test results
   - `performance-reports/performance-report-YYYY-MM-DD.json`
   - `lighthouse-ci-reports/lighthouse-*.json`

2. **HTML Dashboard**: Web-based visualization
   - `performance-reports/performance-dashboard.html`

3. **CI/CD Artifacts**: Integration with build systems
   - Test results, coverage reports, performance metrics

### Sample Report Structure

```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "overallSuccess": true,
  "constitution": {
    "lcpThreshold": 2500,
    "clsThreshold": 0.1,
    "lcpCompliant": true,
    "clsCompliant": true
  },
  "summary": {
    "totalTests": 25,
    "passed": 23,
    "failed": 2,
    "lcpAverage": 2150,
    "clsAverage": 0.08
  }
}
```

## 🚨 Alerting

### Alert Channels

- **Console**: Real-time console notifications
- **File**: Persistent log files
- **Webhook**: HTTP notifications to external services
- **Email**: SMTP-based email alerts

### Alert Configuration

```typescript
// Configure critical LCP alerts
alertSystem.configureAlert('lcp', {
  enabled: true,
  threshold: 2500,
  channels: [
    { type: 'console', config: {} },
    {
      type: 'webhook',
      config: {
        url: 'https://hooks.slack.com/...',
        method: 'POST'
      }
    }
  ],
  cooldown: 5 // Minutes
});
```

## 🛠️ Development

### Adding New Performance Tests

1. Create test file in `tests/performance/`
2. Extend `PerformanceTestBase` for utilities
3. Use `performanceMonitor` for metrics collection
4. Add test to appropriate test suite

```typescript
import { test, expect, PerformanceTestBase } from './base/performance-test-base';

test.describe('New Feature Performance', () => {
  test('should perform within thresholds', async ({ page, performanceMonitor }) => {
    const testBase = new PerformanceTestBase(performanceMonitor);

    await page.goto('/new-feature');

    const { metrics } = await testBase.measurePerformance(
      'New Feature Load',
      async () => {
        await page.waitForSelector('[data-testid="feature-loaded"]');
      }
    );

    expect(metrics.loadTime).toBeLessThanOrEqual(2000);
  });
});
```

### Custom Metrics

```typescript
// Record custom performance metrics
performanceMonitor.recordMetric({
  name: 'custom-operation-duration',
  value: 150, // milliseconds
  url: '/current-page',
  tags: {
    operation: 'search',
    userAgent: 'desktop'
  }
});
```

### Extending the Framework

The framework is designed for extensibility:

- **Custom Monitors**: Add new monitoring capabilities
- **Alert Channels**: Implement new notification methods
- **CI/CD Integrations**: Support additional platforms
- **Report Formats**: Add new reporting formats

## 📚 References

- [Playwright Documentation](https://playwright.dev/)
- [Lighthouse CI Documentation](https://github.com/GoogleChrome/lighthouse-ci)
- [Chrome DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/)
- [Web Vitals](https://web.dev/vitals/)

## 🤝 Contributing

1. Follow existing code patterns and structure
2. Add comprehensive tests for new features
3. Update documentation for API changes
4. Ensure constitution compliance for all changes
5. Run full test suite before submitting PRs

## 📞 Support

For issues or questions about the performance testing framework:

1. Check existing documentation
2. Review test files for examples
3. Consult the main framework file (`tests/performance/index.ts`)
4. Open GitHub issues for bugs or feature requests

---

**Framework Version**: 1.0.0
**Last Updated**: January 2024
**Constitution Compliance**: ✅ Validated