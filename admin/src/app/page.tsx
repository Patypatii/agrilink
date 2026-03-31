'use client';

import React, { useEffect, useState } from 'react';
import { 
  Users, 
  TrendingUp, 
  AlertTriangle, 
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Sprout,
  Brain as BrainIcon,
  Activity,
  Loader2
} from 'lucide-react';
import { fetchFromAPI } from '@/lib/api';
import { cn } from '@/lib/utils';

export default function Dashboard() {
  const [trends, setTrends] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [syncLoading, setSyncLoading] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [trendsData, statsData] = await Promise.all([
          fetchFromAPI('/dashboard/trends'),
          fetchFromAPI('/dashboard/stats')
        ]);
        setTrends(trendsData);
        setStats(statsData);
      } catch (error) {
        console.error('Failed to load admin dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleManualSync = async () => {
    setSyncLoading(true);
    try {
      await fetchFromAPI('/market/sync', { method: 'POST' });
      // Reload stats after sync
      const statsData = await fetchFromAPI('/dashboard/stats');
      setStats(statsData);
      alert('Market prices synchronized successfully!');
    } catch (error) {
      console.error('Manual sync failed:', error);
      alert('Failed to synchronize prices.');
    } finally {
      setSyncLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white uppercase tracking-tighter">Platform Overview</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium tracking-tight">Welcome to the AgriLink AI master management portal.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-black uppercase tracking-widest text-slate-600 shadow-sm transition-all hover:bg-slate-50 active:scale-95 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800">
            Export Intel
          </button>
          <button 
            onClick={handleManualSync}
            disabled={syncLoading}
            className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-black uppercase tracking-widest text-white shadow-xl shadow-slate-900/10 transition-all hover:bg-black active:scale-95 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {syncLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Activity className="h-3 w-3" />}
            {syncLoading ? 'Syncing...' : 'Sync Market'}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total Farmers" 
          value={stats?.farmers.value || '...'} 
          icon={Users} 
          trend={stats?.farmers.trend || ''} 
          trendType={stats?.farmers.type || 'neutral'}
          desc="platform registration"
        />
        <StatCard 
          title="Market Trades" 
          value={stats?.trades.value || '...'} 
          icon={DollarSign} 
          trend={stats?.trades.trend || ''} 
          trendType={stats?.trades.type || 'neutral'}
          desc="active transaction vol"
        />
        <StatCard 
          title="Yield Forecast" 
          value={stats?.yield.value || '...'} 
          icon={TrendingUp} 
          trend={stats?.yield.trend || ''} 
          trendType={stats?.yield.type || 'neutral'}
          desc="global agricultural"
        />
        <StatCard 
          title="System Alerts" 
          value={stats?.alerts.value || '...'} 
          icon={AlertTriangle} 
          trend={stats?.alerts.trend || ''} 
          trendType={stats?.alerts.type || 'neutral'}
          desc="pending resolution"
        />
      </div>

      {/* Content Grid */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Market Trends */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">Global Market Index</h2>
            <button className="text-xs font-black text-blue-600 hover:text-blue-500 uppercase tracking-widest transition-colors">Enterprise Analytics</button>
          </div>
          <div className="rounded-3xl border border-border bg-card p-8 shadow-2xl shadow-slate-200/50 min-h-[400px] flex flex-col justify-between dark:shadow-none">
            {loading ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Bridging API Streams...</span>
              </div>
            ) : (
              <>
                <div className="flex items-end justify-between gap-6 h-64 px-2">
                  {trends.map((t) => (
                    <div key={t.id} className="flex-1 flex flex-col items-center gap-4 group">
                       <div className="relative w-full flex items-end justify-center">
                          <div 
                            className={cn(
                              "w-full max-w-[40px] rounded-2xl transition-all duration-1000 ease-out cursor-pointer",
                              t.active ? "bg-gradient-to-t from-blue-700 to-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.4)]" : "bg-slate-100 dark:bg-slate-900 grayscale group-hover:grayscale-0"
                            )}
                            style={{ height: `${t.price}%` }}
                          />
                          {t.active && (
                            <div className="absolute -top-10 bg-slate-900 text-white text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-tighter dark:bg-blue-600">
                               $92.4
                            </div>
                          )}
                       </div>
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] group-hover:text-slate-900 dark:group-hover:text-white transition-colors">{t.day}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-8 pt-8 border-t border-slate-50 flex justify-between items-center bg-slate-50/50 -mx-8 -mb-8 px-8 py-6 rounded-b-3xl dark:border-slate-800 dark:bg-slate-900/30">
                   <div className="flex gap-8">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.4)]" />
                        <span className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-widest">Current Index</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-200 dark:bg-slate-800" />
                        <span className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-widest">30D Forecast</span>
                      </div>
                   </div>
                   <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Auto-refreshes every 5m</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* AI Health Card */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">AI Core Telemetry</h2>
          <div className="rounded-3xl bg-slate-900 p-8 text-white shadow-2xl overflow-hidden relative group dark:bg-card dark:border dark:border-border">
            <div className="absolute -top-12 -right-12 p-4 opacity-5 rotate-12 group-hover:rotate-0 transition-transform duration-1000">
              <Sprout size={280} />
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 mb-6 backdrop-blur-xl border border-white/5 group-hover:border-blue-500/50 transition-colors">
              <BrainIcon className="h-6 w-6 text-blue-400" />
            </div>
            <h3 className="text-xl font-black mb-2 uppercase tracking-tight">Yield Intelligence</h3>
            <p className="text-slate-400 text-sm mb-10 leading-relaxed font-medium">Neural networks are currently detecting high-probability yield surges across the Salinas valley region.</p>
            <div className="space-y-5">
              <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.2em]">
                <span className="text-slate-500">Processing Engine</span>
                <span className="text-blue-400">Stable (99.9%)</span>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div className="h-full bg-gradient-to-r from-blue-600 to-blue-400 w-[84%] rounded-full shadow-[0_0_15px_rgba(37,99,235,0.4)] animate-pulse" />
              </div>
              <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.2em]">
                <span className="text-slate-500">Model Precision</span>
                <span className="text-white">84.2%</span>
              </div>
            </div>
          </div>
          
          <div className="rounded-3xl border border-border bg-card p-6 shadow-xl shadow-slate-200/50 flex items-center gap-5 group hover:border-primary/50 transition-all cursor-pointer dark:shadow-none">
             <div className="h-14 w-14 bg-muted text-muted-foreground rounded-2xl flex items-center justify-center group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                <ActivityPulse className="h-7 w-7" />
             </div>
             <div className="text-left">
                <h3 className="font-black text-foreground uppercase tracking-tight">Audit Logs</h3>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">204 New entries detected</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, trend, trendType, desc }: any) {
  return (
    <div className="rounded-3xl border border-border bg-card p-8 shadow-xl shadow-slate-200/40 transition-all hover:shadow-2xl hover:-translate-y-1.5 group dark:shadow-none dark:hover:border-primary/40">
      <div className="flex items-center justify-between mb-6">
        <div className="h-14 w-14 flex items-center justify-center rounded-2xl bg-muted text-muted-foreground group-hover:bg-foreground group-hover:text-background transition-all transform group-hover:rotate-6">
          <Icon size={28} />
        </div>
        <div className={cn(
          "flex items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-black uppercase tracking-widest ring-1 ring-inset",
          trendType === 'up' ? "bg-emerald-50 text-emerald-600 ring-emerald-600/10 dark:bg-emerald-500/10 dark:text-emerald-400" :
          trendType === 'down' ? "bg-rose-50 text-rose-600 ring-rose-600/10 dark:bg-rose-500/10 dark:text-rose-400" :
          "bg-muted text-muted-foreground ring-border"
        )}>
          {trendType === 'up' && <ArrowUpRight size={14} strokeWidth={3} />}
          {trendType === 'down' && <ArrowDownRight size={14} strokeWidth={3} />}
          {trend}
        </div>
      </div>
      <div className="space-y-1">
        <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{title}</h3>
        <p className="text-4xl font-black text-foreground tracking-tighter mt-1 font-inter">{value}</p>
        <p className="text-[9px] font-black text-muted-foreground mt-2 uppercase tracking-widest">{desc}</p>
      </div>
    </div>
  );
}

function ActivityPulse({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="3" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
    </svg>
  );
}
