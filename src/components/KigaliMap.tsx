import { useEffect, useState, useRef } from "react";
import { 
  APIProvider, 
  Map, 
  AdvancedMarker, 
  useMap, 
  useMapsLibrary 
} from "@vis.gl/react-google-maps";
import { Bus, MapPin, Navigation } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/src/lib/utils";
import { RouteData, BusData, RoutePoint } from "../types";
import { translations, Language } from "../translations";

const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || "";
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

function RoutesRenderer({ routes, selectedRouteId }: { routes: RouteData[], selectedRouteId: string | null }) {
  const map = useMap();
  const mapsLib = useMapsLibrary("maps");
  const polylinesRef = useRef<Record<string, google.maps.Polyline>>({});

  useEffect(() => {
    if (!map || !mapsLib || routes.length === 0) return;

    routes.forEach((route) => {
      if (polylinesRef.current[route.id]) {
        polylinesRef.current[route.id].setMap(null);
      }

      const isActive = selectedRouteId === null || route.id === selectedRouteId;
      const polyline = new google.maps.Polyline({
        path: route.path,
        geodesic: true,
        strokeColor: route.color,
        strokeOpacity: isActive ? (selectedRouteId ? 1.0 : 0.7) : 0.25,
        strokeWeight: isActive ? (selectedRouteId ? 8 : 5) : 3,
        map: map,
      });

      polylinesRef.current[route.id] = polyline;
    });

    return () => {
      Object.values(polylinesRef.current).forEach((p) => {
        if (p) (p as google.maps.Polyline).setMap(null);
      });
    };
  }, [map, mapsLib, routes, selectedRouteId]);

  return null;
}

export default function KigaliMap({ 
  buses, 
  routes, 
  lang, 
  selectedRouteId, 
  onSelectRoute 
}: { 
  buses: BusData[], 
  routes: RouteData[], 
  lang: Language,
  selectedRouteId: string | null,
  onSelectRoute: (id: string | null) => void
}) {
  const t = translations[lang];
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);

  // Auto expand selected bus when route changes
  useEffect(() => {
    if (selectedRouteId === null) {
      setSelectedBusId(null);
    } else {
      const busOnRoute = buses.find(b => b.routeId === selectedRouteId);
      if (busOnRoute) {
        setSelectedBusId(busOnRoute.id);
      }
    }
  }, [selectedRouteId]);

  if (!hasValidKey) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-50 p-8 text-center">
        <div className="max-w-md bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <MapPin size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Google Maps API Key Required</h2>
          <p className="text-slate-600 mb-6 leading-relaxed">
            To view real-time transit data in Kigali, please add your Google Maps API key to the secrets.
          </p>
          <div className="space-y-4 text-left bg-slate-50 p-4 rounded-xl text-sm border border-slate-100">
            <p><strong>1.</strong> <a href="https://console.cloud.google.com/google/maps-apis/start" target="_blank" className="text-blue-600 underline">Get an API Key</a></p>
            <p><strong>2.</strong> Open <strong>Settings</strong> (⚙️ icon) → <strong>Secrets</strong></p>
            <p><strong>3.</strong> Name: <code>GOOGLE_MAPS_PLATFORM_KEY</code></p>
            <p><strong>4.</strong> Paste your key and save.</p>
          </div>
          <p className="mt-6 text-xs text-slate-400 italic">The app will rebuild automatically after saving.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full rounded-2xl overflow-hidden border border-slate-200">
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          defaultCenter={{ lat: -1.9441, lng: 30.0619 }}
          defaultZoom={13}
          mapId="KIGALI_TRANSIT_MAP"
          gestureHandling="greedy"
          disableDefaultUI={false}
          style={{ width: '100%', height: '100%' }}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        >
          <RoutesRenderer routes={routes} selectedRouteId={selectedRouteId} />
          
          <AnimatePresence>
            {buses.map((bus) => (
              <AdvancedMarker
                key={bus.id}
                position={{ lat: bus.lat, lng: bus.lng }}
                onClick={() => {
                  const targetBusState = bus.id === selectedBusId;
                  setSelectedBusId(targetBusState ? null : bus.id);
                  onSelectRoute(targetBusState ? null : bus.routeId);
                }}
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.1 }}
                  className="relative group cursor-pointer"
                >
                  <div 
                    className="p-1.5 rounded-full border-2 border-white shadow-lg flex items-center justify-center"
                    style={{ backgroundColor: bus.color }}
                  >
                    <Bus size={14} className="text-white" />
                  </div>
                  
                  {selectedBusId === bus.id && (
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50 bg-white p-3 rounded-xl shadow-2xl border border-slate-100 min-w-[160px]">
                      <div className="flex justify-between items-start mb-2">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{bus.id}</p>
                        <span className={cn(
                          "text-[8px] font-bold px-1.5 py-0.5 rounded uppercase",
                          bus.status === "Delayed" ? "bg-amber-100 text-amber-600" : "bg-green-100 text-green-600"
                        )}>
                          {bus.status === 'On Time' ? t.onTime : bus.status === 'Delayed' ? t.delayed : t.lowPower}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-900 mb-2">{bus.routeName}</p>
                      
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[10px] font-medium text-slate-500">
                          <span>{t.passengerLoad}</span>
                          <span>{bus.load}%</span>
                        </div>
                        <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={cn(
                              "h-full rounded-full transition-all duration-500",
                              bus.load > 80 ? "bg-rose-500" : "bg-blue-500"
                            )}
                            style={{ width: `${bus.load}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] font-medium text-slate-500 pt-1">
                          <span>{t.batteryLife}</span>
                          <span className={cn(bus.battery < 20 ? "text-rose-500" : "text-green-600")}>{bus.battery}%</span>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AdvancedMarker>
            ))}
          </AnimatePresence>
        </Map>
      </APIProvider>
      
      {/* Map Overlay Controls */}
      <div className="absolute top-4 left-4 flex flex-col gap-2">
        <div className="bg-white/90 backdrop-blur px-3 py-1.5 rounded-full shadow-lg border border-white/20 flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-xs font-semibold text-slate-700">{t.live}</span>
        </div>
      </div>
    </div>
  );
}
