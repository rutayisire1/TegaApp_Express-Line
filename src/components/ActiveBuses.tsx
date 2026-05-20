import React, { useState } from "react";
import { Bus, MapPin, Navigation, User, Signal, Gauge, AlertCircle, ChevronRight, Users, ChevronDown, CheckCircle2, Zap } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { BusData, RouteData } from "../types";
import { translations, Language } from "../translations";
import { cn } from "../lib/utils";

interface ActiveBusesProps {
  buses: BusData[];
  routes: RouteData[];
  lang: Language;
}

export default function ActiveBuses({ buses, routes, lang }: ActiveBusesProps) {
  const t = translations[lang] as any;
  const [expandedBusId, setExpandedBusId] = useState<string | null>(null);

  const toggleBus = (busId: string) => {
    setExpandedBusId(expandedBusId === busId ? null : busId);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden p-8">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{t.activeBuses}</h1>
          <p className="text-slate-500 font-medium">Real-time telemetry for active express units</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Network Live</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 flex-1 overflow-y-auto pb-8 pr-2 custom-scrollbar">
        {buses.map((bus, i) => {
          const isExpanded = expandedBusId === bus.id;
          const route = routes.find(r => r.id === bus.routeId);
          
          return (
            <motion.div
              key={bus.id}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => toggleBus(bus.id)}
              className={cn(
                "bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col relative overflow-hidden group cursor-pointer transition-all duration-300",
                isExpanded && "ring-2 ring-rose-500/20 md:col-span-1 xl:col-span-1"
              )}
            >
              {/* Background design element */}
              <div 
                className={cn(
                  "absolute top-0 right-0 w-32 h-32 opacity-10 blur-3xl -mr-16 -mt-16 transition-all duration-500",
                  isExpanded ? "scale-150 opacity-20" : "scale-100"
                )}
                style={{ backgroundColor: bus.color }}
              />

              <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-black/5"
                    style={{ backgroundColor: bus.color }}
                  >
                    <Bus size={28} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">{bus.id}</h3>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{bus.routeName}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                   <div className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border",
                    bus.status === "On Time" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-amber-50 text-amber-700 border-amber-100"
                  )}>
                    {bus.status === 'On Time' ? t.onTime : t.delayed}
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-[10px] font-bold text-slate-400">
                    <Signal size={10} className="text-emerald-500" />
                    <span>LIVE</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8 relative z-10">
                <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100/50 group-hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-2 text-slate-400 mb-2">
                    <Users size={14} />
                    <span className="text-[9px] font-black uppercase tracking-[0.1em]">{t.passengerLoad}</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-end">
                      <span className="text-xl font-black text-slate-900">{bus.load}%</span>
                    </div>
                    <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={cn("h-full transition-all duration-1000", bus.load > 85 ? "bg-rose-500" : "bg-blue-500")}
                        style={{ width: `${bus.load}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100/50 group-hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-2 text-slate-400 mb-2">
                    <Gauge size={14} />
                    <span className="text-[9px] font-black uppercase tracking-[0.1em]">Energy</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-end">
                      <span className="text-xl font-black text-slate-900">{bus.battery}%</span>
                    </div>
                    <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={cn("h-full transition-all duration-1000", bus.battery < 20 ? "bg-rose-500" : "bg-emerald-500")}
                        style={{ width: `${bus.battery}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 mb-8 relative z-10">
                 <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase leading-none mb-1">Current Sector</p>
                    <p className="text-xs font-bold text-slate-700">KG {Math.floor(Math.random() * 100) + 10} Ave, Kigali</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Navigation size={16} />
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase leading-none mb-1">Heading To</p>
                    <p className="text-xs font-bold text-slate-700">{bus.routeName.split("-")[1] || "Downtown"}</p>
                  </div>
                </div>
              </div>

              <div className="mt-auto relative z-10">
                <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all hover:bg-slate-800">
                  {isExpanded ? "UNPACK CONNECTION" : "VIEW DETAILS"}
                  {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>

                <AnimatePresence>
                  {isExpanded && route && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-6 mt-6 border-t border-slate-100 space-y-4">
                        <div className="flex justify-between items-center">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <Signal size={12} className="text-rose-500" />
                            Route Connection Sequence
                          </h4>
                          <span className="text-[9px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                            Prog: {bus.progress.toFixed(0)}%
                          </span>
                        </div>
                        
                        <div className="space-y-4 relative pl-3 pt-2">
                           {/* Connection line */}
                           <div className="absolute left-3.5 top-2 bottom-8 w-0.5 bg-slate-100" />
                           
                           {route.stops.map((stop, sIndex) => {
                             const currentStopIndex = Math.min(
                               route.stops.length - 1,
                               Math.floor((bus.progress / 100) * route.stops.length)
                             );
                             const isCurrent = sIndex === currentStopIndex;

                             return (
                               <motion.div 
                                 initial={{ x: -10, opacity: 0 }}
                                 animate={{ x: 0, opacity: 1 }}
                                 transition={{ delay: sIndex * 0.05 }}
                                 key={`${stop}-${sIndex}`}
                                 className="flex items-start gap-4 relative"
                               >
                                 <div className={cn(
                                   "w-2 h-2 rounded-full mt-1.5 z-10 transition-all duration-500",
                                   isCurrent ? "bg-rose-500 ring-4 ring-rose-50 scale-125" : 
                                   sIndex === 0 ? "bg-slate-400" : 
                                   sIndex === route.stops.length - 1 ? "bg-blue-400" : 
                                   "bg-slate-200"
                                 )} />
                                 <div className="flex-1">
                                   <p className={cn(
                                     "text-xs font-bold leading-tight transition-colors",
                                     isCurrent ? "text-slate-900" : "text-slate-500"
                                   )}>{stop}</p>
                                   <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">
                                     {sIndex === 0 ? "Origin" : sIndex === route.stops.length - 1 ? "Destination" : `Stop ${sIndex}`}
                                   </p>
                                 </div>
                                 {isCurrent && (
                                   <motion.div 
                                     layoutId={`bus-pointer-${bus.id}`}
                                     className="flex items-center gap-1.5 px-2 py-1 bg-slate-900 text-white rounded-lg shadow-lg shadow-black/10"
                                   >
                                     <Bus size={10} className="text-rose-400" />
                                     <span className="text-[8px] font-black tracking-widest">LIVE UNIT</span>
                                   </motion.div>
                                 )}
                               </motion.div>
                             );
                           })}
                        </div>

                        <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex items-center gap-3">
                          <CheckCircle2 size={16} className="text-blue-600" />
                          <p className="text-[10px] font-bold text-blue-700 leading-tight">
                            Unit synchronized via Fleet Network Feeds. Real-time path tracing active.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

