#!/usr/bin/env node

/**
 * CI Performance Gate Script
 *
 * This script enforces performance thresholds as part of the CI/CD pipeline.
 * It validates that all performance metrics meet constitution requirements
 * before allowing deployments to proceed.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class CIPerformanceGate {
  constructor() {
    this.performanceThresholds = {
      lcp: 2500,      // Largest Contentful Paint ≤ 2.5s
      cls: 0.1,       // Cumulative Layout Shift ≤ 0.1
      fid: 100,       // First Input Delay ≤ 100ms
      fcp: 1800,      // First Contentful Paint ≤ 1.8s
      loadTime: 3000, // Total load time ≤ 3s
      bundleSize: 500000 // JavaScript bundle ≤ 500KB
    };

    this.exitCode = 0;
  }

  async run() {
    console.log('🚀 Starting CI Performance Gate validation...');

    try {
      // Run performance tests
      await this.runPerformanceTests();

      // Validate Lighthouse scores
      await this.validateLighthouseScores();

      // Check bundle size
      await this.validateBundleSize();

      // Validate constitution compliance
      await this.validateConstitutionCompliance();

      if (this.exitCode === 0) {
        console.log('✅ All performance gates passed!');
        console.log('🎉 Deployment can proceed');
      } else {
        console.log('❌ Performance gates failed!');
        console.log('🚫 Deployment blocked');
      }

    } catch (error) {
      console.error('💥 CI Performance Gate error:', error);
      this.exitCode = 1;
    }

    process.exit(this.exitCode);
  }

  async runPerformanceTests() {
    console.log('🧪 Running performance tests...');

    try {
      // Start the application
      const devProcess = this.startApplication();

      // Wait for application to be ready
      await this.waitForApplicationReady();

      // Run Playwright performance tests
      execSync('npm run test:playwright', {
        stdio: 'inherit',
        timeout: 300000 // 5 minutes timeout
      });

      // Stop the application
      this.stopApplication(devProcess);

      console.log('✅ Performance tests completed');

    } catch (error) {
      console.error('❌ Performance tests failed:', error.message);
      throw error;
    }
  }

  async validateLighthouseScores() {
    console.log('🏮 Validating Lighthouse scores...');

    try {
      // Check if Lighthouse reports exist
      const reportPath = './lighthouse-ci-reports';
      if (!fs.existsSync(reportPath)) {
        throw new Error('Lighthouse reports not found');
      }

      // Read the latest Lighthouse report
      const reportFiles = fs.readdirSync(reportPath)
        .filter(file => file.endsWith('.json'))
        .sort()
        .reverse();

      if (reportFiles.length === 0) {
        throw new Error('No Lighthouse report files found');
      }

      const latestReport = JSON.parse(
        fs.readFileSync(path.join(reportPath, reportFiles[0]), 'utf-8')
      );

      // Validate Core Web Vitals
      const lcp = latestReport.audits['largest-contentful-paint'].numericValue;
      const cls = latestReport.audits['cumulative-layout-shift'].numericValue;
      const fid = latestReport.audits['max-potential-fid'].numericValue;

      console.log(`📊 Lighthouse Results:`);
      console.log(`   LCP: ${lcp}ms (threshold: ${this.performanceThresholds.lcp}ms)`);
      console.log(`   CLS: ${cls} (threshold: ${this.performanceThresholds.cls})`);
      console.log(`   FID: ${fid}ms (threshold: ${this.performanceThresholds.fid}ms)`);

      if (lcp > this.performanceThresholds.lcp) {
        throw new Error(`LCP ${lcp}ms exceeds threshold ${this.performanceThresholds.lcp}ms`);
      }

      if (cls > this.performanceThresholds.cls) {
        throw new Error(`CLS ${cls} exceeds threshold ${this.performanceThresholds.cls}`);
      }

      if (fid > this.performanceThresholds.fid) {
        throw new Error(`FID ${fid}ms exceeds threshold ${this.performanceThresholds.fid}ms`);
      }

      console.log('✅ Lighthouse scores within acceptable thresholds');

    } catch (error) {
      console.error('❌ Lighthouse validation failed:', error.message);
      throw error;
    }
  }

  async validateBundleSize() {
    console.log('📦 Validating bundle size...');

    try {
      const distPath = './dist';

      if (!fs.existsSync(distPath)) {
        throw new Error('Build output not found');
      }

      const bundleStats = this.analyzeBundleSize(distPath);
      const totalSize = bundleStats.javascript + bundleStats.css;

      console.log(`📊 Bundle Analysis:`);
      console.log(`   JavaScript: ${(bundleStats.javascript / 1024).toFixed(2)} KB`);
      console.log(`   CSS: ${(bundleStats.css / 1024).toFixed(2)} KB`);
      console.log(`   Images: ${(bundleStats.images / 1024).toFixed(2)} KB`);
      console.log(`   Total: ${(totalSize / 1024).toFixed(2)} KB`);

      if (bundleStats.javascript > this.performanceThresholds.bundleSize) {
        throw new Error(
          `JavaScript bundle ${(bundleStats.javascript / 1024).toFixed(2)} KB ` +
          `exceeds threshold ${(this.performanceThresholds.bundleSize / 1024).toFixed(2)} KB`
        );
      }

      console.log('✅ Bundle size within acceptable limits');

    } catch (error) {
      console.error('❌ Bundle size validation failed:', error.message);
      throw error;
    }
  }

  async validateConstitutionCompliance() {
    console.log('📋 Validating constitution compliance...');

    try {
      // Check if we have recent performance data
      const performanceReportsPath = './performance-reports';
      if (!fs.existsSync(performanceReportsPath)) {
        throw new Error('Performance reports not found');
      }

      const reportFiles = fs.readdirSync(performanceReportsPath)
        .filter(file => file.startsWith('performance-report-'))
        .sort()
        .reverse();

      if (reportFiles.length === 0) {
        throw new Error('No performance reports found');
      }

      const latestReport = JSON.parse(
        fs.readFileSync(path.join(performanceReportsPath, reportFiles[0]), 'utf-8')
      );

      // Validate against constitution requirements
      const violations = [];

      if (latestReport.summary.criticalAlerts > 0) {
        violations.push(`${latestReport.summary.criticalAlerts} critical performance alerts`);
      }

      if (latestReport.summary.highAlerts > 5) {
        violations.push('More than 5 high severity performance alerts');
      }

      if (violations.length > 0) {
        throw new Error(`Constitution compliance violations: ${violations.join(', ')}`);
      }

      console.log('✅ Constitution compliance verified');

    } catch (error) {
      console.error('❌ Constitution compliance validation failed:', error.message);
      throw error;
    }
  }

  startApplication() {
    console.log('🔄 Starting application for testing...');

    return execSync('npm run dev', {
      detached: true,
      stdio: 'ignore'
    });
  }

  async waitForApplicationReady() {
    console.log('⏳ Waiting for application to be ready...');

    const maxAttempts = 30;
    const delay = 2000;

    for (let i = 0; i < maxAttempts; i++) {
      try {
        const response = await fetch('http://localhost:5173');
        if (response.ok) {
          console.log('✅ Application is ready');
          return;
        }
      } catch (error) {
        // Application not ready yet
      }

      await new Promise(resolve => setTimeout(resolve, delay));
    }

    throw new Error('Application failed to start within timeout');
  }

  stopApplication(devProcess) {
    console.log('🛑 Stopping application...');

    process.kill(-devProcess.pid);
  }

  analyzeBundleSize(distPath) {
    const stats = {
      javascript: 0,
      css: 0,
      images: 0
    };

    const analyzeDirectory = (dirPath) => {
      const files = fs.readdirSync(dirPath);

      for (const file of files) {
        const filePath = path.join(dirPath, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
          analyzeDirectory(filePath);
        } else {
          const ext = path.extname(file).toLowerCase();

          switch (ext) {
            case '.js':
            case '.mjs':
              stats.javascript += stat.size;
              break;
            case '.css':
              stats.css += stat.size;
              break;
            case '.png':
            case '.jpg':
            case '.jpeg':
            case '.gif':
            case '.svg':
            case '.webp':
              stats.images += stat.size;
              break;
          }
        }
      }
    };

    analyzeDirectory(distPath);
    return stats;
  }
}

// CLI entry point
if (require.main === module) {
  const gate = new CIPerformanceGate();
  gate.run().catch(error => {
    console.error('💥 CI Performance Gate failed:', error);
    process.exit(1);
  });
}

module.exports = { CIPerformanceGate };