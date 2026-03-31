'use client';

import React from 'react';
import { 
  Settings, 
  Shield, 
  Globe, 
  Bell, 
  Database, 
  Lock,
  ChevronRight,
  Save,
  Trash2,
  RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
  return (
    <div className="space-y-10 pb-20">
      <div className="flex items-center justify-between text-foreground">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight uppercase tracking-tighter">System Settings</h1>
          <p className="text-muted-foreground font-medium tracking-tight">Configure platform parameters, security, and localization.</p>
        </div>
        <button className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-xs font-black uppercase tracking-widest text-white shadow-xl shadow-blue-500/20 transition-all hover:bg-blue-700 active:scale-95">
          <Save size={18} />
          Save Changes
        </button>
      </div>

      <div className="grid gap-12 lg:grid-cols-4">
        {/* Navigation */}
        <div className="lg:col-span-1 space-y-2">
           <SettingNavItem icon={Globe} label="General Settings" active />
           <SettingNavItem icon={Shield} label="Security & Access" />
           <SettingNavItem icon={Bell} label="Notifications" />
           <SettingNavItem icon={Database} label="System & Data" />
           <SettingNavItem icon={Lock} label="API Keys" />
        </div>

        {/* Content */}
        <div className="lg:col-span-3 space-y-10">
           {/* Platform Configuration */}
           <section className="space-y-6">
              <div className="flex items-center gap-2">
                 <h2 className="text-xl font-bold text-foreground uppercase tracking-tight">Platform Configuration</h2>
                 <div className="h-px flex-1 bg-border" />
              </div>
              <div className="grid gap-8 sm:grid-cols-2">
                 <div className="group space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">Application Name</label>
                    <input 
                      type="text" 
                      defaultValue="AgriLink AI" 
                      className="w-full rounded-2xl border border-border bg-card px-5 py-3.5 text-sm font-bold text-foreground outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/5 shadow-sm" 
                    />
                 </div>
                 <div className="group space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">Support Email</label>
                    <input 
                      type="email" 
                      defaultValue="support@agrilink.ai" 
                      className="w-full rounded-2xl border border-border bg-card px-5 py-3.5 text-sm font-bold text-foreground outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/5 shadow-sm" 
                    />
                 </div>
              </div>
           </section>

           {/* Localization */}
           <section className="space-y-6">
              <div className="flex items-center gap-2">
                 <h2 className="text-xl font-bold text-foreground uppercase tracking-tight">Localization</h2>
                 <div className="h-px flex-1 bg-border" />
              </div>
              <div className="grid gap-8 sm:grid-cols-2">
                 <div className="group space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">Primary Currency</label>
                    <select className="w-full appearance-none rounded-2xl border border-border bg-card px-5 py-3.5 text-sm font-bold text-foreground outline-none transition-all focus:border-primary shadow-sm">
                       <option>USD ($)</option>
                       <option>KES (Ksh)</option>
                       <option>NGN (₦)</option>
                    </select>
                 </div>
                 <div className="group space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">Timezone</label>
                    <select className="w-full appearance-none rounded-2xl border border-border bg-card px-5 py-3.5 text-sm font-bold text-foreground outline-none transition-all focus:border-primary shadow-sm">
                       <option>UTC+03:00 (Nairobi)</option>
                       <option>UTC-08:00 (Pacific Time)</option>
                       <option>UTC+01:00 (Lagos)</option>
                    </select>
                 </div>
              </div>
           </section>

           {/* Danger Zone */}
           <section className="pt-10 space-y-6">
              <div className="flex items-center gap-2">
                 <h2 className="text-xl font-bold text-destructive uppercase tracking-tight">Danger Zone</h2>
                 <div className="h-px flex-1 bg-destructive/10" />
              </div>
              <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-8 space-y-6">
                 <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                       <h4 className="font-black text-foreground uppercase tracking-tight">Cache Purge</h4>
                       <p className="text-xs text-muted-foreground font-medium mt-1">Clear all temporary system storage and re-index data.</p>
                    </div>
                    <button className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-muted transition-all">
                       <RefreshCw size={14} />
                       Execute Purge
                    </button>
                 </div>
                 <div className="h-px bg-destructive/10" />
                 <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                       <h4 className="font-black text-destructive uppercase tracking-tight">Terminal Deletion</h4>
                       <p className="text-xs text-muted-foreground font-medium mt-1">Irreversibly delete all platform data and configurations.</p>
                    </div>
                    <button className="flex items-center gap-2 rounded-xl bg-destructive px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-white shadow-xl shadow-destructive/20 hover:opacity-90 transition-all">
                       <Trash2 size={14} />
                       Destroy Platform
                    </button>
                 </div>
              </div>
           </section>
        </div>
      </div>
    </div>
  );
}

function SettingNavItem({ icon: Icon, label, active }: any) {
  return (
    <button className={cn(
      "flex w-full items-center justify-between rounded-2xl p-4 text-left transition-all group",
      active 
        ? "bg-slate-900 text-white shadow-xl shadow-slate-900/10 dark:bg-primary dark:shadow-primary/20" 
        : "text-muted-foreground hover:bg-muted"
    )}>
      <div className="flex items-center gap-4">
        <div className={cn(
          "flex h-10 w-10 items-center justify-center rounded-xl",
          active ? "bg-white/10" : "bg-muted group-hover:bg-card transition-colors"
        )}>
           <Icon size={20} />
        </div>
        <span className="text-xs font-black uppercase tracking-widest">{label}</span>
      </div>
      <ChevronRight size={16} className={cn("opacity-0 transition-opacity", active && "opacity-100")} />
    </button>
  );
}
