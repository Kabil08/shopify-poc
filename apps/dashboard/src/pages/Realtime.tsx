import { useState, useEffect, useMemo } from 'react';
import { generateRealtimeData, generateRealtimeEvent } from '../mocks/generators';
import type { LiveEvent } from '../types/analytics';

const EVENT_TYPE_COLORS: Record<string, { bg: string; text: string }> = {
  page_viewed: { bg: 'bg-blue-100', text: 'text-blue-700' },
  product_viewed: { bg: 'bg-purple-100', text: 'text-purple-700' },
  product_added_to_cart: { bg: 'bg-green-100', text: 'text-green-700' },
  scroll_depth: { bg: 'bg-amber-100', text: 'text-amber-700' },
  checkout_started: { bg: 'bg-rose-100', text: 'text-rose-700' },
};

const DEVICE_ICONS: Record<string, string> = {
  desktop: '\u{1F5A5}',
  mobile: '\u{1F4F1}',
  tablet: '\u{1F4BB}',
};

function formatTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

function formatTimeOnSite(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

function formatEventType(eventType: string): string {
  return eventType
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function Realtime() {
  const initialData = useMemo(() => generateRealtimeData(), []);

  const [events, setEvents] = useState<LiveEvent[]>(initialData.recentEvents);
  const [activeVisitors] = useState(initialData.activeVisitors);
  const [eventsPerMinute] = useState(initialData.eventsPerMinute);
  const [activePages] = useState(initialData.activePageViews);
  const [liveVisitors] = useState(initialData.liveVisitors);

  useEffect(() => {
    const interval = setInterval(() => {
      const newEvent = generateRealtimeEvent();
      setEvents((prev) => [newEvent, ...prev].slice(0, 20));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const maxPageCount = Math.max(...activePages.map((p) => p.count));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Realtime</h1>
        <p className="mt-1 text-sm text-gray-500">
          Live view of your site activity
        </p>
      </div>

      {/* Hero Metrics */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {/* Active Visitors */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-green-500" />
            </span>
            <span className="text-sm font-medium text-gray-500">
              Active Visitors
            </span>
          </div>
          <p className="text-5xl font-bold text-gray-900">{activeVisitors}</p>
          <p className="mt-1 text-xs text-gray-400">Right now on your site</p>
        </div>

        {/* Events Per Minute */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-sm font-medium text-gray-500">
              Events per Minute
            </span>
          </div>
          <p className="text-5xl font-bold text-gray-900">{eventsPerMinute}</p>
          <p className="mt-1 text-xs text-gray-400">
            Interactions happening now
          </p>
        </div>
      </div>

      {/* Active Pages + Live Event Stream */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Active Pages */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Active Pages
          </h2>
          <div className="space-y-3">
            {activePages.map((page) => {
              const barWidth = (page.count / maxPageCount) * 100;
              return (
                <div key={page.path}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700 truncate max-w-[70%]">
                      {page.path}
                    </span>
                    <span className="text-sm font-semibold text-gray-900">
                      {page.count} visitors
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Event Stream */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Live Event Stream
          </h2>
          <div className="overflow-y-auto max-h-80 space-y-2 pr-1">
            {events.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">
                Waiting for events...
              </p>
            ) : (
              events.map((event) => {
                const colors = EVENT_TYPE_COLORS[event.eventType] ?? {
                  bg: 'bg-gray-100',
                  text: 'text-gray-700',
                };
                return (
                  <div
                    key={event.id}
                    className="flex items-center gap-3 rounded-lg border border-gray-100 px-3 py-2 transition-colors hover:bg-gray-50"
                  >
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${colors.bg} ${colors.text} whitespace-nowrap`}
                    >
                      {formatEventType(event.eventType)}
                    </span>
                    <span className="text-sm text-gray-600 truncate flex-1">
                      {event.page}
                    </span>
                    <span className="text-xs text-gray-400 whitespace-nowrap">
                      {event.visitorId}
                    </span>
                    <span className="text-xs text-gray-400 whitespace-nowrap">
                      {formatTime(event.timestamp)}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Live Visitors Table */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Live Visitors
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Visitor ID
                </th>
                <th className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Current Page
                </th>
                <th className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Device
                </th>
                <th className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Country
                </th>
                <th className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Source
                </th>
                <th className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-right">
                  Time on Site
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {liveVisitors.map((visitor) => (
                <tr
                  key={visitor.visitorId}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="py-3 text-sm font-mono text-gray-700">
                    {visitor.visitorId}
                  </td>
                  <td className="py-3 text-sm text-gray-600">
                    {visitor.currentPage}
                  </td>
                  <td className="py-3 text-sm text-gray-600">
                    <span className="mr-1.5" role="img" aria-label={visitor.device}>
                      {DEVICE_ICONS[visitor.device]}
                    </span>
                    {visitor.device}
                  </td>
                  <td className="py-3 text-sm text-gray-600">
                    {visitor.country}
                  </td>
                  <td className="py-3 text-sm text-gray-600">
                    {visitor.source}
                  </td>
                  <td className="py-3 text-sm text-gray-600 text-right tabular-nums">
                    {formatTimeOnSite(visitor.timeOnSite)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
