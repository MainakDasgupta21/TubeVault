import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Clock, Video } from 'lucide-react';
import { useUIStore } from '@/store/useUIStore';
import { useFetchYoutube } from '@/hooks/useYoutube';
import { useCreateVideo } from '@/hooks/useVideos';
import { useCategories } from '@/hooks/useCategories';
import { useCollections } from '@/hooks/useCollections';
import { Dialog, DialogBody, DialogFooter, DialogHeader } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/store/useToastStore';

const empty = { category: '', difficulty: 'medium', collection: '' };

export function AddVideoDialog() {
  const open = useUIStore((s) => s.addVideoOpen);
  const setOpen = useUIStore((s) => s.setAddVideoOpen);
  const navigate = useNavigate();

  const [url, setUrl] = useState('');
  const [preview, setPreview] = useState(null);
  const [form, setForm] = useState(empty);

  const fetchYt = useFetchYoutube();
  const createVideo = useCreateVideo();
  const { data: catData } = useCategories();
  const { data: colData } = useCollections();

  const reset = () => {
    setUrl('');
    setPreview(null);
    setForm(empty);
  };

  const close = () => {
    setOpen(false);
    setTimeout(reset, 200);
  };

  const handleFetch = async (e) => {
    e?.preventDefault();
    if (!url.trim()) return;
    const res = await fetchYt.mutateAsync(url.trim());
    setPreview(res.metadata);
  };

  const handleSave = async () => {
    try {
      const res = await createVideo.mutateAsync({
        url: preview.url,
        category: form.category || undefined,
        collection: form.collection || undefined,
        difficulty: form.difficulty,
      });
      toast.success('Video saved!', 'Revision scheduled for tomorrow.');
      close();
      navigate(`/video/${res.video._id}`);
    } catch (err) {
      const existingId = err?.response?.data?.details?.existingVideoId;
      if (err?.response?.status === 409 && existingId) {
        toast.info('Already in your library', 'Opening the saved video…');
        close();
        navigate(`/video/${existingId}`);
        return;
      }
      /* other errors are handled by the hook's onError toast */
    }
  };

  return (
    <Dialog open={open} onClose={close} size="lg">
      <DialogHeader
        title="Add a video"
        description="Paste any YouTube URL to save it to your vault."
        onClose={close}
      />
      <DialogBody className="space-y-5">
        <form onSubmit={handleFetch} className="flex gap-2">
          <div className="relative flex-1">
            <Video className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-red-500" />
            <Input
              autoFocus
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=…"
              className="pl-9"
            />
          </div>
          <Button type="submit" disabled={fetchYt.isPending || !url.trim()}>
            {fetchYt.isPending ? <Spinner /> : 'Fetch'}
          </Button>
        </form>

        {preview && (
          <div className="space-y-4">
            <div className="flex gap-4 rounded-xl border border-border bg-surface-2 p-3">
              <div className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-lg bg-muted">
                {preview.thumbnail && (
                  <img
                    src={preview.thumbnail}
                    alt={preview.title}
                    className="h-full w-full object-cover"
                  />
                )}
                {preview.duration && (
                  <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[11px] text-white">
                    {preview.duration}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 font-medium">{preview.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{preview.channel}</p>
                {preview.duration && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" /> {preview.duration}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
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
                <Label>Difficulty</Label>
                <Select
                  value={form.difficulty}
                  onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Collection</Label>
                <Select
                  value={form.collection}
                  onChange={(e) => setForm((f) => ({ ...f, collection: e.target.value }))}
                >
                  <option value="">None</option>
                  {colData?.collections?.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </div>
        )}

        {!preview && (
          <div className="flex items-center gap-2 rounded-lg border border-dashed border-border-strong p-4 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            Supports watch, youtu.be, shorts, and embed links.
          </div>
        )}
      </DialogBody>
      <DialogFooter>
        <Button variant="ghost" onClick={close}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={!preview || createVideo.isPending}>
          {createVideo.isPending && <Spinner />}
          Save to Vault
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
