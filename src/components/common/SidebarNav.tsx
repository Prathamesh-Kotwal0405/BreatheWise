import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Bot,
  CalendarCheck2,
  Home,
  LayoutDashboard,
  Leaf,
  Settings,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assistant', label: 'AI Assistant', icon: Bot },
  { to: '/planner', label: 'Daily Planner', icon: CalendarCheck2 },
  { to: '/indoor-air', label: 'Indoor Air Quality', icon: Home },
  { to: '/impact', label: 'Impact Tracker', icon: BarChart3 },
  { to: '/sustainable', label: 'Sustainable Choices', icon: Leaf },
  { to: '/settings', label: 'Settings', icon: Settings },
];

interface SidebarNavProps {
  onNavigate?: () => void;
}

/**
 * Shared navigation list used by both desktop sidebar and mobile drawer.
 */
export function SidebarNav({ onNavigate }: SidebarNavProps) {
  return (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-teal-50 text-teal-900 ring-1 ring-teal-200'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
