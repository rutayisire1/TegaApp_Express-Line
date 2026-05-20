import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

app.use(express.json());

// Mock Routes Data in Kigali
const KIGALI_ROUTES = [
  {
    id: "R101",
    name: "Downtown - Remera",
    zone: "Zone 1-2",
    color: "#E11D48",
    stops: ["Nyabugogo", "City Center", "Kacyiru", "Gishushu", "Remera"],
    path: [
      { lat: -1.9441, lng: 30.0441 }, // Nyabugogo
      { lat: -1.9445, lng: 30.0581 }, // City Center
      { lat: -1.9495, lng: 30.0741 }, // Kacyiru
      { lat: -1.9536, lng: 30.0911 }, // Gishushu
      { lat: -1.9586, lng: 30.1111 }, // Remera
      { lat: -1.9616, lng: 30.1251 }, // Giporoso
    ]
  },
  {
    id: "R201",
    name: "Town - Kimironko",
    zone: "Zone 1-2",
    color: "#2563EB",
    stops: ["Town Center", "Gishushu", "Kibagabaga", "Kimironko"],
    path: [
      { lat: -1.9445, lng: 30.0581 }, // Town
      { lat: -1.9536, lng: 30.0911 }, // Gishushu
      { lat: -1.9448, lng: 30.1011 }, // Kibagabaga Junction
      { lat: -1.9488, lng: 30.1151 }, // Kibagabaga Hospital
      { lat: -1.9508, lng: 30.1261 }, // Kimironko
    ]
  },
  {
    id: "R302",
    name: "Downtown - Nyamirambo",
    zone: "Zone 1-3",
    color: "#16A34A",
    stops: ["Nyabugogo", "Town", "Biryogo", "Stadium"],
    path: [
      { lat: -1.9441, lng: 30.0441 }, // Nyabugogo
      { lat: -1.9445, lng: 30.0581 }, // Town
      { lat: -1.9595, lng: 30.0541 }, // Nyamirambo 40
      { lat: -1.9795, lng: 30.0441 }, // Biryogo
      { lat: -1.9895, lng: 30.0341 }, // Nyamirambo Stadium
    ]
  },
  {
    id: "R401",
    name: "Town - Kicukiro",
    zone: "Zone 1-4",
    color: "#7C3AED",
    stops: ["City Center", "Rwandex", "Sonatube", "Kicukiro Centre"],
    path: [
      { lat: -1.9445, lng: 30.0581 }, // City Center
      { lat: -1.9555, lng: 30.0781 }, // Rwandex
      { lat: -1.9635, lng: 30.0951 }, // Sonatube
      { lat: -1.9755, lng: 30.1021 }, // Kicukiro Centre
    ]
  }
];

// Simple bus simulation state
let buses = [
  { id: "TE-101", routeId: "R101", progress: 0.1, speed: 0.005, load: 45, battery: 88, status: "On Time" },
  { id: "TE-102", routeId: "R101", progress: 0.6, speed: 0.005, load: 85, battery: 42, status: "Delayed" },
  { id: "TE-201", routeId: "R201", progress: 0.3, speed: 0.004, load: 20, battery: 95, status: "On Time" },
  { id: "TE-301", routeId: "R302", progress: 0.8, speed: 0.006, load: 60, battery: 15, status: "Low Power" },
  { id: "TE-401", routeId: "R401", progress: 0.2, speed: 0.005, load: 30, battery: 70, status: "On Time" },
];

// Dynamic insights/alerts
const INSIGHTS = {
  en: [
    "Peak hour starting in Zone 2. Consider alternative Route R201.",
    "TegaApp_Express Line vehicles are reporting 100% green energy usage today.",
    "New smart cards 'Tap & Go' integrated with TegaApp_Express Line Platform.",
    "Traffic clearing up on KG 11 Ave near Gishushu.",
    "Route R401 Kicukiro frequency increased for morning commute.",
    "DTL LTD: Real-time efficiency improved by 12% this month."
  ],
  rw: [
    "Amasaha y'akazi menshi mu gace ka 2. Tekereza gukoresha Umuhanda R201.",
    "Imodoka za TegaApp_Express Line zikoresha ingufu zitangiza ibidukikije 100% uyu munsi.",
    "Amakarita mashya ya 'Tap & Go' ubu akora kuri TegaApp_Express Line Platform.",
    "Urujya n'uruza rwatangiye kugabanuka kuri KG 11 Ave hafi ya Gishushu.",
    "Umuhanda wa R401 Kicukiro wongerewemo imodoka mu gitondo.",
    "DTL LTD: Imikorere yihuse ku kigero cya 12% muri uku kwezi."
  ],
  fr: [
    "Heure de pointe commençant dans la Zone 2. Envisagez l'itinéraire alternatif R201.",
    "Les véhicules TegaApp_Express Line signalent une utilisation d'énergie 100% verte aujourd'hui.",
    "Nouvelles cartes intelligentes 'Tap & Go' intégrées à la plateforme TegaApp_Express Line.",
    "Le trafic se fluidifie sur KG 11 Ave près de Gishushu.",
    "La fréquence de la route R401 Kicukiro a augmenté pour le trajet du matin.",
    "DTL LTD : Efficacité en temps réel améliorée de 12 % ce mois-ci."
  ]
};

// Dynamic Pricing Configuration
let pricingStats = {
  averageFare: 340,
  peakMultiplier: 1.2,
  digitalDiscount: 0.05,
  totalSubscriptions: 42150,
  networkLoad: 0.65
};

function updateBuses() {
  buses = buses.map(bus => {
    // Add some random variation to speed for realism
    const variation = (Math.random() - 0.5) * 0.001;
    let newProgress = bus.progress + bus.speed + variation;
    
    // Decrease battery slightly
    let newBattery = bus.battery - 0.01;
    if (newBattery < 0) newBattery = 100; // Recharge simulation

    if (newProgress > 1) {
      newProgress = 0;
      // Randomize load when starting a new loop
      bus.load = Math.floor(Math.random() * 100);
      bus.status = Math.random() > 0.8 ? "Delayed" : "On Time";
      newBattery = 100; // Simulated recharge at depot

      // Simulate revenue increase
      pricingStats.totalSubscriptions += Math.floor(Math.random() * 2);
    }
    return { ...bus, progress: Math.max(0, newProgress), battery: Math.floor(newBattery) };
  });

  // Dynamically update pricing based on fleet load
  const totalLoad = buses.reduce((acc, b) => acc + b.load, 0) / (buses.length || 1);
  pricingStats.networkLoad = totalLoad / 100;
  pricingStats.peakMultiplier = 1 + (pricingStats.networkLoad * 0.5); // Multiplier goes up with load
  pricingStats.averageFare = 300 + Math.floor(pricingStats.networkLoad * 100);
}

setInterval(updateBuses, 2000);

// Helper to interpolate position along a path
function getPositionAtProgress(path: {lat: number, lng: number}[], progress: number) {
  const points = path.length;
  const index = Math.floor(progress * (points - 1));
  const nextIndex = Math.min(index + 1, points - 1);
  const segmentProgress = (progress * (points - 1)) - index;
  
  const p1 = path[index];
  const p2 = path[nextIndex];
  
  return {
    lat: p1.lat + (p2.lat - p1.lat) * segmentProgress,
    lng: p1.lng + (p2.lng - p1.lng) * segmentProgress,
    nextStopIndex: nextIndex
  };
}

// API Routes
app.get("/api/routes", (req, res) => {
  res.json(KIGALI_ROUTES);
});

app.get("/api/insights", (req, res) => {
  const lang = (req.query.lang as string) || 'en';
  const selectedInsights = (INSIGHTS as any)[lang] || INSIGHTS.en;
  res.json(selectedInsights);
});

app.get("/api/buses", (req, res) => {
  const busPositions = buses.map(bus => {
    const route = KIGALI_ROUTES.find(r => r.id === bus.routeId);
    if (!route) return null;
    const position = getPositionAtProgress(route.path, bus.progress);
    
    return {
      ...bus,
      lat: position.lat,
      lng: position.lng,
      routeName: route.name,
      color: route.color,
      nextStopIndex: position.nextStopIndex
    };
  }).filter(Boolean);
  res.json(busPositions);
});

app.get("/api/pricing", (req, res) => {
  res.json(pricingStats);
});

app.post("/api/gemini/assistant", async (req, res) => {
  try {
    const { message, lang } = req.body;
    const systemInstruction = lang === 'rw' 
      ? "Ndi umufasha w'ingendo muri Kigali (TegaApp_Express Line). Mfasha abagenzi muri Kigali, u Rwanda, kumenya amakuru y'imodoka. Menya uduce nka Nyabugogo, Remera, Kimironko, Nyamirambo, Kacyiru, Gishushu, etc. Tanga inama zifasha, zihuse ku mihanda ya bisi, amasaha, n'uburyo bwo kwihuta. Ba umunyamwuga kandi utange icyizere. DTL LTD niyo kampani yubatse iyi porogaramu. Subiza mu Kinyarwanda."
      : lang === 'fr'
      ? "Vous êtes l'Assistant de Transport de Kigali (TegaApp_Express Line). Vous aidez les usagers à Kigali, au Rwanda, à gérer leurs déplacements en transports en commun. Vous connaissez des quartiers comme Nyabugogo, Remera, Kimironko, Nyamirambo, Kacyiru, Gishushu, etc. Fournissez des conseils utiles et concis sur les itinéraires de bus, les horaires et l'efficacité. Soyez professionnel et encourageant. DTL LTD est la société derrière cette application. Répondez en français."
      : "You are a Kigali Transport Assistant (TegaApp_Express Line). You help commuters in Kigali, Rwanda manage their public transport travel. You know about areas like Nyabugogo, Remera, Kimironko, Nyamirambo, Kacyiru, Gishushu, etc. Provide helpful, concise advice on bus routes, times, and efficiency. Be professional and encouraging. DTL LTD is the company behind this app. Respond in English.";

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: message,
      config: {
        systemInstruction: systemInstruction
      }
    });
    res.json({ text: response.text });
  } catch (error) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: "Failed to get response from Gemini" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
