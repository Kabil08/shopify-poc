export interface CookieOptions {
  maxAge?: number;
  path?: string;
  domain?: string;
  secure?: boolean;
  sameSite?: 'strict' | 'lax' | 'none';
}

/**
 * Cookie adapter that works in both DOM and Shopify Web Pixels sandbox
 */
export class CookieAdapter {
  private isPixelSandbox: boolean;

  constructor() {
    // Detect if running in Shopify Web Pixels sandbox
    this.isPixelSandbox = typeof window !== 'undefined' &&
      // @ts-expect-error - browser is a Shopify Web Pixels global
      typeof browser !== 'undefined' &&
      // @ts-expect-error - browser.cookie is a Shopify Web Pixels API
      typeof browser.cookie !== 'undefined';
  }

  /**
   * Get cookie value
   */
  async get(name: string): Promise<string | null> {
    if (this.isPixelSandbox) {
      return this.getFromSandbox(name);
    }
    return this.getFromDOM(name);
  }

  /**
   * Set cookie value
   */
  async set(name: string, value: string, options: CookieOptions = {}): Promise<void> {
    if (this.isPixelSandbox) {
      return this.setInSandbox(name, value, options);
    }
    return this.setInDOM(name, value, options);
  }

  /**
   * Remove cookie
   */
  async remove(name: string): Promise<void> {
    await this.set(name, '', { maxAge: 0 });
  }

  /**
   * Get cookie from DOM (standard browser)
   */
  private getFromDOM(name: string): string | null {
    if (typeof document === 'undefined') {
      return null;
    }

    const cookies = document.cookie.split(';');
    for (const cookie of cookies) {
      const [cookieName, cookieValue] = cookie.trim().split('=');
      if (cookieName === name) {
        return decodeURIComponent(cookieValue);
      }
    }
    return null;
  }

  /**
   * Set cookie in DOM (standard browser)
   */
  private setInDOM(name: string, value: string, options: CookieOptions = {}): void {
    if (typeof document === 'undefined') {
      return;
    }

    const parts = [
      `${encodeURIComponent(name)}=${encodeURIComponent(value)}`,
    ];

    if (options.maxAge !== undefined) {
      parts.push(`max-age=${options.maxAge}`);
    }

    if (options.path) {
      parts.push(`path=${options.path}`);
    } else {
      parts.push('path=/');
    }

    if (options.domain) {
      parts.push(`domain=${options.domain}`);
    }

    if (options.secure) {
      parts.push('secure');
    }

    if (options.sameSite) {
      parts.push(`samesite=${options.sameSite}`);
    }

    document.cookie = parts.join('; ');
  }

  /**
   * Get cookie from Shopify Web Pixels sandbox
   */
  private async getFromSandbox(name: string): Promise<string | null> {
    try {
      // @ts-expect-error - browser is a Shopify Web Pixels global
      const value = await browser.cookie.get(name);
      return value || null;
    } catch {
      return null;
    }
  }

  /**
   * Set cookie in Shopify Web Pixels sandbox
   */
  private async setInSandbox(name: string, value: string, options: CookieOptions = {}): Promise<void> {
    try {
      const cookieString = this.buildCookieString(name, value, options);
      // @ts-expect-error - browser is a Shopify Web Pixels global
      await browser.cookie.set(cookieString);
    } catch {
      // Silently fail in sandbox
    }
  }

  /**
   * Build cookie string for sandbox
   */
  private buildCookieString(name: string, value: string, options: CookieOptions): string {
    const parts = [
      `${encodeURIComponent(name)}=${encodeURIComponent(value)}`,
    ];

    if (options.maxAge !== undefined) {
      parts.push(`max-age=${options.maxAge}`);
    }

    parts.push('path=/');

    return parts.join('; ');
  }
}
