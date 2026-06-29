import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Repeat, PlayCircle } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { useToggleFavorite } from '@/hooks/useVideos';
import { cn } from '@/lib/utils';

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

export function VideoCard({ video, index = 0 }) {
  const toggleFav = useToggleFavorite();

  const onFav = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFav.mutate(video._id);
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="show"
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.4) }}
    >
      <Link
        to={`/video/${video._id}`}
        className="group block overflow-hidden rounded-xl border border-border bg-card-solid transition-all duration-200 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
      >
        <div className="relative aspect-video overflow-hidden bg-muted">
          {video.thumbnail ? (
            <img
              src={video.thumbnail}
              alt={video.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <PlayCircle className="h-10 w-10 text-muted-foreground" />
            </div>
          )}

          <button
            onClick={onFav}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 backdrop-blur transition hover:bg-black/70"
            aria-label="Toggle favorite"
          >
            <Heart
              className={cn(
                'h-4 w-4 transition',
                video.favorite ? 'fill-red-500 text-red-500' : 'text-white'
              )}
            />
          </button>

          {video.duration && (
            <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[11px] text-white">
              {video.duration}
            </span>
          )}

          <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
            <PlayCircle className="h-12 w-12 text-white drop-shadow-lg" />
          </div>
        </div>

        <div className="space-y-2 p-3">
          <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-snug">
            {video.title}
          </h3>
          <p className="truncate text-xs text-muted-foreground">{video.channel}</p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <StatusBadge status={video.watchStatus} />
            {video.category && (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
                style={{
                  color: video.category.color,
                  backgroundColor: `${video.category.color}1f`,
                }}
              >
                {video.category.name}
              </span>
            )}
            {video.revisionCount > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <Repeat className="h-3 w-3" /> {video.revisionCount}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function VideoListItem({ video }) {
  const toggleFav = useToggleFavorite();
  const onFav = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFav.mutate(video._id);
  };
  return (
    <Link
      to={`/video/${video._id}`}
      className="group flex gap-4 rounded-xl border border-border bg-card-solid p-3 transition-all hover:border-primary/40"
    >
      <div className="relative aspect-video w-44 shrink-0 overflow-hidden rounded-lg bg-muted">
        {video.thumbnail && (
          <img src={video.thumbnail} alt={video.title} className="h-full w-full object-cover" />
        )}
        {video.duration && (
          <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[11px] text-white">
            {video.duration}
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="line-clamp-2 font-medium">{video.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{video.channel}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          <StatusBadge status={video.watchStatus} />
          {video.category && (
            <span
              className="rounded-full px-2 py-0.5 text-[11px] font-medium"
              style={{ color: video.category.color, backgroundColor: `${video.category.color}1f` }}
            >
              {video.category.name}
            </span>
          )}
          {video.tags?.slice(0, 3).map((t) => (
            <span key={t} className="text-[11px] text-muted-foreground">
              #{t}
            </span>
          ))}
        </div>
      </div>
      <button onClick={onFav} className="self-start p-1" aria-label="Toggle favorite">
        <Heart
          className={cn('h-5 w-5', video.favorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground')}
        />
      </button>
    </Link>
  );
}
