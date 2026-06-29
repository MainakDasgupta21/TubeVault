import { NavLink } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { MOBILE_NAV_ITEMS } from './navItems';
import { useUIStore } from '@/store/useUIStore';
import { cn } from '@/lib/utils';

export function MobileNav() {
  const setAddVideoOpen = useUIStore((s) => s.setAddVideoOpen);

  return (
    <>
      {/* Floating add button */}
      <button
        onClick={() => setAddVideoOpen(true)}
        className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/40 md:hidden"
        aria-label="Add video"
      >
        <Plus className="h-6 w-6" />
      </button>

      <nav className="fixed bottom-0 left-0 right-0 z-30 flex h-16 items-center justify-around border-t border-border bg-background/90 backdrop-blur-xl md:hidden">
        {MOBILE_NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex flex-1 flex-col items-center gap-1 py-2 text-[11px] font-medium transition-colors',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
