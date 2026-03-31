'use client';

import React, { useState } from 'react';
import { 
  MessageSquare, 
  Users, 
  ShieldAlert, 
  MoreVertical,
  CheckCircle,
  XCircle,
  Flag,
  Search,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';

const mockDiscussions = [
  { id: 1, title: 'Best pesticide for maize?', author: 'John Doe', status: 'Active', reports: 0, date: '2h ago' },
  { id: 2, title: 'Market prices are falling', author: 'Mary W.', status: 'Reported', reports: 3, date: '5h ago' },
  { id: 3, title: 'New irrigation technique', author: 'Kiptoo J.', status: 'Active', reports: 0, date: '1d ago' },
];

export default function CommunityPage() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="space-y-10 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground uppercase tracking-tighter">Community Moderation</h1>
          <p className="text-muted-foreground font-medium tracking-tight">Monitor forum discussions, manage user reports, and maintain platform integrity.</p>
        </div>
        <div className="flex gap-4">
           <div className="flex flex-col items-end">
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Active Reports</span>
              <span className="text-2xl font-black text-rose-600 tracking-tighter">12 Pending</span>
           </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
         <div className="lg:col-span-1 space-y-6">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-xl shadow-slate-200/40 dark:shadow-none">
               <h3 className="text-xs font-black text-foreground uppercase tracking-widest mb-6">Moderation Filter</h3>
               <div className="space-y-4">
                  <FilterItem label="All Discussions" count={128} active />
                  <FilterItem label="Flagged Content" count={12} color="text-rose-600" />
                  <FilterItem label="Pending Approval" count={5} />
                  <FilterItem label="Blocked Users" count={24} />
               </div>
            </div>
         </div>

         <div className="lg:col-span-3 space-y-6">
            <div className="flex items-center gap-4">
               <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <input 
                    type="text" 
                    placeholder="Search discussions, users, or reports..." 
                    className="w-full rounded-2xl border border-border bg-card py-3 pl-12 pr-4 text-sm font-bold outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all text-foreground"
                  />
               </div>
            </div>

            <div className="rounded-3xl border border-border bg-card shadow-2xl shadow-slate-200/50 overflow-hidden dark:shadow-none">
               <table className="w-full text-left border-collapse">
                  <thead>
                     <tr className="border-b border-border bg-muted/30">
                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Discussion Topic</th>
                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Author</th>
                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Reports</th>
                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Actions</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-foreground">
                     {mockDiscussions.map((d) => (
                        <tr key={d.id} className="group hover:bg-muted/30 transition-all">
                           <td className="px-6 py-6">
                              <div className="flex flex-col">
                                 <span className="font-bold group-hover:text-primary transition-colors cursor-pointer">{d.title}</span>
                                 <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">{d.date}</span>
                              </div>
                           </td>
                           <td className="px-6 py-6 font-bold text-sm">{d.author}</td>
                           <td className="px-6 py-6">
                              <span className={cn(
                                "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ring-1 ring-inset",
                                d.status === 'Active' ? "bg-emerald-50 text-emerald-600 ring-emerald-600/10 dark:bg-emerald-500/10 dark:text-emerald-400" : "bg-rose-50 text-rose-600 ring-rose-600/10 dark:bg-rose-500/10 dark:text-rose-400"
                              )}>
                                 {d.status}
                              </span>
                           </td>
                           <td className="px-6 py-6">
                              <div className="flex items-center gap-2">
                                 <Flag size={14} className={cn(d.reports > 0 ? "text-rose-600" : "text-muted-foreground/30")} />
                                 <span className="text-xs font-black">{d.reports}</span>
                              </div>
                           </td>
                           <td className="px-6 py-6 text-center">
                              <button className="h-10 w-10 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-all">
                                 <MoreVertical size={18} />
                              </button>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>
      </div>
    </div>
  );
}

function FilterItem({ label, count, active, color }: any) {
  return (
    <button className={cn(
      "flex w-full items-center justify-between p-3 rounded-xl transition-all",
      active ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/50"
    )}>
       <span className={cn("text-xs font-bold uppercase tracking-tight", color)}>{label}</span>
       <span className="text-[10px] font-black bg-white dark:bg-slate-800 px-2 py-0.5 rounded-lg border border-border shadow-sm">{count}</span>
    </button>
  );
}
