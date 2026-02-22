import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { generateBehaviorData } from '../mocks/generators';

function formatTime(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${min}m ${sec}s`;
}

export default function Behavior() {
  const data = useMemo(() => generateBehaviorData(), []);

  const scrollDepthChartData = useMemo(
    () =>
      data.scrollDepth.map((d) => ({
        name: `${d.milestone}%`,
        visitors: d.percentage,
      })),
    [data.scrollDepth],
  );

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <h1 className="text-2xl font-bold text-slate-900">Behavior</h1>

      {/* Average Time on Page Metric Card */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
        <p className="text-sm font-medium text-slate-500">Average Time on Page</p>
        <p className="mt-2 text-3xl font-bold text-slate-900">
          {formatTime(data.avgTimeOnPage)}
        </p>
      </div>

      {/* Scroll Depth Visualization */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Scroll Depth</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={scrollDepthChartData}
              layout="vertical"
              margin={{ top: 0, right: 30, left: 20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                type="number"
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fill: '#64748b', fontSize: 12 }}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fill: '#64748b', fontSize: 12 }}
                width={50}
              />
              <Tooltip
                formatter={(value: number) => [`${value}%`, 'Visitors']}
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                }}
              />
              <Bar dataKey="visitors" fill="#6366f1" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Pages Table */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Top Pages</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="pb-3 font-medium text-slate-500">Path</th>
                <th className="pb-3 font-medium text-slate-500">Title</th>
                <th className="pb-3 font-medium text-slate-500 text-right">Views</th>
                <th className="pb-3 font-medium text-slate-500 text-right">Unique Visitors</th>
                <th className="pb-3 font-medium text-slate-500 text-right">Avg Time on Page</th>
                <th className="pb-3 font-medium text-slate-500 text-right">Bounce Rate</th>
              </tr>
            </thead>
            <tbody>
              {data.topPages.map((page) => (
                <tr key={page.path} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 font-mono text-slate-700">{page.path}</td>
                  <td className="py-3 text-slate-900">{page.title}</td>
                  <td className="py-3 text-right text-slate-900 font-medium">
                    {page.views.toLocaleString()}
                  </td>
                  <td className="py-3 text-right text-slate-900">
                    {page.uniqueVisitors.toLocaleString()}
                  </td>
                  <td className="py-3 text-right text-slate-900">
                    {formatTime(page.avgTimeOnPage)}
                  </td>
                  <td className="py-3 text-right text-slate-900">{page.bounceRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Exit Pages Table */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Top Exit Pages</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="pb-3 font-medium text-slate-500">Path</th>
                <th className="pb-3 font-medium text-slate-500 text-right">Exits</th>
                <th className="pb-3 font-medium text-slate-500 text-right">Exit Rate</th>
              </tr>
            </thead>
            <tbody>
              {data.topExitPages.map((page) => (
                <tr key={page.path} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 font-mono text-slate-700">{page.path}</td>
                  <td className="py-3 text-right text-slate-900 font-medium">
                    {page.exits.toLocaleString()}
                  </td>
                  <td className="py-3 text-right font-medium text-red-600">
                    {page.exitRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Entry Pages Table */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Top Entry Pages</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="pb-3 font-medium text-slate-500">Path</th>
                <th className="pb-3 font-medium text-slate-500 text-right">Entries</th>
              </tr>
            </thead>
            <tbody>
              {data.topEntryPages.map((page) => (
                <tr key={page.path} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 font-mono text-slate-700">{page.path}</td>
                  <td className="py-3 text-right text-slate-900 font-medium">
                    {page.entries.toLocaleString()}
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
