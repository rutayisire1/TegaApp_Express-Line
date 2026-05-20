import React from "react";
import { Bus, Battery, MapPin, AlertCircle, Search, Filter } from "lucide-react";
import { motion } from "motion/react";
import { BusData } from "../types";
import { translations, Language } from "../translations";
import { cn } from "../lib/utils";

interface FleetManagementProps {
  buses: BusData[];
  lang: Language;
}

export default function FleetManagement({ buses, lang }: FleetManagementProps) {
  const t = translations[lang] as any;
  const [search, setSearch] = React.useState("");

  const filteredBuses = buses.filter(b => 
    b.id.toLowerCase().includes(search.toLowerCase()) || 
    b.routeName.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: buses.length,
    active: buses.length,
    delayed: buses.filter(b => b.status === "Delayed").length,
    lowBattery: buses.filter(b => b.battery < 20).length,
    avgLoad: buses.length ? Math.round(buses.reduce((acc, b) => acc + b.load, 0) / buses.length) : 0
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      <div className="p-8 pb-4">
        <h1 className="text-3xl font-bold text-slate-900 mb-6">{t.fleetManagement}</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: t.active, value: stats.active, icon: Bus, color: "text-blue-600", bg: "bg-blue-100" },
            { label: t.delayed, value: stats.delayed, icon: AlertCircle, color: "text-amber-600", bg: "bg-amber-100" },
            { label: t.lowPower, value: stats.lowBattery, icon: Battery, color: "text-rose-600", bg: "bg-rose-100" },
            { label: t.avgLoad, value: `${stats.avgLoad}%`, icon: Filter, color: "text-emerald-600", bg: "bg-emerald-100" }
          ].map((stat, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              key={stat.label} 
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={cn("p-2 rounded-lg", stat.bg, stat.color)}>
                  <stat.icon size={20} />
                </div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</span>
              </div>
              <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        <div className="flex items-center gap-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.vehicleSearch}
              className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all font-medium"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 pb-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Bus ID</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Route</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Load</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Battery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredBuses.map((bus) => (
                <tr key={bus.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600 font-bold text-xs">
                        {bus.id}
                      </div>
                      <span className="font-bold text-slate-700 text-sm">{bus.id}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-slate-600">{bus.routeName}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-1 rounded-lg uppercase",
                      bus.status === "On Time" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                    )}>
                      {bus.status === 'On Time' ? t.onTime : bus.status === 'Delayed' ? t.delayed : t.lowPower}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={cn("h-full transition-all duration-1000", bus.load > 80 ? "bg-rose-500" : "bg-emerald-500")}
                        style={{ width: `${bus.load}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-600">{bus.load}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       <Battery size={14} className={bus.battery < 20 ? "text-rose-500" : "text-slate-400"} />
                       <span className={cn("text-xs font-bold", bus.battery < 20 ? "text-rose-500" : "text-slate-600")}>
                        {bus.battery}%
                       </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
