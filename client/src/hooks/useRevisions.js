import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { revisionService } from '@/services/resources';
import { qk } from './queryKeys';
import { toast } from '@/store/useToastStore';
import { getErrorMessage } from '@/services/api';

export function useRevisionsToday() {
  return useQuery({
    queryKey: qk.revisionsToday,
    queryFn: revisionService.today,
  });
}

export function useRevisionSchedule() {
  return useQuery({
    queryKey: qk.revisionSchedule,
    queryFn: revisionService.schedule,
  });
}

export function useCompleteRevision() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (videoId) => revisionService.complete(videoId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['revisions'] });
      qc.invalidateQueries({ queryKey: ['videos'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
    },
    onError: (err) => toast.error('Could not complete revision', getErrorMessage(err)),
  });
}
