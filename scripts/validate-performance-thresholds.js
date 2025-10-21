#!/usr/bin/env node

/**
 * Performance Thresholds Validation Script
 * Validates that all Core Web Vitals meet the required thresholds
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { CORE_WEB_VITALS_THRESHOLDS, checkPerformanceCompliance } from '../src/shared/lib/performance.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class PerformanceValidator {
  constructor() {
    this.thresholds = CORE_WEB_VITALS_THRESHOLDS;
  }

  async validateThresholds(options = {}) {
    console.log('🎯 Validating Performance Thresholds...\n');

    const {
      url = 'http://localhost:3000',
      strict = true,
      generateReport = true
    } = options;

    try {
      // Measure current performance
      const { measureWebVitals, checkPerformanceCompliance } = await import('../src/shared/lib/performance.js');
      const vitals = await measureWebVitals();

      console.log('📊 Current Performance Metrics:');
      console.table({
        'Metric': {
          'LCP (Largest Contentful Paint)': `${vitals.lcp}ms`,
          'CLS (Cumulative Layout Shift)': vitals.cls.toFixed(3),
          'FID (First Input Delay)': `${vitals.fid}ms`,
          'FCP (First Contentful Paint)': `${vitals.fcp}ms`,
          'TTFB (Time to First Byte)': `${vitals.ttfb}ms`
        }
      });

      console.log('\n📋 Required Thresholds:');
      console.table({
        'Threshold': {
          'LCP ≤': `${this.thresholds.lcp}ms`,
          'CLS ≤': this.thresholds.cls.toFixed(3),
          'FID ≤': `${this.thresholds.fid}ms`,
          'FCP ≤': `${this.thresholds.fcp}ms`,
          'TTFB ≤': `${this.thresholds.ttfb}ms`
        }
      });

      // Check compliance
      const compliance = checkPerformanceCompliance(vitals);

      console.log('\n📋 Compliance Results:');
      if (compliance.compliant) {
        console.log('✅ All performance thresholds PASSED');
        console.log(`🎯 Performance Score: ${compliance.score.toUpperCase()}`);

        if (generateReport) {
          await this.generateSuccessReport(vitals, compliance);
        }

        return { valid: true, vitals, compliance };
      } else {
        console.log('❌ Performance thresholds VIOLATED:');
        compliance.violations.forEach(violation => {
          console.log(`  • ${violation}`);
        });
        console.log(`📊 Performance Score: ${compliance.score.toUpperCase()}`);

        if (generateReport) {
          await this.generateFailureReport(vitals, compliance);
        }

        if (strict) {
          console.log('\n🚫 Strict mode: Exiting with error due to threshold violations');
          process.exit(1);
        }

        return { valid: false, vitals, compliance };
      }

    } catch (error) {
      console.error('💥 Performance validation failed:', error.message);

      if (strict) {
        process.exit(1);
      }

      throw error;
    }
  }

  async generateSuccessReport(vitals, compliance) {
    const report = {
      timestamp: new Date().toISOString(),
      status: 'PASS',
      score: compliance.score,
      vitals,
      thresholds: this.thresholds,
      url: 'http://localhost:3000'
    };

    await this.saveReport('performance-validation-success.json', report);
  }

  async generateFailureReport(vitals, compliance) {
    const report = {
      timestamp: new Date().toISOString(),
      status: 'FAIL',
      score: compliance.score,
      vitals,
      thresholds: this.thresholds,
      violations: compliance.violations,
      url: 'http://localhost:3000'
    };

    await this.saveReport('performance-validation-failure.json', report);
  }

  async saveReport(filename, report) {
    try {
      const reportPath = join(__dirname, '..', filename);
      const fs = await import('fs');
      fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
      console.log(`📄 Report saved to: ${reportPath}`);
    } catch (error) {
      console.error('Failed to save report:', error.message);
    }
  }

  async runConformanceTests() {
    console.log('🧪 Running Performance Conformance Tests...\n');

    const testCases = [
      {
        name: 'Perfect Performance',
        vitals: { lcp: 1000, cls: 0.05, fid: 50, fcp: 800, ttfb: 400 },
        shouldPass: true
      },
      {
        name: 'Good Performance',
        vitals: { lcp: 2000, cls: 0.08, fid: 80, fcp: 1500, ttfb: 600 },
        shouldPass: true
      },
      {
        name: 'Borderline Performance',
        vitals: { lcp: 2500, cls: 0.1, fid: 100, fcp: 1800, ttfb: 800 },
        shouldPass: true
      },
      {
        name: 'Poor LCP',
        vitals: { lcp: 3000, cls: 0.05, fid: 50, fcp: 800, ttfb: 400 },
        shouldPass: false
      },
      {
        name: 'Poor CLS',
        vitals: { lcp: 1000, cls: 0.15, fid: 50, fcp: 800, ttfb: 400 },
        shouldPass: false
      },
      {
        name: 'Multiple Violations',
        vitals: { lcp: 4000, cls: 0.2, fid: 150, fcp: 2500, ttfb: 1000 },
        shouldPass: false
      }
    ];

    console.log('Testing performance compliance against various scenarios...\n');

    for (const testCase of testCases) {
      const compliance = checkPerformanceCompliance(testCase.vitals);

      if (compliance.compliant === testCase.shouldPass) {
        console.log(`✅ ${testCase.name} - PASSED`);
      } else {
        console.log(`❌ ${testCase.name} - FAILED`);
        console.log(`   Expected: ${testCase.shouldPass ? 'PASS' : 'FAIL'}`);
        console.log(`   Actual: ${compliance.compliant ? 'PASS' : 'FAIL'}`);
      }
    }

    console.log('\n📋 Threshold Conformance Tests Summary:');
    console.log(`   LCP Threshold: ≤ ${this.thresholds.lcp}ms`);
    console.log(`   CLS Threshold: ≤ ${this.thresholds.cls}`);
    console.log(`   FID Threshold: ≤ ${this.thresholds.fid}ms`);
    console.log(`   FCP Threshold: ≤ ${this.thresholds.fcp}ms`);
    console.log(`   TTFB Threshold: ≤ ${this.thresholds.ttfb}ms`);
  }
}

// CLI interface
async function main() {
  const args = process.argv.slice(2);
  const validator = new PerformanceValidator();

  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
🎯 Performance Thresholds Validation

Usage:
  node scripts/validate-performance-thresholds.js [options]

Options:
  --help, -h                 Show this help message
  --conformance-tests        Run conformance tests instead of validation
  --url <url>               URL to validate (default: http://localhost:3000)
  --non-strict              Don't exit with error on threshold violations
  --no-report               Don't generate validation report

Examples:
  node scripts/validate-performance-thresholds.js
  node scripts/validate-performance-thresholds.js --conformance-tests
  node scripts/validate-performance-thresholds.js --url http://localhost:3000 --non-strict
`);
    return;
  }

  if (args.includes('--conformance-tests')) {
    await validator.runConformanceTests();
  } else {
    const options = {
      url: args.find(arg => arg.startsWith('--url='))?.split('=')[1] || 'http://localhost:3000',
      strict: !args.includes('--non-strict'),
      generateReport: !args.includes('--no-report')
    };

    await validator.validateThresholds(options);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { PerformanceValidator };