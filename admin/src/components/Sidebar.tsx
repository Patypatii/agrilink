'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  ShoppingBag, 
  Sprout, 
  MessageSquare, 
  Settings,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './ThemeToggle';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/' },
  { label: 'Farmers', icon: Users, href: '/farmers' },
  { label: 'Marketplace', icon: ShoppingBag, href: '/marketplace' },
  { label: 'Crop Advisory', icon: Sprout, href: '/advisory' },
  { label: 'Community', icon: MessageSquare, href: '/community' },
  { label: 'Settings', icon: Settings, href: '/settings' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-screen w-64 flex-col border-r border-border bg-card text-muted-foreground transition-all duration-300">
      <div className="flex h-20 items-center justify-between border-b border-border px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-bold text-white shadow-lg shadow-blue-500/20">A</div>
          <div className="flex flex-col">
            <span className="text-sm font-extrabold tracking-tight text-foreground uppercase tracking-tighter">AgriLink AI</span>
            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Admin Portal</span>
          </div>
        </div>
        <ThemeToggle />
      </div>
      
      <div className="flex-1 overflow-y-auto py-6">
        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            const isActive = item.href === '/' 
              ? pathname === '/' 
              : pathname.startsWith(item.href);
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center justify-between rounded-xl px-4 py-3 text-[11px] font-black uppercase tracking-widest transition-all duration-300",
                  isActive 
                    ? "bg-primary/10 text-primary shadow-[inset_0_0_1px_1px_rgba(37,99,235,0.1)]" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={cn("h-4 w-4 transition-colors duration-300", isActive ? "text-primary" : "text-muted-foreground group-hover:text-primary")} />
                  {item.label}
                </div>
                {isActive && (
                  <div className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-border p-4">
        <div className="mb-4 flex items-center gap-3 rounded-xl bg-muted p-3">
          <div className="h-8 w-8 rounded-full bg-muted-foreground/20" />
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-foreground">Admin User</span>
            <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Super Admin</span>
          </div>
        </div>
        <button className="flex w-full items-center gap-3 rounded-xl px-4 py-2 text-sm font-bold text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600">
          <LogOut className="h-4 w-4" />
          <span className="uppercase text-[10px] tracking-widest font-black">Log Out</span>
        </button>
      </div>
    </div>
  );
}
