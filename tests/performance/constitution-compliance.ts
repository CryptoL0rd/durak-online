import { readFileSync, existsSync, readdirSync } from 'fs';
import { join } from 'path';
import { performanceMonitor } from './monitoring/performance-monitor';

export interface ConstitutionRequirements {
  lcp: {
    threshold: number; // milliseconds
    description: string;
    severity: 'critical';
  };
  cls: {
    threshold: number; // score
    description: string;
    severity: 'critical';
  };
  bundleSize: {
    threshold: number; // bytes
    description: string;
    severity: 'high';
  };
  performanceScore: {
    threshold: number; // 0-1
    description: string;
    severity: 'high';
  };
}

export class ConstitutionComplianceValidator {
  private requirements: ConstitutionRequirements = {
    lcp: {
      threshold: 2500,
      description: 'Largest Contentful Paint must be ≤ 2.5 seconds',
      severity: 'critical'
    },
    cls: {
      threshold: 0.1,
      description: 'Cumulative Layout Shift must be ≤ 0.1',
      severity: 'critical'
    },
    bundleSize: {
      threshold: 500000, // 500KB
      description: 'JavaScript bundle size must be ≤ 500KB',
      severity: 'high'
    },
    performanceScore: {
      threshold: 0.8, // 80%
      description: 'Lighthouse performance score must be ≥ 80%',
      severity: 'high'
    }
  };

  async validateAllRequirements(): Promise<ConstitutionComplianceReport> {
    console.log('📋 Validating constitution compliance...');

    const report: ConstitutionComplianceReport = {
      timestamp: new Date().toISOString(),
      overallCompliant: true,
      requirements: {
        lcp: this.createNonCompliantResult('lcp', 0, this.requirements.lcp.threshold, 'Not yet measured'),
        cls: this.createNonCompliantResult('cls', 0, this.requirements.cls.threshold, 'Not yet measured'),
        bundleSize: this.createNonCompliantResult('bundleSize', 0, this.requirements.bundleSize.threshold, 'Not yet measured'),
        performanceScore: this.createNonCompliantResult('performanceScore', 0, this.requirements.performanceScore.threshold, 'Not yet measured'),
      },
      violations: [],
      recommendations: []
    };

    // Validate LCP requirement
    report.requirements.lcp = await this.validateLCP();

    // Validate CLS requirement
    report.requirements.cls = await this.validateCLS();

    // Validate bundle size requirement
    report.requirements.bundleSize = await this.validateBundleSize();

    // Validate performance score requirement
    report.requirements.performanceScore = await this.validatePerformanceScore();

    // Check overall compliance
    for (const [key, requirement] of Object.entries(report.requirements)) {
      if (!requirement.compliant) {
        report.overallCompliant = false;
        report.violations.push({
          requirement: key,
          actual: requirement.actual,
          threshold: requirement.threshold,
          severity: requirement.severity,
          message: requirement.message
        });
      }
    }

    // Generate recommendations
    report.recommendations = this.generateRecommendations(report.violations);

    // Log results
    this.logComplianceReport(report);

    return report;
  }

  private async validateLCP(): Promise<ComplianceCheckResult> {
    const recentMetrics = performanceMonitor.getMetrics({
      name: 'lcp',
      since: new Date(Date.now() - 60 * 60 * 1000) // Last hour
    });

    if (recentMetrics.length === 0) {
      return this.createNonCompliantResult(
        'lcp',
        0,
        this.requirements.lcp.threshold,
        'No LCP measurements found'
      );
    }

    const avgLCP = recentMetrics.reduce((sum, m) => sum + m.value, 0) / recentMetrics.length;

    return {
      requirement: 'lcp',
      compliant: avgLCP <= this.requirements.lcp.threshold,
      actual: avgLCP,
      threshold: this.requirements.lcp.threshold,
      severity: this.requirements.lcp.severity,
      message: avgLCP <= this.requirements.lcp.threshold
        ? 'LCP meets constitution requirements'
        : `LCP ${avgLCP.toFixed(2)}ms exceeds threshold ${this.requirements.lcp.threshold}ms`
    };
  }

  private async validateCLS(): Promise<ComplianceCheckResult> {
    const recentMetrics = performanceMonitor.getMetrics({
      name: 'cls',
      since: new Date(Date.now() - 60 * 60 * 1000) // Last hour
    });

    if (recentMetrics.length === 0) {
      return this.createNonCompliantResult(
        'cls',
        0,
        this.requirements.cls.threshold,
        'No CLS measurements found'
      );
    }

    const avgCLS = recentMetrics.reduce((sum, m) => sum + m.value, 0) / recentMetrics.length;

    return {
      requirement: 'cls',
      compliant: avgCLS <= this.requirements.cls.threshold,
      actual: avgCLS,
      threshold: this.requirements.cls.threshold,
      severity: this.requirements.cls.severity,
      message: avgCLS <= this.requirements.cls.threshold
        ? 'CLS meets constitution requirements'
        : `CLS ${avgCLS.toFixed(3)} exceeds threshold ${this.requirements.cls.threshold}`
    };
  }

  private async validateBundleSize(): Promise<ComplianceCheckResult> {
    const distPath = './dist';

    if (!existsSync(distPath)) {
      return this.createNonCompliantResult(
        'bundleSize',
        0,
        this.requirements.bundleSize.threshold,
        'Build output not found'
      );
    }

    const jsSize = this.calculateJavaScriptBundleSize(distPath);

    return {
      requirement: 'bundleSize',
      compliant: jsSize <= this.requirements.bundleSize.threshold,
      actual: jsSize,
      threshold: this.requirements.bundleSize.threshold,
      severity: this.requirements.bundleSize.severity,
      message: jsSize <= this.requirements.bundleSize.threshold
        ? 'Bundle size meets constitution requirements'
        : `Bundle size ${(jsSize / 1024).toFixed(2)}KB exceeds threshold ${(this.requirements.bundleSize.threshold / 1024).toFixed(2)}KB`
    };
  }

  private async validatePerformanceScore(): Promise<ComplianceCheckResult> {
    const reportPath = './lighthouse-ci-reports';

    if (!existsSync(reportPath)) {
      return this.createNonCompliantResult(
        'performanceScore',
        0,
        this.requirements.performanceScore.threshold,
        'Lighthouse reports not found'
      );
    }

    // Find the most recent Lighthouse report
    const reportFiles = readdirSync(reportPath)
      .filter((file: string) => file.endsWith('.json') && file.includes('lighthouse'))
      .sort()
      .reverse();

    if (reportFiles.length === 0) {
      return this.createNonCompliantResult(
        'performanceScore',
        0,
        this.requirements.performanceScore.threshold,
        'No Lighthouse report files found'
      );
    }

    const latestReport = JSON.parse(
      readFileSync(join(reportPath, reportFiles[0]), 'utf-8')
    );

    const performanceScore = latestReport.categories?.performance?.score || 0;

    return {
      requirement: 'performanceScore',
      compliant: performanceScore >= this.requirements.performanceScore.threshold,
      actual: performanceScore,
      threshold: this.requirements.performanceScore.threshold,
      severity: this.requirements.performanceScore.severity,
      message: performanceScore >= this.requirements.performanceScore.threshold
        ? 'Performance score meets constitution requirements'
        : `Performance score ${(performanceScore * 100).toFixed(1)}% is below threshold ${(this.requirements.performanceScore.threshold * 100).toFixed(1)}%`
    };
  }

  private calculateJavaScriptBundleSize(distPath: string): number {
    const fs = require('fs');
    const path = require('path');

    let totalSize = 0;

    const scanDirectory = (dirPath: string) => {
      const files = fs.readdirSync(dirPath);

      for (const file of files) {
        const filePath = path.join(dirPath, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
          scanDirectory(filePath);
        } else if (file.endsWith('.js') || file.endsWith('.mjs')) {
          totalSize += stat.size;
        }
      }
    };

    scanDirectory(distPath);
    return totalSize;
  }

  private createNonCompliantResult(
    requirement: string,
    actual: number,
    threshold: number,
    message: string
  ): ComplianceCheckResult {
    return {
      requirement,
      compliant: false,
      actual,
      threshold,
      severity: this.requirements[requirement as keyof ConstitutionRequirements].severity,
      message
    };
  }

  private generateRecommendations(violations: ConstitutionViolation[]): string[] {
    const recommendations: string[] = [];

    violations.forEach(violation => {
      switch (violation.requirement) {
        case 'lcp':
          recommendations.push(
            'Optimize LCP by: implementing lazy loading, optimizing critical CSS, using CDN for static assets'
          );
          break;
        case 'cls':
          recommendations.push(
            'Reduce CLS by: reserving space for images, avoiding dynamic content insertion above the fold'
          );
          break;
        case 'bundleSize':
          recommendations.push(
            'Reduce bundle size by: code splitting, tree shaking, using dynamic imports, optimizing dependencies'
          );
          break;
        case 'performanceScore':
          recommendations.push(
            'Improve performance score by: optimizing images, implementing caching, reducing server response times'
          );
          break;
      }
    });

    return [...new Set(recommendations)]; // Remove duplicates
  }

  private logComplianceReport(report: ConstitutionComplianceReport): void {
    console.log('\n📋 Constitution Compliance Report');
    console.log('================================');

    if (report.overallCompliant) {
      console.log('✅ All constitution requirements met!');
    } else {
      console.log('❌ Constitution compliance violations found:');
      report.violations.forEach(violation => {
        console.log(`   ${violation.requirement.toUpperCase()}: ${violation.message}`);
      });
    }

    console.log('\n📊 Detailed Results:');
    Object.entries(report.requirements).forEach(([key, result]) => {
      const status = result.compliant ? '✅' : '❌';
      console.log(`   ${status} ${key.toUpperCase()}: ${result.message}`);
    });

    if (report.recommendations.length > 0) {
      console.log('\n💡 Recommendations:');
      report.recommendations.forEach(rec => {
        console.log(`   • ${rec}`);
      });
    }
  }

  generateComplianceReport(report: ConstitutionComplianceReport): string {
    return `
# Constitution Compliance Report

Generated: ${report.timestamp}

## Summary
${report.overallCompliant ? '✅ All requirements met' : '❌ Compliance violations found'}

## Requirements Status

### Core Web Vitals
- **LCP (≤ 2.5s)**: ${report.requirements.lcp.compliant ? '✅ Compliant' : '❌ Non-compliant'}
- **CLS (≤ 0.1)**: ${report.requirements.cls.compliant ? '✅ Compliant' : '❌ Non-compliant'}

### Performance Standards
- **Bundle Size (≤ 500KB)**: ${report.requirements.bundleSize.compliant ? '✅ Compliant' : '❌ Non-compliant'}
- **Performance Score (≥ 80%)**: ${report.requirements.performanceScore.compliant ? '✅ Compliant' : '❌ Non-compliant'}

## Recommendations
${report.recommendations.map((rec: string) => `- ${rec}`).join('\n')}

---
*This report validates compliance with Durak Online Constitution v1.1.0 performance requirements.*
    `.trim();
  }
}

// Export types
export interface ConstitutionComplianceReport {
  timestamp: string;
  overallCompliant: boolean;
  requirements: {
    lcp: ComplianceCheckResult;
    cls: ComplianceCheckResult;
    bundleSize: ComplianceCheckResult;
    performanceScore: ComplianceCheckResult;
  };
  violations: ConstitutionViolation[];
  recommendations: string[];
}

export interface ComplianceCheckResult {
  requirement: string;
  compliant: boolean;
  actual: number;
  threshold: number;
  severity: string;
  message: string;
}

export interface ConstitutionViolation {
  requirement: string;
  actual: number;
  threshold: number;
  severity: string;
  message: string;
}

// CLI function
export async function validateConstitutionCompliance(): Promise<boolean> {
  const validator = new ConstitutionComplianceValidator();
  const report = await validator.validateAllRequirements();

  if (!report.overallCompliant) {
    console.error('❌ Constitution compliance validation failed');
    report.violations.forEach(violation => {
      console.error(`   ${violation.requirement}: ${violation.message}`);
    });
    return false;
  }

  console.log('✅ Constitution compliance validation passed');
  return true;
}