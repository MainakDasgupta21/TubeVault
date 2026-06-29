import { initials } from '@/lib/utils';
import { cn } from '@/lib/utils';

export function Avatar({ src, name = '', className }) {
  return (
    <div
      className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-soft text-xs font-semibold text-primary',
        className
      )}
    >
      {src ? (
        <img src={src} alt={name} className="h-full w-full object-cover" />
      ) : (
        <span>{initials(name) || 'U'}</span>
      )}
    </div>
  );
}
