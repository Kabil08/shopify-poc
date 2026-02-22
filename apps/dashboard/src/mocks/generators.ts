import type {
  OverviewData,
  RealtimeData,
  AudienceData,
  BehaviorData,
  ConversionsData,
  LiveEvent,
  TimeSeriesPoint,
} from '../types/analytics';

// Generate time series data for the last N days
function generateTimeSeries(days: number, baseValue: number, variance: number): TimeSeriesPoint[] {
  const points: TimeSeriesPoint[] = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const value = Math.max(0, baseValue + Math.floor((Math.random() - 0.5) * variance * 2));
    points.push({
      timestamp: date.toISOString().split('T')[0],
      value,
    });
  }

  return points;
}

export function generateOverviewData(): OverviewData {
  return {
    metrics: {
      visitors: { label: 'Total Visitors', value: 12847, change: 12.5, trend: 'up' },
      pageViews: { label: 'Page Views', value: 45231, change: 8.3, trend: 'up' },
      sessions: { label: 'Sessions', value: 18934, change: 5.1, trend: 'up' },
      conversionRate: { label: 'Conversion Rate', value: 3.24, change: -0.5, trend: 'down' },
      avgSessionDuration: { label: 'Avg. Session Duration', value: 245, change: 15.2, trend: 'up' },
      bounceRate: { label: 'Bounce Rate', value: 42.1, change: -3.2, trend: 'up' },
    },
    visitorsOverTime: generateTimeSeries(30, 420, 150),
    pageViewsOverTime: generateTimeSeries(30, 1500, 400),
    topPages: [
      { path: '/', title: 'Home', views: 12453, uniqueVisitors: 8231, avgTimeOnPage: 45, bounceRate: 38 },
      { path: '/collections/all', title: 'All Products', views: 8721, uniqueVisitors: 6543, avgTimeOnPage: 62, bounceRate: 25 },
      { path: '/products/premium-blend', title: 'Premium Blend Coffee', views: 5432, uniqueVisitors: 4321, avgTimeOnPage: 95, bounceRate: 18 },
      { path: '/products/classic-roast', title: 'Classic Roast', views: 4231, uniqueVisitors: 3542, avgTimeOnPage: 78, bounceRate: 22 },
      { path: '/collections/new-arrivals', title: 'New Arrivals', views: 3891, uniqueVisitors: 2987, avgTimeOnPage: 54, bounceRate: 31 },
      { path: '/products/espresso-kit', title: 'Espresso Starter Kit', views: 3245, uniqueVisitors: 2654, avgTimeOnPage: 112, bounceRate: 15 },
      { path: '/about', title: 'About Us', views: 2187, uniqueVisitors: 1876, avgTimeOnPage: 89, bounceRate: 45 },
      { path: '/blog/brewing-guide', title: 'Brewing Guide', views: 1923, uniqueVisitors: 1654, avgTimeOnPage: 234, bounceRate: 12 },
    ],
    trafficSources: [
      { source: 'Google', classification: 'organic', sessions: 7234, percentage: 38.2 },
      { source: 'Direct', classification: 'direct', sessions: 4521, percentage: 23.9 },
      { source: 'Instagram', classification: 'social_organic', sessions: 2876, percentage: 15.2 },
      { source: 'Google Ads', classification: 'paid_search', sessions: 1987, percentage: 10.5 },
      { source: 'Facebook', classification: 'social_paid', sessions: 1234, percentage: 6.5 },
      { source: 'Email', classification: 'email', sessions: 687, percentage: 3.6 },
      { source: 'Referral', classification: 'referral', sessions: 395, percentage: 2.1 },
    ],
  };
}

export function generateRealtimeData(): RealtimeData {
  const pages = ['/', '/collections/all', '/products/premium-blend', '/products/classic-roast', '/cart', '/collections/new-arrivals'];
  const devices: ('desktop' | 'mobile' | 'tablet')[] = ['desktop', 'mobile', 'tablet'];
  const countries = ['US', 'UK', 'CA', 'DE', 'FR', 'AU', 'JP', 'BR'];
  const sources = ['Google', 'Direct', 'Instagram', 'Facebook', 'Email'];

  const liveVisitors = Array.from({ length: 23 }, (_, i) => ({
    visitorId: `rf_${Math.random().toString(36).substring(2, 8)}`,
    currentPage: pages[Math.floor(Math.random() * pages.length)],
    device: devices[Math.floor(Math.random() * devices.length)],
    country: countries[Math.floor(Math.random() * countries.length)],
    source: sources[Math.floor(Math.random() * sources.length)],
    timeOnSite: Math.floor(Math.random() * 600),
  }));

  return {
    activeVisitors: 23,
    eventsPerMinute: 47,
    liveVisitors,
    recentEvents: [],
    activePageViews: [
      { path: '/', count: 8 },
      { path: '/collections/all', count: 5 },
      { path: '/products/premium-blend', count: 4 },
      { path: '/cart', count: 3 },
      { path: '/products/classic-roast', count: 2 },
      { path: '/collections/new-arrivals', count: 1 },
    ],
  };
}

export function generateRealtimeEvent(): LiveEvent {
  const eventTypes = ['page_viewed', 'product_viewed', 'product_added_to_cart', 'scroll_depth', 'checkout_started'];
  const pages = ['/', '/collections/all', '/products/premium-blend', '/products/classic-roast', '/cart'];

  return {
    id: `evt_${Math.random().toString(36).substring(2, 8)}`,
    eventType: eventTypes[Math.floor(Math.random() * eventTypes.length)],
    visitorId: `rf_${Math.random().toString(36).substring(2, 8)}`,
    page: pages[Math.floor(Math.random() * pages.length)],
    timestamp: new Date().toISOString(),
  };
}

export function generateAudienceData(): AudienceData {
  return {
    devices: [
      { type: 'desktop', count: 7234, percentage: 56.3 },
      { type: 'mobile', count: 4876, percentage: 38.0 },
      { type: 'tablet', count: 737, percentage: 5.7 },
    ],
    browsers: [
      { name: 'Chrome', count: 6543, percentage: 50.9 },
      { name: 'Safari', count: 3421, percentage: 26.6 },
      { name: 'Firefox', count: 1234, percentage: 9.6 },
      { name: 'Edge', count: 987, percentage: 7.7 },
      { name: 'Samsung Internet', count: 432, percentage: 3.4 },
      { name: 'Other', count: 230, percentage: 1.8 },
    ],
    trafficChannels: [
      { source: 'Organic Search', classification: 'organic', sessions: 7234, percentage: 38.2 },
      { source: 'Direct', classification: 'direct', sessions: 4521, percentage: 23.9 },
      { source: 'Social', classification: 'social_organic', sessions: 4110, percentage: 21.7 },
      { source: 'Paid Search', classification: 'paid_search', sessions: 1987, percentage: 10.5 },
      { source: 'Email', classification: 'email', sessions: 687, percentage: 3.6 },
      { source: 'Referral', classification: 'referral', sessions: 395, percentage: 2.1 },
    ],
    newVsReturning: { new: 8234, returning: 4613 },
    topCountries: [
      { country: 'United States', visitors: 5432, percentage: 42.3 },
      { country: 'United Kingdom', visitors: 1876, percentage: 14.6 },
      { country: 'Canada', visitors: 1234, percentage: 9.6 },
      { country: 'Germany', visitors: 987, percentage: 7.7 },
      { country: 'France', visitors: 765, percentage: 6.0 },
      { country: 'Australia', visitors: 654, percentage: 5.1 },
      { country: 'Japan', visitors: 432, percentage: 3.4 },
      { country: 'Brazil', visitors: 321, percentage: 2.5 },
    ],
  };
}

export function generateBehaviorData(): BehaviorData {
  return {
    topPages: [
      { path: '/', title: 'Home', views: 12453, uniqueVisitors: 8231, avgTimeOnPage: 45, bounceRate: 38 },
      { path: '/collections/all', title: 'All Products', views: 8721, uniqueVisitors: 6543, avgTimeOnPage: 62, bounceRate: 25 },
      { path: '/products/premium-blend', title: 'Premium Blend Coffee', views: 5432, uniqueVisitors: 4321, avgTimeOnPage: 95, bounceRate: 18 },
      { path: '/products/classic-roast', title: 'Classic Roast', views: 4231, uniqueVisitors: 3542, avgTimeOnPage: 78, bounceRate: 22 },
      { path: '/collections/new-arrivals', title: 'New Arrivals', views: 3891, uniqueVisitors: 2987, avgTimeOnPage: 54, bounceRate: 31 },
    ],
    scrollDepth: [
      { milestone: 25, percentage: 82 },
      { milestone: 50, percentage: 61 },
      { milestone: 75, percentage: 38 },
      { milestone: 100, percentage: 21 },
    ],
    avgTimeOnPage: 73,
    topExitPages: [
      { path: '/cart', exits: 2341, exitRate: 34.5 },
      { path: '/', exits: 1876, exitRate: 15.1 },
      { path: '/products/premium-blend', exits: 987, exitRate: 18.2 },
      { path: '/collections/all', exits: 876, exitRate: 10.0 },
      { path: '/about', exits: 543, exitRate: 24.8 },
    ],
    topEntryPages: [
      { path: '/', entries: 8765 },
      { path: '/collections/all', entries: 3456 },
      { path: '/products/premium-blend', entries: 2345 },
      { path: '/blog/brewing-guide', entries: 1234 },
      { path: '/collections/new-arrivals', entries: 987 },
    ],
  };
}

export function generateConversionsData(): ConversionsData {
  return {
    funnel: [
      { name: 'Page View', count: 12847, dropoff: 0 },
      { name: 'Product View', count: 8432, dropoff: 34.4 },
      { name: 'Add to Cart', count: 2876, dropoff: 65.9 },
      { name: 'Checkout Started', count: 1234, dropoff: 57.1 },
      { name: 'Purchase', count: 416, dropoff: 66.3 },
    ],
    conversionRate: 3.24,
    totalConversions: 416,
    cartAbandonmentRate: 66.3,
    avgOrderValue: 67.50,
    conversionsOverTime: generateTimeSeries(30, 14, 6),
  };
}
