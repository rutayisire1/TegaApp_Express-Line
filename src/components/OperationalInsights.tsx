import React from "react";
import { BarChart as BarChartIcon, TrendingUp, Users, Zap, Clock, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { translations, Language } from "../translations";
import { cn } from "../lib/utils";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";

interface OperationalInsightsProps {
  lang: Language;
}

const weeklyData = [
  { day: "Mon", commuters: 12400, efficiency: 88 },
  { day: "Tue", commuters: 13200, efficiency: 91 },
  { day: "Wed", commuters: 12800, efficiency: 89 },
  { day: "Thu", commuters: 14500, efficiency: 85 },
  { day: "Fri", commuters: 15600, efficiency: 82 },
  { day: "Sat", commuters: 9800, efficiency: 95 },
  { day: "Sun", commuters: 7200, efficiency: 98 },
];

export default function OperationalInsights({ lang }: OperationalInsightsProps) {
  const t = translations[lang] as any;

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">{t.operationalInsights}</h1>
        <p className="text-slate-500 font-medium">Historical performance and system-wide analytics</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Monthly Trips", value: "342,109", color: "text-blue-600", trend: "+5.2%" },
          { label: "System Punctuality", value: "97.4%", color: "text-emerald-600", trend: "+1.2%" },
          { label: "Energy Consumption", value: "14.2 MWh", color: "text-amber-600", trend: "-2.4%" },
          { label: "User Satisfaction", value: "4.8/5.0", color: "text-rose-600", trend: "+0.1%" }
        ].map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            key={stat.label} 
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"
          >
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
            <div className="flex items-end justify-between">
              <p className={cn("text-2xl font-bold font-mono tracking-tight", stat.color)}>{stat.value}</p>
              <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded", stat.trend.startsWith('+') ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600")}>
                {stat.trend}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 min-h-0 overflow-y-auto pb-8 pr-2">
        {/* Commuter Volume Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Users size={20} className="text-blue-500" />
              Weekly Commuter Volume
            </h3>
            <select className="bg-slate-50 border-none text-[10px] font-bold uppercase py-1 rounded-lg focus:ring-0">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorCommuters" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 700 }}
                />
                <Area type="monotone" dataKey="commuters" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorCommuters)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Operational Efficiency Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Zap size={20} className="text-emerald-500" />
              Efficiency Index (%)
            </h3>
            <BarChartIcon size={16} className="text-slate-400" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 700 }}
                />
                <Bar dataKey="efficiency" radius={[4, 4, 0, 0]} barSize={32}>
                  {weeklyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.efficiency > 90 ? '#10b981' : '#fbbf24'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* System Reliability Board */}
        <div className="lg:col-span-2 bg-slate-900 p-8 rounded-[2rem] text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full -mr-32 -mt-32 blur-[100px]" />
          <div className="relative z-10 flex flex-col md:flex-row gap-8 justify-between items-center">
            <div className="max-w-md">
              <h3 className="text-2xl font-bold mb-4">Quality of Service (QoS)</h3>
              <p className="text-slate-400 font-medium mb-6">
                Our infrastructure maintains a 99.9% uptime throughout the quarter.
                Kigali transit intelligence is scaling with 12 new data points processed per second.
              </p>
              <div className="flex gap-4">
                <div className="px-4 py-2 bg-white/10 rounded-xl border border-white/10 flex items-center gap-2">
                  <ShieldCheck size={16} className="text-emerald-400" />
                  <span className="text-xs font-bold">Secure DTL Core</span>
                </div>
                <div className="px-4 py-2 bg-white/10 rounded-xl border border-white/10 flex items-center gap-2">
                  <Clock size={16} className="text-blue-400" />
                  <span className="text-xs font-bold">Real-time Sync</span>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-6 bg-white/5 border border-white/10 rounded-3xl text-center backdrop-blur-sm">
                <p className="text-3xl font-bold font-mono text-emerald-400">98.4%</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase mt-2 tracking-widest">Punctuality</p>
              </div>
              <div className="p-6 bg-white/5 border border-white/10 rounded-3xl text-center backdrop-blur-sm">
                <p className="text-3xl font-bold font-mono text-blue-400">12.1m</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase mt-2 tracking-widest">Pass. Miles</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
