import React from "react";
import { Signal, Activity, Wifi, Radio } from "lucide-react";
import { motion } from "motion/react";
import { BusData } from "../types";
import { translations, Language } from "../translations";

interface FleetNetworkFeedsProps {
  buses: BusData[];
  lang: Language;
}

export default function FleetNetworkFeeds({ buses, lang }: FleetNetworkFeedsProps) {
  const t = translations[lang] as any;
  
  // Create some "live feeds" based on bus data
  const feeds = buses.map(bus => ({
    id: bus.id,
    type: bus.status === 'On Time' ? 'pulse' : 'alert',
    message: bus.status === 'On Time' 
      ? `Unit ${bus.id} synced with Central DLT` 
      : `Unit ${bus.id} reporting latencies`,
    timestamp: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  })).slice(0, 4);

  return (
    <div className="flex flex-col gap-2 max-h-[80vh] overflow-y-auto pr-1 custom-scrollbar">
      <div className="flex items-center gap-2 mb-1 px-1">
        <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.8)]" />
        <h3 className="text-[9px] font-black text-slate-500 bg-white/40 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/20 uppercase tracking-[0.2em] shadow-sm">
          {t.fleetNetwork} Feeds
        </h3>
      </div>
      
      <div className="space-y-1.5">
        {feeds.map((feed, i) => (
          <motion.div
            key={`${feed.id}-${i}`}
            initial={{ x: -10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white/60 backdrop-blur-md border border-white/30 p-2.5 rounded-2xl shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:bg-white/80 transition-all group cursor-default"
          >
            <div className="flex justify-between items-center mb-1">
              <div className="flex items-center gap-1.5">
                <div className={`w-5 h-5 rounded-lg flex items-center justify-center ${feed.type === 'pulse' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
                  {feed.type === 'pulse' ? <Wifi size={10} /> : <Radio size={10} />}
                </div>
                <span className="text-[10px] font-black text-slate-800 tracking-tighter">{feed.id}</span>
              </div>
              <span className="text-[8px] font-bold text-slate-400 font-mono">{feed.timestamp}</span>
            </div>
            <p className="text-[10px] font-bold text-slate-500 leading-tight group-hover:text-slate-700 transition-colors">
              {feed.message}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
