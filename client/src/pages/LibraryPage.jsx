import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Library, LayoutGrid, List, Search, SlidersHorizontal, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useVideos } from '@/hooks/useVideos';
import { useUIStore } from '@/store/useUIStore';
import { PageHeader } from '@/components/PageHeader';
import { FiltersPanel } from '@/components/library/FiltersPanel';
import { VideoGrid } from '@/components/video/VideoGrid';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Dialog, DialogBody, DialogHeader } from '@/components/ui/dialog';
import { Tabs } from '@/components/ui/tabs';
import { SORT_OPTIONS } from '@/lib/constants';

const FILTER_KEYS = ['category', 'status', 'difficulty', 'collection', 'favorite', 'search', 'sort'];

export default function LibraryPage() {
  const [params, setParams] = useSearchParams();
  const { view, setView, setAddVideoOpen } = useUIStore();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(params.get('search') || '');

  const filters = useMemo(
    () => ({
      category: params.get('category') || '',
      status: params.get('status') || '',
      difficulty: params.get('difficulty') || '',
      collection: params.get('collection') || '',
      favorite: params.get('favorite') || '',
      search: params.get('search') || '',
      sort: params.get('sort') || 'newest',
      page: parseInt(params.get('page') || '1', 10),
    }),
    [params]
  );

  const setFilter = (key, value) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== 'page') next.delete('page'); // reset pagination on filter change
      return next;
    });
  };

  const clearFilters = () => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      FILTER_KEYS.forEach((k) => next.delete(k));
      next.delete('page');
      return next;
    });
    setSearchInput('');
  };

  const queryParams = {
    ...Object.fromEntries(FILTER_KEYS.map((k) => [k, filters[k]]).filter(([, v]) => v)),
    page: filters.page,
    limit: 12,
  };

  const { data, isLoading, isFetching } = useVideos(queryParams);
  const videos = data?.videos || [];
  const pagination = data?.pagination;

  // Debounce the search input 400ms before pushing it to the URL/query.
  useEffect(() => {
    const handle = setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed !== (params.get('search') || '')) setFilter('search', trimmed);
    }, 400);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const onSearchSubmit = (e) => {
    e.preventDefault();
    setFilter('search', searchInput.trim());
  };

  return (
    <div>
      <PageHeader title="Library" description="All your saved videos in one place." icon={Library}>
        <Tabs
          value={view}
          onValueChange={setView}
          options={[
            { value: 'grid', label: '', icon: <LayoutGrid className="h-4 w-4" /> },
            { value: 'list', label: '', icon: <List className="h-4 w-4" /> },
          ]}
        />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <div className="hidden lg:block">
          <FiltersPanel filters={filters} setFilter={setFilter} clearFilters={clearFilters} />
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <form onSubmit={onSearchSubmit} className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search title, channel, tags, notes…"
                className="pl-9"
              />
            </form>
            <Button
              variant="outline"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileFiltersOpen(true)}
            >
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
            <Select
              value={filters.sort}
              onChange={(e) => setFilter('sort', e.target.value)}
              className="w-auto min-w-[140px]"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>

          {pagination && (
            <p className="text-sm text-muted-foreground">
              {pagination.total} video{pagination.total !== 1 ? 's' : ''}
              {isFetching && ' · updating…'}
            </p>
          )}

          <VideoGrid
            videos={videos}
            view={view}
            isLoading={isLoading}
            emptyTitle="No videos match your filters"
            emptyDescription="Try adjusting filters or add a new video to your vault."
            emptyAction={
              <Button onClick={() => setAddVideoOpen(true)}>
                <Plus className="h-4 w-4" /> Add Video
              </Button>
            }
          />

          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={filters.page <= 1}
                onClick={() => setFilter('page', String(filters.page - 1))}
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </Button>
              <span className="px-2 text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.pages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={!pagination.hasMore}
                onClick={() => setFilter('page', String(filters.page + 1))}
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      <Dialog open={mobileFiltersOpen} onClose={() => setMobileFiltersOpen(false)} size="sm">
        <DialogHeader title="Filters" onClose={() => setMobileFiltersOpen(false)} />
        <DialogBody>
          <FiltersPanel filters={filters} setFilter={setFilter} clearFilters={clearFilters} />
        </DialogBody>
      </Dialog>
    </div>
  );
}
