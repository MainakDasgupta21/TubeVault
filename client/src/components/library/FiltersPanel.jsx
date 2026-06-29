import { Heart, X } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { useCollections } from '@/hooks/useCollections';
import { WATCH_STATUS, WATCH_STATUS_ORDER, DIFFICULTY } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function Section({ title, children }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function Option({ active, onClick, children, color }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors',
        active ? 'bg-primary-soft text-primary' : 'text-muted-foreground hover:bg-surface-2 hover:text-foreground'
      )}
    >
      {color && <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />}
      <span className="truncate">{children}</span>
    </button>
  );
}

export function FiltersPanel({ filters, setFilter, clearFilters }) {
  const { data: catData } = useCategories();
  const { data: colData } = useCollections();

  const hasActive =
    filters.category || filters.status || filters.difficulty || filters.collection || filters.favorite;

  return (
    <aside className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Filters</h2>
        {hasActive && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="h-7 text-xs">
            <X className="h-3 w-3" /> Clear
          </Button>
        )}
      </div>

      <Section title="Status">
        <Option active={!filters.status} onClick={() => setFilter('status', '')}>
          All statuses
        </Option>
        {WATCH_STATUS_ORDER.map((s) => (
          <Option
            key={s}
            color={WATCH_STATUS[s].color}
            active={filters.status === s}
            onClick={() => setFilter('status', s)}
          >
            {WATCH_STATUS[s].label}
          </Option>
        ))}
      </Section>

      <Section title="Difficulty">
        <Option active={!filters.difficulty} onClick={() => setFilter('difficulty', '')}>
          Any difficulty
        </Option>
        {Object.entries(DIFFICULTY).map(([key, d]) => (
          <Option
            key={key}
            color={d.color}
            active={filters.difficulty === key}
            onClick={() => setFilter('difficulty', key)}
          >
            {d.label}
          </Option>
        ))}
      </Section>

      <Section title="Category">
        <Option active={!filters.category} onClick={() => setFilter('category', '')}>
          All categories
        </Option>
        {catData?.categories?.map((c) => (
          <Option
            key={c._id}
            color={c.color}
            active={filters.category === c._id}
            onClick={() => setFilter('category', c._id)}
          >
            {c.name} ({c.videoCount})
          </Option>
        ))}
      </Section>

      <Section title="Collection">
        <Option active={!filters.collection} onClick={() => setFilter('collection', '')}>
          All collections
        </Option>
        {colData?.collections?.map((c) => (
          <Option
            key={c._id}
            color={c.color}
            active={filters.collection === c._id}
            onClick={() => setFilter('collection', c._id)}
          >
            {c.name} ({c.videoCount})
          </Option>
        ))}
      </Section>

      <button
        onClick={() => setFilter('favorite', filters.favorite ? '' : 'true')}
        className={cn(
          'flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
          filters.favorite
            ? 'border-red-500/30 bg-red-500/10 text-red-400'
            : 'border-border text-muted-foreground hover:bg-surface-2'
        )}
      >
        <Heart className={cn('h-4 w-4', filters.favorite && 'fill-red-500 text-red-500')} />
        Favorites only
      </button>
    </aside>
  );
}
