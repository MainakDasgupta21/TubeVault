import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/auth';
import { useAuthStore } from '@/store/useAuthStore';
import { useUIStore } from '@/store/useUIStore';
import { toast } from '@/store/useToastStore';
import { getErrorMessage } from '@/services/api';

export function useLogin() {
  const setUser = useAuthStore((s) => s.setUser);
  const setTheme = useUIStore((s) => s.setTheme);
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      setUser(data.user);
      if (data.user?.theme) setTheme(data.user.theme);
      toast.success('Welcome back!', `Signed in as ${data.user.name}`);
      navigate('/dashboard');
    },
    onError: (err) => toast.error('Login failed', getErrorMessage(err)),
  });
}

export function useRegister() {
  const setUser = useAuthStore((s) => s.setUser);
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authService.register,
    onSuccess: (data) => {
      setUser(data.user);
      toast.success('Account created', 'Your vault is ready.');
      navigate('/dashboard');
    },
    onError: (err) => toast.error('Registration failed', getErrorMessage(err)),
  });
}

export function useLogout() {
  const clearUser = useAuthStore((s) => s.clearUser);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      clearUser();
      queryClient.clear();
      navigate('/auth/login');
    },
  });
}
