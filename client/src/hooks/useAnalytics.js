import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/resources';
import { qk } from './queryKeys';

export const useOverview = () =>
  useQuery({ queryKey: qk.analyticsOverview, queryFn: analyticsService.overview });

export const useByCategory = () =>
  useQuery({ queryKey: qk.analyticsByCategory, queryFn: analyticsService.byCategory });

export const useWatchProgress = () =>
  useQuery({ queryKey: qk.analyticsProgress, queryFn: analyticsService.watchProgress });

export const useRevisionStreak = () =>
  useQuery({ queryKey: qk.analyticsStreak, queryFn: analyticsService.revisionStreak });
