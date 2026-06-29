import { useMutation } from '@tanstack/react-query';
import { aiService } from '@/services/ai';
import { toast } from '@/store/useToastStore';
import { getErrorMessage } from '@/services/api';

const onError = (err) => toast.error('AI request failed', getErrorMessage(err));

export const useSummarize = () =>
  useMutation({ mutationFn: aiService.summarize, onError });

export const useGenerateNotes = () =>
  useMutation({ mutationFn: aiService.generateNotes, onError });

export const useGenerateTags = () =>
  useMutation({ mutationFn: aiService.generateTags, onError });

export const useCategorizeAI = () =>
  useMutation({ mutationFn: aiService.categorize, onError });
