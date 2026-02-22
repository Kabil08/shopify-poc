import { STORAGE_KEYS } from '../types';
import { LocalStorageAdapter } from '../storage/local-storage';

interface PageViewData {
  url: string;
  path: string;
  title: string;
  timestamp: string;
  referrer: string;
}

/**
 * Page view and navigation collector
 * Works in Hybrid mode (DOM environment)
 */
export class PageCollector {
  private localStorageAdapter: LocalStorageAdapter;
  private currentPageData: PageViewData | null = null;
  private pagesViewedThisSession: number = 0;

  constructor() {
    this.localStorageAdapter = new LocalStorageAdapter();
  }

  /**
   * Collect current page data
   */
  collect(): PageViewData {
    const pageData: PageViewData = {
      url: this.getFullURL(),
      path: this.getPath(),
      title: this.getTitle(),
      timestamp: new Date().toISOString(),
      referrer: this.getReferrer(),
    };

    this.currentPageData = pageData;
    this.pagesViewedThisSession++;

    return pageData;
  }

  /**
   * Get full URL
   */
  getFullURL(): string {
    if (typeof window !== 'undefined' && window.location) {
      return window.location.href;
    }
    return '';
  }

  /**
   * Get path without query string
   */
  getPath(): string {
    if (typeof window !== 'undefined' && window.location) {
      return window.location.pathname;
    }
    return '/';
  }

  /**
   * Get page title
   */
  getTitle(): string {
    if (typeof document !== 'undefined') {
      return document.title;
    }
    return '';
  }

  /**
   * Get referrer
   */
  getReferrer(): string {
    if (typeof document !== 'undefined') {
      return document.referrer;
    }
    return '';
  }

  /**
   * Get query parameters
   */
  getQueryParams(): Record<string, string> {
    if (typeof window !== 'undefined' && window.location) {
      const params: Record<string, string> = {};
      const searchParams = new URLSearchParams(window.location.search);
      searchParams.forEach((value, key) => {
        params[key] = value;
      });
      return params;
    }
    return {};
  }

  /**
   * Get hash fragment
   */
  getHash(): string {
    if (typeof window !== 'undefined' && window.location) {
      return window.location.hash;
    }
    return '';
  }

  /**
   * Get number of pages viewed this session
   */
  getPagesViewedThisSession(): number {
    return this.pagesViewedThisSession;
  }

  /**
   * Get current page data
   */
  getCurrentPageData(): PageViewData | null {
    return this.currentPageData;
  }

  /**
   * Store page view in history
   */
  async storePageView(pageData: PageViewData): Promise<void> {
    try {
      const historyStr = await this.localStorageAdapter.getItem(STORAGE_KEYS.HISTORY);
      const history: PageViewData[] = historyStr ? JSON.parse(historyStr) : [];

      // Add new page view
      history.push(pageData);

      // Keep only last 100 page views to save space
      const trimmedHistory = history.slice(-100);

      await this.localStorageAdapter.setItem(
        STORAGE_KEYS.HISTORY,
        JSON.stringify(trimmedHistory)
      );
    } catch {
      // Silently fail
    }
  }

  /**
   * Get page view history
   */
  async getPageViewHistory(): Promise<PageViewData[]> {
    try {
      const historyStr = await this.localStorageAdapter.getItem(STORAGE_KEYS.HISTORY);
      return historyStr ? JSON.parse(historyStr) : [];
    } catch {
      return [];
    }
  }

  /**
   * Check if this is a product page
   */
  isProductPage(): boolean {
    const path = this.getPath();
    return path.includes('/products/');
  }

  /**
   * Check if this is a collection page
   */
  isCollectionPage(): boolean {
    const path = this.getPath();
    return path.includes('/collections/');
  }

  /**
   * Check if this is the cart page
   */
  isCartPage(): boolean {
    const path = this.getPath();
    return path === '/cart' || path.includes('/cart');
  }

  /**
   * Check if this is a checkout page
   */
  isCheckoutPage(): boolean {
    const path = this.getPath();
    return path.includes('/checkout');
  }

  /**
   * Get page type
   */
  getPageType(): 'home' | 'product' | 'collection' | 'cart' | 'checkout' | 'search' | 'other' {
    const path = this.getPath();

    if (path === '/' || path === '') return 'home';
    if (this.isProductPage()) return 'product';
    if (this.isCollectionPage()) return 'collection';
    if (this.isCartPage()) return 'cart';
    if (this.isCheckoutPage()) return 'checkout';
    if (path.includes('/search')) return 'search';

    return 'other';
  }
}
