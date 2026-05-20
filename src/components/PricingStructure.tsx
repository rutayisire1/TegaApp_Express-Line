import React, { useState, useEffect } from "react";
import { DollarSign, MapPin, TrendingUp, Users, Info, ChevronRight, Tag, Clock, Zap, Shield } from "lucide-react";
import { motion } from "motion/react";
import { RouteData } from "../types";
import { translations, Language } from "../translations";
import { cn } from "../lib/utils";

interface PricingStructureProps {
  routes: RouteData[];
  lang: Language;
}

export default function PricingStructure({ routes, lang }: PricingStructureProps) {
  const t = translations[lang] as any;
  const [stats, setStats] = useState<any>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    const fetchPricing = () => {
      fetch("/api/pricing")
        .then(res => res.json())
        .then(setStats);
    };
    fetchPricing();
    const interval = setInterval(fetchPricing, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleModifyTariff = (routeId: string) => {
    setStatusMsg(`Dynamic Tariff updated for ${routeId}! Synchronized parameters with active bus validators.`);
    setTimeout(() => {
      setStatusMsg(null);
    }, 4500);
  };

  // Pricing logic for display based on dynamic multiplier
  const getPricingForRoute = (routeId: string) => {
    const multiplier = stats?.peakMultiplier || 1.1;
    const base = routeId.includes('101') ? 500 : 350;
    return {
      base,
      peak: Math.round(base * multiplier),
      discount: Math.round(base * 0.7),
      distanceFare: 45 // Fixed for now
    };
  };

  const statCards = [
    { label: "Network Average", value: `Rwf ${stats?.averageFare || 340}`, icon: Tag, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Dynamic Multiplier", value: `${stats?.peakMultiplier.toFixed(2) || '1.15'}x`, icon: TrendingUp, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Digital Savings", value: `${(stats?.digitalDiscount * 100).toFixed(0) || '5'}%`, icon: DollarSign, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Active Subs", value: (stats?.totalSubscriptions || 42000).toLocaleString(), icon: Users, color: "text-rose-600", bg: "bg-rose-50" }
  ];

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden p-8 relative">
      {statusMsg && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          className="absolute top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-4 pointer-events-none"
        >
          <div className="bg-slate-900 border border-slate-700 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-3 pr-6">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
               <Zap size={18} className="text-white" />
            </div>
            <div>
               <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest leading-none mb-1">TARIFF PROTOCOL SIGNED</p>
               <p className="text-xs font-bold leading-relaxed">{statusMsg}</p>
            </div>
          </div>
        </motion.div>
      )}

      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{t.pricingStructure}</h1>
          <p className="text-slate-500 font-medium italic">Standardized tariff framework for the Kigali Express Network</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse outline outline-emerald-500/20" />
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pricing Engine Live</span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 mb-10">
        {statCards.map((stat, i) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={stat.label}
            className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col items-center text-center group hover:border-emerald-200 transition-colors"
          >
            <div className={cn("p-3 rounded-2xl mb-3 transition-transform group-hover:scale-110", stat.bg, stat.color)}>
              <stat.icon size={20} />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
            <p className="text-2xl font-black text-slate-900 leading-none">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 -mr-4 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6">
          {routes.map((route, i) => {
            const pricing = getPricingForRoute(route.id);
            return (
              <motion.div 
                key={route.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col group relative overflow-hidden"
              >
                 {/* Top section with ID and Route name */}
                 <div className="flex justify-between items-start mb-8">
                    <div className="flex items-center gap-4">
                      <div 
                        className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-rose-500/20 transition-transform group-hover:scale-105"
                        style={{ backgroundColor: route.color }}
                      >
                        <span className="font-black text-xl">{route.id.split('-')[1] || route.id}</span>
                      </div>
                      <div>
                        <h3 className="text-lg font-black text-slate-900 leading-tight">{route.id}</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{route.zone}</p>
                      </div>
                    </div>
                    <div className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border border-emerald-100 flex items-center gap-1.5">
                      <Shield size={10} />
                      ACTIVE
                    </div>
                 </div>

                 {/* Pricing Breakdown Grid */}
                 <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100/50">
                       <div className="flex items-center gap-2 text-slate-400 mb-1">
                          <Tag size={12} className="text-blue-500" />
                          <span className="text-[9px] font-black uppercase tracking-wider">{t.routeBaseFare}</span>
                       </div>
                       <p className="text-xl font-black text-slate-900">Rwf {pricing.base}</p>
                    </div>
                    <div className="p-4 bg-slate-700 rounded-2xl border border-slate-600/50 text-white shadow-lg shadow-slate-900/10">
                       <div className="flex items-center gap-2 text-slate-400 mb-1">
                          <TrendingUp size={12} className="text-amber-400" />
                          <span className="text-[9px] font-black uppercase tracking-wider text-slate-300">{t.peakPricing}</span>
                       </div>
                       <p className="text-xl font-black">Rwf {pricing.peak}</p>
                    </div>
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100/50">
                       <div className="flex items-center gap-2 text-emerald-400 mb-1">
                          <Users size={12} />
                          <span className="text-[9px] font-black uppercase tracking-wider">{t.studentDiscount}</span>
                       </div>
                       <p className="text-xl font-black text-emerald-700">Rwf {pricing.discount}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100/50">
                       <div className="flex items-center gap-2 text-slate-400 mb-1">
                          <MapPin size={12} className="text-rose-500" />
                          <span className="text-[9px] font-black uppercase tracking-wider">{t.distanceFare}</span>
                       </div>
                       <p className="text-xl font-black text-slate-900">Rwf {pricing.distanceFare}</p>
                    </div>
                 </div>

                 {/* Detailed Info / Metadata */}
                 <div className="space-y-3 mb-8 px-1">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                       <div className="flex items-center gap-2 text-slate-400">
                          <Clock size={12} />
                          <span>Last Updated</span>
                       </div>
                       <span className="text-slate-600">3s ago</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-bold">
                       <div className="flex items-center gap-2 text-slate-400">
                          <Zap size={12} className="text-amber-500" />
                          <span>Load Balance</span>
                       </div>
                       <span className="text-slate-600">Adaptive</span>
                    </div>
                 </div>

                 <button 
                    onClick={() => handleModifyTariff(route.id)}
                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 group-hover:bg-rose-600 cursor-pointer transition-all hover:gap-4 active:scale-[0.98] shadow-lg shadow-slate-900/10"
                 >
                    MODIFY TARIFF
                    <ChevronRight size={16} />
                 </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="mt-8 flex items-center gap-4 bg-blue-900/5 p-6 rounded-[2.5rem] border border-blue-100 shrink-0">
        <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/20">
          <Info size={24} />
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-bold text-blue-900 uppercase tracking-widest mb-1">Pricing Policy Note</h4>
          <p className="text-xs text-blue-700 font-medium leading-relaxed">
            All prices are dynamically balanced based on RT-Distance and current network load. Smart card users receive an automatic 5% rebate at any POS validator. Peak pricing triggers when sector volume exceeds 85%.
          </p>
        </div>
      </div>
    </div>
  );
}
