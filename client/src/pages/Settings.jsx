import { useRef, useState } from 'react';
import { Settings as SettingsIcon, User, Lock, Palette, Database, Trash2, Upload, Download, Sun, Moon } from 'lucide-react';
import {
  useUpdateProfile,
  useChangePassword,
  useDeleteAccount,
  useImportData,
} from '@/hooks/useUser';
import { useAuthStore } from '@/store/useAuthStore';
import { useUIStore } from '@/store/useUIStore';
import { userService } from '@/services/resources';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Avatar } from '@/components/ui/avatar';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Spinner } from '@/components/ui/spinner';
import { downloadBlob } from '@/lib/utils';
import { toast } from '@/store/useToastStore';

export default function Settings() {
  const user = useAuthStore((s) => s.user);
  const { theme, toggleTheme } = useUIStore();
  const fileRef = useRef(null);

  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();
  const deleteAccount = useDeleteAccount();
  const importData = useImportData();

  const [profile, setProfile] = useState({ name: user?.name || '', avatar: user?.avatar || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [confirmDelete, setConfirmDelete] = useState(false);

  const saveProfile = () => {
    updateProfile.mutate({ ...profile, theme });
  };

  const savePassword = () => {
    if (pw.newPassword.length < 6) {
      toast.error('Password too short', 'Use at least 6 characters.');
      return;
    }
    changePassword.mutate(pw, { onSuccess: () => setPw({ currentPassword: '', newPassword: '' }) });
  };

  const onImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      importData.mutate(json);
    } catch {
      toast.error('Invalid file', 'Please select a valid TubeVault JSON export.');
    }
    e.target.value = '';
  };

  const exportData = async (fmt) => {
    try {
      const blob = await userService.exportData(fmt);
      downloadBlob(
        blob,
        fmt === 'csv' ? 'tubevault-videos.csv' : 'tubevault-export.json',
        fmt === 'csv' ? 'text/csv' : 'application/json'
      );
      toast.success(`Exported as ${fmt.toUpperCase()}`);
    } catch {
      toast.error('Export failed');
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader title="Settings" description="Manage your account and preferences." icon={SettingsIcon} />

      <div className="space-y-6">
        {/* Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-4 w-4 text-primary" /> Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar src={profile.avatar} name={profile.name} className="h-16 w-16 text-lg" />
              <div className="flex-1 space-y-1.5">
                <Label>Avatar URL</Label>
                <Input
                  value={profile.avatar}
                  onChange={(e) => setProfile((p) => ({ ...p, avatar: e.target.value }))}
                  placeholder="https://…"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input
                value={profile.name}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input value={user?.email || ''} disabled />
            </div>
            <Button onClick={saveProfile} disabled={updateProfile.isPending}>
              {updateProfile.isPending && <Spinner />} Save Profile
            </Button>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-primary" /> Appearance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                <div>
                  <p className="font-medium">{theme === 'dark' ? 'Dark' : 'Light'} mode</p>
                  <p className="text-sm text-muted-foreground">Toggle the interface theme.</p>
                </div>
              </div>
              <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
            </div>
          </CardContent>
        </Card>

        {/* Password */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-primary" /> Password
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Current Password</Label>
              <Input
                type="password"
                value={pw.currentPassword}
                onChange={(e) => setPw((p) => ({ ...p, currentPassword: e.target.value }))}
                placeholder="Leave blank if using Google sign-in"
              />
            </div>
            <div className="space-y-1.5">
              <Label>New Password</Label>
              <Input
                type="password"
                value={pw.newPassword}
                onChange={(e) => setPw((p) => ({ ...p, newPassword: e.target.value }))}
              />
            </div>
            <Button onClick={savePassword} disabled={changePassword.isPending}>
              {changePassword.isPending && <Spinner />} Update Password
            </Button>
          </CardContent>
        </Card>

        {/* Data */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-4 w-4 text-primary" /> Data
            </CardTitle>
            <CardDescription>Export your vault or import a previous backup.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => exportData('json')}>
              <Download className="h-4 w-4" /> Export JSON
            </Button>
            <Button variant="outline" onClick={() => exportData('csv')}>
              <Download className="h-4 w-4" /> Export CSV
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={onImportFile}
            />
            <Button variant="secondary" onClick={() => fileRef.current?.click()} disabled={importData.isPending}>
              {importData.isPending ? <Spinner /> : <Upload className="h-4 w-4" />} Import JSON
            </Button>
          </CardContent>
        </Card>

        {/* Danger zone */}
        <Card className="border-red-500/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-400">
              <Trash2 className="h-4 w-4" /> Danger Zone
            </CardTitle>
            <CardDescription>Permanently delete your account and all data.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              Delete Account
            </Button>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => deleteAccount.mutate()}
        title="Delete your account?"
        description="This permanently deletes your account, videos, categories, collections, and revisions. This cannot be undone."
        confirmLabel="Delete everything"
        loading={deleteAccount.isPending}
      />
    </div>
  );
}
