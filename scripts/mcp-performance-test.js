#!/usr/bin/env node

/**
 * MCP DevTools Performance Testing Script
 * Integrates Chrome DevTools Protocol with existing performance monitoring
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { MCPPerformanceMonitor } from '../src/shared/lib/mcp-performance-monitor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class MCPPerformanceTestRunner {
  constructor() {
    this.monitor = new MCPPerformanceMonitor({
      baseUrl: 'http://localhost:5173',
      testUrls: [
        'http://localhost:5173/',
        'http://localhost:5173/lobby-discovery',
        'http://localhost:5173/create-lobby'
      ]
    });
  }

  async runTests() {
    console.log('🚀 Starting MCP DevTools Performance Testing...\n');

    try {
      // Setup environment
      await this.monitor.setup();

      // Run performance tests
      const { results, summary } = await this.monitor.runPerformanceTests();

      // Generate detailed report
      await this.generateDetailedReport(results, summary);

      // Validate constitution compliance
      const compliance = this.monitor.validateConstitutionCompliance(results.filter(r => r.success));

      console.log('\n📋 Constitution Compliance Report:');
      if (compliance.compliant) {
        console.log('✅ All performance tests PASSED constitution requirements');
      } else {
        console.log('❌ Constitution compliance VIOLATIONS:');
        compliance.violations.forEach(violation => {
          console.log(`   • ${violation}`);
        });
        console.log('\n💡 Recommendations:');
        console.log('   - Optimize Largest Contentful Paint (target: ≤ 2.5s)');
        console.log('   - Reduce Cumulative Layout Shift (target: ≤ 0.1)');
        console.log('   - Improve First Input Delay (target: ≤ 100ms)');
      }

      // Exit with appropriate code for CI/CD
      if (!compliance.compliant) {
        console.log('\n❌ Performance tests failed constitution requirements');
        process.exit(1);
      }

    } catch (error) {
      console.error('💥 MCP DevTools testing failed:', error);
      process.exit(1);
    } finally {
      // Cleanup
      await this.monitor.cleanup();
    }
  }

  async generateDetailedReport(results, summary) {
    const reportPath = join(__dirname, '..', 'mcp-performance-report.json');

    const report = {
      timestamp: new Date().toISOString(),
      summary,
      constitution: {
        lcpThreshold: 2500,
        clsThreshold: 0.1,
        fidThreshold: 100,
        compliant: summary.constitutionCompliant
      },
      results: results.map(result => ({
        url: result.url,
        success: result.success,
        ...(result.vitals && {
          vitals: {
            lcp: result.vitals.lcp,
            cls: result.vitals.cls,
            fid: result.vitals.fid,
            fcp: result.vitals.fcp,
            ttfb: result.vitals.ttfb
          }
        }),
        ...(result.error && { error: result.error }),
        screenshots: result.screenshots,
        networkRequests: result.networkRequests.length,
        duration: result.duration
      }))
    };

    try {
      const fs = await import('fs');
      fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
      console.log(`\n📄 Detailed report saved to: ${reportPath}`);
    } catch (error) {
      console.error('Failed to save detailed report:', error.message);
    }
  }

  async runContinuous(interval = 300000) { // 5 minutes default
    console.log(`🔄 Starting continuous MCP DevTools monitoring (${interval}ms interval)...\n`);

    const runTestCycle = async () => {
      try {
        await this.runTests();
        console.log(`\n⏰ Next test cycle in ${interval / 1000}s...`);
      } catch (error) {
        console.error('💥 Test cycle failed:', error);
      }
    };

    // Run initial test
    await runTestCycle();

    // Setup interval
    const testInterval = setInterval(runTestCycle, interval);

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      console.log('\n🛑 Stopping continuous monitoring...');
      clearInterval(testInterval);
      await this.monitor.cleanup();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      console.log('\n🛑 Stopping continuous monitoring...');
      clearInterval(testInterval);
      await this.monitor.cleanup();
      process.exit(0);
    });
  }
}

// CLI interface
async function main() {
  const args = process.argv.slice(2);
  const runner = new MCPPerformanceTestRunner();

  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
🔧 MCP DevTools Performance Testing

Usage:
  node scripts/mcp-performance-test.js [options]

Options:
  --help, -h              Show this help message
  --continuous            Run continuous monitoring
  --interval <ms>         Interval for continuous monitoring (default: 300000ms)
  --urls <urls>           Comma-separated list of URLs to test

Examples:
  node scripts/mcp-performance-test.js
  node scripts/mcp-performance-test.js --continuous --interval 60000
  node scripts/mcp-performance-test.js --urls http://localhost:5173/,http://localhost:5173/lobby-discovery
`);
    return;
  }

  const continuous = args.includes('--continuous');
  const intervalArg = args.find(arg => arg.startsWith('--interval='));
  const urlsArg = args.find(arg => arg.startsWith('--urls='));

  if (urlsArg) {
    const urls = urlsArg.split('=')[1].split(',');
    console.log('Custom URLs:', urls);
  }

  if (continuous) {
    const interval = intervalArg ? parseInt(intervalArg.split('=')[1]) : 300000;
    await runner.runContinuous(interval);
  } else {
    await runner.runTests();
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { MCPPerformanceTestRunner };