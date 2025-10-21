import { execSync } from 'child_process';
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

export interface LighthouseResults {
  url: string;
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
  lcp?: number;
  cls?: number;
  fid?: number;
  timestamp: string;
  errors: string[];
}

export class LighthouseIntegration {
  private baseUrl: string;
  private outputDir: string;

  constructor(baseUrl = 'http://localhost:5173', outputDir = './lighthouse-ci-reports') {
    this.baseUrl = baseUrl;
    this.outputDir = outputDir;

    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true });
    }
  }

  async runLighthouseAudit(urls: string[] = []): Promise<LighthouseResults[]> {
    console.log('🏮 Starting Lighthouse CI audit...');

    const defaultUrls = [
      `${this.baseUrl}`,
      `${this.baseUrl}/lobby-discovery`,
      `${this.baseUrl}/create-lobby`,
      `${this.baseUrl}/profile-settings`
    ];

    const urlsToTest = urls.length > 0 ? urls : defaultUrls;
    const results: LighthouseResults[] = [];

    for (const url of urlsToTest) {
      try {
        console.log(`🔍 Auditing: ${url}`);

        const result = await this.runLighthouseForUrl(url);
        results.push(result);

        console.log(`✅ Completed audit for: ${url}`);
        console.log(`   Performance: ${result.performance}, LCP: ${result.lcp}ms, CLS: ${result.cls}`);

      } catch (error) {
        console.error(`❌ Failed to audit ${url}:`, error);
        results.push({
          url,
          performance: 0,
          accessibility: 0,
          bestPractices: 0,
          seo: 0,
          timestamp: new Date().toISOString(),
          errors: [error instanceof Error ? error.message : String(error)]
        });
      }
    }

    // Generate summary report
    this.generateSummaryReport(results);

    return results;
  }

  private async runLighthouseForUrl(url: string): Promise<LighthouseResults> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const outputPath = join(this.outputDir, `lighthouse-${timestamp}.json`);

    try {
      // Run Lighthouse CLI with JSON output
      execSync(
        `npx lighthouse ${url} \\
          --output=json \\
          --output-path=${outputPath} \\
          --chrome-flags="--headless --no-sandbox --disable-gpu" \\
          --only-categories=performance,accessibility,best-practices,seo \\
          --quiet`,
        { stdio: 'pipe' }
      );

      // Read and parse results
      const report = JSON.parse(readFileSync(outputPath, 'utf-8'));

      return {
        url,
        performance: report.categories.performance.score,
        accessibility: report.categories.accessibility.score,
        bestPractices: report.categories['best-practices'].score,
        seo: report.categories.seo.score,
        lcp: this.extractNumericValue(report.audits['largest-contentful-paint'].displayValue),
        cls: this.extractNumericValue(report.audits['cumulative-layout-shift'].displayValue),
        fid: this.extractNumericValue(report.audits['max-potential-fid'].displayValue),
        timestamp: new Date().toISOString(),
        errors: []
      };

    } catch (error) {
      throw new Error(`Lighthouse audit failed for ${url}: ${error}`);
    }
  }

  private extractNumericValue(displayValue: string): number | undefined {
    if (!displayValue) return undefined;

    // Extract number from display value like "2.5 s" or "0.05"
    const match = displayValue.match(/[\d.]+/);
    return match ? parseFloat(match[0]) : undefined;
  }

  private generateSummaryReport(results: LighthouseResults[]): void {
    const summaryPath = join(this.outputDir, 'lighthouse-summary.json');
    const htmlPath = join(this.outputDir, 'lighthouse-summary.html');

    // Calculate averages
    const validResults = results.filter(r => r.errors.length === 0);
    const averages = {
      performance: validResults.reduce((sum, r) => sum + r.performance, 0) / validResults.length,
      accessibility: validResults.reduce((sum, r) => sum + r.accessibility, 0) / validResults.length,
      bestPractices: validResults.reduce((sum, r) => sum + r.bestPractices, 0) / validResults.length,
      seo: validResults.reduce((sum, r) => sum + r.seo, 0) / validResults.length,
      lcp: validResults.reduce((sum, r) => sum + (r.lcp || 0), 0) / validResults.length,
      cls: validResults.reduce((sum, r) => sum + (r.cls || 0), 0) / validResults.length,
      fid: validResults.reduce((sum, r) => sum + (r.fid || 0), 0) / validResults.length,
    };

    // Generate JSON summary
    const summary = {
      generated: new Date().toISOString(),
      constitution: {
        lcpThreshold: 2500,
        clsThreshold: 0.1,
        lcpCompliant: averages.lcp <= 2.5,
        clsCompliant: averages.cls <= 0.1,
      },
      averages,
      results,
      summary: {
        totalUrls: results.length,
        successfulAudits: validResults.length,
        failedAudits: results.length - validResults.length,
        compliance: averages.lcp <= 2.5 && averages.cls <= 0.1 ? 'PASS' : 'FAIL'
      }
    };

    writeFileSync(summaryPath, JSON.stringify(summary, null, 2));

    // Generate HTML summary
    const html = this.generateHTMLSummary(summary);
    writeFileSync(htmlPath, html);

    console.log(`📊 Lighthouse Summary Generated:`);
    console.log(`   📄 JSON: ${summaryPath}`);
    console.log(`   🌐 HTML: ${htmlPath}`);
    console.log(`   📊 Compliance: ${summary.summary.compliance}`);
  }

  private generateHTMLSummary(summary: any): string {
    return `
<!DOCTYPE html>
<html>
<head>
    <title>Lighthouse Performance Report</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 20px; }
        .header { background: #f5f5f5; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .metric { display: inline-block; margin: 10px; padding: 15px; background: #fff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .score { font-size: 24px; font-weight: bold; }
        .good { color: #28a745; }
        .warning { color: #ffc107; }
        .danger { color: #dc3545; }
        .url-result { margin: 10px 0; padding: 10px; border-left: 4px solid #007bff; background: #f8f9fa; }
        .error { border-left-color: #dc3545; background: #fff5f5; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🚀 Lighthouse Performance Report</h1>
        <p>Generated: ${summary.generated}</p>
        <p>Constitution Compliance: <span class="score ${summary.summary.compliance === 'PASS' ? 'good' : 'danger'}">${summary.summary.compliance}</span></p>
    </div>

    <h2>📊 Performance Averages</h2>
    <div class="metric">
        <div class="score ${summary.averages.performance >= 0.9 ? 'good' : summary.averages.performance >= 0.7 ? 'warning' : 'danger'}">
            ${(summary.averages.performance * 100).toFixed(0)}%
        </div>
        <div>Performance</div>
    </div>

    <div class="metric">
        <div class="score ${summary.averages.lcp <= 2.5 ? 'good' : 'danger'}">
            ${summary.averages.lcp.toFixed(1)}ms
        </div>
        <div>LCP (Target: ≤ 2.5s)</div>
    </div>

    <div class="metric">
        <div class="score ${summary.averages.cls <= 0.1 ? 'good' : 'danger'}">
            ${summary.averages.cls.toFixed(3)}
        </div>
        <div>CLS (Target: ≤ 0.1)</div>
    </div>

    <h2>📋 Individual Results</h2>
    ${summary.results.map((result: LighthouseResults) => `
        <div class="url-result ${result.errors.length > 0 ? 'error' : ''}">
            <h3>${result.url}</h3>
            ${result.errors.length > 0 ? `
                <p style="color: #dc3545;">❌ Audit Failed: ${result.errors.join(', ')}</p>
            ` : `
                <p>Performance: ${(result.performance * 100).toFixed(0)}%,
                   LCP: ${result.lcp}ms,
                   CLS: ${result.cls}</p>
            `}
        </div>
    `).join('')}

    <h2>📈 Constitution Requirements</h2>
    <ul>
        <li>Largest Contentful Paint (LCP): ≤ 2.5s
            <span class="${summary.constitution.lcpCompliant ? 'good' : 'danger'}">
                ${summary.constitution.lcpCompliant ? '✅ PASS' : '❌ FAIL'}
            </span>
        </li>
        <li>Cumulative Layout Shift (CLS): ≤ 0.1
            <span class="${summary.constitution.clsCompliant ? 'good' : 'danger'}">
                ${summary.constitution.clsCompliant ? '✅ PASS' : '❌ FAIL'}
            </span>
        </li>
    </ul>
</body>
</html>`;
  }

  validateConstitutionCompliance(results: LighthouseResults[]): { compliant: boolean; violations: string[] } {
    const violations: string[] = [];

    for (const result of results) {
      if (result.errors.length > 0) {
        violations.push(`${result.url}: Audit failed - ${result.errors.join(', ')}`);
        continue;
      }

      if ((result.lcp || 0) > 2500) {
        violations.push(`${result.url}: LCP ${result.lcp}ms exceeds 2500ms threshold`);
      }

      if ((result.cls || 0) > 0.1) {
        violations.push(`${result.url}: CLS ${result.cls} exceeds 0.1 threshold`);
      }
    }

    return {
      compliant: violations.length === 0,
      violations
    };
  }
}

// CLI integration function
export async function runLighthouseCI(): Promise<void> {
  const integration = new LighthouseIntegration();

  try {
    const results = await integration.runLighthouseAudit();
    const compliance = integration.validateConstitutionCompliance(results);

    if (!compliance.compliant) {
      console.error('❌ Constitution compliance violations found:');
      compliance.violations.forEach(violation => console.error(`   ${violation}`));
      process.exit(1);
    } else {
      console.log('✅ All performance audits passed constitution requirements');
    }
  } catch (error) {
    console.error('❌ Lighthouse CI failed:', error);
    process.exit(1);
  }
}