'use client';

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  ShoppingBag, 
  ArrowUpRight, 
  DollarSign, 
  Package,
  Clock,
  CheckCircle2,
  Tag,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fetchFromAPI } from '@/lib/api';

export default function MarketplacePage() {
  const [data, setData] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMarketplace = async () => {
      try {
        const [tradesRes, statsRes] = await Promise.all([
          fetchFromAPI('/market'),
          fetchFromAPI('/market/stats'),
        ]);
        setData(tradesRes);
        setStats(statsRes);
      } catch (error) {
        console.error('Failed to load marketplace data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadMarketplace();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground uppercase tracking-tighter">Marketplace Hub</h1>
          <p className="text-muted-foreground font-medium tracking-tight">Overview of all platform trades and commodity price trends.</p>
        </div>
        <div className="flex gap-3">
           <button className="rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-bold text-muted-foreground transition-all hover:bg-muted shadow-sm">
             Market Reports
           </button>
           <button className="rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white transition-all hover:opacity-90 shadow-md">
             Configure Prices
           </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
         <MetricCard title="Total Revenue" value={stats?.totalRevenue || '—'} sub="All active trades" trend="+14.2%" icon={TrendingUp} />
         <MetricCard title="Active Listings" value={stats ? `${stats.activeTrades}` : '—'} sub={`of ${stats?.totalTrades || 0} total`} trend="+5.1%" icon={Tag} />
         <MetricCard title="Completed Trades" value={stats ? `${stats.completedTrades}` : '—'} sub={stats?.totalVolume || ''} trend="+8.4%" icon={CheckCircle2} />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Recent Trades Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-bold text-foreground uppercase tracking-tight">Recent Transactions</h2>
            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Auto-Sync Active</span>
          </div>
          <div className="rounded-3xl border border-border bg-card shadow-2xl shadow-slate-200/50 overflow-hidden dark:shadow-none min-h-[400px]">
             {loading ? (
               <div className="flex h-64 items-center justify-center">
                 <Loader2 className="h-8 w-8 animate-spin text-primary" />
               </div>
             ) : (
               <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse">
                   <thead>
                     <tr className="border-b border-border bg-muted/30">
                       <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Commodity / Farmer</th>
                       <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Total Value</th>
                       <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                       <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Date</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-border">
                     {(data?.trades || []).map((trade: any) => (
                       <tr key={trade.id} className="hover:bg-muted/30 transition-all group">
                         <td className="px-6 py-6 transition-colors">
                            <div className="flex flex-col">
                               <span className="font-bold text-foreground group-hover:text-primary transition-colors uppercase tracking-tight">{trade.item}</span>
                               <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">{trade.farmer}</span>
                            </div>
                         </td>
                         <td className="px-6 py-6">
                            <div className="flex items-center gap-1 font-black text-foreground tracking-widest">
                               {trade.total}
                            </div>
                         </td>
                         <td className="px-6 py-6">
                            <span className={cn(
                              "rounded-lg px-3 py-1 text-[9px] font-black uppercase tracking-widest ring-1 ring-inset",
                              trade.status === 'Completed' ? "bg-emerald-50 text-emerald-600 ring-emerald-600/10 dark:bg-emerald-500/10 dark:text-emerald-400" :
                              trade.status === 'Pending' ? "bg-amber-50 text-amber-600 ring-amber-600/10 dark:bg-amber-500/10 dark:text-amber-400" :
                              "bg-primary/5 text-primary ring-primary/20"
                            )}>
                              {trade.status}
                            </span>
                         </td>
                         <td className="px-6 py-6 text-muted-foreground font-bold text-[10px] uppercase tracking-widest">
                            <div className="flex items-center gap-1.5">
                               <Clock size={12} className="opacity-50" />
                               {trade.date}
                            </div>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             )}
          </div>
        </div>

        {/* Market Dynamics */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-foreground uppercase tracking-tight">Market Dynamics</h2>
          <div className="rounded-3xl bg-slate-900 p-8 text-white space-y-8 shadow-2xl relative overflow-hidden dark:bg-card dark:border dark:border-border">
             <div className="absolute -right-12 -bottom-12 opacity-5 rotate-12">
                <ShoppingBag size={240} />
             </div>
             
             <div className="relative z-10">
                <p className="text-[10px] font-black text-slate-400 dark:text-muted-foreground uppercase tracking-[0.2em] mb-2">Price Stability Index</p>
                <div className="flex items-baseline gap-2">
                   <h3 className="text-4xl font-black tracking-tighter">88.4</h3>
                   <span className="text-emerald-400 text-[11px] font-black uppercase tracking-widest shadow-emerald-400/20 shadow-sm">+2.1%</span>
                </div>
             </div>

             <div className="space-y-6 pt-6 border-t border-slate-800/50 dark:border-border relative z-10">
                <MarketStat label="Inventory Level" pct={76} />
                <MarketStat label="Demand Surge" pct={92} />
                <MarketStat label="Trade Latency" pct={12} />
             </div>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-xl shadow-slate-200/50 dark:shadow-none">
             <div className="flex items-center gap-4 mb-5">
                <div className="h-12 w-12 rounded-2xl bg-amber-50/50 text-amber-500 flex items-center justify-center dark:bg-amber-500/10">
                   <Package size={24} />
                </div>
                <div>
                   <h4 className="font-bold text-foreground uppercase tracking-tight">Supply Alert</h4>
                   <p className="text-xs text-muted-foreground font-medium leading-relaxed">Wheat stocks are 15% below target in Salinas.</p>
                </div>
             </div>
             <button className="w-full py-3 rounded-xl bg-muted text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-muted/70 transition-all">
                Initiate Stock Transfer
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, sub, trend, icon: Icon }: any) {
  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-xl shadow-slate-200/40 transition-all hover:shadow-2xl group hover:border-primary/50 dark:shadow-none">
      <div className="flex items-center justify-between mb-5">
         <div className="h-12 w-12 rounded-2xl bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors flex items-center justify-center">
            <Icon size={24} />
         </div>
         <span className="flex items-center gap-0.5 text-[10px] font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full uppercase tracking-widest dark:bg-emerald-500/10 dark:text-emerald-400">
            <ArrowUpRight size={12} strokeWidth={3} />
            {trend}
         </span>
      </div>
      <div>
         <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{title}</p>
         <h4 className="text-3xl font-black text-foreground tracking-tighter mt-1 font-inter">{value}</h4>
         <p className="text-[10px] font-bold text-muted-foreground mt-2 uppercase tracking-wide">{sub}</p>
      </div>
    </div>
  );
}

function MarketStat({ label, pct }: any) {
  return (
    <div className="space-y-3">
       <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.15em]">
          <span className="text-slate-500 dark:text-muted-foreground">{label}</span>
          <span className="text-white dark:text-foreground">{pct}%</span>
       </div>
       <div className="h-2 w-full bg-slate-800/50 dark:bg-muted rounded-full overflow-hidden border border-slate-700/30 dark:border-border">
          <div className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.3)] transition-all duration-1000" style={{ width: `${pct}%` }} />
       </div>
    </div>
  );
}
