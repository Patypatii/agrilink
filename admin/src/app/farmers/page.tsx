'use client';

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Smartphone, 
  Calendar, 
  MoreVertical,
  Filter,
  Download,
  Plus,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fetchFromAPI } from '@/lib/api';

export default function FarmersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [farmers, setFarmers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFarmers = async () => {
      try {
        const data = await fetchFromAPI('/dashboard/farmers');
        setFarmers(data || []);
      } catch (error) {
        console.error('Failed to load farmers:', error);
      } finally {
        setLoading(false);
      }
    };
    loadFarmers();
  }, []);

  const filteredFarmers = (farmers || []).filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.crops.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground uppercase tracking-tighter">Farmers Management</h1>
          <p className="text-muted-foreground font-medium tracking-tight">Monitor and manage all registered farmers on the platform.</p>
        </div>
        <button className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700 hover:-translate-y-0.5 active:translate-y-0 uppercase tracking-widest">
          <Plus size={18} />
          Register New Farmer
        </button>
      </div>

      {/* Filters & Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, crop, or location..."
            className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-4 text-sm font-bold outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/5 dark:text-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-bold text-muted-foreground hover:bg-muted transition-colors shadow-sm">
            <Filter size={16} />
            Filters
          </button>
          <button className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-bold text-muted-foreground hover:bg-muted transition-colors shadow-sm">
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Farmers Table */}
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
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Farmer</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Crops</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Location</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredFarmers.map((farmer) => (
                  <tr key={farmer.id} className="group hover:bg-muted/30 transition-all">
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center font-bold text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                          {farmer.name.split(' ').map((n: string) => n[0]).join('')}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-foreground group-hover:text-primary transition-colors">{farmer.name}</span>
                          <span className="text-[10px] font-bold text-muted-foreground leading-none mt-1">{farmer.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex flex-wrap gap-1.5">
                        {farmer.crops.split(', ').map((crop: string) => (
                          <span key={crop} className="rounded-lg bg-muted px-2.5 py-1 text-[9px] font-black text-muted-foreground uppercase tracking-widest">
                            {crop}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-6">
                       <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                          <MapPin size={12} />
                          {farmer.location}
                       </div>
                    </td>
                    <td className="px-6 py-6">
                      <span className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-[0.15em] ring-1 ring-inset",
                        farmer.status === 'Active' ? "bg-emerald-50 text-emerald-600 ring-emerald-600/10 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-400/20" :
                        farmer.status === 'Pending' ? "bg-amber-50 text-amber-600 ring-amber-600/10 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-400/20" :
                        "bg-muted text-muted-foreground ring-border"
                      )}>
                        <div className={cn(
                          "h-1.5 w-1.5 rounded-full shadow-[0_0_8px_currentColor]",
                          farmer.status === 'Active' ? "bg-emerald-600 dark:bg-emerald-400" :
                          farmer.status === 'Pending' ? "bg-amber-600 dark:bg-amber-400" :
                          "bg-muted-foreground"
                        )} />
                        {farmer.status}
                      </span>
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
        )}
      </div>
    </div>
  );
}
