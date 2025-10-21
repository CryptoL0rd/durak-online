/**
 * Chrome DevTools Protocol Client for MCP Integration
 * Provides low-level browser automation capabilities through CDP
 */

import { CoreWebVitals } from './performance.js';

export interface CDPClientConfig {
  host?: string;
  port?: number;
  secure?: boolean;
  timeout?: number;
}

export interface PageInfo {
  id: string;
  url: string;
  title: string;
  viewport: { width: number; height: number };
}

export interface ScreenshotOptions {
  format?: 'png' | 'jpeg' | 'webp';
  quality?: number;
  fullPage?: boolean;
  clip?: { x: number; y: number; width: number; height: number };
}

export class CDPClient {
  private static instance: CDPClient;
  private config: CDPClientConfig;
  private ws: WebSocket | null = null;
  private commandId: number = 1;
  private pendingCommands: Map<number, { resolve: Function; reject: Function }> = new Map();
  private currentPageId: string | null = null;
  private networkRequests: NetworkRequest[] = [];

  private constructor(config: CDPClientConfig = {}) {
    this.config = {
      host: 'localhost',
      port: 9222,
      secure: false,
      timeout: 30000,
      ...config
    };
  }

  public static getInstance(config?: CDPClientConfig): CDPClient {
    if (!CDPClient.instance) {
      CDPClient.instance = new CDPClient(config);
    }
    return CDPClient.instance;
  }

  /**
   * Connect to Chrome DevTools Protocol
   */
  public async connect(): Promise<void> {
    const protocol = this.config.secure ? 'wss' : 'ws';
    const url = `${protocol}://${this.config.host}:${this.config.port}/devtools/browser`;

    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(url);

        this.ws.onopen = () => {
          console.log('🔗 Connected to Chrome DevTools Protocol');
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(JSON.parse(event.data));
        };

        this.ws.onerror = (error) => {
          console.error('❌ CDP WebSocket error:', error);
          reject(new Error(`CDP connection failed: ${error}`));
        };

        this.ws.onclose = () => {
          console.log('🔌 CDP connection closed');
        };

      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Disconnect from Chrome DevTools Protocol
   */
  public disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.pendingCommands.clear();
  }

  /**
   * Create a new page/tab
   */
  public async createPage(url?: string): Promise<string> {
    const result = await this.sendCommand('Target.createTarget', {
      url: url || 'about:blank'
    });

    const pageId = result.targetId;
    this.currentPageId = pageId;

    if (url && url !== 'about:blank') {
      await this.navigateTo(url);
    }

    return pageId;
  }

  /**
   * Navigate to a URL in the current page
   */
  public async navigateTo(url: string): Promise<void> {
    if (!this.currentPageId) {
      throw new Error('No active page');
    }

    await this.sendCommand('Page.navigate', {
      url,
      transitionType: 'typed'
    });

    // Wait for page load
    await this.waitForLoadEvent();
  }

  /**
   * Wait for page load event
   */
  private async waitForLoadEvent(): Promise<void> {
    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        console.warn('⚠️ Page load timeout, continuing...');
        resolve();
      }, 10000);

      // Listen for load event
      this.once('Page.loadEventFired', () => {
        clearTimeout(timeout);
        resolve();
      });
    });
  }

  /**
   * Wait for element to be visible
   */
  public async waitForElement(selector: string, timeout: number = 5000): Promise<void> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      try {
        await this.sendCommand('Runtime.evaluate', {
          expression: `document.querySelector('${selector}') !== null`
        });
        return;
      } catch (error) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    throw new Error(`Element not found: ${selector}`);
  }

  /**
   * Click an element
   */
  public async clickElement(selector: string): Promise<void> {
    const elementInfo = await this.findElementInternal(selector);

    await this.sendCommand('Runtime.callFunctionOn', {
      objectId: elementInfo.objectId,
      functionDeclaration: 'function() { this.click(); }'
    });
  }

  /**
   * Type text into an element
   */
  public async typeText(selector: string, text: string): Promise<void> {
    const elementInfo = await this.findElementInternal(selector);

    // Focus the element first
    await this.sendCommand('Runtime.callFunctionOn', {
      objectId: elementInfo.objectId,
      functionDeclaration: 'function() { this.focus(); }'
    });

    // Type the text
    for (const char of text) {
      await this.sendCommand('Input.dispatchKeyEvent', {
        type: 'keyDown',
        text: char
      });
    }
  }

  /**
   * Take a screenshot
   */
  public async takeScreenshot(options: ScreenshotOptions = {}): Promise<string> {
    if (!this.currentPageId) {
      throw new Error('No active page');
    }

    const { format = 'png', quality = 90, fullPage = false } = options;

    const result = await this.sendCommand('Page.captureScreenshot', {
      format,
      quality: format !== 'png' ? quality : undefined,
      captureBeyondViewport: fullPage,
      fromSurface: true
    });

    // Convert base64 to buffer and save to file
    const buffer = Buffer.from(result.data, 'base64');
    const filename = `screenshot-${Date.now()}.${format}`;
    const filepath = `/tmp/${filename}`;

    require('fs').writeFileSync(filepath, buffer);

    return filepath;
  }

  /**
   * Start monitoring network requests
   */
  public async startNetworkMonitoring(): Promise<void> {
    this.networkRequests = [];

    // Enable network domain
    await this.sendCommand('Network.enable');

    // Listen for network events
    this.on('Network.requestWillBeSent', (params: any) => {
      this.networkRequests.push({
        url: params.request.url,
        method: params.request.method,
        status: 0,
        responseSize: 0,
        duration: 0,
        timestamp: Date.now()
      });
    });

    this.on('Network.responseReceived', (params: any) => {
      const request = this.networkRequests.find(r => r.url === params.requestId);
      if (request) {
        request.status = params.response.status;
      }
    });

    this.on('Network.loadingFinished', (params: any) => {
      const request = this.networkRequests.find(r => r.url === params.requestId);
      if (request) {
        request.responseSize = params.encodedDataLength || 0;
      }
    });
  }

  /**
   * Get captured network requests
   */
  public getNetworkRequests(): NetworkRequest[] {
    return [...this.networkRequests];
  }

  /**
   * Send CDP command (public method for external use)
   */
  public async sendCDPCommand(method: string, params: any = {}): Promise<any> {
    return this.sendCommand(method, params);
  }

  /**
   * Measure Core Web Vitals
   */
  public async measureCoreWebVitals(): Promise<CoreWebVitals> {
    const vitals: CoreWebVitals = {
      lcp: 0,
      cls: 0,
      fid: 0,
      fcp: 0,
      ttfb: 0
    };

    // Measure LCP
    try {
      const lcpResult = await this.sendCommand('Runtime.evaluate', {
        expression: `
          new Promise((resolve) => {
            new PerformanceObserver((list) => {
              const entries = list.getEntries();
              resolve(entries[entries.length - 1].startTime);
            }).observe({ entryTypes: ['largest-contentful-paint'] });
          })
        `,
        awaitPromise: true
      });
      vitals.lcp = lcpResult.result.value;
    } catch (error) {
      console.warn('Failed to measure LCP:', error);
    }

    // Measure FCP
    try {
      const fcpResult = await this.sendCommand('Runtime.evaluate', {
        expression: `
          performance.getEntriesByType('paint').find(e => e.name === 'first-contentful-paint')?.startTime || 0
        `
      });
      vitals.fcp = fcpResult.result.value;
    } catch (error) {
      console.warn('Failed to measure FCP:', error);
    }

    // Measure CLS
    try {
      const clsResult = await this.sendCommand('Runtime.evaluate', {
        expression: `
          new Promise((resolve) => {
            let clsValue = 0;
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) {
                if (!(entry as any).hadRecentInput) {
                  clsValue += (entry as any).value;
                }
              }
              resolve(clsValue);
            }).observe({ entryTypes: ['layout-shift'] });

            setTimeout(() => resolve(clsValue), 3000);
          })
        `,
        awaitPromise: true
      });
      vitals.cls = clsResult.result.value;
    } catch (error) {
      console.warn('Failed to measure CLS:', error);
    }

    // Measure TTFB from navigation timing
    try {
      const ttfbResult = await this.sendCommand('Runtime.evaluate', {
        expression: `
          const navEntries = performance.getEntriesByType('navigation');
          return navEntries.length > 0 ? navEntries[0].responseStart - navEntries[0].requestStart : 0;
        `
      });
      vitals.ttfb = ttfbResult.result.value;
    } catch (error) {
      console.warn('Failed to measure TTFB:', error);
    }

    return vitals;
  }

  /**
   * Find element by selector and return element info
   */
  private async findElementInternal(selector: string): Promise<{ objectId: string }> {
    const result = await this.sendCommand('Runtime.evaluate', {
      expression: `document.querySelector('${selector}')`
    });

    if (!result.result.objectId) {
      throw new Error(`Element not found: ${selector}`);
    }

    return { objectId: result.result.objectId };
  }

  /**
   * Public find element method
   */
  public async findElement(selector: string): Promise<{ objectId: string }> {
    return this.findElementInternal(selector);
  }

  /**
   * Send a CDP command
   */
  private async sendCommand(method: string, params: any = {}): Promise<any> {
    if (!this.ws) {
      throw new Error('CDP client not connected');
    }

    const id = this.commandId++;
    const command = {
      id,
      method,
      params
    };

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.pendingCommands.delete(id);
        reject(new Error(`CDP command timeout: ${method}`));
      }, this.config.timeout);

      this.pendingCommands.set(id, {
        resolve: (result: any) => {
          clearTimeout(timeout);
          this.pendingCommands.delete(id);
          resolve(result);
        },
        reject: (error: any) => {
          clearTimeout(timeout);
          this.pendingCommands.delete(id);
          reject(error);
        }
      });

      this.ws!.send(JSON.stringify(command));
    });
  }

  /**
   * Handle incoming CDP messages
   */
  private handleMessage(message: any): void {
    if (message.id && this.pendingCommands.has(message.id)) {
      const { resolve, reject } = this.pendingCommands.get(message.id)!;

      if (message.error) {
        reject(new Error(`CDP error: ${message.error.message}`));
      } else {
        resolve(message.result);
      }
    } else if (message.method) {
      // Handle events
      this.emit(message.method, message.params);
    }
  }

  /**
   * Simple event emitter for CDP events
   */
  private listeners: Map<string, Function[]> = new Map();

  private on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  private once(event: string, callback: Function): void {
    const onceCallback = (...args: any[]) => {
      callback(...args);
      const listeners = this.listeners.get(event) || [];
      const index = listeners.indexOf(onceCallback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    };
    this.on(event, onceCallback);
  }

  private emit(event: string, ...args: any[]): void {
    const listeners = this.listeners.get(event) || [];
    listeners.forEach(callback => callback(...args));
  }
}

// Import NetworkRequest interface from browser-testing.ts
export interface NetworkRequest {
  url: string;
  method: string;
  status: number;
  responseSize: number;
  duration: number;
  timestamp: number;
}

export default CDPClient;