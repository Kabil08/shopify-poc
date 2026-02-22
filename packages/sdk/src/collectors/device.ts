import { DeviceContext, Channel } from '../types';

/**
 * Device and browser information collector
 * Works in Hybrid mode (DOM environment)
 */
export class DeviceCollector {
  /**
   * Collect full device context (Hybrid mode only)
   */
  collect(): DeviceContext {
    const ua = this.getUserAgent();

    return {
      user_agent: ua,
      device_type: this.getDeviceType(ua),
      browser_name: this.getBrowserName(ua),
      browser_version: this.getBrowserVersion(ua),
      os_name: this.getOSName(ua),
      os_version: this.getOSVersion(ua),
      screen_width: this.getScreenWidth(),
      screen_height: this.getScreenHeight(),
      viewport_width: this.getViewportWidth(),
      viewport_height: this.getViewportHeight(),
      device_pixel_ratio: this.getDevicePixelRatio(),
      language: this.getLanguage(),
      timezone: this.getTimezone(),
    };
  }

  /**
   * Get channel based on device type
   */
  getChannel(): Channel {
    const deviceType = this.getDeviceType(this.getUserAgent());

    switch (deviceType) {
      case 'mobile':
        return 'web_mobile';
      case 'tablet':
        return 'web_mobile';
      default:
        return 'web_desktop';
    }
  }

  /**
   * Get user agent string
   */
  getUserAgent(): string {
    if (typeof navigator !== 'undefined') {
      return navigator.userAgent;
    }
    return '';
  }

  /**
   * Detect device type from user agent
   */
  getDeviceType(ua: string): 'desktop' | 'mobile' | 'tablet' {
    const mobileRegex = /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i;
    const tabletRegex = /iPad|Android(?!.*Mobile)|Tablet/i;

    if (tabletRegex.test(ua)) {
      return 'tablet';
    }
    if (mobileRegex.test(ua)) {
      return 'mobile';
    }
    return 'desktop';
  }

  /**
   * Extract browser name from user agent
   */
  getBrowserName(ua: string): string {
    if (ua.includes('Firefox')) return 'Firefox';
    if (ua.includes('SamsungBrowser')) return 'Samsung Internet';
    if (ua.includes('Opera') || ua.includes('OPR')) return 'Opera';
    if (ua.includes('Edge')) return 'Edge';
    if (ua.includes('Edg')) return 'Edge';
    if (ua.includes('Chrome')) return 'Chrome';
    if (ua.includes('Safari')) return 'Safari';
    if (ua.includes('MSIE') || ua.includes('Trident')) return 'Internet Explorer';
    return 'Unknown';
  }

  /**
   * Extract browser version from user agent
   */
  getBrowserVersion(ua: string): string {
    const browserName = this.getBrowserName(ua);
    let match: RegExpMatchArray | null = null;

    switch (browserName) {
      case 'Firefox':
        match = ua.match(/Firefox\/(\d+\.?\d*)/);
        break;
      case 'Samsung Internet':
        match = ua.match(/SamsungBrowser\/(\d+\.?\d*)/);
        break;
      case 'Opera':
        match = ua.match(/(?:Opera|OPR)\/(\d+\.?\d*)/);
        break;
      case 'Edge':
        match = ua.match(/(?:Edge|Edg)\/(\d+\.?\d*)/);
        break;
      case 'Chrome':
        match = ua.match(/Chrome\/(\d+\.?\d*)/);
        break;
      case 'Safari':
        match = ua.match(/Version\/(\d+\.?\d*)/);
        break;
      case 'Internet Explorer':
        match = ua.match(/(?:MSIE |rv:)(\d+\.?\d*)/);
        break;
    }

    return match ? match[1] : 'Unknown';
  }

  /**
   * Extract OS name from user agent
   */
  getOSName(ua: string): string {
    if (ua.includes('Windows NT')) return 'Windows';
    if (ua.includes('Mac OS X')) return 'macOS';
    if (ua.includes('iPhone') || ua.includes('iPad')) return 'iOS';
    if (ua.includes('Android')) return 'Android';
    if (ua.includes('Linux')) return 'Linux';
    if (ua.includes('CrOS')) return 'Chrome OS';
    return 'Unknown';
  }

  /**
   * Extract OS version from user agent
   */
  getOSVersion(ua: string): string {
    const osName = this.getOSName(ua);
    let match: RegExpMatchArray | null = null;

    switch (osName) {
      case 'Windows':
        match = ua.match(/Windows NT (\d+\.?\d*)/);
        if (match) {
          const ntVersion = match[1];
          // Map NT version to Windows version
          const versionMap: Record<string, string> = {
            '10.0': '10/11',
            '6.3': '8.1',
            '6.2': '8',
            '6.1': '7',
            '6.0': 'Vista',
          };
          return versionMap[ntVersion] || ntVersion;
        }
        break;
      case 'macOS':
        match = ua.match(/Mac OS X (\d+[._]\d+[._]?\d*)/);
        break;
      case 'iOS':
        match = ua.match(/OS (\d+[._]\d+[._]?\d*)/);
        break;
      case 'Android':
        match = ua.match(/Android (\d+\.?\d*)/);
        break;
    }

    if (match) {
      return match[1].replace(/_/g, '.');
    }

    return 'Unknown';
  }

  /**
   * Get screen width
   */
  getScreenWidth(): number | undefined {
    if (typeof screen !== 'undefined') {
      return screen.width;
    }
    return undefined;
  }

  /**
   * Get screen height
   */
  getScreenHeight(): number | undefined {
    if (typeof screen !== 'undefined') {
      return screen.height;
    }
    return undefined;
  }

  /**
   * Get viewport width
   */
  getViewportWidth(): number | undefined {
    if (typeof window !== 'undefined') {
      return window.innerWidth;
    }
    return undefined;
  }

  /**
   * Get viewport height
   */
  getViewportHeight(): number | undefined {
    if (typeof window !== 'undefined') {
      return window.innerHeight;
    }
    return undefined;
  }

  /**
   * Get device pixel ratio
   */
  getDevicePixelRatio(): number | undefined {
    if (typeof window !== 'undefined') {
      return window.devicePixelRatio;
    }
    return undefined;
  }

  /**
   * Get browser language
   */
  getLanguage(): string {
    if (typeof navigator !== 'undefined') {
      return navigator.language || 'en';
    }
    return 'en';
  }

  /**
   * Get user timezone
   */
  getTimezone(): string {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return 'UTC';
    }
  }
}
