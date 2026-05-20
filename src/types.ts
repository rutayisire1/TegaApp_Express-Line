export interface RoutePoint {
  lat: number;
  lng: number;
}

export interface RouteData {
  id: string;
  name: string;
  zone: string;
  color: string;
  stops: string[];
  path: RoutePoint[];
}

export interface BusData {
  id: string;
  routeId: string;
  progress: number;
  lat: number;
  lng: number;
  routeName: string;
  color: string;
  load: number;
  battery: number;
  status: string;
}
