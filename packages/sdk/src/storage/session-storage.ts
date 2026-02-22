/**
 * SessionStorage adapter that works in both DOM and Shopify Web Pixels sandbox
 */
export class SessionStorageAdapter {
  private isPixelSandbox: boolean;

  constructor() {
    // Detect if running in Shopify Web Pixels sandbox
    this.isPixelSandbox = typeof window !== 'undefined' &&
      // @ts-expect-error - browser is a Shopify Web Pixels global
      typeof browser !== 'undefined' &&
      // @ts-expect-error - browser.sessionStorage is a Shopify Web Pixels API
      typeof browser.sessionStorage !== 'undefined';
  }

  /**
   * Get item from sessionStorage
   */
  async getItem(key: string): Promise<string | null> {
    if (this.isPixelSandbox) {
      return this.getFromSandbox(key);
    }
    return this.getFromDOM(key);
  }

  /**
   * Set item in sessionStorage
   */
  async setItem(key: string, value: string): Promise<void> {
    if (this.isPixelSandbox) {
      return this.setInSandbox(key, value);
    }
    return this.setInDOM(key, value);
  }

  /**
   * Remove item from sessionStorage
   */
  async removeItem(key: string): Promise<void> {
    if (this.isPixelSandbox) {
      return this.removeFromSandbox(key);
    }
    return this.removeFromDOM(key);
  }

  /**
   * Clear all items from sessionStorage
   */
  async clear(): Promise<void> {
    if (this.isPixelSandbox) {
      return this.clearSandbox();
    }
    return this.clearDOM();
  }

  /**
   * Get item from DOM sessionStorage
   */
  private getFromDOM(key: string): string | null {
    if (typeof sessionStorage === 'undefined') {
      return null;
    }

    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  }

  /**
   * Set item in DOM sessionStorage
   */
  private setInDOM(key: string, value: string): void {
    if (typeof sessionStorage === 'undefined') {
      return;
    }

    try {
      sessionStorage.setItem(key, value);
    } catch {
      // Silently fail
    }
  }

  /**
   * Remove item from DOM sessionStorage
   */
  private removeFromDOM(key: string): void {
    if (typeof sessionStorage === 'undefined') {
      return;
    }

    try {
      sessionStorage.removeItem(key);
    } catch {
      // Silently fail
    }
  }

  /**
   * Clear DOM sessionStorage
   */
  private clearDOM(): void {
    if (typeof sessionStorage === 'undefined') {
      return;
    }

    try {
      sessionStorage.clear();
    } catch {
      // Silently fail
    }
  }

  /**
   * Get item from Shopify Web Pixels sandbox sessionStorage
   */
  private async getFromSandbox(key: string): Promise<string | null> {
    try {
      // @ts-expect-error - browser is a Shopify Web Pixels global
      const value = await browser.sessionStorage.getItem(key);
      return value || null;
    } catch {
      return null;
    }
  }

  /**
   * Set item in Shopify Web Pixels sandbox sessionStorage
   */
  private async setInSandbox(key: string, value: string): Promise<void> {
    try {
      // @ts-expect-error - browser is a Shopify Web Pixels global
      await browser.sessionStorage.setItem(key, value);
    } catch {
      // Silently fail
    }
  }

  /**
   * Remove item from Shopify Web Pixels sandbox sessionStorage
   */
  private async removeFromSandbox(key: string): Promise<void> {
    try {
      // @ts-expect-error - browser is a Shopify Web Pixels global
      await browser.sessionStorage.removeItem(key);
    } catch {
      // Silently fail
    }
  }

  /**
   * Clear Shopify Web Pixels sandbox sessionStorage
   */
  private async clearSandbox(): Promise<void> {
    try {
      // @ts-expect-error - browser is a Shopify Web Pixels global
      await browser.sessionStorage.clear();
    } catch {
      // Silently fail
    }
  }
}
