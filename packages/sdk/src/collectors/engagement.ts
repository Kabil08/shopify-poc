/**
 * Engagement tracking collector for time on page, exit intent, tab visibility
 * Works in Hybrid mode only (requires DOM access)
 */
export class EngagementCollector {
  // Time tracking
  private pageStartTime: number = 0;
  private activeTime: number = 0;
  private lastActiveTime: number = 0;
  private timeInterval: ReturnType<typeof setInterval> | null = null;

  // Tab visibility
  private isVisible: boolean = true;
  private visibilityHandler: (() => void) | null = null;

  // Exit intent
  private exitIntentHandler: ((e: MouseEvent) => void) | null = null;
  private exitIntentTriggered: boolean = false;

  // Callbacks
  private onTimeUpdate: ((seconds: number) => void) | null = null;
  private onExitIntent: (() => void) | null = null;
  private onVisibilityChange: ((visible: boolean) => void) | null = null;

  private isTracking: boolean = false;

  /**
   * Start engagement tracking
   */
  start(callbacks: {
    onTimeUpdate?: (seconds: number) => void;
    onExitIntent?: () => void;
    onVisibilityChange?: (visible: boolean) => void;
  }): void {
    if (this.isTracking || typeof window === 'undefined') {
      return;
    }

    this.onTimeUpdate = callbacks.onTimeUpdate || null;
    this.onExitIntent = callbacks.onExitIntent || null;
    this.onVisibilityChange = callbacks.onVisibilityChange || null;

    this.pageStartTime = Date.now();
    this.lastActiveTime = Date.now();
    this.isTracking = true;

    // Start time tracking
    this.startTimeTracking();

    // Setup visibility tracking
    this.setupVisibilityTracking();

    // Setup exit intent tracking
    this.setupExitIntentTracking();
  }

  /**
   * Stop engagement tracking
   */
  stop(): void {
    if (!this.isTracking) {
      return;
    }

    this.stopTimeTracking();
    this.teardownVisibilityTracking();
    this.teardownExitIntentTracking();

    this.isTracking = false;
  }

  /**
   * Start time on page tracking
   */
  private startTimeTracking(): void {
    // Update active time every second
    this.timeInterval = setInterval(() => {
      if (this.isVisible) {
        this.activeTime += 1;
        if (this.onTimeUpdate) {
          this.onTimeUpdate(this.activeTime);
        }
      }
    }, 1000);
  }

  /**
   * Stop time tracking
   */
  private stopTimeTracking(): void {
    if (this.timeInterval) {
      clearInterval(this.timeInterval);
      this.timeInterval = null;
    }
  }

  /**
   * Setup visibility change tracking
   */
  private setupVisibilityTracking(): void {
    if (typeof document === 'undefined') {
      return;
    }

    this.visibilityHandler = () => {
      const wasVisible = this.isVisible;
      this.isVisible = document.visibilityState === 'visible';

      if (wasVisible !== this.isVisible && this.onVisibilityChange) {
        this.onVisibilityChange(this.isVisible);
      }
    };

    document.addEventListener('visibilitychange', this.visibilityHandler);
  }

  /**
   * Teardown visibility tracking
   */
  private teardownVisibilityTracking(): void {
    if (typeof document === 'undefined' || !this.visibilityHandler) {
      return;
    }

    document.removeEventListener('visibilitychange', this.visibilityHandler);
    this.visibilityHandler = null;
  }

  /**
   * Setup exit intent tracking (mouse leaving viewport)
   */
  private setupExitIntentTracking(): void {
    if (typeof document === 'undefined') {
      return;
    }

    this.exitIntentHandler = (e: MouseEvent) => {
      // Only trigger when mouse leaves from the top
      if (e.clientY <= 0 && !this.exitIntentTriggered) {
        this.exitIntentTriggered = true;
        if (this.onExitIntent) {
          this.onExitIntent();
        }
      }
    };

    document.addEventListener('mouseout', this.exitIntentHandler);
  }

  /**
   * Teardown exit intent tracking
   */
  private teardownExitIntentTracking(): void {
    if (typeof document === 'undefined' || !this.exitIntentHandler) {
      return;
    }

    document.removeEventListener('mouseout', this.exitIntentHandler);
    this.exitIntentHandler = null;
  }

  /**
   * Get total time on page in seconds
   */
  getTotalTime(): number {
    if (this.pageStartTime === 0) {
      return 0;
    }
    return Math.floor((Date.now() - this.pageStartTime) / 1000);
  }

  /**
   * Get active time on page in seconds (excluding time when tab was hidden)
   */
  getActiveTime(): number {
    return this.activeTime;
  }

  /**
   * Check if tab is currently visible
   */
  isTabVisible(): boolean {
    return this.isVisible;
  }

  /**
   * Check if exit intent was triggered
   */
  wasExitIntentTriggered(): boolean {
    return this.exitIntentTriggered;
  }

  /**
   * Reset for new page
   */
  reset(): void {
    this.pageStartTime = Date.now();
    this.activeTime = 0;
    this.lastActiveTime = Date.now();
    this.exitIntentTriggered = false;
  }
}
