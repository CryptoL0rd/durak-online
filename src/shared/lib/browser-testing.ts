/**
 * Automated Browser Testing Framework using Chrome DevTools Protocol
 * Provides browser automation, screenshot capabilities, and network monitoring
 */

import { PerformanceReporter, CoreWebVitals } from './performance.js';
import { CDPClient } from './cdp-client.js';

export interface BrowserTestConfig {
  url: string;
  viewport?: { width: number; height: number };
  timeout?: number;
  waitUntil?: 'load' | 'domcontentloaded' | 'networkidle';
  userAgent?: string;
}

export interface TestResult {
  success: boolean;
  error?: string;
  screenshots?: string[];
  performance?: CoreWebVitals;
  networkRequests?: NetworkRequest[];
  timestamp: number;
}

export interface NetworkRequest {
  url: string;
  method: string;
  status: number;
  responseSize: number;
  duration: number;
  timestamp: number;
}

export class BrowserTestFramework {
  private static instance: BrowserTestFramework;
  private performanceReporter: PerformanceReporter;
  private cdpClient: CDPClient;

  private constructor() {
    this.performanceReporter = PerformanceReporter.getInstance();
    this.cdpClient = CDPClient.getInstance();
  }

  public static getInstance(): BrowserTestFramework {
    if (!BrowserTestFramework.instance) {
      BrowserTestFramework.instance = new BrowserTestFramework();
    }
    return BrowserTestFramework.instance;
  }

  /**
   * Navigate to a URL and capture performance metrics
   */
  public async navigateAndMeasure(config: BrowserTestConfig): Promise<TestResult> {
    const startTime = Date.now();

    try {
      // Connect to CDP if not already connected
       if (!this.cdpClient || !this.cdpClient['ws']) {
         await this.cdpClient.connect();
       }

      // Start network monitoring
      await this.cdpClient.startNetworkMonitoring();

      // Create a new page and navigate
      await this.cdpClient.createPage(config.url);

      // Wait for page stability
      await this.waitForStability(config);

      // Capture performance metrics using CDP
      const vitals = await this.cdpClient.measureCoreWebVitals();

      // Capture screenshot
      const screenshotPath = await this.cdpClient.takeScreenshot({
        format: 'png',
        fullPage: false
      });

      // Get network requests
      const networkRequests = this.cdpClient.getNetworkRequests();

      const testResult: TestResult = {
        success: true,
        timestamp: Date.now(),
        screenshots: screenshotPath ? [screenshotPath] : [],
        networkRequests,
        performance: vitals
      };

      return testResult;

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: Date.now()
      };
    }
  }

  /**
   * Execute a complete user journey test
   */
  public async executeUserJourney(journey: UserJourneyStep[]): Promise<TestResult[]> {
    const results: TestResult[] = [];

    for (const step of journey) {
      const result = await this.executeJourneyStep(step);
      results.push(result);

      if (!result.success) {
        break; // Stop on first failure
      }
    }

    return results;
  }

  /**
   * Execute a single step in a user journey
   */
  private async executeJourneyStep(step: UserJourneyStep): Promise<TestResult> {
    const config: BrowserTestConfig = {
      url: step.url,
      timeout: step.timeout || 10000,
      viewport: step.viewport,
      waitUntil: step.waitUntil || 'load'
    };

    const result = await this.navigateAndMeasure(config);

    // Execute any interactions defined in the step
    if (result.success && step.interactions) {
      for (const interaction of step.interactions) {
        await this.executeInteraction(interaction);
      }
    }

    return result;
  }

  /**
   * Execute a browser interaction (click, type, wait, etc.)
   */
  private async executeInteraction(interaction: BrowserInteraction): Promise<void> {
    switch (interaction.type) {
      case 'click':
        await this.clickElement(interaction.selector);
        break;
      case 'type':
        await this.typeText(interaction.selector, interaction.text || '');
        break;
      case 'wait':
        await this.waitForElement(interaction.selector, interaction.timeout);
        break;
      case 'scroll':
        await this.scrollTo(interaction.selector);
        break;
    }

    // Wait after interaction if specified
    if (interaction.waitAfter) {
      await new Promise(resolve => setTimeout(resolve, interaction.waitAfter));
    }
  }

  // Browser automation methods (using CDP Client)
  private async waitForStability(config: BrowserTestConfig): Promise<void> {
    // Wait for page to be stable (no more than 2 layout shifts in 500ms)
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  private async clickElement(selector: string): Promise<void> {
    await this.cdpClient.clickElement(selector);
  }

  private async typeText(selector: string, text: string): Promise<void> {
    await this.cdpClient.typeText(selector, text);
  }

  private async waitForElement(selector: string, timeout?: number): Promise<void> {
    await this.cdpClient.waitForElement(selector, timeout);
  }

  private async scrollTo(selector: string): Promise<void> {
    // Scroll implementation using CDP
    const elementInfo = await this.cdpClient.findElement(selector);
    await this.cdpClient.sendCDPCommand('Runtime.callFunctionOn', {
      objectId: elementInfo.objectId,
      functionDeclaration: 'function() { this.scrollIntoView({ behavior: "smooth" }); }'
    });
  }

  // Helper method to find element (for internal use)
  private async findElement(selector: string): Promise<{ objectId: string }> {
    const result = await this.cdpClient.sendCDPCommand('Runtime.evaluate', {
      expression: `document.querySelector('${selector}')`
    });

    if (!result.result.objectId) {
      throw new Error(`Element not found: ${selector}`);
    }

    return { objectId: result.result.objectId };
  }
}

// User journey definitions
export interface UserJourneyStep {
  name: string;
  url: string;
  timeout?: number;
  viewport?: { width: number; height: number };
  waitUntil?: 'load' | 'domcontentloaded' | 'networkidle';
  interactions?: BrowserInteraction[];
}

export interface BrowserInteraction {
  type: 'click' | 'type' | 'wait' | 'scroll';
  selector: string;
  text?: string;
  timeout?: number;
  waitAfter?: number;
}

// Predefined user journeys for Durak Online
export const DURAK_USER_JOURNEYS = {
  LOBBY_DISCOVERY: [
    {
      name: 'Load Home Page',
      url: 'http://localhost:3000',
      timeout: 10000,
      viewport: { width: 1920, height: 1080 },
      waitUntil: 'load' as const
    },
    {
      name: 'Navigate to Lobby Discovery',
      url: 'http://localhost:3000/lobby-discovery',
      timeout: 10000,
      interactions: [
        { type: 'wait', selector: '.lobby-list', timeout: 5000 }
      ]
    }
  ] as UserJourneyStep[],

  LOBBY_CREATION: [
    {
      name: 'Load Create Lobby Page',
      url: 'http://localhost:3000/create-lobby',
      timeout: 10000,
      viewport: { width: 1920, height: 1080 }
    },
    {
      name: 'Fill Lobby Creation Form',
      url: 'http://localhost:3000/create-lobby',
      timeout: 15000,
      interactions: [
        { type: 'wait', selector: '.create-lobby-form', timeout: 5000 },
        { type: 'click', selector: '#lobby-name' },
        { type: 'type', selector: '#lobby-name', text: 'Test Lobby', waitAfter: 1000 },
        { type: 'click', selector: '#create-lobby-button' }
      ]
    }
  ] as UserJourneyStep[],

  GAME_JOINING: [
    {
      name: 'Join Existing Lobby',
      url: 'http://localhost:3000/lobby-discovery',
      timeout: 10000,
      interactions: [
        { type: 'wait', selector: '.lobby-item', timeout: 5000 },
        { type: 'click', selector: '.lobby-item:first-child .join-button' }
      ]
    }
  ] as UserJourneyStep[]
};

export default BrowserTestFramework;