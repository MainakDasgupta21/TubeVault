import { Icon } from '@/components/Icon';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';

export function ColorPicker({ value, onChange }) {
  return (
    <div className="space-y-1.5">
      <Label>Color</Label>
      <div className="flex flex-wrap gap-2">
        {CATEGORY_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onChange(c)}
            className={cn(
              'h-7 w-7 rounded-full transition-transform',
              value === c ? 'scale-110 ring-2 ring-offset-2 ring-offset-card-solid' : 'hover:scale-105'
            )}
            style={{ backgroundColor: c, '--tw-ring-color': c }}
          />
        ))}
      </div>
    </div>
  );
}

export function IconPicker({ value, onChange }) {
  return (
    <div className="space-y-1.5">
      <Label>Icon</Label>
      <div className="grid grid-cols-8 gap-2">
        {CATEGORY_ICONS.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => onChange(name)}
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-lg border transition-colors',
              value === name
                ? 'border-primary bg-primary-soft text-primary'
                : 'border-border text-muted-foreground hover:bg-surface-2'
            )}
          >
            <Icon name={name} className="h-4 w-4" />
          </button>
        ))}
      </div>
    </div>
  );
}
