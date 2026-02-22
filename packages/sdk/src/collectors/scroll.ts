/**
 * Scroll depth tracking collector
 * Works in Hybrid mode only (requires DOM access)
 */
export class ScrollCollector {
  private maxScrollDepth: number = 0;
  private scrollMilestones: number[] = [25, 50, 75, 100];
  private reachedMilestones: Set<number> = new Set();
  private onMilestoneReached: ((depth: number) => void) | null = null;
  private scrollHandler: (() => void) | null = null;
  private isTracking: boolean = false;

  /**
   * Start tracking scroll depth
   */
  start(onMilestoneReached: (depth: number) => void): void {
    if (this.isTracking || typeof window === 'undefined') {
      return;
    }

    this.onMilestoneReached = onMilestoneReached;
    this.scrollHandler = this.handleScroll.bind(this);

    window.addEventListener('scroll', this.scrollHandler, { passive: true });
    this.isTracking = true;

    // Initial check in case page is already scrolled
    this.handleScroll();
  }

  /**
   * Stop tracking scroll depth
   */
  stop(): void {
    if (!this.isTracking || typeof window === 'undefined') {
      return;
    }

    if (this.scrollHandler) {
      window.removeEventListener('scroll', this.scrollHandler);
      this.scrollHandler = null;
    }

    this.isTracking = false;
  }

  /**
   * Handle scroll event
   */
  private handleScroll(): void {
    const scrollDepth = this.calculateScrollDepth();

    if (scrollDepth > this.maxScrollDepth) {
      this.maxScrollDepth = scrollDepth;

      // Check milestones
      for (const milestone of this.scrollMilestones) {
        if (scrollDepth >= milestone && !this.reachedMilestones.has(milestone)) {
          this.reachedMilestones.add(milestone);
          if (this.onMilestoneReached) {
            this.onMilestoneReached(milestone);
          }
        }
      }
    }
  }

  /**
   * Calculate current scroll depth percentage
   */
  private calculateScrollDepth(): number {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return 0;
    }

    const windowHeight = window.innerHeight;
    const documentHeight = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight,
      document.body.offsetHeight,
      document.documentElement.offsetHeight,
      document.body.clientHeight,
      document.documentElement.clientHeight
    );
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    // If document is shorter than viewport, depth is 100%
    if (documentHeight <= windowHeight) {
      return 100;
    }

    const scrollableHeight = documentHeight - windowHeight;
    const scrollPercentage = (scrollTop / scrollableHeight) * 100;

    return Math.min(100, Math.round(scrollPercentage));
  }

  /**
   * Get current scroll depth
   */
  getCurrentDepth(): number {
    return this.calculateScrollDepth();
  }

  /**
   * Get maximum scroll depth reached
   */
  getMaxDepth(): number {
    return this.maxScrollDepth;
  }

  /**
   * Get reached milestones
   */
  getReachedMilestones(): number[] {
    return Array.from(this.reachedMilestones).sort((a, b) => a - b);
  }

  /**
   * Reset tracking for new page
   */
  reset(): void {
    this.maxScrollDepth = 0;
    this.reachedMilestones.clear();
  }
}
