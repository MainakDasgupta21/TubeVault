import { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { authService } from '@/services/auth';
import { useAuthStore } from '@/store/useAuthStore';
import { useUIStore } from '@/store/useUIStore';
import { FullPageSpinner } from '@/components/ui/spinner';
import { ProtectedRoute, PublicOnlyRoute } from '@/routes/ProtectedRoute';
import { AppLayout } from '@/components/layout/AppLayout';

const Login = lazy(() => import('@/pages/Login'));
const Register = lazy(() => import('@/pages/Register'));
const AuthCallback = lazy(() => import('@/pages/AuthCallback'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const LibraryPage = lazy(() => import('@/pages/LibraryPage'));
const VideoDetail = lazy(() => import('@/pages/VideoDetail'));
const Categories = lazy(() => import('@/pages/Categories'));
const Collections = lazy(() => import('@/pages/Collections'));
const CollectionDetail = lazy(() => import('@/pages/CollectionDetail'));
const Favorites = lazy(() => import('@/pages/Favorites'));
const Revision = lazy(() => import('@/pages/Revision'));
const Analytics = lazy(() => import('@/pages/Analytics'));
const Settings = lazy(() => import('@/pages/Settings'));
const NotFound = lazy(() => import('@/pages/NotFound'));

export default function App() {
  const { setUser, setInitialized, isInitialized } = useAuthStore();
  const setTheme = useUIStore((s) => s.setTheme);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await authService.me();
        if (active && data?.user) {
          setUser(data.user);
          if (data.user.theme) setTheme(data.user.theme);
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setInitialized(true);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-aurora">
        <FullPageSpinner label="Loading TubeVault…" />
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-aurora">
          <FullPageSpinner />
        </div>
      }
    >
    <Routes>
      {/* Public auth routes */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/auth/login" element={<Login />} />
        <Route path="/auth/register" element={<Register />} />
      </Route>
      <Route path="/auth/callback" element={<AuthCallback />} />

      {/* Protected app */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/video/:id" element={<VideoDetail />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/collections/:id" element={<CollectionDetail />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/revision" element={<Revision />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    </Suspense>
  );
}
