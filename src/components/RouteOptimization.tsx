import React from "react";
import { TrendingUp, Users, Clock, ArrowRight, Sparkles, AlertTriangle } from "lucide-react";
import { motion } from "motion/react";
import { RouteData, BusData } from "../types";
import { translations, Language } from "../translations";
import { cn } from "../lib/utils";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

interface RouteOptimizationProps {
  routes: RouteData[];
  buses: BusData[];
  lang: Language;
}

const mockChartData = [
  { name: "06:00", load: 45, optimization: 12 },
  { name: "08:00", load: 85, optimization: 24 },
  { name: "10:00", load: 60, optimization: 18 },
  { name: "12:00", load: 55, optimization: 15 },
  { name: "14:00", load: 70, optimization: 20 },
  { name: "16:00", load: 90, optimization: 30 },
  { name: "18:00", load: 75, optimization: 22 },
];

export default function RouteOptimization({ routes, buses, lang }: RouteOptimizationProps) {
  const t = translations[lang] as any;
  const [notification, setNotification] = React.useState<string | null>(null);

  const handleOptimize = (routeId: string) => {
    setNotification(`AI Dispatch updated for ${routeId}! Updated dwell-time budgets and speed vectors synced with active pilots.`);
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden p-8 relative">
      {notification && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          className="absolute top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-4 pointer-events-none"
        >
          <div className="bg-slate-900 border border-slate-700 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-3 pr-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 to-amber-500 text-white flex items-center justify-center shrink-0">
              <Sparkles size={18} />
            </div>
            <div>
              <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest leading-none mb-1">SYSTEM CO-PILOT</p>
              <p className="text-xs font-bold leading-relaxed">{notification}</p>
            </div>
          </div>
        </motion.div>
      )}

      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{t.routeOptimization}</h1>
          <p className="text-slate-500 font-medium">AI-driven traffic balance and capacity planning</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 rounded-xl font-bold text-sm border border-rose-100">
          <Sparkles size={16} />
          <span>Gemini AI Engine Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0 overflow-y-auto pr-2 pb-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Performance Overview Chart */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <TrendingUp size={20} className="text-blue-500" />
              Peak Hour Load Analysis
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ fontSize: '12px', fontWeight: 700 }}
                  />
                  <Bar dataKey="load" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={32} />
                  <Bar dataKey="optimization" fill="#e2e8f0" radius={[4, 4, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Efficiency Recommendations */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles size={20} className="text-rose-500" />
              Intelligence Suggestions
            </h3>
            
            {routes.slice(0, 3).map((route, i) => (
              <motion.div 
                key={route.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between group hover:border-rose-200 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center font-bold text-slate-400">
                    {route.id}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">{route.name}</h4>
                    <p className="text-xs text-slate-500 font-medium">Currently operating at {80 + i * 5}% efficiency</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-emerald-600 uppercase mb-0.5">+12% Pot. Gain</p>
                    <p className="text-xs text-slate-400 font-medium tracking-tight">Interval adjustment recommended</p>
                  </div>
                  <button 
                    onClick={() => handleOptimize(route.id)}
                    className="p-2 bg-slate-900 text-white rounded-lg hover:bg-rose-600 cursor-pointer transition-colors"
                  >
                    <ArrowRight size={18} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          {/* Quick Metrics */}
          <div className="bg-slate-900 p-6 rounded-3xl text-white">
            <h4 className="font-bold text-sm mb-6 uppercase tracking-widest text-slate-400">Fleet Efficiency</h4>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-end mb-2">
                  <span className="text-xs font-bold">Fuel/Energy Savings</span>
                  <span className="text-xs font-bold text-emerald-400">+24%</span>
                </div>
                <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "75%" }}
                    className="h-full bg-emerald-400" 
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between items-end mb-2">
                  <span className="text-xs font-bold">Traffic Avoidance</span>
                  <span className="text-xs font-bold text-rose-400">Low Delay</span>
                </div>
                <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "92%" }}
                    className="h-full bg-rose-400" 
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Warnings/Alerts */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50 rounded-full -mr-16 -mt-16 blur-3xl opacity-50" />
            <h4 className="font-bold text-sm mb-4 flex items-center gap-2 text-slate-900 z-10 relative">
              <AlertTriangle size={16} className="text-rose-500" />
              Dynamic Constraints
            </h4>
            <div className="space-y-4 z-10 relative">
              <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl">
                <p className="text-xs font-bold text-amber-700">KG 11 Ave Congestion</p>
                <p className="text-[10px] text-amber-600 mt-1">Impacts R201, R202. Suggest reroute via KG 17.</p>
              </div>
              <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
                <p className="text-xs font-bold text-blue-700">Event Notice: Nyamirambo</p>
                <p className="text-[10px] text-blue-600 mt-1">Stade Regional event. Expect high load on R301 from 18:00.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
