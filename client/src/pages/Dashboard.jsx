import { Link } from 'react-router-dom';
import {
  Film,
  CheckCircle2,
  Clock,
  RefreshCw,
  Heart,
  CalendarClock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useOverview, useByCategory, useWatchProgress } from '@/hooks/useAnalytics';
import { useRevisionsToday } from '@/hooks/useRevisions';
import { useVideos } from '@/hooks/useVideos';
import { useAuthStore } from '@/store/useAuthStore';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { CategoryPie, StatusBar, SavedLine } from '@/components/dashboard/Charts';
import { RevisionQueue } from '@/components/revision/RevisionQueue';
import { VideoCard } from '@/components/video/VideoCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: overviewData, isLoading: ovLoading } = useOverview();
  const { data: catData, isLoading: catLoading } = useByCategory();
  const { data: progressData, isLoading: progressLoading } = useWatchProgress();
  const { data: todayData } = useRevisionsToday();
  const { data: recentData, isLoading: recentLoading } = useVideos({ sort: 'newest', limit: 5 });

  const o = overviewData?.overview || {};
  const today = todayData?.revisions || [];

  const stats = [
    { label: 'Total Videos', value: o.total ?? 0, icon: Film, color: '#7c3aed' },
    { label: 'Completed', value: o.completed ?? 0, icon: CheckCircle2, color: '#10b981' },
    { label: 'Pending', value: o.pending ?? 0, icon: Clock, color: '#3b82f6' },
    { label: 'Need Revision', value: o.needRevision ?? 0, icon: RefreshCw, color: '#f59e0b' },
    { label: 'Favorites', value: o.favorites ?? 0, icon: Heart, color: '#ef4444' },
  ];

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'learner'}`}
        description="Here's a snapshot of your learning vault."
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {stats.map((s, i) => (
          <StatCard key={s.label} {...s} index={i} loading={ovLoading} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SavedLine data={progressData?.series} isLoading={progressLoading} />
        </div>

        <Card className="flex flex-col">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-amber-400" /> Today's Revision
            </CardTitle>
            <Link to="/revision">
              <Button variant="ghost" size="sm">
                View <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="flex-1">
            {today.length ? (
              <RevisionQueue revisions={today.slice(0, 4)} compact />
            ) : (
              <EmptyState
                icon={Sparkles}
                title="All caught up!"
                description="No revisions due today. Great work."
                className="border-0 py-8"
              />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <CategoryPie data={catData?.byCategory} isLoading={catLoading} />
        <StatusBar data={progressData?.statusDistribution} isLoading={progressLoading} />
      </div>

      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent Additions</h2>
          <Link to="/library">
            <Button variant="ghost" size="sm">
              See all <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>
        {recentLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="aspect-video w-full" />
            ))}
          </div>
        ) : recentData?.videos?.length ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {recentData.videos.map((v, i) => (
              <VideoCard key={v._id} video={v} index={i} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Film}
            title="Your vault is empty"
            description="Start by adding your first YouTube video."
          />
        )}
      </div>
    </div>
  );
}
