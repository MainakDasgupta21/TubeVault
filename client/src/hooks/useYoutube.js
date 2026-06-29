import { useMutation } from '@tanstack/react-query';
import { youtubeService } from '@/services/youtube';
import { toast } from '@/store/useToastStore';
import { getErrorMessage } from '@/services/api';

export function useFetchYoutube() {
  return useMutation({
    mutationFn: (url) => youtubeService.fetch(url),
    onError: (err) => toast.error('Could not fetch video', getErrorMessage(err)),
  });
}
