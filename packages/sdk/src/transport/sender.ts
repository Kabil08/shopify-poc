import { AnalyticsPayload } from '../types';

export interface SenderConfig {
  endpoint: string;
  debug: boolean;
  retryAttempts?: number;
  retryDelay?: number;
}

/**
 * HTTP transport layer for sending analytics data
 */
export class Sender {
  private config: SenderConfig;

  constructor(config: SenderConfig) {
    this.config = {
      retryAttempts: 3,
      retryDelay: 1000,
      ...config,
    };
  }

  /**
   * Send single event
   */
  async sendEvent(event: AnalyticsPayload): Promise<boolean> {
    return this.sendEvents([event]);
  }

  /**
   * Send multiple events in batch
   */
  async sendEvents(events: AnalyticsPayload[]): Promise<boolean> {
    if (events.length === 0) {
      return true;
    }

    for (let attempt = 0; attempt < this.config.retryAttempts!; attempt++) {
      try {
        const response = await fetch(this.config.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ events }),
          keepalive: true,
        });

        if (response.ok) {
          if (this.config.debug) {
            console.log('[ResultFlow] Sent', events.length, 'events successfully');
          }
          return true;
        }

        // Non-retryable status codes
        if (response.status >= 400 && response.status < 500) {
          console.error('[ResultFlow] Client error:', response.status, response.statusText);
          return false;
        }

        // Server error, retry
        if (this.config.debug) {
          console.warn('[ResultFlow] Server error, retrying...', response.status);
        }
      } catch (error) {
        if (this.config.debug) {
          console.warn('[ResultFlow] Network error, retrying...', error);
        }
      }

      // Wait before retry (with exponential backoff)
      if (attempt < this.config.retryAttempts! - 1) {
        await this.delay(this.config.retryDelay! * Math.pow(2, attempt));
      }
    }

    console.error('[ResultFlow] Failed to send events after', this.config.retryAttempts, 'attempts');
    return false;
  }

  /**
   * Send events using beacon API (for page unload)
   * This is fire-and-forget, no response checking
   */
  sendBeacon(events: AnalyticsPayload[]): boolean {
    if (events.length === 0) {
      return true;
    }

    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([JSON.stringify({ events })], {
        type: 'application/json',
      });

      const success = navigator.sendBeacon(this.config.endpoint, blob);

      if (this.config.debug) {
        console.log('[ResultFlow] Beacon sent:', success ? 'success' : 'failed');
      }

      return success;
    }

    // Fallback: try fetch with keepalive (no await, fire-and-forget)
    fetch(this.config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ events }),
      keepalive: true,
    }).catch(() => {
      // Silently fail
    });

    return true;
  }

  /**
   * Delay helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Update endpoint
   */
  setEndpoint(endpoint: string): void {
    this.config.endpoint = endpoint;
  }

  /**
   * Get current endpoint
   */
  getEndpoint(): string {
    return this.config.endpoint;
  }
}
