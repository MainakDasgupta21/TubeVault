import { WATCH_STATUS } from '@/lib/constants';
import { cn } from '@/lib/utils';

export function StatusDot({ status, className }) {
  const s = WATCH_STATUS[status] || WATCH_STATUS.not_started;
  return (
    <span
      className={cn('inline-block h-2.5 w-2.5 rounded-full', className)}
      style={{ backgroundColor: s.color }}
    />
  );
}

export function StatusBadge({ status, className }) {
  const s = WATCH_STATUS[status] || WATCH_STATUS.not_started;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        className
      )}
      style={{
        color: s.color,
        backgroundColor: `${s.color}1f`,
        borderColor: `${s.color}33`,
      }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: s.color }} />
      {s.label}
    </span>
  );
}
