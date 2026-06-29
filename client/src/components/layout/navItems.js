import {
  LayoutDashboard,
  Library,
  CalendarClock,
  ListMusic,
  FolderTree,
  Heart,
  BarChart3,
  Settings,
} from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/library', label: 'Library', icon: Library },
  { to: '/revision', label: 'Revision', icon: CalendarClock },
  { to: '/collections', label: 'Collections', icon: ListMusic },
  { to: '/categories', label: 'Categories', icon: FolderTree },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

// Bottom navigation shown on mobile (5 primary destinations).
export const MOBILE_NAV_ITEMS = [
  { to: '/library', label: 'Library', icon: Library },
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/revision', label: 'Revision', icon: CalendarClock },
  { to: '/collections', label: 'Collections', icon: ListMusic },
  { to: '/settings', label: 'Profile', icon: Settings },
];
