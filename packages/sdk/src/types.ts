// SDK Configuration
export interface SDKConfig {
  mode: 'hybrid' | 'pixel-only';
  endpoint?: string;
  debug?: boolean;
  batchSize?: number;
  flushInterval?: number;
  tracking?: TrackingConfig;
}

export interface TrackingConfig {
  scrollDepth?: boolean;
  timeOnPage?: boolean;
  exitIntent?: boolean;
  clicks?: boolean;
}

// Event Types
export type EventType =
  | 'page_viewed'
  | 'product_viewed'
  | 'product_added_to_cart'
  | 'product_removed_from_cart'
  | 'cart_viewed'
  | 'checkout_started'
  | 'checkout_completed'
  | 'checkout_address_info_submitted'
  | 'checkout_shipping_info_submitted'
  | 'payment_info_submitted'
  | 'search_submitted'
  | 'collection_viewed'
  // Custom DOM events (Hybrid mode only)
  | 'scroll_depth'
  | 'time_on_page'
  | 'exit_intent'
  | 'click'
  | 'tab_visibility';

// Channel Types
export type Channel = 'web_desktop' | 'web_mobile' | 'app_ios' | 'app_android' | 'chatbot';

// Traffic Source
export interface TrafficSource {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  gclid?: string;
  fbclid?: string;
  ttclid?: string;
  referrer_url?: string;
  referrer_domain?: string;
  landing_page?: string;
  source_classification: 'direct' | 'organic' | 'paid_search' | 'social_organic' | 'social_paid' | 'email' | 'affiliate' | 'referral';
}

// Device Context
export interface DeviceContext {
  user_agent: string;
  device_type: 'desktop' | 'mobile' | 'tablet';
  browser_name: string;
  browser_version: string;
  os_name: string;
  os_version: string;
  screen_width?: number;
  screen_height?: number;
  viewport_width?: number;
  viewport_height?: number;
  device_pixel_ratio?: number;
  language: string;
  timezone: string;
}

// Session Behavior
export interface SessionBehavior {
  pages_viewed: number;
  products_viewed: number;
  time_on_site: number;
  scroll_depths: number[];
  cart_interactions: number;
}

// Product Context
export interface ProductContext {
  product_id: string;
  product_title: string;
  product_type?: string;
  vendor?: string;
  sku?: string;
  variant_id?: string;
  variant_title?: string;
  price: number;
  currency: string;
  quantity?: number;
  image_url?: string;
}

// Cart State
export interface CartState {
  cart_id?: string;
  item_count: number;
  total_price: number;
  currency: string;
  items: CartItem[];
}

export interface CartItem {
  product_id: string;
  variant_id?: string;
  title: string;
  quantity: number;
  price: number;
}

// Geo Context
export interface GeoContext {
  timezone: string;
  language: string;
  // Server-side only (not available client-side)
  country?: string;
  region?: string;
  city?: string;
}

// Consent Status
export interface ConsentStatus {
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
  timestamp?: string;
}

// Master Payload
export interface AnalyticsPayload {
  // Identifiers
  session_id: string;
  visitor_id: string;
  customer_id?: string;

  // Event Info
  event_type: EventType;
  event_id: string;
  timestamp: string;

  // Mode
  mode: 'hybrid' | 'pixel-only' | 'hybrid-pixel';

  // Context
  channel: Channel;
  traffic_source?: TrafficSource;
  device_context?: DeviceContext;
  session_behavior?: SessionBehavior;

  // E-commerce
  product_context?: ProductContext;
  cart_state?: CartState;

  // Geo & Consent
  geo_context?: GeoContext;
  consent_status?: ConsentStatus;

  // Custom Data
  custom_data?: Record<string, unknown>;
}

// Shopify Web Pixels Event (from Shopify's API)
export interface ShopifyPixelEvent {
  id: string;
  name: string;
  timestamp: string;
  data: Record<string, unknown>;
  context: {
    document?: {
      location: {
        href: string;
        pathname: string;
        search: string;
        hash: string;
      };
      referrer: string;
      title: string;
    };
    navigator?: {
      language: string;
      userAgent: string;
    };
    window?: {
      innerWidth: number;
      innerHeight: number;
      outerWidth: number;
      outerHeight: number;
      screenX: number;
      screenY: number;
    };
  };
  clientId?: string;
}

// Cookie Names
export const COOKIE_NAMES = {
  VISITOR_ID: '_rf_vid',
  SESSION_ID: '_rf_sid',
  FIRST_TOUCH_SOURCE: '_rf_src',
  LAST_TOUCH_SOURCE: '_rf_lsrc',
  VISIT_COUNT: '_rf_vc',
  LAST_VISIT: '_rf_lv',
  CONSENT: '_rf_consent',
} as const;

// LocalStorage Keys
export const STORAGE_KEYS = {
  SESSION_DATA: 'rf_session_data',
  HISTORY: 'rf_history',
  PRODUCT_VIEWS: 'rf_product_views',
  SEARCH_HISTORY: 'rf_search_history',
  CART_HISTORY: 'rf_cart_history',
} as const;
