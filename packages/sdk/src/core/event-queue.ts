import { AnalyticsPayload } from '../types';

export interface EventQueueConfig {
  batchSize: number;
  flushInterval: number;
  endpoint?: string;
  debug: boolean;
}

export class EventQueue {
  private queue: AnalyticsPayload[] = [];
  private config: EventQueueConfig;
  private flushTimer: ReturnType<typeof setInterval> | null = null;
  private isFlushing: boolean = false;

  constructor(config: EventQueueConfig) {
    this.config = config;
    this.startFlushTimer();
    this.setupBeforeUnload();
  }

  /**
   * Add event to queue
   */
  push(event: AnalyticsPayload): void {
    this.queue.push(event);

    if (this.config.debug) {
      console.log('[ResultFlow] Event queued:', event.event_type, event);
    }

    // Flush if batch size reached
    if (this.queue.length >= this.config.batchSize) {
      this.flush();
    }
  }

  /**
   * Get current queue length
   */
  get length(): number {
    return this.queue.length;
  }

  /**
   * Start the periodic flush timer
   */
  private startFlushTimer(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }

    this.flushTimer = setInterval(() => {
      if (this.queue.length > 0) {
        this.flush();
      }
    }, this.config.flushInterval);
  }

  /**
   * Setup before unload handler to flush remaining events
   */
  private setupBeforeUnload(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => {
        this.flushSync();
      });

      // Also handle visibility change (mobile)
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          this.flushSync();
        }
      });
    }
  }

  /**
   * Flush events asynchronously
   */
  async flush(): Promise<void> {
    if (this.isFlushing || this.queue.length === 0) {
      return;
    }

    this.isFlushing = true;
    const eventsToSend = [...this.queue];
    this.queue = [];

    try {
      await this.sendEvents(eventsToSend);

      if (this.config.debug) {
        console.log('[ResultFlow] Flushed', eventsToSend.length, 'events');
      }
    } catch (error) {
      // Re-queue failed events
      this.queue = [...eventsToSend, ...this.queue];

      if (this.config.debug) {
        console.error('[ResultFlow] Flush failed, re-queued events:', error);
      }
    } finally {
      this.isFlushing = false;
    }
  }

  /**
   * Flush events synchronously (for beforeunload)
   */
  private flushSync(): void {
    if (this.queue.length === 0) {
      return;
    }

    const eventsToSend = [...this.queue];
    this.queue = [];

    // Debug-only mode: log remaining events
    if (!this.config.endpoint) {
      if (this.config.debug) {
        console.log(`[ResultFlow] Flushing ${eventsToSend.length} remaining event(s) on unload`);
      }
      return;
    }

    // Use sendBeacon for reliable delivery on page unload
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([JSON.stringify({ events: eventsToSend })], {
        type: 'application/json',
      });
      navigator.sendBeacon(this.config.endpoint, blob);
    } else {
      // Fallback to fetch with keepalive
      this.sendEvents(eventsToSend);
    }
  }

  /**
   * Send events to endpoint (or log to console in debug-only mode)
   */
  private async sendEvents(events: AnalyticsPayload[]): Promise<void> {
    // Debug-only mode: log to console when no endpoint is configured
    if (!this.config.endpoint) {
      if (this.config.debug) {
        console.group(`[ResultFlow] 📦 Batch of ${events.length} event(s)`);
        events.forEach((event, i) => {
          console.log(`  Event ${i + 1}: ${event.event_type}`, event);
        });
        console.groupEnd();
      }
      return;
    }

    const response = await fetch(this.config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ events }),
      keepalive: true,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  }

  /**
   * Stop the flush timer
   */
  destroy(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }

    // Flush any remaining events
    this.flushSync();
  }
}
