import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { MetricData } from '../../types/analytics';

interface MetricCardProps {
  metric: MetricData;
  format?: 'number' | 'percentage' | 'duration';
}

function formatValue(value: number, format: string): string {
  switch (format) {
    case 'percentage':
      return `${value.toFixed(1)}%`;
    case 'duration': {
      const min = Math.floor(value / 60);
      const sec = value % 60;
      return `${min}m ${sec}s`;
    }
    default:
      return value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value.toLocaleString();
  }
}

export function MetricCard({ metric, format = 'number' }: MetricCardProps) {
  const TrendIcon = metric.trend === 'up' ? TrendingUp : metric.trend === 'down' ? TrendingDown : Minus;
  const isPositive = metric.label.includes('Bounce') ? metric.change < 0 : metric.change > 0;
  const trendColor = isPositive ? 'text-green-600' : metric.change === 0 ? 'text-slate-400' : 'text-red-500';

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
      <p className="text-sm font-medium text-slate-500">{metric.label}</p>
      <div className="mt-2 flex items-baseline gap-3">
        <p className="text-3xl font-bold text-slate-900">
          {formatValue(metric.value, format)}
        </p>
        <div className={`flex items-center gap-1 text-sm font-medium ${trendColor}`}>
          <TrendIcon size={14} />
          <span>{Math.abs(metric.change).toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
}
