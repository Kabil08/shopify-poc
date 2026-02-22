import { useMemo } from 'react';
import { generateConversionsData } from '../mocks/generators';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';

const FUNNEL_COLORS = [
  'bg-blue-500',
  'bg-blue-600',
  'bg-blue-700',
  'bg-blue-750',
  'bg-blue-800',
];

const FUNNEL_WIDTHS = ['100%', '85%', '68%', '52%', '38%'];

export default function Conversions() {
  const data = useMemo(() => generateConversionsData(), []);

  const chartData = useMemo(
    () =>
      data.conversionsOverTime.map((point) => ({
        date: point.timestamp.slice(5), // MM-DD
        conversions: point.value,
      })),
    [data.conversionsOverTime]
  );

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <h1 className="text-2xl font-bold text-slate-900">Conversions</h1>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500">Conversion Rate</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {data.conversionRate.toFixed(2)}%
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500">Total Conversions</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {data.totalConversions.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500">Cart Abandonment Rate</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {data.cartAbandonmentRate.toFixed(1)}%
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500">Avg Order Value</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            ${data.avgOrderValue.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Conversion Funnel */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
        <h2 className="text-lg font-semibold text-slate-900 mb-6">Conversion Funnel</h2>
        <div className="flex flex-col items-center gap-2">
          {data.funnel.map((step, index) => (
            <div key={step.name} className="w-full flex flex-col items-center">
              <div
                className={`${FUNNEL_COLORS[index] ?? 'bg-blue-800'} rounded-lg py-4 px-6 text-white flex items-center justify-between transition-all`}
                style={{ width: FUNNEL_WIDTHS[index] ?? '38%' }}
              >
                <div>
                  <p className="font-semibold text-sm">{step.name}</p>
                  <p className="text-white/80 text-xs mt-0.5">
                    {step.count.toLocaleString()} users
                  </p>
                </div>
                {index > 0 && (
                  <span className="text-sm font-medium bg-white/20 rounded-full px-3 py-1">
                    -{step.dropoff.toFixed(1)}%
                  </span>
                )}
              </div>
              {index < data.funnel.length - 1 && (
                <div className="h-2 w-px bg-slate-300" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Conversions Over Time */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
        <h2 className="text-lg font-semibold text-slate-900 mb-6">
          Conversions Over Time
        </h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12, fill: '#64748b' }}
                tickLine={false}
                axisLine={{ stroke: '#e2e8f0' }}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#64748b' }}
                tickLine={false}
                axisLine={{ stroke: '#e2e8f0' }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '0.75rem',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
                }}
              />
              <Line
                type="monotone"
                dataKey="conversions"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, fill: '#3b82f6' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
