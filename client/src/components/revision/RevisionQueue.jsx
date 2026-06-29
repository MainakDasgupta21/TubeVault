import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Repeat, PlayCircle } from 'lucide-react';
import { useCompleteRevision } from '@/hooks/useRevisions';
import { celebrate } from '@/lib/confetti';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Badge } from '@/components/ui/badge';

// Whole days a scheduled revision is past due (0 if due today or in the future).
const daysOverdue = (scheduledDate) => {
  if (!scheduledDate) return 0;
  const due = new Date(scheduledDate);
  const today = new Date();
  due.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const diff = Math.floor((today - due) / 86400000);
  return diff > 0 ? diff : 0;
};

export function RevisionQueue({ revisions = [], compact = false }) {
  const complete = useCompleteRevision();

  const onComplete = async (videoId) => {
    await complete.mutateAsync(videoId);
    celebrate();
  };

  return (
    <div className="space-y-2">
      <AnimatePresence initial={false}>
        {revisions.map((rev) => {
          const v = rev.videoId;
          if (!v) return null;
          const overdue = daysOverdue(rev.scheduledDate);
          return (
            <motion.div
              key={rev._id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -30, height: 0 }}
              className="flex items-center gap-3 rounded-xl border border-border bg-card-solid p-2.5"
            >
              <Link to={`/video/${v._id}`} className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                {v.thumbnail ? (
                  <img src={v.thumbnail} alt={v.title} className="h-full w-full object-cover" />
                ) : (
                  <PlayCircle className="absolute inset-0 m-auto h-6 w-6 text-muted-foreground" />
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <Link to={`/video/${v._id}`} className="line-clamp-1 text-sm font-medium hover:text-primary">
                  {v.title}
                </Link>
                <p className="truncate text-xs text-muted-foreground">{v.channel}</p>
                {!compact && (
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <Badge variant="warning">Revision #{rev.revisionNumber}</Badge>
                    {overdue > 0 && (
                      <Badge variant="danger">
                        {overdue} day{overdue !== 1 ? 's' : ''} overdue
                      </Badge>
                    )}
                    {v.revisionCount > 0 && (
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Repeat className="h-3 w-3" /> {v.revisionCount}
                      </span>
                    )}
                  </div>
                )}
              </div>
              <Button
                size="sm"
                variant="subtle"
                onClick={() => onComplete(v._id)}
                disabled={complete.isPending}
              >
                {complete.isPending && complete.variables === v._id ? (
                  <Spinner />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                Done
              </Button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
