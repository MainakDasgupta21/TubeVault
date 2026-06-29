import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Download,
  Film,
  CheckCircle2,
  Clock,
  RefreshCw,
  Flame,
  Repeat,
} from 'lucide-react';
import {
  useOverview,
  useByCategory,
  useWatchProgress,
  useRevisionStreak,
} from '@/hooks/useAnalytics';
import { userService } from '@/services/resources';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { CategoryPie, StatusBar, SavedLine } from '@/components/dashboard/Charts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { downloadBlob } from '@/lib/utils';
import { toast } from '@/store/useToastStore';

export default function Analytics() {
  const { data: overviewData, isLoading: ovLoading } = useOverview();
  const { data: catData, isLoading: catLoading } = useByCategory();
  const { data: progressData, isLoading: progressLoading } = useWatchProgress();
  const { data: streakData } = useRevisionStreak();

  const o = overviewData?.overview || {};
  const mostRevised = streakData?.mostRevised || [];
  const [exporting, setExporting] = useState(null);

  const exportData = async (fmt) => {
    setExporting(fmt);
    try {
      const blob = await userService.exportData(fmt);
      downloadBlob(
        blob,
        fmt === 'csv' ? 'tubevault-videos.csv' : 'tubevault-export.json',
        fmt === 'csv' ? 'text/csv' : 'application/json'
      );
      toast.success(`Exported as ${fmt.toUpperCase()}`);
    } catch {
      toast.error('Export failed');
    } finally {
      setExporting(null);
    }
  };

  const stats = [
    { label: 'Total Saved', value: o.total ?? 0, icon: Film, color: '#7c3aed' },
    { label: 'Completed', value: o.completed ?? 0, icon: CheckCircle2, color: '#10b981' },
    { label: 'Pending', value: o.pending ?? 0, icon: Clock, color: '#3b82f6' },
    { label: 'Need Revision', value: o.needRevision ?? 0, icon: RefreshCw, color: '#f59e0b' },
    { label: 'Streak', value: streakData?.streak ?? 0, icon: Flame, color: '#fb923c' },
  ];

  return (
    <div>
      <PageHeader title="Analytics" description="Insights into your learning habits." icon={BarChart3}>
        <Button
          variant="outline"
          size="sm"
          onClick={() => exportData('json')}
          disabled={exporting !== null}
        >
          {exporting === 'json' ? <Spinner /> : <Download className="h-4 w-4" />} JSON
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => exportData('csv')}
          disabled={exporting !== null}
        >
          {exporting === 'csv' ? <Spinner /> : <Download className="h-4 w-4" />} CSV
        </Button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {stats.map((s, i) => (
          <StatCard key={s.label} {...s} index={i} loading={ovLoading} />
        ))}
      </div>

      <div className="mt-6">
        <SavedLine data={progressData?.series} isLoading={progressLoading} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <CategoryPie data={catData?.byCategory} isLoading={catLoading} />
        <StatusBar data={progressData?.statusDistribution} isLoading={progressLoading} />
      </div>

      <div className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Repeat className="h-4 w-4 text-amber-400" /> Most Revised Videos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {mostRevised.length ? (
              <div className="space-y-2">
                {mostRevised.map((v, i) => (
                  <Link
                    key={v._id}
                    to={`/video/${v._id}`}
                    className="flex items-center gap-3 rounded-lg border border-border bg-surface-2 p-2.5 transition hover:border-primary/40"
                  >
                    <span className="w-5 text-center text-sm font-bold text-muted-foreground">
                      {i + 1}
                    </span>
                    <div className="relative aspect-video w-20 shrink-0 overflow-hidden rounded-md bg-muted">
                      {v.thumbnail && (
                        <img src={v.thumbnail} alt={v.title} className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-medium">{v.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{v.channel}</p>
                    </div>
                    <span className="flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-400">
                      <Repeat className="h-3 w-3" /> {v.revisionCount}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Repeat}
                title="No revisions yet"
                description="Complete revisions to see your most-reviewed videos."
                className="border-0 py-8"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
