/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import KigaliMap from "./components/KigaliMap";
import Sidebar from "./components/Sidebar";
import BusAssistant from "./components/BusAssistant";
import FleetManagement from "./components/FleetManagement";
import RouteOptimization from "./components/RouteOptimization";
import OperationalInsights from "./components/OperationalInsights";
import ActiveBuses from "./components/ActiveBuses";
import FleetNetworkFeeds from "./components/FleetNetworkFeeds";
import PricingStructure from "./components/PricingStructure";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/src/lib/utils";
import { Bus, Clock, Info, ShieldCheck, Zap, Users, Signal, Languages, ChevronDown, Settings, CreditCard, TrendingUp, BarChart, Map as MapIcon, ArrowLeft } from "lucide-react";
import { RouteData, BusData } from "./types";
import { translations, Language } from "./translations";

const PLATFORM_VERSION = "v4.2.8 Build-Alpha";

type PlatformView = 'map' | 'fleet' | 'optimization' | 'insights' | 'activeBuses' | 'pricing';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const t = translations[lang] as any;

  const [routes, setRoutes] = useState<RouteData[]>([]);
  const [buses, setBuses] = useState<BusData[]>([]);
  const [insights, setInsights] = useState<string[]>([t.connecting]);
  const [insightIndex, setInsightIndex] = useState(0);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [showPlatformMenu, setShowPlatformMenu] = useState(false);
  const [activeView, setActiveView] = useState<PlatformView>('map');

  const selectedRoute = routes.find(r => r.id === selectedRouteId);
  const busesOnSelectedRoute = buses.filter(b => b.routeId === selectedRouteId);

  const reliability = buses.length > 0 
    ? (buses.filter(b => b.status === "On Time").length / buses.length * 100).toFixed(1) 
    : "98.4";

  useEffect(() => {
    // Fetch initial data
    fetch("/api/routes")
      .then(res => res.json())
      .then(setRoutes);

    const pollBuses = () => {
      fetch("/api/buses")
        .then(res => res.json())
        .then(setBuses);
    };

    pollBuses();
    const interval = setInterval(pollBuses, 2000);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Fetch insights for current language
    fetch(`/api/insights?lang=${lang}`)
      .then(res => res.json())
      .then(data => {
        setInsights(data);
        setInsightIndex(0); // Reset index when language changes
      });

    const insightInterval = setInterval(() => {
      setInsightIndex(prev => (prev + 1) % (insights.length || 1));
    }, 6000);

    return () => clearInterval(insightInterval);
  }, [lang, insights.length]);

  const renderActiveView = () => {
    switch (activeView) {
      case 'fleet':
        return <FleetManagement buses={buses} lang={lang} />;
      case 'optimization':
        return <RouteOptimization routes={routes} buses={buses} lang={lang} />;
      case 'insights':
        return <OperationalInsights lang={lang} />;
      case 'activeBuses':
        return <ActiveBuses buses={buses} routes={routes} lang={lang} />;
      case 'pricing':
        return <PricingStructure routes={routes} lang={lang} />;
      default:
        return (
          <>
            <KigaliMap buses={buses} routes={routes} lang={lang} selectedRouteId={selectedRouteId} onSelectRoute={setSelectedRouteId} />
            
            <AnimatePresence>
              {selectedRouteId && selectedRoute && (
                <motion.div
                  initial={{ opacity: 0, x: 20, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 20, scale: 0.95 }}
                  className="absolute top-4 right-4 w-72 bg-white/90 backdrop-blur shadow-2xl rounded-2xl border border-white/20 p-5 overflow-hidden z-10"
                >
                  <div className="absolute top-0 right-0 p-3 opacity-10">
                    <Signal size={64} className="text-slate-900" />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white" style={{ backgroundColor: selectedRoute.color }}>
                        <Bus size={18} />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-slate-800 leading-none">{selectedRoute.id}</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{selectedRoute.zone}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                          <Users size={12} />
                          <span className="text-[10px] font-bold uppercase">{t.avgLoad}</span>
                        </div>
                        <p className="text-lg font-bold text-slate-700">
                          {busesOnSelectedRoute.length > 0 
                            ? Math.round(busesOnSelectedRoute.reduce((acc, b) => acc + b.load, 0) / busesOnSelectedRoute.length) 
                            : 0}%
                        </p>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                          <Zap size={12} />
                          <span className="text-[10px] font-bold uppercase">{t.sustainability}</span>
                        </div>
                        <p className="text-lg font-bold text-emerald-600">100%</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase">
                        <span>{t.fleetEnergy}</span>
                        <span>Total 840kWh</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden flex gap-0.5">
                        {busesOnSelectedRoute.map((b, i) => (
                          <div 
                            key={b.id} 
                            className="h-full bg-blue-500 transition-all duration-1000" 
                            style={{ width: `${100 / (busesOnSelectedRoute.length || 1)}%`, opacity: b.battery / 100 }}
                          />
                        ))}
                      </div>
                      <button 
                        onClick={() => setSelectedRouteId(null)}
                        className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors mt-2"
                      >
                        {t.clearSelection}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        );
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F8FAFC]">
      {/* Main sidebar - Routes and searching */}
      <motion.aside 
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="w-[380px] p-4 flex flex-col gap-4"
      >
        <Sidebar 
          routes={routes} 
          buses={buses}
          selectedRouteId={selectedRouteId} 
          onSelectRoute={setSelectedRouteId} 
          lang={lang}
        />
        <BusAssistant lang={lang} />
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col gap-0 relative">
        {/* Top bar info */}
        <header className="flex items-center justify-between bg-white px-6 py-4 border-b border-slate-200 z-30">
          <div className="flex items-center gap-6">
            {activeView !== 'map' && (
              <button 
                onClick={() => setActiveView('map')}
                className="flex items-center gap-2 text-slate-600 hover:text-rose-600 transition-colors font-bold text-sm bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100"
              >
                <ArrowLeft size={16} />
                <span>{t.backToMap}</span>
              </button>
            )}

            <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-lg text-xs font-bold border border-green-100 shadow-sm shadow-green-100/50">
              <ShieldCheck size={14} className="animate-pulse" />
              <span>{reliability}% {t.reliability}</span>
            </div>

            <div className="w-px h-6 bg-slate-100 mx-1 hidden lg:block" />

            <div className="flex gap-8">
              <button 
                onClick={() => setActiveView('activeBuses')}
                className="flex items-center gap-2 hover:bg-slate-50 px-2 py-1 rounded-lg transition-colors group text-left"
              >
                <Bus size={18} className="text-rose-500 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-bold text-slate-700">{buses.length} {t.activeBuses}</span>
              </button>
              <div className="flex items-center gap-2 relative">
                <button 
                  onClick={() => setShowPlatformMenu(!showPlatformMenu)}
                  className="flex items-center gap-2 hover:bg-slate-50 px-2 py-1 rounded-lg transition-colors group"
                >
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-sm font-bold text-slate-700">{t.platform}</span>
                  <ChevronDown size={14} className={cn("text-slate-400 transition-transform", showPlatformMenu && "rotate-180")} />
                </button>

                <AnimatePresence>
                  {showPlatformMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute top-full mt-2 left-0 w-64 bg-white shadow-xl rounded-2xl border border-slate-100 p-2 z-50 overflow-hidden"
                    >
                      <div className="p-3 mb-2 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.platform}</p>
                        <p className="text-[10px] text-slate-500 font-bold mt-1 tracking-tight">{PLATFORM_VERSION}</p>
                      </div>
                      <div className="space-y-1">
                        <button 
                          onClick={() => { setActiveView('fleet'); setShowPlatformMenu(false); }}
                          className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors text-left group"
                        >
                          <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100 transition-colors">
                            <Settings size={16} />
                          </div>
                          <span className="text-sm font-bold text-slate-700">{t.fleetManagement}</span>
                        </button>
                        <button 
                          onClick={() => { setActiveView('pricing'); setShowPlatformMenu(false); }}
                          className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors text-left group"
                        >
                          <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg group-hover:bg-rose-100 transition-colors">
                            <CreditCard size={16} />
                          </div>
                          <span className="text-sm font-bold text-slate-700">{t.pricingStructure}</span>
                        </button>
                        <button 
                          onClick={() => { setActiveView('optimization'); setShowPlatformMenu(false); }}
                          className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors text-left group"
                        >
                          <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg group-hover:bg-amber-100 transition-colors">
                            <TrendingUp size={16} />
                          </div>
                          <span className="text-sm font-bold text-slate-700">{t.routeOptimization}</span>
                        </button>
                        <button 
                          onClick={() => { setActiveView('insights'); setShowPlatformMenu(false); }}
                          className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors text-left group"
                        >
                          <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-100 transition-colors">
                            <BarChart size={16} />
                          </div>
                          <span className="text-sm font-bold text-slate-700">{t.operationalInsights}</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold border border-blue-100">
              <Info size={14} />
              <span>{new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} {t.peakPerformance}</span>
            </div>

            <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
              {(['en', 'rw', 'fr'] as Language[]).map(l => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all ${lang === l ? 'bg-white shadow text-rose-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 rounded-xl overflow-hidden relative group cursor-help">
              <div className="absolute inset-0 bg-blue-500/10 animate-pulse" />
              <div className="flex gap-0.5 items-end h-3">
                {[0.4, 0.7, 0.5, 0.9, 0.3, 0.6].map((h, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: [`${h*100}%`, `${Math.random()*100}%`, `${h*100}%`] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
                    className="w-0.5 bg-blue-400 rounded-full"
                  />
                ))}
              </div>
              <span className="text-[10px] font-black text-white tracking-widest uppercase relative z-10 transition-colors group-hover:text-blue-300">AI Core</span>
            </div>
          </div>
        </header>

        {/* The Viewport */}
        <div className="flex-1 min-h-0 relative p-4 bg-[#F8FAFC]">
          <div className="w-full h-full rounded-[2rem] overflow-hidden border border-slate-200 shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)] relative">
            {renderActiveView()}
            
            {/* Fleet Network Feeds - Left Side Overlay */}
            {activeView === 'map' && (
               <div className="absolute top-6 left-6 w-56 z-20 pointer-events-none">
                  <div className="pointer-events-auto">
                     <FleetNetworkFeeds buses={buses} lang={lang} />
                  </div>
               </div>
            )}
            
            {/* Global Insights Banner (only for map) */}
            {activeView === 'map' && (
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 w-full max-w-xl px-4"
              >
                <div className="bg-slate-900/90 backdrop-blur-xl text-white p-4 rounded-2xl shadow-2xl border border-white/10 flex items-center gap-4 overflow-hidden">
                  <div className="w-10 h-10 rounded-xl bg-rose-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-rose-500/20">
                    <Info size={20} />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-0.5">{t.liveInsight}</h4>
                    <motion.p 
                      key={insightIndex}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm font-medium leading-relaxed"
                    >
                      {insights[insightIndex]}
                    </motion.p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

