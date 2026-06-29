import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ListMusic, Plus, Pencil, Trash2, Play } from 'lucide-react';
import { useCollections, useCollectionMutations } from '@/hooks/useCollections';
import { PageHeader } from '@/components/PageHeader';
import { Icon } from '@/components/Icon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogBody, DialogFooter, DialogHeader } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { ColorPicker, IconPicker } from '@/components/common/IconColorPicker';
import { CATEGORY_COLORS } from '@/lib/constants';

const blank = { name: '', description: '', color: CATEGORY_COLORS[0], icon: 'ListMusic' };

export default function Collections() {
  const navigate = useNavigate();
  const { data, isLoading } = useCollections();
  const { create, update, remove } = useCollectionMutations();

  const [dialog, setDialog] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const save = async () => {
    const { name, description, color, icon, _id } = dialog.value;
    if (!name.trim()) return;
    if (dialog.mode === 'create') await create.mutateAsync({ name, description, color, icon });
    else await update.mutateAsync({ id: _id, data: { name, description, color, icon } });
    setDialog(null);
  };

  const collections = data?.collections || [];

  return (
    <div>
      <PageHeader
        title="Collections"
        description="Curate playlists of videos like albums."
        icon={ListMusic}
      >
        <Button onClick={() => setDialog({ mode: 'create', value: blank })}>
          <Plus className="h-4 w-4" /> New Collection
        </Button>
      </PageHeader>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : collections.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((c, i) => (
            <motion.div
              key={c._id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="group relative overflow-hidden rounded-xl border border-border bg-card-solid"
            >
              <div
                className="relative flex h-28 items-end p-4"
                style={{
                  background: `linear-gradient(135deg, ${c.color}40, ${c.color}10)`,
                }}
              >
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-xl shadow-lg"
                  style={{ backgroundColor: c.color }}
                >
                  <Icon name={c.icon} className="h-7 w-7 text-white" />
                </div>
                <button
                  onClick={() => navigate(`/collections/${c._id}`)}
                  className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-black opacity-0 shadow-lg transition group-hover:opacity-100"
                >
                  <Play className="h-5 w-5 fill-black" />
                </button>
              </div>
              <button
                onClick={() => navigate(`/collections/${c._id}`)}
                className="block w-full p-4 text-left"
              >
                <p className="font-semibold">{c.name}</p>
                {c.description && (
                  <p className="line-clamp-1 text-sm text-muted-foreground">{c.description}</p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">{c.videoCount} videos</p>
              </button>
              <div className="absolute right-3 top-3 flex gap-1 opacity-0 transition group-hover:opacity-100">
                <button
                  onClick={() => setDialog({ mode: 'edit', value: c })}
                  className="rounded-md bg-black/30 p-1.5 text-white backdrop-blur hover:bg-black/50"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setConfirm(c)}
                  className="rounded-md bg-black/30 p-1.5 text-white backdrop-blur hover:bg-red-500/60"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={ListMusic}
          title="No collections yet"
          description="Group related videos into collections."
          action={
            <Button onClick={() => setDialog({ mode: 'create', value: blank })}>
              <Plus className="h-4 w-4" /> New Collection
            </Button>
          }
        />
      )}

      <Dialog open={Boolean(dialog)} onClose={() => setDialog(null)} size="md">
        {dialog && (
          <>
            <DialogHeader
              title={dialog.mode === 'create' ? 'New Collection' : 'Edit Collection'}
              onClose={() => setDialog(null)}
            />
            <DialogBody className="space-y-4">
              <div className="space-y-1.5">
                <Label>Name</Label>
                <Input
                  autoFocus
                  value={dialog.value.name}
                  onChange={(e) =>
                    setDialog((d) => ({ ...d, value: { ...d.value, name: e.target.value } }))
                  }
                  placeholder="e.g. Frontend Masterclass"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <Textarea
                  value={dialog.value.description}
                  onChange={(e) =>
                    setDialog((d) => ({ ...d, value: { ...d.value, description: e.target.value } }))
                  }
                  placeholder="Optional description"
                  className="min-h-[70px]"
                />
              </div>
              <ColorPicker
                value={dialog.value.color}
                onChange={(color) => setDialog((d) => ({ ...d, value: { ...d.value, color } }))}
              />
              <IconPicker
                value={dialog.value.icon}
                onChange={(icon) => setDialog((d) => ({ ...d, value: { ...d.value, icon } }))}
              />
            </DialogBody>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setDialog(null)}>
                Cancel
              </Button>
              <Button onClick={save} disabled={create.isPending || update.isPending}>
                Save
              </Button>
            </DialogFooter>
          </>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        onConfirm={async () => {
          await remove.mutateAsync(confirm._id);
          setConfirm(null);
        }}
        title={`Delete "${confirm?.name}"?`}
        description="Videos in this collection will be kept, just removed from it."
        confirmLabel="Delete"
        loading={remove.isPending}
      />
    </div>
  );
}
