import { ConsentStatus, COOKIE_NAMES } from '../types';
import { CookieAdapter } from '../storage/cookies';

export class ConsentManager {
  private cookieAdapter: CookieAdapter;
  private consentStatus: ConsentStatus | null = null;

  constructor() {
    this.cookieAdapter = new CookieAdapter();
  }

  /**
   * Get current consent status
   */
  async getConsentStatus(): Promise<ConsentStatus> {
    if (this.consentStatus) {
      return this.consentStatus;
    }

    const stored = await this.cookieAdapter.get(COOKIE_NAMES.CONSENT);

    if (stored) {
      try {
        this.consentStatus = JSON.parse(stored);
        return this.consentStatus!;
      } catch {
        // Invalid stored consent, return defaults
      }
    }

    // Default: all consents false until explicitly granted
    return {
      analytics: false,
      marketing: false,
      preferences: false,
    };
  }

  /**
   * Update consent status
   */
  async updateConsent(consent: Partial<ConsentStatus>): Promise<ConsentStatus> {
    const current = await this.getConsentStatus();

    const updated: ConsentStatus = {
      ...current,
      ...consent,
      timestamp: new Date().toISOString(),
    };

    this.consentStatus = updated;

    // Store for 1 year
    await this.cookieAdapter.set(
      COOKIE_NAMES.CONSENT,
      JSON.stringify(updated),
      { maxAge: 31536000 }
    );

    return updated;
  }

  /**
   * Grant all consents
   */
  async grantAll(): Promise<ConsentStatus> {
    return this.updateConsent({
      analytics: true,
      marketing: true,
      preferences: true,
    });
  }

  /**
   * Deny all consents
   */
  async denyAll(): Promise<ConsentStatus> {
    return this.updateConsent({
      analytics: false,
      marketing: false,
      preferences: false,
    });
  }

  /**
   * Check if analytics tracking is allowed
   */
  async isAnalyticsAllowed(): Promise<boolean> {
    const consent = await this.getConsentStatus();
    return consent.analytics;
  }

  /**
   * Check if marketing tracking is allowed
   */
  async isMarketingAllowed(): Promise<boolean> {
    const consent = await this.getConsentStatus();
    return consent.marketing;
  }

  /**
   * Check if any consent has been given (user interacted with banner)
   */
  async hasInteracted(): Promise<boolean> {
    const consent = await this.getConsentStatus();
    return consent.timestamp !== undefined;
  }
}
