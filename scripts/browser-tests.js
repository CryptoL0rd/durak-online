#!/usr/bin/env node

/**
 * Automated Browser Testing Script
 * Executes user journey tests with performance monitoring
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { BrowserTestFramework, DURAK_USER_JOURNEYS } from '../src/shared/lib/browser-testing.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class BrowserTestRunner {
  constructor() {
    this.framework = BrowserTestFramework.getInstance();
  }

  async runBrowserTests(options = {}) {
    console.log('🌐 Starting Automated Browser Tests...\n');

    const {
      journeys = ['LOBBY_DISCOVERY', 'LOBBY_CREATION'],
      generateReport = true,
      failOnError = true
    } = options;

    const results = {
      total: 0,
      passed: 0,
      failed: 0,
      tests: []
    };

    try {
      // Run each specified journey
      for (const journeyName of journeys) {
        const journey = DURAK_USER_JOURNEYS[journeyName];
        if (!journey) {
          console.warn(`⚠️  Journey '${journeyName}' not found. Skipping...`);
          continue;
        }

        console.log(`🧪 Running journey: ${journeyName}`);
        console.log(`📋 Steps: ${journey.length}\n`);

        const journeyResults = await this.framework.executeUserJourney(journey);

        // Process journey results
        for (let i = 0; i < journeyResults.length; i++) {
          const result = journeyResults[i];
          const step = journey[i];

          results.total++;
          results.tests.push({
            journey: journeyName,
            step: step.name,
            success: result.success,
            performance: result.performance,
            error: result.error,
            timestamp: result.timestamp
          });

          if (result.success) {
            results.passed++;
            console.log(`  ✅ ${step.name} - PASSED`);

            if (result.performance) {
              console.log(`     📊 LCP: ${result.performance.lcp}ms, CLS: ${result.performance.cls.toFixed(3)}`);
            }
          } else {
            results.failed++;
            console.log(`  ❌ ${step.name} - FAILED`);
            console.log(`     💥 Error: ${result.error}`);

            if (!failOnError) {
              console.log(`     ⚠️  Continuing despite failure...`);
            }
          }
        }

        console.log(''); // Empty line between journeys
      }

      // Generate report
      if (generateReport) {
        await this.generateTestReport(results);
      }

      // Summary
      console.log('📋 Test Summary:');
      console.log(`   Total: ${results.total}`);
      console.log(`   Passed: ${results.passed}`);
      console.log(`   Failed: ${results.failed}`);
      console.log(`   Success Rate: ${((results.passed / results.total) * 100).toFixed(1)}%\n`);

      // Exit with error if there were failures and failOnError is true
      if (results.failed > 0 && failOnError) {
        console.log('❌ Browser tests failed!');
        process.exit(1);
      } else if (results.failed === 0) {
        console.log('🎉 All browser tests passed!');
      }

      return results;

    } catch (error) {
      console.error('💥 Browser testing framework error:', error.message);
      process.exit(1);
    }
  }

  async generateTestReport(results) {
    const reportPath = join(__dirname, '..', 'browser-test-report.json');

    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        total: results.total,
        passed: results.passed,
        failed: results.failed,
        successRate: ((results.passed / results.total) * 100).toFixed(1)
      },
      tests: results.tests
    };

    try {
      const fs = await import('fs');
      fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
      console.log(`📄 Test report saved to: ${reportPath}`);
    } catch (error) {
      console.error('Failed to save test report:', error.message);
    }
  }

  async runPerformanceValidation() {
    console.log('🎯 Running Performance Validation...\n');

    const results = await this.runBrowserTests({
      journeys: ['LOBBY_DISCOVERY'], // Use a simple journey for validation
      generateReport: false,
      failOnError: false
    });

    // Check if any tests have performance violations
    const performanceViolations = [];

    results.tests.forEach(test => {
      if (test.performance) {
        const { lcp, cls } = test.performance;

        if (lcp > 2500) { // 2.5s threshold
          performanceViolations.push(`${test.step}: LCP ${lcp}ms exceeds 2500ms`);
        }

        if (cls > 0.1) { // 0.1 threshold
          performanceViolations.push(`${test.step}: CLS ${cls.toFixed(3)} exceeds 0.1`);
        }
      }
    });

    if (performanceViolations.length > 0) {
      console.log('⚠️  Performance violations detected:');
      performanceViolations.forEach(violation => {
        console.log(`   • ${violation}`);
      });
      console.log('');

      // Exit with error for CI/CD integration
      process.exit(1);
    } else {
      console.log('✅ No performance violations detected!\n');
    }

    return performanceViolations.length === 0;
  }
}

// CLI interface
async function main() {
  const args = process.argv.slice(2);
  const runner = new BrowserTestRunner();

  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
🌐 Durak Online - Automated Browser Testing

Usage:
  node scripts/browser-tests.js [options]

Options:
  --help, -h              Show this help message
  --journeys <list>       Comma-separated list of journey names to run
  --performance-only      Run only performance validation
  --no-fail-on-error      Continue testing even if some tests fail
  --no-report             Don't generate test report

Available Journeys:
  ${Object.keys(DURAK_USER_JOURNEYS).join(', ')}

Examples:
  node scripts/browser-tests.js --journeys LOBBY_DISCOVERY
  node scripts/browser-tests.js --performance-only
  node scripts/browser-tests.js --no-fail-on-error
`);
    return;
  }

  const options = {
    journeys: args.find(arg => arg.startsWith('--journeys='))?.split('=')[1]?.split(',') || ['LOBBY_DISCOVERY'],
    generateReport: !args.includes('--no-report'),
    failOnError: !args.includes('--no-fail-on-error')
  };

  if (args.includes('--performance-only')) {
    await runner.runPerformanceValidation();
  } else {
    await runner.runBrowserTests(options);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { BrowserTestRunner };