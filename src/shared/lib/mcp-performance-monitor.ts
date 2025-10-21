/**
 * Enhanced Performance Monitor with MCP DevTools Integration
 * Combines CDP browser automation with performance monitoring and validation
 */

import { CDPClient } from './cdp-client.js';
import { ChromeDevToolsServer } from './cdp-server.js';
import { PerformanceReporter, CoreWebVitals } from './performance.js';

export interface MCPPerformanceConfig {
  chromePort?: number;
  baseUrl?: string;
  testUrls?: string[];
  performanceThresholds?: {
    lcp: number;
    cls: number;
    fid: number;
  };
}

export class MCPPerformanceMonitor {
  private cdpClient: CDPClient;
  private cdpServer: ChromeDevToolsServer;
  private performanceReporter: PerformanceReporter;
  private config: Required<MCPPerformanceConfig>;

  constructor(config: MCPPerformanceConfig = {}) {
    this.config = {
      chromePort: 9222,
      baseUrl: 'http://localhost:5173',
      testUrls: [
        '/',
        '/lobby-discovery',
        '/create-lobby',
        '/profile-settings'
      ].map(path => `http://localhost:5173${path}`),
      performanceThresholds: {
        lcp: 2500, // 2.5s
        cls: 0.1,   // 0.1
        fid: 100    // 100ms
      },
      ...config
    };

    this.cdpClient = CDPClient.getInstance({
      port: this.config.chromePort
    });

    this.cdpServer = ChromeDevToolsServer.getInstance();
    this.performanceReporter = PerformanceReporter.getInstance();
  }

  /**
   * Setup the complete MCP DevTools testing environment
   */
  public async setup(): Promise<void> {
    console.log('🔧 Setting up MCP DevTools testing environment...');

    try {
      // Start Chrome with remote debugging
      await this.cdpServer.setupForTesting();

      // Connect CDP client
      await this.cdpClient.connect();

      console.log('✅ MCP DevTools environment ready');
    } catch (error) {
      console.error('❌ Failed to setup MCP DevTools environment:', error);
      throw error;
    }
  }

  /**
   * Run comprehensive performance tests on all configured URLs
   */
  public async runPerformanceTests(): Promise<{
    results: PerformanceTestResult[];
    summary: PerformanceSummary;
  }> {
    console.log('🚀 Running MCP DevTools performance tests...');

    const results: PerformanceTestResult[] = [];

    for (const url of this.config.testUrls) {
      try {
        console.log(`\n🔍 Testing: ${url}`);

        const result = await this.testUrlPerformance(url);
        results.push(result);

        // Log individual results
        if (result.vitals) {
          console.log(`   LCP: ${result.vitals.lcp}ms (${result.vitals.lcp <= this.config.performanceThresholds.lcp ? '✅' : '❌'})`);
          console.log(`   CLS: ${result.vitals.cls.toFixed(3)} (${result.vitals.cls <= this.config.performanceThresholds.cls ? '✅' : '❌'})`);
          console.log(`   FID: ${result.vitals.fid}ms (${result.vitals.fid <= this.config.performanceThresholds.fid ? '✅' : '❌'})`);
        } else {
          console.log(`   ❌ No performance data available`);
        }

      } catch (error) {
        console.error(`❌ Failed to test ${url}:`, error);
        results.push({
          url,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
          timestamp: Date.now(),
          screenshots: [],
          networkRequests: []
        });
      }
    }

    const summary = this.generateSummary(results);

    console.log('\n📊 Performance Test Summary:');
    console.log(`   Total URLs: ${results.length}`);
    console.log(`   Passed: ${summary.passed}`);
    console.log(`   Failed: ${summary.failed}`);
    console.log(`   Success Rate: ${summary.successRate.toFixed(1)}%`);
    console.log(`   Constitution Compliant: ${summary.constitutionCompliant ? '✅' : '❌'}`);

    return { results, summary };
  }

  /**
   * Test performance for a single URL using CDP
   */
  private async testUrlPerformance(url: string): Promise<PerformanceTestResult> {
    const startTime = Date.now();

    try {
      // Start network monitoring
      await this.cdpClient.startNetworkMonitoring();

      // Create new page and navigate
      await this.cdpClient.createPage(url);

      // Wait for page stability
      await this.waitForStability();

      // Capture Core Web Vitals
      const vitals = await this.cdpClient.measureCoreWebVitals();

      // Take screenshot
      const screenshotPath = await this.cdpClient.takeScreenshot({
        format: 'png',
        fullPage: false
      });

      // Get network requests
      const networkRequests = this.cdpClient.getNetworkRequests();

      return {
        url,
        success: true,
        vitals,
        timestamp: Date.now(),
        duration: Date.now() - startTime,
        screenshots: screenshotPath ? [screenshotPath] : [],
        networkRequests
      };

    } catch (error) {
      return {
        url,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: Date.now(),
        screenshots: [],
        networkRequests: []
      };
    }
  }

  /**
   * Wait for page stability
   */
  private async waitForStability(): Promise<void> {
    // Wait for initial page load
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Additional stability check could be added here
    // For example, monitoring layout shifts, network idle, etc.
  }

  /**
   * Generate test summary
   */
  private generateSummary(results: PerformanceTestResult[]): PerformanceSummary {
    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);

    const constitutionCompliant = successful.every(result => {
      if (!result.vitals) return false;
      const { lcp, cls, fid } = result.vitals;
      return (
        lcp <= this.config.performanceThresholds.lcp &&
        cls <= this.config.performanceThresholds.cls &&
        fid <= this.config.performanceThresholds.fid
      );
    });

    return {
      total: results.length,
      passed: successful.length,
      failed: failed.length,
      successRate: (successful.length / results.length) * 100,
      constitutionCompliant,
      violations: constitutionCompliant ? [] : this.getViolations(successful)
    };
  }

  /**
   * Get performance violations
   */
  private getViolations(successful: PerformanceTestResult[]): string[] {
    const violations: string[] = [];

    for (const result of successful) {
      if (!result.vitals) continue;

      const { lcp, cls, fid } = result.vitals;

      if (lcp > this.config.performanceThresholds.lcp) {
        violations.push(`${result.url}: LCP ${lcp}ms exceeds ${this.config.performanceThresholds.lcp}ms`);
      }

      if (cls > this.config.performanceThresholds.cls) {
        violations.push(`${result.url}: CLS ${cls.toFixed(3)} exceeds ${this.config.performanceThresholds.cls}`);
      }

      if (fid > this.config.performanceThresholds.fid) {
        violations.push(`${result.url}: FID ${fid}ms exceeds ${this.config.performanceThresholds.fid}ms`);
      }
    }

    return violations;
  }

  /**
   * Cleanup resources
   */
  public async cleanup(): Promise<void> {
    console.log('🧹 Cleaning up MCP DevTools environment...');

    try {
      this.cdpClient.disconnect();
      await this.cdpServer.cleanup();
      console.log('✅ Cleanup completed');
    } catch (error) {
      console.error('❌ Cleanup failed:', error);
    }
  }

  /**
   * Validate constitution compliance
   */
  public validateConstitutionCompliance(results: PerformanceTestResult[]): {
    compliant: boolean;
    violations: string[];
  } {
    const violations = this.getViolations(results.filter(r => r.success));

    return {
      compliant: violations.length === 0,
      violations
    };
  }
}

// Support interfaces
export interface PerformanceTestResult {
  url: string;
  success: boolean;
  vitals?: CoreWebVitals;
  error?: string;
  timestamp: number;
  duration?: number;
  screenshots: string[];
  networkRequests: any[];
}

export interface PerformanceSummary {
  total: number;
  passed: number;
  failed: number;
  successRate: number;
  constitutionCompliant: boolean;
  violations: string[];
}

export default MCPPerformanceMonitor;