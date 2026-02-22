import {
  SDKConfig,
  AnalyticsPayload,
  EventType,
  Channel,
  TrafficSource,
  DeviceContext,
  ProductContext,
  CartState,
} from './types';

import { SessionManager } from './core/session';
import { VisitorManager } from './core/visitor';
import { EventQueue } from './core/event-queue';
import { ConsentManager } from './core/consent';

import { DeviceCollector } from './collectors/device';
import { TrafficCollector } from './collectors/traffic';
import { ScrollCollector } from './collectors/scroll';
import { EngagementCollector } from './collectors/engagement';
import { PageCollector } from './collectors/page';

// Re-export types
export * from './types';

/**
 * ResultFlow Analytics SDK
 *
 * Supports two modes:
 * - 'hybrid': Full tracking with DOM access (Basic+ plan with Custom Liquid)
 * - 'pixel-only': Limited to Shopify events (Starter plan, Custom Pixel only)
 */
class ResultFlowSDK {
  private config: SDKConfig | null = null;
  private initialized: boolean = false;

  // Core managers
  private sessionManager: SessionManager | null = null;
  private visitorManager: VisitorManager | null = null;
  private eventQueue: EventQueue | null = null;
  private consentManager: ConsentManager | null = null;

  // Collectors (Hybrid mode only)
  private deviceCollector: DeviceCollector | null = null;
  private trafficCollector: TrafficCollector | null = null;
  private scrollCollector: ScrollCollector | null = null;
  private engagementCollector: EngagementCollector | null = null;
  private pageCollector: PageCollector | null = null;

  // State
  private sessionId: string = '';
  private visitorId: string = '';
  private deviceContext: DeviceContext | null = null;
  private trafficSource: TrafficSource | null = null;
  private channel: Channel = 'web_desktop';

  /**
   * Initialize the SDK
   */
  async init(config: SDKConfig): Promise<void> {
    if (this.initialized) {
      console.warn('[ResultFlow] SDK already initialized');
      return;
    }

    const defaults: SDKConfig = {
      mode: 'hybrid',
      batchSize: 5,
      flushInterval: 10000,
      debug: false,
      tracking: {
        scrollDepth: true,
        timeOnPage: true,
        exitIntent: true,
        clicks: true,
      },
    };

    this.config = { ...defaults, ...config };

    // Initialize core managers
    this.sessionManager = new SessionManager();
    this.visitorManager = new VisitorManager();
    this.consentManager = new ConsentManager();

    // Initialize event queue
    this.eventQueue = new EventQueue({
      batchSize: this.config.batchSize || 5,
      flushInterval: this.config.flushInterval || 10000,
      endpoint: this.config.endpoint,
      debug: this.config.debug || false,
    });

    // Get session and visitor IDs
    this.sessionId = await this.sessionManager.getSessionId();
    this.visitorId = await this.visitorManager.getVisitorId();

    // Initialize collectors for Hybrid mode
    if (this.config.mode === 'hybrid') {
      this.initializeHybridMode();
    }

    this.initialized = true;

    if (this.config.debug) {
      const debugOnly = !this.config.endpoint;
      console.log('[ResultFlow] SDK initialized', {
        mode: this.config.mode,
        sessionId: this.sessionId,
        visitorId: this.visitorId,
        endpoint: this.config.endpoint || '(console-only - no endpoint configured)',
      });
      if (debugOnly) {
        console.log('[ResultFlow] Running in CONSOLE-ONLY mode. Events will be logged to DevTools instead of sent to a server.');
      }
    }

    // Auto-track page view on init
    if (this.config.mode === 'hybrid') {
      this.trackPageView();
    }
  }

  /**
   * Initialize Hybrid mode collectors
   */
  private initializeHybridMode(): void {
    // Device collector
    this.deviceCollector = new DeviceCollector();
    this.deviceContext = this.deviceCollector.collect();
    this.channel = this.deviceCollector.getChannel();

    // Traffic collector
    this.trafficCollector = new TrafficCollector();
    this.trafficCollector.collect().then(source => {
      this.trafficSource = source;
    });

    // Page collector
    this.pageCollector = new PageCollector();

    // Scroll tracking
    if (this.config?.tracking?.scrollDepth) {
      this.scrollCollector = new ScrollCollector();
      this.scrollCollector.start((depth) => {
        this.track('scroll_depth', { depth });
      });
    }

    // Engagement tracking
    if (this.config?.tracking?.timeOnPage || this.config?.tracking?.exitIntent) {
      this.engagementCollector = new EngagementCollector();
      this.engagementCollector.start({
        onTimeUpdate: this.config.tracking.timeOnPage
          ? (seconds) => {
              // Track time on page every 30 seconds
              if (seconds > 0 && seconds % 30 === 0) {
                this.track('time_on_page', { seconds });
              }
            }
          : undefined,
        onExitIntent: this.config.tracking.exitIntent
          ? () => {
              this.track('exit_intent', {});
            }
          : undefined,
        onVisibilityChange: (visible) => {
          this.track('tab_visibility', { visible });
        },
      });
    }
  }

  /**
   * Track a custom event
   */
  track(eventType: EventType | string, data: Record<string, unknown> = {}): void {
    if (!this.initialized) {
      console.warn('[ResultFlow] SDK not initialized. Call init() first.');
      return;
    }

    const payload = this.buildPayload(eventType as EventType, data);
    this.eventQueue?.push(payload);

    // Refresh session on activity
    this.sessionManager?.refreshSession();
  }

  /**
   * Track page view
   */
  trackPageView(customData?: Record<string, unknown>): void {
    if (!this.initialized || this.config?.mode !== 'hybrid') {
      return;
    }

    const pageData = this.pageCollector?.collect();
    this.track('page_viewed', {
      ...pageData,
      ...customData,
    });

    // Reset scroll and engagement tracking for new page
    this.scrollCollector?.reset();
    this.engagementCollector?.reset();
  }

  /**
   * Track product view
   */
  trackProductView(product: ProductContext): void {
    this.track('product_viewed', { product });
  }

  /**
   * Track add to cart
   */
  trackAddToCart(product: ProductContext, cart?: CartState): void {
    this.track('product_added_to_cart', { product, cart });
  }

  /**
   * Track remove from cart
   */
  trackRemoveFromCart(product: ProductContext, cart?: CartState): void {
    this.track('product_removed_from_cart', { product, cart });
  }

  /**
   * Track cart view
   */
  trackCartView(cart: CartState): void {
    this.track('cart_viewed', { cart });
  }

  /**
   * Track checkout started
   */
  trackCheckoutStarted(cart: CartState): void {
    this.track('checkout_started', { cart });
  }

  /**
   * Track checkout completed
   */
  trackCheckoutCompleted(orderData: Record<string, unknown>): void {
    this.track('checkout_completed', orderData);
  }

  /**
   * Build analytics payload
   */
  private buildPayload(eventType: EventType, data: Record<string, unknown>): AnalyticsPayload {
    const payload: AnalyticsPayload = {
      session_id: this.sessionId,
      visitor_id: this.visitorId,
      event_type: eventType,
      event_id: this.generateEventId(),
      timestamp: new Date().toISOString(),
      mode: this.config?.mode || 'hybrid',
      channel: this.channel,
      custom_data: data,
    };

    // Add device context in Hybrid mode
    if (this.deviceContext) {
      payload.device_context = this.deviceContext;
    }

    // Add traffic source
    if (this.trafficSource) {
      payload.traffic_source = this.trafficSource;
    }

    // Add geo context
    payload.geo_context = {
      timezone: this.deviceContext?.timezone || 'UTC',
      language: this.deviceContext?.language || 'en',
    };

    // Add session behavior
    if (this.pageCollector && this.scrollCollector && this.engagementCollector) {
      payload.session_behavior = {
        pages_viewed: this.pageCollector.getPagesViewedThisSession(),
        products_viewed: 0, // TODO: Track this
        time_on_site: this.engagementCollector.getTotalTime(),
        scroll_depths: this.scrollCollector.getReachedMilestones(),
        cart_interactions: 0, // TODO: Track this
      };
    }

    // Add product context if present in data
    if (data.product) {
      payload.product_context = data.product as ProductContext;
    }

    // Add cart state if present in data
    if (data.cart) {
      payload.cart_state = data.cart as CartState;
    }

    return payload;
  }

  /**
   * Generate unique event ID
   */
  private generateEventId(): string {
    return `evt_${Math.random().toString(36).substring(2, 11)}${Date.now().toString(36)}`;
  }

  /**
   * Flush pending events immediately
   */
  async flush(): Promise<void> {
    await this.eventQueue?.flush();
  }

  /**
   * Get current session ID
   */
  getSessionId(): string {
    return this.sessionId;
  }

  /**
   * Get current visitor ID
   */
  getVisitorId(): string {
    return this.visitorId;
  }

  /**
   * Update consent status
   */
  async updateConsent(consent: { analytics?: boolean; marketing?: boolean; preferences?: boolean }): Promise<void> {
    await this.consentManager?.updateConsent(consent);
  }

  /**
   * Check if analytics is allowed
   */
  async isAnalyticsAllowed(): Promise<boolean> {
    return (await this.consentManager?.isAnalyticsAllowed()) ?? true;
  }

  /**
   * Destroy the SDK and clean up
   */
  destroy(): void {
    this.scrollCollector?.stop();
    this.engagementCollector?.stop();
    this.eventQueue?.destroy();
    this.initialized = false;

    if (this.config?.debug) {
      console.log('[ResultFlow] SDK destroyed');
    }
  }
}

// Create singleton instance
const sdk = new ResultFlowSDK();

// Export as default and named export
export default sdk;
export { ResultFlowSDK };

// Note: For IIFE build, the global `ResultFlowAnalytics` is set via tsup's
// globalName config + footer that unwraps the default export.
// No manual window assignment needed here.
