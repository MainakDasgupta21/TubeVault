import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Parse "MM:SS" or "HH:MM:SS" into total seconds.
export function parseTimestampToSeconds(value) {
  if (!value) return 0;
  const parts = String(value)
    .trim()
    .split(':')
    .map((p) => parseInt(p, 10) || 0);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

// Format seconds back into a compact timestamp string.
export function formatSeconds(total) {
  const s = Math.max(0, Math.floor(total));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
}

// Validate a "MM:SS" / "HH:MM:SS" timestamp string.
export function isValidTimestamp(value) {
  return /^(\d{1,2}:)?\d{1,2}:\d{2}$/.test(String(value).trim());
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export function truncate(str = '', n = 80) {
  return str.length > n ? `${str.slice(0, n)}…` : str;
}

export function downloadBlob(data, filename, type = 'application/json') {
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
