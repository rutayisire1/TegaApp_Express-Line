import React from "react";
import { Bus, Clock, MapPin, Search, ChevronRight } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { RouteData, BusData } from "../types";
import { translations, Language } from "../translations";

interface SidebarProps {
  routes: RouteData[];
  buses: BusData[];
  selectedRouteId: string | null;
  onSelectRoute: (id: string) => void;
  lang: Language;
}

export default function Sidebar({ routes, buses, selectedRouteId, onSelectRoute, lang }: SidebarProps) {
  const t = translations[lang];
  const [searchQuery, setSearchQuery] = React.useState("");
  const getBusesForRoute = (routeId: string) => buses.filter(b => b.routeId === routeId);

  const filteredRoutes = routes.filter(route => 
    route.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.zone.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.stops.some(stop => stop.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-rose-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-rose-200">
            <Bus size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">{t.appTitle}</h1>
            <p className="text-xs font-medium text-rose-600 uppercase tracking-widest">DLT DIGITAL THINKING</p>
          </div>
        </div>

        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-rose-500 transition-colors" size={16} />
          <input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all font-medium text-slate-800"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-3 pt-4">
        <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-1">{t.fleetNetwork}</h2>
        
        {filteredRoutes.length === 0 && (
          <div className="text-center p-8 bg-slate-50 rounded-2xl border border-slate-100/50 mt-4 mx-2">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">No Lines Match</p>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">No express routes match your query "{searchQuery}" in Kigali.</p>
          </div>
        )}

        {filteredRoutes.map((route) => (
          <div key={route.id} className="space-y-1">
            <button
              onClick={() => onSelectRoute(route.id)}
              className={cn(
                "w-full text-left p-4 rounded-xl transition-all duration-200 flex items-center gap-4 group relative overflow-hidden",
                selectedRouteId === route.id 
                  ? "bg-rose-50 border border-rose-100 shadow-sm" 
                  : "bg-white border border-slate-50 hover:bg-slate-50"
              )}
            >
              <div 
                className="w-1.5 h-12 rounded-full flex-shrink-0"
                style={{ backgroundColor: route.color }}
              />
              <div className="flex-1">
                <div className="flex justify-between items-start mb-0.5">
                  <div>
                    <span className="text-[9px] font-bold text-rose-500 uppercase tracking-tighter mb-1 block">
                      {route.id} • {route.zone}
                    </span>
                    <h3 className={cn(
                      "font-bold text-sm",
                      selectedRouteId === route.id ? "text-rose-600" : "text-slate-700"
                    )}>
                      {route.name}
                    </h3>
                  </div>
                  {getBusesForRoute(route.id).some(b => b.status === "Delayed") && (
                    <span className="text-[9px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-bold uppercase">{t.traffic}</span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    <span>{t.live}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium border-l border-slate-100 pl-3">
                    <Clock size={10} />
                    <span>{getBusesForRoute(route.id).length} {t.active}</span>
                  </div>
                </div>
              </div>
            </button>

            {/* Expanded stops view when selected */}
            <AnimatePresence>
              {selectedRouteId === route.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden px-4 ml-6 border-l-2 border-slate-100 py-2 space-y-3"
                >
                  {route.stops.map((stop, sIdx) => (
                    <div key={stop} className="relative flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-slate-300 ring-4 ring-white relative z-10" />
                      <span className="text-xs font-medium text-slate-500">{stop}</span>
                    </div>
                  ))}
                  
                  {/* Fleet status mini dashboard */}
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                    {getBusesForRoute(route.id).map(bus => (
                      <div key={bus.id} className="bg-white rounded-lg p-2 border border-slate-100 shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center text-slate-400">
                            <Bus size={12} />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-800">{bus.id}</p>
                            <div className="flex items-center gap-1">
                              <div className={cn("w-1 h-1 rounded-full", bus.battery > 30 ? "bg-green-500" : "bg-rose-500")} />
                              <p className="text-[8px] text-slate-500 font-bold">{bus.battery}% Bat</p>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[9px] font-bold text-slate-400 uppercase">{bus.status === 'On Time' ? t.onTime : bus.status === 'Delayed' ? t.delayed : t.lowPower}</p>
                          <p className="text-[8px] text-slate-500 font-medium">{bus.load}% {t.active}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}

        <div className="mt-8 p-4 bg-slate-900 rounded-2xl text-white overflow-hidden relative group">
          <div className="relative z-10">
            <h4 className="font-bold text-sm mb-2">{t.systemUptime}</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <span className="text-[10px] text-slate-400 font-bold uppercase">{t.reliability}</span>
                <span className="text-xs font-bold">99.9%</span>
              </div>
              <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                <div className="h-full w-[99.9%] bg-blue-400 rounded-full" />
              </div>
            </div>
          </div>
          <Bus size={120} className="absolute -bottom-8 -right-8 text-white/5 rotate-12 group-hover:rotate-6 transition-transform duration-500" />
        </div>
      </div>
    </div>
  );
}
