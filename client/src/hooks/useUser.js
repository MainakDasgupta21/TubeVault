import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { userService } from '@/services/resources';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from '@/store/useToastStore';
import { getErrorMessage } from '@/services/api';

export function useUpdateProfile() {
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: userService.updateProfile,
    onSuccess: (data) => {
      setUser(data.user);
      toast.success('Profile updated');
    },
    onError: (err) => toast.error('Update failed', getErrorMessage(err)),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: userService.changePassword,
    onSuccess: () => toast.success('Password changed'),
    onError: (err) => toast.error('Could not change password', getErrorMessage(err)),
  });
}

export function useDeleteAccount() {
  const clearUser = useAuthStore((s) => s.clearUser);
  const navigate = useNavigate();
  return useMutation({
    mutationFn: userService.deleteAccount,
    onSuccess: () => {
      clearUser();
      navigate('/auth/register');
      toast.info('Account deleted');
    },
    onError: (err) => toast.error('Delete failed', getErrorMessage(err)),
  });
}

export function useImportData() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: userService.importData,
    onSuccess: (data) => {
      qc.invalidateQueries();
      toast.success('Import complete', `${data.imported} added, ${data.skipped} skipped.`);
    },
    onError: (err) => toast.error('Import failed', getErrorMessage(err)),
  });
}
