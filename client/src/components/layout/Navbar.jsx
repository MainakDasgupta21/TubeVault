import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Sun, Moon, LogOut, User as UserIcon, Settings } from 'lucide-react';
import { useUIStore } from '@/store/useUIStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useLogout } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { Dropdown, DropdownItem } from '@/components/ui/dropdown';

export function Navbar() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const { theme, toggleTheme, setAddVideoOpen } = useUIStore();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();

  const onSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/library?search=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-xl">
      <form onSubmit={onSearch} className="relative flex-1 max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search your library or paste a YouTube URL…"
          className="pl-9"
        />
      </form>

      <Button onClick={() => setAddVideoOpen(true)} size="sm" className="hidden sm:inline-flex">
        <Plus className="h-4 w-4" />
        Add Video
      </Button>

      <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
        {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </Button>

      <Dropdown
        trigger={
          <button className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/60">
            <Avatar src={user?.avatar} name={user?.name} />
          </button>
        }
      >
        <div className="border-b border-border px-3 py-2">
          <p className="truncate text-sm font-medium">{user?.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
        </div>
        <DropdownItem onClick={() => navigate('/settings')}>
          <Settings className="h-4 w-4" /> Settings
        </DropdownItem>
        <DropdownItem onClick={() => navigate('/favorites')}>
          <UserIcon className="h-4 w-4" /> My Favorites
        </DropdownItem>
        <DropdownItem danger onClick={() => logout.mutate()}>
          <LogOut className="h-4 w-4" /> Log out
        </DropdownItem>
      </Dropdown>
    </header>
  );
}
