import { COOKIE_NAMES } from '../types';
import { CookieAdapter } from '../storage/cookies';
import { LocalStorageAdapter } from '../storage/local-storage';

export class VisitorManager {
  private visitorId: string | null = null;
  private cookieAdapter: CookieAdapter;
  private localStorageAdapter: LocalStorageAdapter;

  constructor() {
    this.cookieAdapter = new CookieAdapter();
    this.localStorageAdapter = new LocalStorageAdapter();
  }

  /**
   * Generate a unique visitor ID
   */
  private generateVisitorId(): string {
    const random = Math.random().toString(36).substring(2, 11);
    const timestamp = Date.now().toString(36);
    return `rf_${random}${timestamp}`;
  }

  /**
   * Get or create persistent visitor ID
   * Stored in cookie with 2 year expiry and localStorage as backup
   */
  async getVisitorId(): Promise<string> {
    if (this.visitorId) {
      return this.visitorId;
    }

    // Try cookie first
    let visitorId = await this.cookieAdapter.get(COOKIE_NAMES.VISITOR_ID);

    // Fallback to localStorage
    if (!visitorId) {
      visitorId = await this.localStorageAdapter.getItem(COOKIE_NAMES.VISITOR_ID);
    }

    // Generate new if not found
    if (!visitorId) {
      visitorId = this.generateVisitorId();
      await this.incrementVisitCount();
    } else {
      // Returning visitor
      await this.incrementVisitCount();
    }

    this.visitorId = visitorId;

    // Store in both places for redundancy
    // 2 years = 63072000 seconds
    await this.cookieAdapter.set(COOKIE_NAMES.VISITOR_ID, visitorId, { maxAge: 63072000 });
    await this.localStorageAdapter.setItem(COOKIE_NAMES.VISITOR_ID, visitorId);

    // Update last visit timestamp
    await this.cookieAdapter.set(COOKIE_NAMES.LAST_VISIT, Date.now().toString(), { maxAge: 63072000 });

    return visitorId;
  }

  /**
   * Get visit count for this visitor
   */
  async getVisitCount(): Promise<number> {
    const count = await this.cookieAdapter.get(COOKIE_NAMES.VISIT_COUNT);
    return count ? parseInt(count, 10) : 1;
  }

  /**
   * Increment visit count
   */
  private async incrementVisitCount(): Promise<void> {
    const currentCount = await this.getVisitCount();
    await this.cookieAdapter.set(COOKIE_NAMES.VISIT_COUNT, (currentCount + 1).toString(), { maxAge: 63072000 });
  }

  /**
   * Get last visit timestamp
   */
  async getLastVisit(): Promise<Date | null> {
    const timestamp = await this.cookieAdapter.get(COOKIE_NAMES.LAST_VISIT);
    return timestamp ? new Date(parseInt(timestamp, 10)) : null;
  }

  /**
   * Check if this is a new visitor (first visit)
   */
  async isNewVisitor(): Promise<boolean> {
    const count = await this.getVisitCount();
    return count <= 1;
  }

  /**
   * Check if this is a returning visitor
   */
  async isReturningVisitor(): Promise<boolean> {
    const count = await this.getVisitCount();
    return count > 1;
  }

  /**
   * Get days since last visit
   */
  async getDaysSinceLastVisit(): Promise<number | null> {
    const lastVisit = await this.getLastVisit();
    if (!lastVisit) return null;

    const now = new Date();
    const diffTime = Math.abs(now.getTime() - lastVisit.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }
}
