import React from 'react';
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
