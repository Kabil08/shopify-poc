import { TrafficSource, COOKIE_NAMES } from '../types';
import { CookieAdapter } from '../storage/cookies';

/**
 * Traffic source collector for UTM parameters, referrers, and attribution
 * Works in Hybrid mode (DOM environment)
 */
export class TrafficCollector {
  private cookieAdapter: CookieAdapter;

  constructor() {
    this.cookieAdapter = new CookieAdapter();
  }

  /**
   * Collect full traffic source data
   */
  async collect(): Promise<TrafficSource> {
    const params = this.getURLParams();
    const referrer = this.getReferrer();
    const referrerDomain = this.getReferrerDomain(referrer);

    const trafficSource: TrafficSource = {
      utm_source: params.get('utm_source') || undefined,
      utm_medium: params.get('utm_medium') || undefined,
      utm_campaign: params.get('utm_campaign') || undefined,
      utm_content: params.get('utm_content') || undefined,
      utm_term: params.get('utm_term') || undefined,
      gclid: params.get('gclid') || undefined,
      fbclid: params.get('fbclid') || undefined,
      ttclid: params.get('ttclid') || undefined,
      referrer_url: referrer || undefined,
      referrer_domain: referrerDomain || undefined,
      landing_page: this.getLandingPage(),
      source_classification: this.classifySource(params, referrerDomain),
    };

    // Store first-touch and last-touch attribution
    await this.storeAttribution(trafficSource);

    return trafficSource;
  }

  /**
   * Get URL search parameters
   */
  private getURLParams(): URLSearchParams {
    if (typeof window !== 'undefined' && window.location) {
      return new URLSearchParams(window.location.search);
    }
    return new URLSearchParams();
  }

  /**
   * Get document referrer
   */
  private getReferrer(): string {
    if (typeof document !== 'undefined') {
      return document.referrer;
    }
    return '';
  }

  /**
   * Extract domain from referrer URL
   */
  private getReferrerDomain(referrer: string): string | null {
    if (!referrer) return null;

    try {
      const url = new URL(referrer);
      return url.hostname;
    } catch {
      return null;
    }
  }

  /**
   * Get current landing page path
   */
  private getLandingPage(): string {
    if (typeof window !== 'undefined' && window.location) {
      return window.location.pathname;
    }
    return '/';
  }

  /**
   * Classify traffic source
   */
  private classifySource(
    params: URLSearchParams,
    referrerDomain: string | null
  ): TrafficSource['source_classification'] {
    // Check for paid ads
    if (params.get('gclid')) return 'paid_search';
    if (params.get('fbclid')) return 'social_paid';
    if (params.get('ttclid')) return 'social_paid';

    // Check UTM parameters
    const utmMedium = params.get('utm_medium')?.toLowerCase();
    const utmSource = params.get('utm_source')?.toLowerCase();

    if (utmMedium === 'cpc' || utmMedium === 'ppc' || utmMedium === 'paid') {
      return 'paid_search';
    }

    if (utmMedium === 'email') return 'email';
    if (utmMedium === 'affiliate') return 'affiliate';
    if (utmMedium === 'social' && utmSource) {
      // Check if it's paid social
      if (params.get('utm_campaign')?.toLowerCase().includes('paid')) {
        return 'social_paid';
      }
      return 'social_organic';
    }

    // Check referrer
    if (!referrerDomain) return 'direct';

    // Check if referrer is from same domain (internal)
    if (typeof window !== 'undefined' && window.location) {
      if (referrerDomain === window.location.hostname) {
        return 'direct';
      }
    }

    // Check for known search engines
    const searchEngines = ['google', 'bing', 'yahoo', 'duckduckgo', 'baidu', 'yandex'];
    if (searchEngines.some(engine => referrerDomain.includes(engine))) {
      return 'organic';
    }

    // Check for known social platforms
    const socialPlatforms = [
      'facebook', 'instagram', 'twitter', 'x.com', 'linkedin',
      'pinterest', 'tiktok', 'youtube', 'reddit', 'snapchat'
    ];
    if (socialPlatforms.some(platform => referrerDomain.includes(platform))) {
      return 'social_organic';
    }

    // Default to referral
    return 'referral';
  }

  /**
   * Store attribution data in cookies
   */
  private async storeAttribution(source: TrafficSource): Promise<void> {
    // Always store last-touch (session cookie)
    await this.cookieAdapter.set(
      COOKIE_NAMES.LAST_TOUCH_SOURCE,
      JSON.stringify(source),
      { maxAge: 1800 } // 30 minutes
    );

    // Only store first-touch if not already set
    const existingFirstTouch = await this.cookieAdapter.get(COOKIE_NAMES.FIRST_TOUCH_SOURCE);
    if (!existingFirstTouch && source.source_classification !== 'direct') {
      await this.cookieAdapter.set(
        COOKIE_NAMES.FIRST_TOUCH_SOURCE,
        JSON.stringify(source),
        { maxAge: 2592000 } // 30 days
      );
    }
  }

  /**
   * Get first-touch attribution
   */
  async getFirstTouchAttribution(): Promise<TrafficSource | null> {
    const stored = await this.cookieAdapter.get(COOKIE_NAMES.FIRST_TOUCH_SOURCE);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    }
    return null;
  }

  /**
   * Get last-touch attribution
   */
  async getLastTouchAttribution(): Promise<TrafficSource | null> {
    const stored = await this.cookieAdapter.get(COOKIE_NAMES.LAST_TOUCH_SOURCE);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    }
    return null;
  }
}
