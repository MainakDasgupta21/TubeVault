import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { categoryService } from '@/services/resources';
import { qk } from './queryKeys';
import { toast } from '@/store/useToastStore';
import { getErrorMessage } from '@/services/api';

export function useCategories() {
  return useQuery({
    queryKey: qk.categories,
    queryFn: categoryService.list,
  });
}

export function useCategoryMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: qk.categories });
    qc.invalidateQueries({ queryKey: ['videos'] });
    qc.invalidateQueries({ queryKey: ['analytics'] });
  };

  const create = useMutation({
    mutationFn: categoryService.create,
    onSuccess: () => {
      invalidate();
      toast.success('Category created');
    },
    onError: (err) => toast.error('Failed', getErrorMessage(err)),
  });

  const update = useMutation({
    mutationFn: ({ id, data }) => categoryService.update(id, data),
    onSuccess: () => {
      invalidate();
      toast.success('Category updated');
    },
    onError: (err) => toast.error('Failed', getErrorMessage(err)),
  });

  const remove = useMutation({
    mutationFn: (id) => categoryService.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success('Category deleted');
    },
    onError: (err) => toast.error('Failed', getErrorMessage(err)),
  });

  return { create, update, remove };
}
