export interface MetricData {
  label: string;
  value: number;
  change: number; // percentage change from previous period
  trend: 'up' | 'down' | 'neutral';
}

export interface TimeSeriesPoint {
  timestamp: string;
  value: number;
}

export interface PageViewData {
  path: string;
  title: string;
  views: number;
  uniqueVisitors: number;
  avgTimeOnPage: number; // seconds
  bounceRate: number; // percentage
}

export interface TrafficSourceData {
  source: string;
  classification: 'direct' | 'organic' | 'paid_search' | 'social_organic' | 'social_paid' | 'email' | 'affiliate' | 'referral';
  sessions: number;
  percentage: number;
}

export interface DeviceData {
  type: 'desktop' | 'mobile' | 'tablet';
  count: number;
  percentage: number;
}

export interface BrowserData {
  name: string;
  count: number;
  percentage: number;
}

export interface FunnelStep {
  name: string;
  count: number;
  dropoff: number; // percentage
}

export interface LiveVisitor {
  visitorId: string;
  currentPage: string;
  device: 'desktop' | 'mobile' | 'tablet';
  country: string;
  source: string;
  timeOnSite: number; // seconds
}

export interface LiveEvent {
  id: string;
  eventType: string;
  visitorId: string;
  page: string;
  timestamp: string;
  data?: Record<string, unknown>;
}

export interface ScrollDepthData {
  milestone: number; // 25, 50, 75, 100
  percentage: number; // of visitors reaching this depth
}

export interface OverviewData {
  metrics: {
    visitors: MetricData;
    pageViews: MetricData;
    sessions: MetricData;
    conversionRate: MetricData;
    avgSessionDuration: MetricData;
    bounceRate: MetricData;
  };
  visitorsOverTime: TimeSeriesPoint[];
  pageViewsOverTime: TimeSeriesPoint[];
  topPages: PageViewData[];
  trafficSources: TrafficSourceData[];
}

export interface RealtimeData {
  activeVisitors: number;
  eventsPerMinute: number;
  liveVisitors: LiveVisitor[];
  recentEvents: LiveEvent[];
  activePageViews: { path: string; count: number }[];
}

export interface AudienceData {
  devices: DeviceData[];
  browsers: BrowserData[];
  trafficChannels: TrafficSourceData[];
  newVsReturning: { new: number; returning: number };
  topCountries: { country: string; visitors: number; percentage: number }[];
}

export interface BehaviorData {
  topPages: PageViewData[];
  scrollDepth: ScrollDepthData[];
  avgTimeOnPage: number;
  topExitPages: { path: string; exits: number; exitRate: number }[];
  topEntryPages: { path: string; entries: number }[];
}

export interface ConversionsData {
  funnel: FunnelStep[];
  conversionRate: number;
  totalConversions: number;
  cartAbandonmentRate: number;
  avgOrderValue: number;
  conversionsOverTime: TimeSeriesPoint[];
}
