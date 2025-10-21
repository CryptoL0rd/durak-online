import { EventEmitter } from 'events';
import { writeFileSync, appendFileSync } from 'fs';
import { join } from 'path';
import { performanceMonitor, PerformanceAlert } from './performance-monitor';

export interface AlertConfig {
  enabled: boolean;
  threshold: number;
  channels: AlertChannel[];
  cooldown?: number; // Minutes to wait before sending another alert for the same metric
}

export interface AlertChannel {
  type: 'console' | 'file' | 'webhook' | 'email';
  config: {
    // Console: no config needed
    // File: { path: string }
    // Webhook: { url: string, method?: string, headers?: Record<string, string> }
    // Email: { to: string, from: string, smtp?: { host: string, port: number, secure: boolean } }
    [key: string]: any;
  };
}

export class AlertSystem extends EventEmitter {
  private alertHistory: Map<string, number> = new Map(); // Track last alert time per metric
  private config: Map<string, AlertConfig> = new Map();
  private outputDir: string;

  constructor(outputDir = './performance-reports') {
    super();
    this.outputDir = outputDir;

    // Set up default alert configurations
    this.setupDefaultConfigs();

    // Listen to performance monitor alerts
    performanceMonitor.on('alert', (alert: PerformanceAlert) => {
      this.processAlert(alert);
    });
  }

  private setupDefaultConfigs(): void {
    // Critical alerts for Core Web Vitals
    this.config.set('lcp', {
      enabled: true,
      threshold: 2500,
      channels: [
        { type: 'console', config: {} },
        { type: 'file', config: { path: 'critical-lcp-alerts.log' } }
      ],
      cooldown: 5
    });

    this.config.set('cls', {
      enabled: true,
      threshold: 0.1,
      channels: [
        { type: 'console', config: {} },
        { type: 'file', config: { path: 'critical-cls-alerts.log' } }
      ],
      cooldown: 5
    });

    // High severity alerts
    this.config.set('memory_usage', {
      enabled: true,
      threshold: 80,
      channels: [
        { type: 'console', config: {} },
        { type: 'file', config: { path: 'high-memory-alerts.log' } }
      ],
      cooldown: 10
    });

    // Medium severity alerts
    this.config.set('cpu_usage', {
      enabled: true,
      threshold: 70,
      channels: [
        { type: 'console', config: {} }
      ],
      cooldown: 15
    });
  }

  private processAlert(alert: PerformanceAlert): void {
    const metricConfig = this.config.get(alert.metric);

    if (!metricConfig?.enabled) {
      return;
    }

    // Check cooldown period
    if (this.shouldApplyCooldown(alert.metric, metricConfig.cooldown || 0)) {
      console.log(`⏰ Alert cooldown active for ${alert.metric}, skipping`);
      return;
    }

    // Update alert history
    this.alertHistory.set(alert.metric, Date.now());

    // Send alert through configured channels
    for (const channel of metricConfig.channels) {
      this.sendAlert(alert, channel);
    }

    // Emit alert processed event
    this.emit('alertProcessed', alert);
  }

  private shouldApplyCooldown(metric: string, cooldownMinutes: number): boolean {
    if (cooldownMinutes === 0) return false;

    const lastAlert = this.alertHistory.get(metric);
    if (!lastAlert) return false;

    const cooldownMs = cooldownMinutes * 60 * 1000;
    return (Date.now() - lastAlert) < cooldownMs;
  }

  private sendAlert(alert: PerformanceAlert, channel: AlertChannel): void {
    try {
      switch (channel.type) {
        case 'console':
          this.sendConsoleAlert(alert);
          break;
        case 'file':
          this.sendFileAlert(alert, channel.config.path);
          break;
        case 'webhook':
          this.sendWebhookAlert(alert, channel.config);
          break;
        case 'email':
          this.sendEmailAlert(alert, channel.config);
          break;
        default:
          console.warn(`⚠️ Unknown alert channel type: ${channel.type}`);
      }
    } catch (error) {
      console.error(`❌ Failed to send alert via ${channel.type}:`, error);
    }
  }

  private sendConsoleAlert(alert: PerformanceAlert): void {
    const timestamp = new Date(alert.timestamp).toLocaleString();
    const icon = this.getAlertIcon(alert.severity);
    const colorCode = this.getColorCode(alert.severity);

    console.log(`${colorCode}${icon} [${alert.severity.toUpperCase()}] ${alert.message}${this.getResetCode()}`);
    console.log(`   Metric: ${alert.metric} | Value: ${alert.value} | Threshold: ${alert.threshold}`);
    console.log(`   Time: ${timestamp}`);
    console.log(`   Alert ID: ${alert.id}`);
  }

  private sendFileAlert(alert: PerformanceAlert, filePath: string): void {
    const logPath = join(this.outputDir, filePath);
    const logEntry = JSON.stringify({
      ...alert,
      loggedAt: new Date().toISOString()
    }) + '\n';

    appendFileSync(logPath, logEntry);
  }

  private async sendWebhookAlert(alert: PerformanceAlert, config: any): Promise<void> {
    // In a real implementation, you would use a library like axios to send HTTP requests
    const payload = {
      alert,
      webhook: {
        event: 'performance_alert',
        timestamp: new Date().toISOString()
      }
    };

    console.log(`📡 Webhook alert would be sent to: ${config.url}`);
    console.log(`   Payload:`, JSON.stringify(payload, null, 2));

    // Example implementation:
    // const response = await axios.post(config.url, payload, {
    //   headers: config.headers || {},
    //   method: config.method || 'POST'
    // });
  }

  private async sendEmailAlert(alert: PerformanceAlert, config: any): Promise<void> {
    // In a real implementation, you would use a library like nodemailer
    const emailData = {
      to: config.to,
      from: config.from,
      subject: `🚨 Performance Alert: ${alert.metric} ${alert.severity.toUpperCase()}`,
      text: `
Performance Alert Details:
- Metric: ${alert.metric}
- Value: ${alert.value}
- Threshold: ${alert.threshold}
- Severity: ${alert.severity}
- Message: ${alert.message}
- Time: ${new Date(alert.timestamp).toLocaleString()}
- Alert ID: ${alert.id}
      `.trim()
    };

    console.log(`📧 Email alert would be sent to: ${config.to}`);
    console.log(`   Subject: ${emailData.subject}`);

    // Example implementation:
    // const transporter = nodemailer.createTransporter(config.smtp);
    // await transporter.sendMail(emailData);
  }

  private getAlertIcon(severity: PerformanceAlert['severity']): string {
    switch (severity) {
      case 'critical': return '🚨';
      case 'high': return '⚠️';
      case 'medium': return '⚡';
      case 'low': return 'ℹ️';
      default: return '📊';
    }
  }

  private getColorCode(severity: PerformanceAlert['severity']): string {
    switch (severity) {
      case 'critical': return '\x1b[31m'; // Red
      case 'high': return '\x1b[33m'; // Yellow
      case 'medium': return '\x1b[36m'; // Cyan
      case 'low': return '\x1b[37m'; // White
      default: return '\x1b[0m'; // Reset
    }
  }

  private getResetCode(): string {
    return '\x1b[0m';
  }

  // Configuration methods
  configureAlert(metric: string, config: Partial<AlertConfig>): void {
    const existing = this.config.get(metric) || { enabled: true, threshold: 0, channels: [] };
    this.config.set(metric, { ...existing, ...config });
  }

  addAlertChannel(metric: string, channel: AlertChannel): void {
    const existing = this.config.get(metric);
    if (existing) {
      existing.channels.push(channel);
      this.config.set(metric, existing);
    }
  }

  removeAlertChannel(metric: string, channelType: string): void {
    const existing = this.config.get(metric);
    if (existing) {
      existing.channels = existing.channels.filter(c => c.type !== channelType);
      this.config.set(metric, existing);
    }
  }

  getAlertHistory(): PerformanceAlert[] {
    return Array.from(this.alertHistory.entries()).map(([metric, timestamp]) => ({
      id: `history_${metric}_${timestamp}`,
      type: 'threshold_exceeded' as const,
      metric,
      value: 0,
      threshold: 0,
      timestamp: new Date(timestamp).toISOString(),
      message: `Alert sent for ${metric}`,
      severity: 'low' as const
    }));
  }

  generateAlertSummary(): any {
    const recentAlerts = performanceMonitor.getAlerts({
      since: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
    });

    const summary = {
      generated: new Date().toISOString(),
      period: 'Last 24 hours',
      totalAlerts: recentAlerts.length,
      bySeverity: {
        critical: recentAlerts.filter(a => a.severity === 'critical').length,
        high: recentAlerts.filter(a => a.severity === 'high').length,
        medium: recentAlerts.filter(a => a.severity === 'medium').length,
        low: recentAlerts.filter(a => a.severity === 'low').length
      },
      byType: {
        threshold_exceeded: recentAlerts.filter(a => a.type === 'threshold_exceeded').length,
        performance_degradation: recentAlerts.filter(a => a.type === 'performance_degradation').length,
        error: recentAlerts.filter(a => a.type === 'error').length,
        improvement: recentAlerts.filter(a => a.type === 'improvement').length
      },
      recentAlerts: recentAlerts.slice(-10) // Last 10 alerts
    };

    return summary;
  }
}

// Global alert system instance
export const alertSystem = new AlertSystem();