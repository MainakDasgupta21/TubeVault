import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Trash2,
  Repeat,
  Clock,
  Plus,
  ExternalLink,
  Play,
} from 'lucide-react';
import {
  useVideo,
  useUpdateVideo,
  useDeleteVideo,
  useToggleFavorite,
  useReviseVideo,
} from '@/hooks/useVideos';
import { useCategories } from '@/hooks/useCategories';
import { useCollections } from '@/hooks/useCollections';
import { YouTubePlayer } from '@/components/video/YouTubePlayer';
import { AIPanel } from '@/components/ai/AIPanel';
import { TagInput } from '@/components/video/TagInput';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FullPageSpinner } from '@/components/ui/spinner';
import { WATCH_STATUS_ORDER, WATCH_STATUS, DIFFICULTY } from '@/lib/constants';
import { parseTimestampToSeconds, isValidTimestamp } from '@/lib/utils';
import { celebrate } from '@/lib/confetti';
import { toast } from '@/store/useToastStore';

export default function VideoDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const playerRef = useRef(null);

  const { data, isLoading, isError } = useVideo(id);
  const update = useUpdateVideo();
  const del = useDeleteVideo();
  const toggleFav = useToggleFavorite();
  const revise = useReviseVideo();
  const { data: catData } = useCategories();
  const { data: colData } = useCollections();

  const video = data?.video;
  const related = data?.related || [];

  const [notes, setNotes] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [tsTime, setTsTime] = useState('');
  const [tsLabel, setTsLabel] = useState('');

  useEffect(() => {
    if (video) setNotes(video.notes || '');
  }, [video?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading) return <FullPageSpinner label="Loading video…" />;
  if (isError || !video) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground">This video could not be found.</p>
        <Button className="mt-4" onClick={() => navigate('/library')}>
          Back to Library
        </Button>
      </div>
    );
  }

  const patch = (payload) => update.mutate({ id, data: payload });

  const saveNotes = () => {
    if (notes !== video.notes) patch({ notes });
  };

  // Prefer the precise `seconds` stored in the DB; fall back to parsing the
  // time string for any legacy timestamps saved before `seconds` existed.
  const secondsOf = (ts) =>
    Number.isFinite(ts?.seconds) ? ts.seconds : parseTimestampToSeconds(ts?.time || '');

  const seekTo = (ts) => {
    playerRef.current?.seekTo(secondsOf(ts));
    document.getElementById('player-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const addTimestamp = () => {
    if (!isValidTimestamp(tsTime)) {
      toast.error('Invalid time', 'Use MM:SS or HH:MM:SS format.');
      return;
    }
    const next = [
      ...(video.timestamps || []),
      {
        time: tsTime.trim(),
        label: tsLabel.trim() || 'Timestamp',
        seconds: parseTimestampToSeconds(tsTime.trim()),
      },
    ];
    next.sort((a, b) => secondsOf(a) - secondsOf(b));
    patch({ timestamps: next });
    setTsTime('');
    setTsLabel('');
  };

  const removeTimestamp = (idx) => {
    patch({ timestamps: video.timestamps.filter((_, i) => i !== idx) });
  };

  const handleRevise = async () => {
    await revise.mutateAsync(id);
    celebrate();
    toast.success('Revised!', 'Next revision scheduled.');
  };

  const applyTags = (newTags) => {
    const merged = Array.from(new Set([...(video.tags || []), ...newTags]));
    patch({ tags: merged });
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => toggleFav.mutate(id)}
          >
            <Heart className={video.favorite ? 'h-4 w-4 fill-red-500 text-red-500' : 'h-4 w-4'} />
            {video.favorite ? 'Favorited' : 'Favorite'}
          </Button>
          <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Main column */}
        <div className="space-y-6">
          <div id="player-anchor">
            <YouTubePlayer ref={playerRef} videoId={video.youtubeId} />
          </div>

          <div>
            <h1 className="text-xl font-bold leading-tight">{video.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <span>{video.channel}</span>
              {video.duration && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {video.duration}
                </span>
              )}
              <a
                href={video.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 hover:text-primary"
              >
                <ExternalLink className="h-3.5 w-3.5" /> YouTube
              </a>
            </div>
          </div>

          {/* Timestamps */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" /> Timestamps
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {video.timestamps?.length ? (
                <div className="flex flex-wrap gap-2">
                  {video.timestamps.map((ts, i) => (
                    <div
                      key={i}
                      className="group flex items-center gap-2 rounded-full border border-border bg-surface-2 py-1 pl-1 pr-2 text-sm"
                    >
                      <button
                        onClick={() => seekTo(ts)}
                        className="flex items-center gap-1.5 rounded-full bg-primary-soft px-2 py-0.5 font-mono text-xs text-primary transition hover:bg-primary hover:text-white"
                      >
                        <Play className="h-3 w-3" /> {ts.time}
                      </button>
                      <span>{ts.label}</span>
                      <button
                        onClick={() => removeTimestamp(i)}
                        className="text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:text-red-400"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No timestamps yet. Add key moments to jump to them instantly.
                </p>
              )}

              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  value={tsTime}
                  onChange={(e) => setTsTime(e.target.value)}
                  placeholder="05:12"
                  className="font-mono sm:w-28"
                />
                <Input
                  value={tsLabel}
                  onChange={(e) => setTsLabel(e.target.value)}
                  placeholder="What happens here?"
                  className="flex-1"
                  onKeyDown={(e) => e.key === 'Enter' && addTimestamp()}
                />
                <Button onClick={addTimestamp} variant="secondary">
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                onBlur={saveNotes}
                placeholder="Write your notes here… (auto-saves when you click away)"
                className="min-h-[160px]"
              />
            </CardContent>
          </Card>

          {/* AI Panel */}
          <AIPanel videoId={id} onApplyTags={applyTags} />

          {/* Related */}
          {related.length > 0 && (
            <div>
              <h2 className="mb-3 text-lg font-semibold">Related Videos</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {related.map((r) => (
                  <Link
                    key={r._id}
                    to={`/video/${r._id}`}
                    className="group overflow-hidden rounded-lg border border-border bg-card-solid"
                  >
                    <div className="relative aspect-video overflow-hidden bg-muted">
                      {r.thumbnail && (
                        <img
                          src={r.thumbnail}
                          alt={r.title}
                          className="h-full w-full object-cover transition group-hover:scale-105"
                        />
                      )}
                    </div>
                    <p className="line-clamp-2 p-2 text-xs font-medium">{r.title}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="space-y-1.5">
                <Label>Watch Status</Label>
                <Select value={video.watchStatus} onChange={(e) => patch({ watchStatus: e.target.value })}>
                  {WATCH_STATUS_ORDER.map((s) => (
                    <option key={s} value={s}>
                      {WATCH_STATUS[s].label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Difficulty</Label>
                <Select value={video.difficulty || 'medium'} onChange={(e) => patch({ difficulty: e.target.value })}>
                  {Object.entries(DIFFICULTY).map(([k, d]) => (
                    <option key={k} value={k}>
                      {d.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={video.category?._id || ''}
                  onChange={(e) => patch({ category: e.target.value })}
                >
                  <option value="">None</option>
                  {catData?.categories?.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Collection</Label>
                <Select
                  value={video.collection?._id || ''}
                  onChange={(e) => patch({ collection: e.target.value })}
                >
                  <option value="">None</option>
                  {colData?.collections?.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-3 p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Repeat className="h-4 w-4 text-amber-400" />
                  <span className="text-sm font-medium">Revisions</span>
                </div>
                <Badge variant="warning">{video.revisionCount}</Badge>
              </div>
              <Button className="w-full" onClick={handleRevise} disabled={revise.isPending}>
                <Repeat className="h-4 w-4" /> Revise Again
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tags</CardTitle>
            </CardHeader>
            <CardContent>
              <TagInput tags={video.tags || []} onChange={(t) => patch({ tags: t })} />
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await del.mutateAsync(id);
          navigate('/library');
        }}
        title="Delete this video?"
        description="This will permanently remove the video and its revision schedule."
        confirmLabel="Delete"
        loading={del.isPending}
      />
    </div>
  );
}
