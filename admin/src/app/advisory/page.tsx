'use client';

import React, { useState, useEffect } from 'react';
import { 
  Brain as BrainIcon, 
  Activity, 
  Target, 
  ShieldCheck, 
  Zap, 
  BarChart3,
  Waves,
  MessageSquare,
  AlertCircle,
  Loader2,
  TrendingUp,
  ArrowUpRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fetchFromAPI } from '@/lib/api';

export default function AdvisoryPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAdvisoryData = async () => {
      try {
        const res = await fetchFromAPI('/dashboard/advisory');
        setData(res);
      } catch (error) {
        console.error('Failed to load advisory data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadAdvisoryData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground uppercase tracking-tighter">AI Advisory Management</h1>
          <p className="text-muted-foreground font-medium tracking-tight">Monitor neural engine health and regional precision agriculture insights.</p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl bg-muted/50 px-4 py-2 border border-border">
           <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
           <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Engine Status: Optimal</span>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
         <MetricCard title="Model Confidence" value={`${data?.metrics.confidence}%` || '...'} icon={Target} color="text-blue-500" />
         <MetricCard title="Daily Insights" value={data?.metrics.insightsGenerated || '...'} icon={Zap} color="text-amber-500" />
         <MetricCard title="System Latency" value={`${data?.metrics.latency}ms` || '...'} icon={Activity} color="text-emerald-500" />
         <MetricCard title="Health Score" value={`${data?.metrics.healthScore}%` || '...'} icon={ShieldCheck} color="text-purple-500" />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
         {/* Live AI Insights Feed */}
         <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xl font-bold text-foreground uppercase tracking-tight">Active Neural Insights</h2>
            <div className="space-y-4">
               {data?.insights.map((insight: any, i: number) => (
                 <div key={i} className="group rounded-3xl border border-border bg-card p-6 shadow-xl shadow-slate-200/40 transition-all hover:border-primary/50 dark:shadow-none">
                    <div className="flex items-start gap-5">
                       <div className="mt-1 h-10 w-10 shrink-0 rounded-xl bg-muted flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                          <MessageSquare size={20} />
                       </div>
                       <div className="space-y-3">
                          <div className="flex items-center gap-3">
                             <span className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/5 px-2 py-0.5 rounded-lg border border-primary/10">{insight.type}</span>
                             <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{insight.region}</span>
                          </div>
                          <p className="text-sm font-bold text-foreground leading-relaxed">{insight.content}</p>
                          <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                             <span>Impact: <span className="text-foreground">{insight.impact}</span></span>
                             <span className="h-1 w-1 rounded-full bg-border" />
                             <span>Confidence: <span className="text-emerald-600">{insight.confidence}%</span></span>
                          </div>
                       </div>
                    </div>
                 </div>
               ))}
            </div>
         </div>

         {/* Region Sentiment */}
         <div className="space-y-6">
            <div className="rounded-3xl bg-slate-900 p-8 text-white shadow-2xl relative overflow-hidden dark:bg-card dark:border dark:border-border">
               <div className="absolute -right-12 -bottom-12 opacity-5 rotate-12">
                  <BrainIcon size={240} />
               </div>
               <h3 className="text-xl font-black uppercase tracking-tight relative z-10">Regional Sentiment</h3>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1 mb-10 relative z-10">Neural analysis of farmer feedback</p>
               
               <div className="space-y-8 relative z-10">
                  {data?.sentiment.map((s: any) => (
                    <div key={s.region} className="space-y-2">
                       <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                          <span className="text-slate-500">{s.region} Pulse</span>
                          <span className="text-emerald-400">{s.positive}% Pos</span>
                       </div>
                       <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700/50 dark:bg-muted dark:border-border">
                          <div className="h-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] transition-all duration-1000" style={{ width: `${s.positive}%` }} />
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            <div className="rounded-3xl border border-border bg-card p-8 shadow-xl shadow-slate-200/40 dark:shadow-none transition-all hover:border-primary/50 group cursor-pointer">
               <div className="flex items-center gap-4 mb-6">
                  <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center dark:bg-blue-900/20 group-hover:scale-110 transition-transform">
                     <BarChart3 size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground uppercase tracking-tight">Audit Logs</h4>
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest pt-0.5">Engine Decisions</p>
                  </div>
               </div>
               <button className="w-full py-3 rounded-xl bg-muted text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-muted/70 transition-all">
                  Request Telemetry Refresh
               </button>
            </div>
         </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, color }: any) {
  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-xl shadow-slate-200/40 dark:shadow-none transition-all hover:translate-y-[-2px] group">
       <div className="flex items-center justify-between mb-4">
          <div className={cn("h-10 w-10 rounded-xl bg-muted flex items-center justify-center", color.replace('text-', 'bg-').replace('-500', '-500/10'), color)}>
             <Icon size={20} />
          </div>
          <ArrowUpRight size={16} className="text-muted-foreground opacity-30 group-hover:opacity-100 transition-opacity" />
       </div>
       <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{title}</p>
       <h3 className="text-3xl font-black text-foreground tracking-tighter mt-1">{value}</h3>
    </div>
  );
}
