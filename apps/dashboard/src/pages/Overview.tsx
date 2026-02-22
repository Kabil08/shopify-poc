import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { generateOverviewData } from '../mocks/generators';
import { MetricCard } from '../components/widgets/MetricCard';

export function Overview() {
  const data = useMemo(() => generateOverviewData(), []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Overview</h1>
        <p className="text-slate-500 mt-1">Your analytics at a glance</p>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricCard metric={data.metrics.visitors} />
        <MetricCard metric={data.metrics.pageViews} />
        <MetricCard metric={data.metrics.sessions} />
        <MetricCard metric={data.metrics.conversionRate} format="percentage" />
        <MetricCard metric={data.metrics.avgSessionDuration} format="duration" />
        <MetricCard metric={data.metrics.bounceRate} format="percentage" />
      </div>

      {/* Visitors Over Time Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          Visitors Over Time
        </h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.visitorsOverTime}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="timestamp"
                tick={{ fontSize: 12, fill: '#64748b' }}
                tickFormatter={(value: string) => {
                  const date = new Date(value);
                  return `${date.getMonth() + 1}/${date.getDate()}`;
                }}
              />
              <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
              <Tooltip
                labelFormatter={(label: string) => {
                  const date = new Date(label);
                  return date.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });
                }}
                formatter={(value: number) => [value.toLocaleString(), 'Visitors']}
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#6366f1"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, fill: '#6366f1' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Section: Top Pages + Traffic Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Pages Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Top Pages
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-2 font-medium text-slate-500">
                    Path
                  </th>
                  <th className="text-left py-3 px-2 font-medium text-slate-500">
                    Title
                  </th>
                  <th className="text-right py-3 px-2 font-medium text-slate-500">
                    Views
                  </th>
                  <th className="text-right py-3 px-2 font-medium text-slate-500">
                    Unique Visitors
                  </th>
                  <th className="text-right py-3 px-2 font-medium text-slate-500">
                    Avg Time
                  </th>
                  <th className="text-right py-3 px-2 font-medium text-slate-500">
                    Bounce Rate
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.topPages.map((page) => (
                  <tr
                    key={page.path}
                    className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                  >
                    <td className="py-3 px-2 text-slate-600 font-mono text-xs">
                      {page.path}
                    </td>
                    <td className="py-3 px-2 text-slate-900 font-medium">
                      {page.title}
                    </td>
                    <td className="py-3 px-2 text-right text-slate-700">
                      {page.views.toLocaleString()}
                    </td>
                    <td className="py-3 px-2 text-right text-slate-700">
                      {page.uniqueVisitors.toLocaleString()}
                    </td>
                    <td className="py-3 px-2 text-right text-slate-700">
                      {page.avgTimeOnPage}s
                    </td>
                    <td className="py-3 px-2 text-right text-slate-700">
                      {page.bounceRate}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Traffic Sources */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Traffic Sources
          </h2>
          <div className="space-y-4">
            {data.trafficSources.map((source) => (
              <div key={source.source} className="flex items-center gap-4">
                <span className="w-24 text-sm font-medium text-slate-700 shrink-0">
                  {source.source}
                </span>
                <div className="flex-1">
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${source.percentage}%` }}
                    />
                  </div>
                </div>
                <span className="w-20 text-sm text-slate-600 text-right shrink-0">
                  {source.sessions.toLocaleString()}
                </span>
                <span className="w-14 text-sm text-slate-500 text-right shrink-0">
                  {source.percentage}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
