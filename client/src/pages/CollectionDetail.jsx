import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCollectionVideos } from '@/hooks/useCollections';
import { Icon } from '@/components/Icon';
import { VideoGrid } from '@/components/video/VideoGrid';
import { Button } from '@/components/ui/button';
import { FullPageSpinner } from '@/components/ui/spinner';

export default function CollectionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useCollectionVideos(id);

  if (isLoading) return <FullPageSpinner label="Loading collection…" />;

  const collection = data?.collection;
  const videos = data?.videos || [];

  return (
    <div>
      <Button variant="ghost" size="sm" onClick={() => navigate('/collections')} className="mb-4">
        <ArrowLeft className="h-4 w-4" /> Collections
      </Button>

      <div
        className="mb-6 flex items-center gap-4 rounded-2xl border border-border p-6"
        style={{
          background: collection
            ? `linear-gradient(135deg, ${collection.color}30, transparent)`
            : undefined,
        }}
      >
        <div
          className="flex h-20 w-20 items-center justify-center rounded-2xl shadow-xl"
          style={{ backgroundColor: collection?.color || '#7c3aed' }}
        >
          <Icon name={collection?.icon || 'ListMusic'} className="h-10 w-10 text-white" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Collection</p>
          <h1 className="text-3xl font-bold">{collection?.name}</h1>
          {collection?.description && (
            <p className="mt-1 text-sm text-muted-foreground">{collection.description}</p>
          )}
          <p className="mt-1 text-sm text-muted-foreground">{videos.length} videos</p>
        </div>
      </div>

      <VideoGrid
        videos={videos}
        view="grid"
        emptyTitle="This collection is empty"
        emptyDescription="Add videos to this collection from any video's detail page."
      />
    </div>
  );
}
