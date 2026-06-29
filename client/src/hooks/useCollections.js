import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { collectionService } from '@/services/resources';
import { qk } from './queryKeys';
import { toast } from '@/store/useToastStore';
import { getErrorMessage } from '@/services/api';

export function useCollections() {
  return useQuery({
    queryKey: qk.collections,
    queryFn: collectionService.list,
  });
}

export function useCollectionVideos(id) {
  return useQuery({
    queryKey: qk.collectionVideos(id),
    queryFn: () => collectionService.videos(id),
    enabled: Boolean(id),
  });
}

export function useCollectionMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: qk.collections });
    qc.invalidateQueries({ queryKey: ['videos'] });
  };

  const create = useMutation({
    mutationFn: collectionService.create,
    onSuccess: () => {
      invalidate();
      toast.success('Collection created');
    },
    onError: (err) => toast.error('Failed', getErrorMessage(err)),
  });

  const update = useMutation({
    mutationFn: ({ id, data }) => collectionService.update(id, data),
    onSuccess: () => {
      invalidate();
      toast.success('Collection updated');
    },
    onError: (err) => toast.error('Failed', getErrorMessage(err)),
  });

  const remove = useMutation({
    mutationFn: (id) => collectionService.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success('Collection deleted');
    },
    onError: (err) => toast.error('Failed', getErrorMessage(err)),
  });

  return { create, update, remove };
}
