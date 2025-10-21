#!/usr/bin/env node

/**
 * Performance Monitoring Script
 * Monitors Core Web Vitals and validates against thresholds
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { PerformanceReporter, checkPerformanceCompliance } from '../src/shared/lib/performance.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class PerformanceMonitor {
  constructor() {
    this.reporter = PerformanceReporter.getInstance();
  }

  async runMonitoring() {
    console.log('🚀 Starting Performance Monitoring...\n');

    try {
      // Generate performance report
      const report = await this.reporter.generatePerformanceReport();

      console.log('📊 Performance Results:');
      console.table({
        'Metric': {
          'LCP (Largest Contentful Paint)': `${report.vitals.lcp}ms`,
          'CLS (Cumulative Layout Shift)': report.vitals.cls.toFixed(3),
          'FID (First Input Delay)': `${report.vitals.fid}ms`,
          'FCP (First Contentful Paint)': `${report.vitals.fcp}ms`,
          'TTFB (Time to First Byte)': `${report.vitals.ttfb}ms`,
          'Memory Usage': `${Math.round(report.vitals.memoryUsage / 1024 / 1024)}MB`,
          'Bundle Size': `${Math.round(report.vitals.bundleSize / 1024)}KB`
        }
      });

      console.log('\n📋 Compliance Check:');
      if (report.compliance.compliant) {
        console.log('✅ All performance thresholds PASSED');
        console.log(`🎯 Score: ${report.compliance.score.toUpperCase()}`);
      } else {
        console.log('❌ Performance thresholds VIOLATED:');
        report.compliance.violations.forEach(violation => {
          console.log(`  • ${violation}`);
        });
        console.log(`📊 Score: ${report.compliance.score.toUpperCase()}`);

        // Exit with error code for CI/CD integration
        process.exit(1);
      }

      console.log(`\n⏰ Report generated at: ${new Date(report.timestamp).toISOString()}`);

    } catch (error) {
      console.error('❌ Performance monitoring failed:', error.message);
      process.exit(1);
    }
  }

  async monitorContinuously(interval = 30000) {
    console.log(`🔄 Starting continuous monitoring (interval: ${interval}ms)...\n`);

    const monitorInterval = setInterval(async () => {
      await this.runMonitoring();
      console.log('\n' + '='.repeat(50) + '\n');
    }, interval);

    // Handle graceful shutdown
    process.on('SIGINT', () => {
      console.log('\n🛑 Stopping continuous monitoring...');
      clearInterval(monitorInterval);
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      console.log('\n🛑 Stopping continuous monitoring...');
      clearInterval(monitorInterval);
      process.exit(0);
    });

    // Run initial check
    await this.runMonitoring();
  }
}

// CLI interface
async function main() {
  const args = process.argv.slice(2);
  const monitor = new PerformanceMonitor();

  if (args.includes('--continuous') || args.includes('-c')) {
    const interval = parseInt(args.find(arg => arg.startsWith('--interval='))?.split('=')[1]) || 30000;
    await monitor.monitorContinuously(interval);
  } else {
    await monitor.runMonitoring();
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { PerformanceMonitor };