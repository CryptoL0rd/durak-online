import { EventEmitter } from 'events';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

export interface PerformanceAlert {
  id: string;
  type: 'threshold_exceeded' | 'performance_degradation' | 'error' | 'improvement';
  metric: string;
  value: number;
  threshold: number;
  url?: string;
  timestamp: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: string;
  url?: string;
  tags?: Record<string, string>;
}

export class PerformanceMonitor extends EventEmitter {
  private metrics: PerformanceMetric[] = [];
  private alerts: PerformanceAlert[] = [];
  private monitoringActive = false;
  private alertCallbacks: Array<(alert: PerformanceAlert) => void> = [];
  private outputDir: string;

  constructor(outputDir = './performance-reports') {
    super();
    this.outputDir = outputDir;

    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true });
    }
  }

  startMonitoring(): void {
    if (this.monitoringActive) {
      console.warn('⚠️ Performance monitoring is already active');
      return;
    }

    this.monitoringActive = true;
    console.log('🚀 Performance monitoring started');

    // Set up periodic metric collection
    setInterval(() => {
      this.collectSystemMetrics();
    }, 5000); // Collect every 5 seconds
  }

  stopMonitoring(): void {
    if (!this.monitoringActive) {
      console.warn('⚠️ Performance monitoring is not active');
      return;
    }

    this.monitoringActive = false;
    console.log('⏹️ Performance monitoring stopped');

    // Generate final report
    this.generateReport();
  }

  recordMetric(metric: Omit<PerformanceMetric, 'timestamp'>): void {
    const fullMetric: PerformanceMetric = {
      ...metric,
      timestamp: new Date().toISOString()
    };

    this.metrics.push(fullMetric);
    this.analyzeMetric(fullMetric);

    console.log(`📊 Recorded metric: ${metric.name} = ${metric.value}`);

    // Emit metric event
    this.emit('metric', fullMetric);
  }

  private collectSystemMetrics(): void {
    // In a real implementation, you would collect actual system metrics
    // For now, we'll simulate some basic metrics
    this.recordMetric({
      name: 'memory_usage',
      value: Math.random() * 100,
      tags: { unit: 'percent' }
    });

    this.recordMetric({
      name: 'cpu_usage',
      value: Math.random() * 100,
      tags: { unit: 'percent' }
    });

    this.recordMetric({
      name: 'active_connections',
      value: Math.floor(Math.random() * 100),
      tags: { unit: 'count' }
    });
  }

  private analyzeMetric(metric: PerformanceMetric): void {
    const thresholds = this.getThresholds();

    for (const [metricName, threshold] of Object.entries(thresholds)) {
      if (metric.name === metricName && metric.value > threshold.value) {
        this.triggerAlert({
          type: 'threshold_exceeded',
          metric: metricName,
          value: metric.value,
          threshold: threshold.value,
          message: `${metricName} exceeded threshold: ${metric.value} > ${threshold.value}`,
          severity: threshold.severity
        });
      }
    }

    // Check for performance degradation trends
    this.detectPerformanceDegradation(metric);
  }

  private getThresholds(): Record<string, { value: number; severity: PerformanceAlert['severity'] }> {
    return {
      'lcp': { value: 2500, severity: 'high' as const },
      'cls': { value: 0.1, severity: 'high' as const },
      'fid': { value: 100, severity: 'medium' as const },
      'memory_usage': { value: 80, severity: 'medium' as const },
      'cpu_usage': { value: 70, severity: 'medium' as const },
      'load_time': { value: 3000, severity: 'high' as const },
      'bundle_size': { value: 500000, severity: 'medium' as const }
    };
  }

  private detectPerformanceDegradation(metric: PerformanceMetric): void {
    // Look for trends in the last 10 metrics of the same name
    const recentMetrics = this.metrics
      .filter(m => m.name === metric.name)
      .slice(-10);

    if (recentMetrics.length >= 5) {
      const average = recentMetrics.reduce((sum, m) => sum + m.value, 0) / recentMetrics.length;
      const trend = this.calculateTrend(recentMetrics);

      if (trend > 0.1 && average > this.getThresholds()[metric.name]?.value * 0.8) {
        this.triggerAlert({
          type: 'performance_degradation',
          metric: metric.name,
          value: average,
          threshold: this.getThresholds()[metric.name]?.value || 0,
          message: `${metric.name} showing degradation trend: ${trend.toFixed(3)}`,
          severity: 'medium'
        });
      }
    }
  }

  private calculateTrend(metrics: PerformanceMetric[]): number {
    if (metrics.length < 2) return 0;

    let trend = 0;
    for (let i = 1; i < metrics.length; i++) {
      trend += metrics[i].value - metrics[i - 1].value;
    }

    return trend / (metrics.length - 1);
  }

  private triggerAlert(alertData: Omit<PerformanceAlert, 'id' | 'timestamp'>): void {
    const alert: PerformanceAlert = {
      ...alertData,
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString()
    };

    this.alerts.push(alert);

    console.log(`🚨 Performance Alert [${alert.severity.toUpperCase()}]: ${alert.message}`);

    // Emit alert event
    this.emit('alert', alert);

    // Call registered alert callbacks
    this.alertCallbacks.forEach(callback => {
      try {
        callback(alert);
      } catch (error) {
        console.error('❌ Alert callback failed:', error);
      }
    });

    // Generate immediate alert file for critical alerts
    if (alert.severity === 'critical' || alert.severity === 'high') {
      this.generateImmediateAlertReport(alert);
    }
  }

  onAlert(callback: (alert: PerformanceAlert) => void): void {
    this.alertCallbacks.push(callback);
  }

  getMetrics(filter?: { name?: string; since?: Date; url?: string }): PerformanceMetric[] {
    let filtered = this.metrics;

    if (filter?.name) {
      filtered = filtered.filter(m => m.name === filter.name);
    }

    if (filter?.since) {
      filtered = filtered.filter(m => new Date(m.timestamp) >= filter.since!);
    }

    if (filter?.url) {
      filtered = filtered.filter(m => m.url === filter.url);
    }

    return filtered;
  }

  getAlerts(filter?: { type?: PerformanceAlert['type']; severity?: PerformanceAlert['severity']; since?: Date }): PerformanceAlert[] {
    let filtered = this.alerts;

    if (filter?.type) {
      filtered = filtered.filter(a => a.type === filter.type);
    }

    if (filter?.severity) {
      filtered = filtered.filter(a => a.severity === filter.severity);
    }

    if (filter?.since) {
      filtered = filtered.filter(a => new Date(a.timestamp) >= filter.since!);
    }

    return filtered;
  }

  private generateReport(): void {
    const reportPath = join(this.outputDir, `performance-report-${new Date().toISOString().split('T')[0]}.json`);

    const report = {
      generated: new Date().toISOString(),
      summary: {
        totalMetrics: this.metrics.length,
        totalAlerts: this.alerts.length,
        monitoringDuration: this.getMonitoringDuration(),
        criticalAlerts: this.alerts.filter(a => a.severity === 'critical').length,
        highAlerts: this.alerts.filter(a => a.severity === 'high').length,
        mediumAlerts: this.alerts.filter(a => a.severity === 'medium').length,
        lowAlerts: this.alerts.filter(a => a.severity === 'low').length
      },
      metrics: this.metrics.slice(-1000), // Last 1000 metrics
      alerts: this.alerts.slice(-100), // Last 100 alerts
      trends: this.calculateTrends()
    };

    writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`📄 Performance report generated: ${reportPath}`);
  }

  private generateImmediateAlertReport(alert: PerformanceAlert): void {
    const alertPath = join(this.outputDir, `alert-${alert.id}.json`);
    writeFileSync(alertPath, JSON.stringify(alert, null, 2));
    console.log(`🚨 Critical alert report: ${alertPath}`);
  }

  private getMonitoringDuration(): number {
    // In a real implementation, you would track actual start time
    return this.metrics.length * 5; // Approximate duration in seconds
  }

  private calculateTrends(): Record<string, { trend: number; average: number; count: number }> {
    const trends: Record<string, { trend: number; average: number; count: number }> = {};

    const metricNames = [...new Set(this.metrics.map(m => m.name))];

    for (const name of metricNames) {
      const nameMetrics = this.metrics.filter(m => m.name === name).slice(-20);
      if (nameMetrics.length >= 5) {
        const values = nameMetrics.map(m => m.value);
        const average = values.reduce((sum, val) => sum + val, 0) / values.length;
        const trend = this.calculateTrend(nameMetrics);

        trends[name] = {
          trend,
          average,
          count: nameMetrics.length
        };
      }
    }

    return trends;
  }

  // Performance assertion helpers
  async assertPerformanceThreshold(metricName: string, expectedValue: number, operator: 'lessThan' | 'greaterThan' | 'equal' = 'lessThan'): Promise<void> {
    const recentMetrics = this.getMetrics({ name: metricName }).slice(-5);

    if (recentMetrics.length === 0) {
      throw new Error(`No metrics found for ${metricName}`);
    }

    const averageValue = recentMetrics.reduce((sum, m) => sum + m.value, 0) / recentMetrics.length;

    let assertionPassed = false;
    switch (operator) {
      case 'lessThan':
        assertionPassed = averageValue < expectedValue;
        break;
      case 'greaterThan':
        assertionPassed = averageValue > expectedValue;
        break;
      case 'equal':
        assertionPassed = Math.abs(averageValue - expectedValue) < 0.1;
        break;
    }

    if (!assertionPassed) {
      throw new Error(`Performance assertion failed: ${metricName} ${averageValue} is not ${operator} ${expectedValue}`);
    }
  }
}

// Global performance monitor instance
export const performanceMonitor = new PerformanceMonitor();