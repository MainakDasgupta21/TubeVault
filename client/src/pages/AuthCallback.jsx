import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/auth';
import { useAuthStore } from '@/store/useAuthStore';
import { useUIStore } from '@/store/useUIStore';
import { FullPageSpinner } from '@/components/ui/spinner';

// Landing route after Google OAuth redirect; cookies are already set by the server.
export default function AuthCallback() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const setTheme = useUIStore((s) => s.setTheme);

  useEffect(() => {
    (async () => {
      try {
        const data = await authService.me();
        setUser(data.user);
        if (data.user?.theme) setTheme(data.user.theme);
        navigate('/dashboard', { replace: true });
      } catch {
        navigate('/auth/login?error=google', { replace: true });
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-aurora">
      <FullPageSpinner label="Finishing sign in…" />
    </div>
  );
}
