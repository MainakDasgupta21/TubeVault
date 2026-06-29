// Status colors use the exact design-system hex values (no Tailwind defaults).
export const WATCH_STATUS = {
  not_started: { label: 'Not Started', color: '#6B7280', dot: 'bg-slate-500' },
  watching: { label: 'Watching', color: '#3B82F6', dot: 'bg-blue-500' },
  completed: { label: 'Completed', color: '#10B981', dot: 'bg-green-500' },
  need_revision: { label: 'Need Revision', color: '#F59E0B', dot: 'bg-amber-500' },
};

export const WATCH_STATUS_ORDER = [
  'not_started',
  'watching',
  'completed',
  'need_revision',
];

export const DIFFICULTY = {
  easy: { label: 'Easy', color: '#22c55e' },
  medium: { label: 'Medium', color: '#f59e0b' },
  hard: { label: 'Hard', color: '#ef4444' },
};

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'most_revised', label: 'Most Revised' },
  { value: 'az', label: 'A–Z' },
];

export const CATEGORY_COLORS = [
  '#7c3aed',
  '#3b82f6',
  '#22c55e',
  '#f59e0b',
  '#ef4444',
  '#ec4899',
  '#06b6d4',
  '#8b5cf6',
  '#10b981',
  '#f97316',
];

export const CATEGORY_ICONS = [
  'Folder',
  'Atom',
  'Code',
  'Cpu',
  'Database',
  'Palette',
  'Brain',
  'Rocket',
  'BookOpen',
  'Terminal',
  'Globe',
  'Zap',
  'GraduationCap',
  'Layers',
  'Music',
  'Film',
];
