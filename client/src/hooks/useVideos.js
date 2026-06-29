import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { videoService } from '@/services/videos';
import { qk } from './queryKeys';
import { toast } from '@/store/useToastStore';
import { getErrorMessage } from '@/services/api';

export function useVideos(params = {}) {
  return useQuery({
    queryKey: qk.videos(params),
    queryFn: () => videoService.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useVideo(id) {
  return useQuery({
    queryKey: qk.video(id),
    queryFn: () => videoService.get(id),
    enabled: Boolean(id),
  });
}

export function useCreateVideo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: videoService.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['videos'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
      qc.invalidateQueries({ queryKey: ['revisions'] });
    },
    onError: (err) => {
      // 409 (duplicate) is handled by the caller so it can offer "view it".
      if (err?.response?.status === 409) return;
      toast.error('Could not save video', getErrorMessage(err));
    },
  });
}

export function useUpdateVideo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => videoService.update(id, data),
    onSuccess: (res, vars) => {
      qc.invalidateQueries({ queryKey: qk.video(vars.id) });
      qc.invalidateQueries({ queryKey: ['videos'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
    },
    onError: (err) => toast.error('Update failed', getErrorMessage(err)),
  });
}

export function useDeleteVideo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => videoService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['videos'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
      qc.invalidateQueries({ queryKey: ['revisions'] });
      toast.success('Video deleted');
    },
    onError: (err) => toast.error('Delete failed', getErrorMessage(err)),
  });
}

export function useToggleFavorite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => videoService.toggleFavorite(id),
    // Optimistically flip the heart everywhere the video is cached.
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ['videos'] });
      await qc.cancelQueries({ queryKey: qk.video(id) });
      const prevLists = qc.getQueriesData({ queryKey: ['videos'] });
      const prevVideo = qc.getQueryData(qk.video(id));

      prevLists.forEach(([key, data]) => {
        if (!data?.videos) return;
        qc.setQueryData(key, {
          ...data,
          videos: data.videos.map((v) =>
            v._id === id ? { ...v, favorite: !v.favorite } : v
          ),
        });
      });
      if (prevVideo?.video) {
        qc.setQueryData(qk.video(id), {
          ...prevVideo,
          video: { ...prevVideo.video, favorite: !prevVideo.video.favorite },
        });
      }
      return { prevLists, prevVideo };
    },
    onError: (err, id, ctx) => {
      // Revert to the snapshots captured in onMutate.
      ctx?.prevLists?.forEach(([key, data]) => qc.setQueryData(key, data));
      if (ctx?.prevVideo) qc.setQueryData(qk.video(id), ctx.prevVideo);
      toast.error('Could not update favorite', getErrorMessage(err));
    },
    onSettled: (res, err, id) => {
      qc.invalidateQueries({ queryKey: ['videos'] });
      qc.invalidateQueries({ queryKey: qk.video(id) });
      qc.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
}

export function useSetStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => videoService.setStatus(id, status),
    onSuccess: (res, vars) => {
      qc.invalidateQueries({ queryKey: ['videos'] });
      qc.invalidateQueries({ queryKey: qk.video(vars.id) });
      qc.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
}

export function useReviseVideo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => videoService.revise(id),
    onSuccess: (res, id) => {
      qc.invalidateQueries({ queryKey: qk.video(id) });
      qc.invalidateQueries({ queryKey: ['videos'] });
      qc.invalidateQueries({ queryKey: ['revisions'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
    },
    onError: (err) => toast.error('Could not revise', getErrorMessage(err)),
  });
}
