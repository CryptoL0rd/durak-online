/**
 * Chrome DevTools Protocol Server Configuration
 * Manages Chrome instances with remote debugging enabled for MCP testing
 */

import { execSync, spawn } from 'child_process';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';

export interface ChromeConfig {
  port?: number;
  headless?: boolean;
  remoteDebuggingPort?: number;
  windowSize?: { width: number; height: number };
  userDataDir?: string;
  additionalArgs?: string[];
}

export class ChromeDevToolsServer {
  private static instance: ChromeDevToolsServer;
  private chromeProcess: any = null;
  private config: Required<ChromeConfig>;

  private constructor() {
    this.config = {
      port: 9222,
      headless: false,
      remoteDebuggingPort: 9222,
      windowSize: { width: 1920, height: 1080 },
      userDataDir: '/tmp/chrome-devtools-profile',
      additionalArgs: []
    };
  }

  public static getInstance(): ChromeDevToolsServer {
    if (!ChromeDevToolsServer.instance) {
      ChromeDevToolsServer.instance = new ChromeDevToolsServer();
    }
    return ChromeDevToolsServer.instance;
  }

  /**
   * Start Chrome with remote debugging enabled
   */
  public async startChrome(config: ChromeConfig = {}): Promise<void> {
    console.log('🚀 Starting Chrome with DevTools Protocol...');

    // Merge config with defaults
    const mergedConfig = { ...this.config, ...config };

    // Ensure user data directory exists
    if (!existsSync(mergedConfig.userDataDir)) {
      mkdirSync(mergedConfig.userDataDir, { recursive: true });
    }

    // Check if Chrome is already running on the specified port
    if (await this.isChromeRunning(mergedConfig.remoteDebuggingPort)) {
      console.log(`✅ Chrome already running on port ${mergedConfig.remoteDebuggingPort}`);
      return;
    }

    // Build Chrome arguments
    const chromeArgs = [
      `--remote-debugging-port=${mergedConfig.remoteDebuggingPort}`,
      `--user-data-dir=${mergedConfig.userDataDir}`,
      `--window-size=${mergedConfig.windowSize.width},${mergedConfig.windowSize.height}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-default-apps',
      '--disable-extensions',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
      '--disable-ipc-flooding-protection',
      ...(mergedConfig.headless ? ['--headless'] : []),
      ...mergedConfig.additionalArgs
    ];

    try {
      // Start Chrome process
      this.chromeProcess = spawn('/Applications/Google Chrome Beta.app/Contents/MacOS/Google Chrome Beta', chromeArgs, {
        detached: true,
        stdio: 'pipe'
      });

      // Wait for Chrome to start
      await this.waitForChromeReady(mergedConfig.remoteDebuggingPort);

      console.log(`✅ Chrome started successfully on port ${mergedConfig.remoteDebuggingPort}`);
      console.log(`🔗 DevTools Protocol available at: ws://localhost:${mergedConfig.remoteDebuggingPort}/devtools/browser`);

    } catch (error) {
      console.error('❌ Failed to start Chrome:', error);
      throw error;
    }
  }

  /**
   * Stop the Chrome instance
   */
  public async stopChrome(): Promise<void> {
    if (this.chromeProcess) {
      console.log('🛑 Stopping Chrome instance...');

      try {
        // Kill the process tree
        if (process.platform === 'darwin') {
          execSync(`pkill -f "Google Chrome Beta.*remote-debugging-port=${this.config.remoteDebuggingPort}"`);
        } else {
          process.kill(-this.chromeProcess.pid);
        }

        this.chromeProcess = null;
        console.log('✅ Chrome stopped successfully');
      } catch (error) {
        console.error('❌ Failed to stop Chrome:', error);
      }
    }
  }

  /**
   * Check if Chrome is running on the specified port
   */
  private async isChromeRunning(port: number): Promise<boolean> {
    try {
      // Try to connect to the DevTools Protocol endpoint
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1000);

      const response = await fetch(`http://localhost:${port}/json/version`, {
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Wait for Chrome to be ready for connections
   */
  private async waitForChromeReady(port: number, timeout: number = 10000): Promise<void> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      if (await this.isChromeRunning(port)) {
        return;
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    }

    throw new Error(`Chrome failed to start within ${timeout}ms`);
  }

  /**
   * Get available pages/tabs
   */
  public async getPages(port?: number): Promise<any[]> {
    const debugPort = port || this.config.remoteDebuggingPort;

    try {
      const response = await fetch(`http://localhost:${debugPort}/json`);
      const pages = await response.json();
      return pages;
    } catch (error) {
      console.error('Failed to get pages:', error);
      return [];
    }
  }

  /**
   * Create a new tab/page
   */
  public async createTab(url: string, port?: number): Promise<string | null> {
    const debugPort = port || this.config.remoteDebuggingPort;

    try {
      const response = await fetch(`http://localhost:${debugPort}/json/new?${new URLSearchParams({ url })}`);
      const page = await response.json();
      return page.webSocketDebuggerUrl || null;
    } catch (error) {
      console.error('Failed to create tab:', error);
      return null;
    }
  }

  /**
   * Close a tab by target ID
   */
  public async closeTab(targetId: string, port?: number): Promise<void> {
    const debugPort = port || this.config.remoteDebuggingPort;

    try {
      await fetch(`http://localhost:${debugPort}/json/close/${targetId}`);
    } catch (error) {
      console.error('Failed to close tab:', error);
    }
  }

  /**
   * Get CDP WebSocket URL for a page
   */
  public async getPageWebSocketUrl(targetId: string, port?: number): Promise<string | null> {
    const pages = await this.getPages(port);

    for (const page of pages) {
      if (page.id === targetId) {
        return page.webSocketDebuggerUrl || null;
      }
    }

    return null;
  }

  /**
   * Setup Chrome for automated testing
   */
  public async setupForTesting(): Promise<void> {
    await this.startChrome({
      headless: false, // Keep visible for debugging
      remoteDebuggingPort: 9222,
      additionalArgs: [
        '--disable-web-security', // For CORS in development
        '--disable-features=VizDisplayCompositor', // For consistent rendering
        '--enable-gpu', // Enable GPU acceleration
        '--no-sandbox', // For containerized environments
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage'
      ]
    });
  }

  /**
   * Cleanup Chrome instance
   */
  public async cleanup(): Promise<void> {
    await this.stopChrome();
  }
}

export default ChromeDevToolsServer;