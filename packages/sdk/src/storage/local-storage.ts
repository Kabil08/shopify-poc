/**
 * LocalStorage adapter that works in both DOM and Shopify Web Pixels sandbox
 */
export class LocalStorageAdapter {
  private isPixelSandbox: boolean;

  constructor() {
    // Detect if running in Shopify Web Pixels sandbox
    this.isPixelSandbox = typeof window !== 'undefined' &&
      // @ts-expect-error - browser is a Shopify Web Pixels global
      typeof browser !== 'undefined' &&
      // @ts-expect-error - browser.localStorage is a Shopify Web Pixels API
      typeof browser.localStorage !== 'undefined';
  }

  /**
   * Get item from localStorage
   */
  async getItem(key: string): Promise<string | null> {
    if (this.isPixelSandbox) {
      return this.getFromSandbox(key);
    }
    return this.getFromDOM(key);
  }

  /**
   * Set item in localStorage
   */
  async setItem(key: string, value: string): Promise<void> {
    if (this.isPixelSandbox) {
      return this.setInSandbox(key, value);
    }
    return this.setInDOM(key, value);
  }

  /**
   * Remove item from localStorage
   */
  async removeItem(key: string): Promise<void> {
    if (this.isPixelSandbox) {
      return this.removeFromSandbox(key);
    }
    return this.removeFromDOM(key);
  }

  /**
   * Clear all items from localStorage
   */
  async clear(): Promise<void> {
    if (this.isPixelSandbox) {
      return this.clearSandbox();
    }
    return this.clearDOM();
  }

  /**
   * Get item from DOM localStorage
   */
  private getFromDOM(key: string): string | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    try {
      return localStorage.getItem(key);
    } catch {
      // localStorage might be disabled
      return null;
    }
  }

  /**
   * Set item in DOM localStorage
   */
  private setInDOM(key: string, value: string): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    try {
      localStorage.setItem(key, value);
    } catch {
      // localStorage might be full or disabled
    }
  }

  /**
   * Remove item from DOM localStorage
   */
  private removeFromDOM(key: string): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    try {
      localStorage.removeItem(key);
    } catch {
      // Silently fail
    }
  }

  /**
   * Clear DOM localStorage
   */
  private clearDOM(): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    try {
      localStorage.clear();
    } catch {
      // Silently fail
    }
  }

  /**
   * Get item from Shopify Web Pixels sandbox localStorage
   */
  private async getFromSandbox(key: string): Promise<string | null> {
    try {
      // @ts-expect-error - browser is a Shopify Web Pixels global
      const value = await browser.localStorage.getItem(key);
      return value || null;
    } catch {
      return null;
    }
  }

  /**
   * Set item in Shopify Web Pixels sandbox localStorage
   */
  private async setInSandbox(key: string, value: string): Promise<void> {
    try {
      // @ts-expect-error - browser is a Shopify Web Pixels global
      await browser.localStorage.setItem(key, value);
    } catch {
      // Silently fail
    }
  }

  /**
   * Remove item from Shopify Web Pixels sandbox localStorage
   */
  private async removeFromSandbox(key: string): Promise<void> {
    try {
      // @ts-expect-error - browser is a Shopify Web Pixels global
      await browser.localStorage.removeItem(key);
    } catch {
      // Silently fail
    }
  }

  /**
   * Clear Shopify Web Pixels sandbox localStorage
   */
  private async clearSandbox(): Promise<void> {
    try {
      // @ts-expect-error - browser is a Shopify Web Pixels global
      await browser.localStorage.clear();
    } catch {
      // Silently fail
    }
  }
}
