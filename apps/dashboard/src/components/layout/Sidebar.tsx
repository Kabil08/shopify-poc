import { NavLink } from 'react-router-dom';
import { BarChart3, Activity, Users, MousePointerClick, ShoppingCart } from 'lucide-react';

const navItems = [
  { to: '/', icon: BarChart3, label: 'Overview' },
  { to: '/realtime', icon: Activity, label: 'Realtime' },
  { to: '/audience', icon: Users, label: 'Audience' },
  { to: '/behavior', icon: MousePointerClick, label: 'Behavior' },
  { to: '/conversions', icon: ShoppingCart, label: 'Conversions' },
];

export function Sidebar() {
  return (
    <aside className="w-64 bg-slate-900 text-white min-h-screen flex flex-col">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-xl font-bold tracking-tight">
          <span className="text-blue-400">ResultFlow</span>
          <span className="text-slate-300 text-sm ml-1">Analytics</span>
        </h1>
      </div>

      <nav className="flex-1 py-4">
        <ul className="space-y-1 px-3">
          {navItems.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-700">
        <div className="text-xs text-slate-400">
          <p>Mode: <span className="text-green-400">Hybrid (Basic+)</span></p>
          <p className="mt-1">POC v0.1.0</p>
        </div>
      </div>
    </aside>
  );
}
