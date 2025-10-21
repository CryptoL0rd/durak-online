import { performanceMonitor, PerformanceMetric, PerformanceAlert } from './performance-monitor';
import { alertSystem } from './alert-system';

export class PerformanceDashboard {
  private server: any; // Express server would go here
  private io: any; // Socket.io instance would go here
  private port: number;

  constructor(port = 3001) {
    this.port = port;
  }

  start(): void {
    console.log(`📊 Starting performance dashboard on port ${this.port}`);

    // In a real implementation, you would set up an Express server with Socket.io
    // For now, we'll simulate the dashboard functionality

    this.setupWebSocketConnections();
    this.startMetricsBroadcasting();

    console.log(`✅ Performance dashboard started at http://localhost:${this.port}`);
  }

  private setupWebSocketConnections(): void {
    // Listen to performance monitor events
    performanceMonitor.on('metric', (metric: PerformanceMetric) => {
      this.broadcastToClients('metric', metric);
    });

    performanceMonitor.on('alert', (alert: PerformanceAlert) => {
      this.broadcastToClients('alert', alert);
    });

    alertSystem.on('alertProcessed', (alert: PerformanceAlert) => {
      this.broadcastToClients('alertProcessed', alert);
    });
  }

  private startMetricsBroadcasting(): void {
    // Broadcast current metrics summary every 5 seconds
    setInterval(() => {
      this.broadcastMetricsSummary();
    }, 5000);

    // Broadcast alerts summary every 10 seconds
    setInterval(() => {
      this.broadcastAlertsSummary();
    }, 10000);
  }

  private broadcastToClients(event: string, data: any): void {
    // In a real implementation, you would emit to connected Socket.io clients
    console.log(`📡 Broadcasting ${event} to dashboard clients:`, data);
  }

  private broadcastMetricsSummary(): void {
    const recentMetrics = performanceMonitor.getMetrics({
      since: new Date(Date.now() - 5 * 60 * 1000) // Last 5 minutes
    });

    const summary = this.generateMetricsSummary(recentMetrics);
    this.broadcastToClients('metricsSummary', summary);
  }

  private broadcastAlertsSummary(): void {
    const recentAlerts = performanceMonitor.getAlerts({
      since: new Date(Date.now() - 60 * 60 * 1000) // Last hour
    });

    const summary = this.generateAlertsSummary(recentAlerts);
    this.broadcastToClients('alertsSummary', summary);
  }

  private generateMetricsSummary(metrics: PerformanceMetric[]): any {
    const summary = {
      timestamp: new Date().toISOString(),
      totalMetrics: metrics.length,
      byMetric: {} as Record<string, { count: number; average: number; latest: number; trend: number }>
    };

    // Group metrics by name
    const grouped = this.groupMetricsByName(metrics);

    for (const [name, nameMetrics] of Object.entries(grouped)) {
      const values = nameMetrics.map(m => m.value);
      const average = values.reduce((sum, val) => sum + val, 0) / values.length;
      const latest = values[values.length - 1];
      const trend = this.calculateTrend(nameMetrics);

      summary.byMetric[name] = {
        count: nameMetrics.length,
        average,
        latest,
        trend
      };
    }

    return summary;
  }

  private generateAlertsSummary(alerts: PerformanceAlert[]): any {
    const summary = {
      timestamp: new Date().toISOString(),
      totalAlerts: alerts.length,
      bySeverity: {
        critical: alerts.filter(a => a.severity === 'critical').length,
        high: alerts.filter(a => a.severity === 'high').length,
        medium: alerts.filter(a => a.severity === 'medium').length,
        low: alerts.filter(a => a.severity === 'low').length
      },
      byType: {
        threshold_exceeded: alerts.filter(a => a.type === 'threshold_exceeded').length,
        performance_degradation: alerts.filter(a => a.type === 'performance_degradation').length,
        error: alerts.filter(a => a.type === 'error').length,
        improvement: alerts.filter(a => a.type === 'improvement').length
      },
      recentAlerts: alerts.slice(-10) // Last 10 alerts
    };

    return summary;
  }

  private groupMetricsByName(metrics: PerformanceMetric[]): Record<string, PerformanceMetric[]> {
    return metrics.reduce((groups, metric) => {
      if (!groups[metric.name]) {
        groups[metric.name] = [];
      }
      groups[metric.name].push(metric);
      return groups;
    }, {} as Record<string, PerformanceMetric[]>);
  }

  private calculateTrend(metrics: PerformanceMetric[]): number {
    if (metrics.length < 2) return 0;

    const values = metrics.map(m => m.value);
    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));

    const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;

    return secondAvg - firstAvg;
  }

  // Dashboard data endpoints (simulated)
  getDashboardData(): any {
    const recentMetrics = performanceMonitor.getMetrics({
      since: new Date(Date.now() - 60 * 60 * 1000) // Last hour
    });

    const recentAlerts = performanceMonitor.getAlerts({
      since: new Date(Date.now() - 60 * 60 * 1000) // Last hour
    });

    return {
      timestamp: new Date().toISOString(),
      metrics: this.generateMetricsSummary(recentMetrics),
      alerts: this.generateAlertsSummary(recentAlerts),
      system: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        version: process.version
      }
    };
  }

  getMetricsChartData(metricName: string, timeRange: number = 60 * 60 * 1000): any {
    const metrics = performanceMonitor.getMetrics({
      name: metricName,
      since: new Date(Date.now() - timeRange)
    });

    return {
      metric: metricName,
      data: metrics.map(m => ({
        timestamp: m.timestamp,
        value: m.value,
        url: m.url,
        tags: m.tags
      })),
      summary: {
        count: metrics.length,
        average: metrics.reduce((sum, m) => sum + m.value, 0) / metrics.length,
        min: Math.min(...metrics.map(m => m.value)),
        max: Math.max(...metrics.map(m => m.value)),
        trend: this.calculateTrend(metrics)
      }
    };
  }

  getAlertsChartData(timeRange: number = 24 * 60 * 60 * 1000): any {
    const alerts = performanceMonitor.getAlerts({
      since: new Date(Date.now() - timeRange)
    });

    return {
      data: alerts.map(a => ({
        timestamp: a.timestamp,
        type: a.type,
        severity: a.severity,
        metric: a.metric,
        message: a.message
      })),
      summary: this.generateAlertsSummary(alerts)
    };
  }

  // Export dashboard data for external consumption
  exportDashboardData(format: 'json' | 'html' = 'json'): string {
    const data = this.getDashboardData();

    if (format === 'html') {
      return this.generateHTMLDashboard(data);
    }

    return JSON.stringify(data, null, 2);
  }

  private generateHTMLDashboard(data: any): string {
    return `
<!DOCTYPE html>
<html>
<head>
    <title>Performance Dashboard</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; }
        .card { background: white; margin: 20px 0; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .metric-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; }
        .metric { text-align: center; padding: 15px; background: #f8f9fa; border-radius: 8px; }
        .metric-value { font-size: 24px; font-weight: bold; }
        .metric-label { color: #666; margin-top: 5px; }
        .severity-critical { color: #dc3545; }
        .severity-high { color: #fd7e14; }
        .severity-medium { color: #ffc107; }
        .severity-low { color: #28a745; }
        .alert-item { padding: 10px; margin: 5px 0; border-left: 4px solid; border-radius: 4px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background-color: #f8f9fa; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🚀 Performance Dashboard</h1>
        <p>Last updated: ${new Date().toLocaleString()}</p>

        <div class="card">
            <h2>📊 Key Metrics</h2>
            <div class="metric-grid">
                ${Object.entries(data.metrics.byMetric).map(([name, metric]: [string, any]) => `
                    <div class="metric">
                        <div class="metric-value">${metric.latest?.toFixed(2) || 'N/A'}</div>
                        <div class="metric-label">${name}</div>
                        <div style="font-size: 12px; color: ${metric.trend > 0 ? '#dc3545' : '#28a745'};">
                            ${metric.trend > 0 ? '↗' : '↘'} ${Math.abs(metric.trend).toFixed(2)}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>

        <div class="card">
            <h2>🚨 Recent Alerts</h2>
            <table>
                <thead>
                    <tr>
                        <th>Time</th>
                        <th>Severity</th>
                        <th>Metric</th>
                        <th>Message</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.alerts.recentAlerts.map((alert: PerformanceAlert) => `
                        <tr class="alert-item">
                            <td>${new Date(alert.timestamp).toLocaleTimeString()}</td>
                            <td><span class="severity-${alert.severity}">${alert.severity}</span></td>
                            <td>${alert.metric}</td>
                            <td>${alert.message}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>

        <div class="card">
            <h2>📈 Alert Summary (Last Hour)</h2>
            <div class="metric-grid">
                <div class="metric">
                    <div class="metric-value severity-critical">${data.alerts.bySeverity.critical}</div>
                    <div class="metric-label">Critical</div>
                </div>
                <div class="metric">
                    <div class="metric-value severity-high">${data.alerts.bySeverity.high}</div>
                    <div class="metric-label">High</div>
                </div>
                <div class="metric">
                    <div class="metric-value severity-medium">${data.alerts.bySeverity.medium}</div>
                    <div class="metric-label">Medium</div>
                </div>
                <div class="metric">
                    <div class="metric-value severity-low">${data.alerts.bySeverity.low}</div>
                    <div class="metric-label">Low</div>
                </div>
            </div>
        </div>
    </div>
</body>
</html>`;
  }
}

// Global dashboard instance
export const performanceDashboard = new PerformanceDashboard();