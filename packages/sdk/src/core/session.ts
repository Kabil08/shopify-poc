import { COOKIE_NAMES, STORAGE_KEYS } from '../types';
import { CookieAdapter } from '../storage/cookies';
import { SessionStorageAdapter } from '../storage/session-storage';

export class SessionManager {
  private sessionId: string | null = null;
  private sessionStartTime: number = 0;
  private cookieAdapter: CookieAdapter;
  private sessionStorageAdapter: SessionStorageAdapter;

  constructor() {
    this.cookieAdapter = new CookieAdapter();
    this.sessionStorageAdapter = new SessionStorageAdapter();
  }

  /**
   * Generate a unique ID using random characters and timestamp
   */
  private generateId(prefix: string = ''): string {
    const random = Math.random().toString(36).substring(2, 11);
    const timestamp = Date.now().toString(36);
    return `${prefix}${random}${timestamp}`;
  }

  /**
   * Get or create session ID
   * Session expires after 30 minutes of inactivity
   */
  async getSessionId(): Promise<string> {
    if (this.sessionId) {
      return this.sessionId;
    }

    // Try to get from session storage first
    let sessionId = await this.sessionStorageAdapter.getItem(COOKIE_NAMES.SESSION_ID);

    if (!sessionId) {
      // Try cookie (for cross-tab consistency)
      sessionId = await this.cookieAdapter.get(COOKIE_NAMES.SESSION_ID);
    }

    if (!sessionId) {
      // Generate new session
      sessionId = this.generateId('ses_');
      this.sessionStartTime = Date.now();
    }

    this.sessionId = sessionId;

    // Store in both places
    await this.sessionStorageAdapter.setItem(COOKIE_NAMES.SESSION_ID, sessionId);
    // Cookie with 30 min expiry (sliding)
    await this.cookieAdapter.set(COOKIE_NAMES.SESSION_ID, sessionId, { maxAge: 1800 });

    return sessionId;
  }

  /**
   * Refresh session expiry (called on activity)
   */
  async refreshSession(): Promise<void> {
    if (this.sessionId) {
      await this.cookieAdapter.set(COOKIE_NAMES.SESSION_ID, this.sessionId, { maxAge: 1800 });
    }
  }

  /**
   * Get session duration in seconds
   */
  getSessionDuration(): number {
    if (this.sessionStartTime === 0) {
      return 0;
    }
    return Math.floor((Date.now() - this.sessionStartTime) / 1000);
  }

  /**
   * Update session behavior data
   */
  async updateSessionData(data: Record<string, unknown>): Promise<void> {
    const existing = await this.sessionStorageAdapter.getItem(STORAGE_KEYS.SESSION_DATA);
    const sessionData = existing ? JSON.parse(existing) : {};

    const updated = {
      ...sessionData,
      ...data,
      lastUpdated: new Date().toISOString(),
    };

    await this.sessionStorageAdapter.setItem(STORAGE_KEYS.SESSION_DATA, JSON.stringify(updated));
  }

  /**
   * Get session behavior data
   */
  async getSessionData(): Promise<Record<string, unknown>> {
    const data = await this.sessionStorageAdapter.getItem(STORAGE_KEYS.SESSION_DATA);
    return data ? JSON.parse(data) : {};
  }

  /**
   * End current session
   */
  async endSession(): Promise<void> {
    this.sessionId = null;
    this.sessionStartTime = 0;
    await this.sessionStorageAdapter.removeItem(COOKIE_NAMES.SESSION_ID);
    await this.cookieAdapter.remove(COOKIE_NAMES.SESSION_ID);
  }
}
