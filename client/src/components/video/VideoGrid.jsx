import { Library } from 'lucide-react';
import { VideoCard, VideoListItem } from './VideoCard';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card-solid">
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="space-y-2 p-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
    </div>
  );
}

export function VideoGrid({ videos = [], view = 'grid', isLoading, emptyTitle, emptyDescription, emptyAction }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!videos.length) {
    return (
      <EmptyState
        icon={Library}
        title={emptyTitle || 'No videos yet'}
        description={emptyDescription || 'Paste a YouTube URL to start building your vault.'}
        action={emptyAction}
      />
    );
  }

  if (view === 'list') {
    return (
      <div className="space-y-3">
        {videos.map((v) => (
          <VideoListItem key={v._id} video={v} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {videos.map((v, i) => (
        <VideoCard key={v._id} video={v} index={i} />
      ))}
    </div>
  );
}
