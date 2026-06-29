import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FolderTree, Plus, Pencil, Trash2, Video } from 'lucide-react';
import { useCategories, useCategoryMutations } from '@/hooks/useCategories';
import { PageHeader } from '@/components/PageHeader';
import { Icon } from '@/components/Icon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogBody, DialogFooter, DialogHeader } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { ColorPicker, IconPicker } from '@/components/common/IconColorPicker';
import { CATEGORY_COLORS } from '@/lib/constants';

const blank = { name: '', color: CATEGORY_COLORS[0], icon: 'Folder' };

export default function Categories() {
  const navigate = useNavigate();
  const { data, isLoading } = useCategories();
  const { create, update, remove } = useCategoryMutations();

  const [dialog, setDialog] = useState(null); // { mode, value }
  const [confirm, setConfirm] = useState(null);

  const openCreate = () => setDialog({ mode: 'create', value: blank });
  const openEdit = (c) => setDialog({ mode: 'edit', value: c });

  const save = async () => {
    const { name, color, icon, _id } = dialog.value;
    if (!name.trim()) return;
    if (dialog.mode === 'create') await create.mutateAsync({ name, color, icon });
    else await update.mutateAsync({ id: _id, data: { name, color, icon } });
    setDialog(null);
  };

  const categories = data?.categories || [];

  return (
    <div>
      <PageHeader title="Categories" description="Organize your videos by topic." icon={FolderTree}>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> New Category
        </Button>
      </PageHeader>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : categories.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <motion.div
              key={c._id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="group relative overflow-hidden rounded-xl border border-border bg-card-solid p-5"
            >
              <button
                onClick={() => navigate(`/library?category=${c._id}`)}
                className="flex w-full items-center gap-3 text-left"
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${c.color}1f` }}
                >
                  <Icon name={c.icon} className="h-6 w-6" style={{ color: c.color }} />
                </div>
                <div>
                  <p className="font-semibold">{c.name}</p>
                  <p className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Video className="h-3.5 w-3.5" /> {c.videoCount} videos
                  </p>
                </div>
              </button>
              <div className="absolute right-3 top-3 flex gap-1 opacity-0 transition group-hover:opacity-100">
                <button
                  onClick={() => openEdit(c)}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-surface-2 hover:text-foreground"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setConfirm(c)}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FolderTree}
          title="No categories yet"
          description="Create categories to keep your library organized."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> New Category
            </Button>
          }
        />
      )}

      <Dialog open={Boolean(dialog)} onClose={() => setDialog(null)} size="md">
        {dialog && (
          <>
            <DialogHeader
              title={dialog.mode === 'create' ? 'New Category' : 'Edit Category'}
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
                  placeholder="e.g. React, System Design"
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
        description="Videos in this category will be uncategorized, not deleted."
        confirmLabel="Delete"
        loading={remove.isPending}
      />
    </div>
  );
}
