// This module will handle network interruptions and recovery strategies for lobby operations.

/**
 * Represents the current network status.
 */
export enum NetworkStatus {
  Online = 'online',
  Offline = 'offline',
  Connecting = 'connecting',
  Reconnecting = 'reconnecting',
}

/**
 * Callback function type for network status changes.
 */
type NetworkStatusListener = (status: NetworkStatus) => void;

class NetworkRecoveryManager {
  private status: NetworkStatus = NetworkStatus.Online;
  private listeners: Set<NetworkStatusListener> = new Set();
  private retryInterval: number | null = null;
  private retryAttempts = 0;
  private maxRetryAttempts = 5; // Example limit

  constructor() {
    // Add event listeners for browser network events
    window.addEventListener('online', this.handleOnline);
    window.addEventListener('offline', this.handleOffline);

    // Initial check
    this.updateStatus(navigator.onLine ? NetworkStatus.Online : NetworkStatus.Offline);
  }

  /**
   * Adds a listener for network status changes.
   * @param listener - The callback function to execute on status change.
   */
  public addListener(listener: NetworkStatusListener): void {
    this.listeners.add(listener);
    // Immediately call the listener with the current status
    listener(this.status);
  }

  /**
   * Removes a listener for network status changes.
   * @param listener - The callback function to remove.
   */
  public removeListener(listener: NetworkStatusListener): void {
    this.listeners.delete(listener);
  }

  /**
   * Gets the current network status.
   * @returns The current NetworkStatus.
   */
  public getStatus(): NetworkStatus {
    return this.status;
  }

  /**
   * Manually trigger a connection check (e.g., by making a small request).
   * This can be useful to verify connectivity after an offline event.
   */
  public async checkConnectivity(): Promise<boolean> {
    if (this.status === NetworkStatus.Offline) {
      this.updateStatus(NetworkStatus.Connecting);
      try {
        // Use a fetch request to a known reliable endpoint (e.g., a health check API)
        // For this mock, we'll just simulate success after a delay.
        await new Promise(resolve => setTimeout(resolve, 1000));
        this.updateStatus(NetworkStatus.Online);
        return true;
      } catch (error) {
        console.error('Connectivity check failed:', error);
        this.updateStatus(NetworkStatus.Offline);
        return false;
      }
    }
    return this.status === NetworkStatus.Online;
  }

  /**
   * Initiates a retry mechanism for failed operations when offline.
   * @param operation - The function to retry.
   * @param context - The context (e.g., 'this' for methods) for the operation.
   * @param args - Arguments for the operation.
   */
  public async retryOperation<T>(operation: (...args: any[]) => Promise<T>, context: any, ...args: any[]): Promise<T> {
    if (this.status === NetworkStatus.Online) {
      return operation.apply(context, args);
    }

    this.updateStatus(NetworkStatus.Reconnecting);
    this.retryAttempts = 0;

    return new Promise<T>((resolve, reject) => {
      this.retryInterval = window.setInterval(async () => {
        if (this.status === NetworkStatus.Online) {
          clearInterval(this.retryInterval!);
          this.retryInterval = null;
          this.retryAttempts = 0;
          console.log('Network recovered. Retrying operation...');
          try {
            const result = await operation.apply(context, args);
            resolve(result);
          } catch (err) {
            reject(err);
          }
          return;
        }

        this.retryAttempts++;
        console.log(`Network still offline. Retry attempt ${this.retryAttempts}/${this.maxRetryAttempts}...`);

        if (this.retryAttempts >= this.maxRetryAttempts) {
          clearInterval(this.retryInterval!);
          this.retryInterval = null;
          this.updateStatus(NetworkStatus.Offline);
          reject(new Error('Network connection failed after multiple retries.'));
        }
      }, 5000); // Retry every 5 seconds
    });
  }

  private handleOnline = () => {
    console.log('Network status changed: Online');
    this.updateStatus(NetworkStatus.Online);
    if (this.retryInterval) {
      clearInterval(this.retryInterval);
      this.retryInterval = null;
      this.retryAttempts = 0;
      console.log('Network recovered. Retrying pending operations...');
      // Potentially trigger a retry for any operations that were waiting
    }
  };

  private handleOffline = () => {
    console.log('Network status changed: Offline');
    this.updateStatus(NetworkStatus.Offline);
    // Start retry mechanism if an operation is active or if needed
    // For simplicity, retryOperation handles initiating the retry logic.
  };

  private updateStatus(newStatus: NetworkStatus): void {
    if (this.status !== newStatus) {
      this.status = newStatus;
      this.listeners.forEach(listener => listener(newStatus));
    }
  }
}

// Export a singleton instance
export const networkRecoveryManager = new NetworkRecoveryManager();