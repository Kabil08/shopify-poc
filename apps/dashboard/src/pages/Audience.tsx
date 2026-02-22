import { useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { generateAudienceData } from '../mocks/generators';

const DEVICE_COLORS = ['#3b82f6', '#10b981', '#f59e0b'];
const VISITOR_COLORS = ['#6366f1', '#a78bfa'];
const CHANNEL_COLORS = ['#3b82f6', '#64748b', '#ec4899', '#f97316', '#10b981', '#8b5cf6'];
const BROWSER_COLORS = ['#3b82f6', '#64748b', '#f97316', '#10b981', '#ec4899', '#a78bfa'];

export default function Audience() {
  const data = useMemo(() => generateAudienceData(), []);

  const visitorData = useMemo(
    () => [
      { name: 'New', value: data.newVsReturning.new },
      { name: 'Returning', value: data.newVsReturning.returning },
    ],
    [data],
  );

  const totalVisitors = data.newVsReturning.new + data.newVsReturning.returning;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Audience</h1>

      {/* Row 1: Devices Pie Chart + Browsers Horizontal Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Devices Pie Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Devices</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.devices}
                dataKey="count"
                nameKey="type"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ type, percentage }) => `${type} (${percentage}%)`}
              >
                {data.devices.map((_, index) => (
                  <Cell key={`device-${index}`} fill={DEVICE_COLORS[index]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => value.toLocaleString()}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Browsers Horizontal Bar Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Browsers</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.browsers} layout="vertical" margin={{ left: 20 }}>
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 13 }} />
              <Tooltip formatter={(value: number) => value.toLocaleString()} />
              <Bar dataKey="count" name="Users" radius={[0, 4, 4, 0]}>
                {data.browsers.map((_, index) => (
                  <Cell key={`browser-${index}`} fill={BROWSER_COLORS[index % BROWSER_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 2: New vs Returning + Traffic Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* New vs Returning Donut Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">New vs Returning Visitors</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={visitorData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                label={({ name, value }) =>
                  `${name}: ${((value / totalVisitors) * 100).toFixed(1)}%`
                }
              >
                {visitorData.map((_, index) => (
                  <Cell key={`visitor-${index}`} fill={VISITOR_COLORS[index]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => value.toLocaleString()} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 flex justify-center gap-8 text-sm text-slate-600">
            <div className="text-center">
              <p className="font-semibold text-slate-900 text-lg">{data.newVsReturning.new.toLocaleString()}</p>
              <p>New visitors</p>
            </div>
            <div className="text-center">
              <p className="font-semibold text-slate-900 text-lg">{data.newVsReturning.returning.toLocaleString()}</p>
              <p>Returning visitors</p>
            </div>
          </div>
        </div>

        {/* Traffic Channels Vertical Bar Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Traffic Channels</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.trafficChannels} margin={{ bottom: 20 }}>
              <XAxis
                dataKey="source"
                tick={{ fontSize: 12 }}
                angle={-25}
                textAnchor="end"
                height={60}
              />
              <YAxis />
              <Tooltip formatter={(value: number) => value.toLocaleString()} />
              <Bar dataKey="sessions" name="Sessions" radius={[4, 4, 0, 0]}>
                {data.trafficChannels.map((_, index) => (
                  <Cell key={`channel-${index}`} fill={CHANNEL_COLORS[index % CHANNEL_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3: Top Countries Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Top Countries</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="pb-3 text-sm font-medium text-slate-500">Country</th>
                <th className="pb-3 text-sm font-medium text-slate-500 text-right">Visitors</th>
                <th className="pb-3 text-sm font-medium text-slate-500 pl-8">Percentage</th>
              </tr>
            </thead>
            <tbody>
              {data.topCountries.map((row) => (
                <tr key={row.country} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 text-sm font-medium text-slate-900">{row.country}</td>
                  <td className="py-3 text-sm text-slate-700 text-right">{row.visitors.toLocaleString()}</td>
                  <td className="py-3 pl-8">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{ width: `${row.percentage}%` }}
                        />
                      </div>
                      <span className="text-sm text-slate-600 w-12 text-right">{row.percentage}%</span>
                    </div>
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
