import { cn } from '@/lib/utils';

export function Tabs({ value, onValueChange, options, className }) {
  return (
    <div className={cn('inline-flex items-center gap-1 rounded-lg bg-surface-2 p-1', className)}>
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onValueChange(opt.value)}
            className={cn(
              'relative rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {active && (
              <span className="absolute inset-0 rounded-md bg-primary shadow shadow-primary/30" />
            )}
            <span className="relative flex items-center gap-1.5">
              {opt.icon}
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
