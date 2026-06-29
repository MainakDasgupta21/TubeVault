import { Heart } from 'lucide-react';
import { useVideos } from '@/hooks/useVideos';
import { PageHeader } from '@/components/PageHeader';
import { VideoGrid } from '@/components/video/VideoGrid';

export default function Favorites() {
  const { data, isLoading } = useVideos({ favorite: 'true', limit: 60 });

  return (
    <div>
      <PageHeader
        title="Favorites"
        description="Your hand-picked, most-loved videos."
        icon={Heart}
      />
      <VideoGrid
        videos={data?.videos || []}
        view="grid"
        isLoading={isLoading}
        emptyTitle="No favorites yet"
        emptyDescription="Tap the heart on any video to add it here."
      />
    </div>
  );
}
