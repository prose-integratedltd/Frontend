import React, { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import { AlertCircle, Navigation } from "lucide-react";
import type { DeliveryLocationMapData } from "./types";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// Resolve default assets path matching issues for Leaflet indicators inside bundlers
import "leaflet/dist/leaflet.css";

interface OperationsMapProps {
  data?: DeliveryLocationMapData[];
  isLoading: boolean;
  error: Error | null;
}

// Custom map marker generator using Tailwind class injection vectors
const createCustomMarker = (status: string, type: string) => {
  let color = "#3b82f6"; // Blue default
  if (status === "COMPLETED") color = "#10b981"; // Emerald
  if (status === "PENDING") color = "#f59e0b"; // Amber
  if (status === "CANCELLED") color = "#ef4444"; // Rose

  return L.divIcon({
    className: "custom-leaflet-marker",
    html: `<div style="
      background-color: ${color}; 
      width: 12px; 
      height: 12px; 
      border-radius: 50%; 
      border: 2px solid white; 
      box-shadow: 0 0 8px rgba(0,0,0,0.4);
    "></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  });
};

export const OperationsMap: React.FC<OperationsMapProps> = ({ data, isLoading, error }) => {
  if (isLoading) return <OperationsMapSkeleton />;
  if (error || !data) return <OperationsMapError message={error?.message} />;

  // Filter coordinates out of payload markers
  const validCoordinates = data.filter(
    (loc) => loc.latitude !== null && loc.longitude !== null
  ) as (DeliveryLocationMapData & { latitude: number; longitude: number })[];

  // Group paths into polyline vectors based on Job Aggregate identity keys
  const routesMap: { [key: number]: [number, number][] } = {};
  validCoordinates.forEach((loc) => {
    if (!routesMap[loc.job_id]) {
      routesMap[loc.job_id] = [];
    }
    routesMap[loc.job_id].push([loc.latitude, loc.longitude]);
  });

  const defaultCenter: [number, number] = [9.082, 8.675]; // Generalized regional operations center default

  return (
    <Card className="w-full border bg-background/40 backdrop-blur-md shadow-xl overflow-hidden h-[450px] flex flex-col">
      <div className="p-4 border-b bg-background/60 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <Navigation className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-bold tracking-wider uppercase text-foreground">
            Live Global Operations Telemetry Map
          </h2>
        </div>
        <div className="flex items-center space-x-3 text-xs font-mono">
          <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 mr-1.5" />Pending</span>
          <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 mr-1.5" />Processing</span>
          <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5" />Delivered</span>
        </div>
      </div>
      <CardContent className="p-0 grow w-full relative z-0">
        <MapContainer
          center={validCoordinates.length > 0 ? [validCoordinates[0].latitude, validCoordinates[0].longitude] : defaultCenter}
          zoom={5}
          className="w-full h-full"
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          {validCoordinates.map((loc) => (
            <Marker
              key={loc.id}
              position={[loc.latitude, loc.longitude]}
              icon={createCustomMarker(loc.job_status, loc.job_type)}
            >
              <Popup className="custom-leaflet-popup">
                <div className="p-1 space-y-1 font-sans text-xs">
                  <div className="font-bold border-b pb-1 text-sm text-foreground flex justify-between">
                    <span>{loc.job_id_str}</span>
                    <span className="text-[10px] uppercase font-mono px-1 rounded bg-muted text-muted-foreground">{loc.job_type.replace('_',' ')}</span>
                  </div>
                  <p><strong>Node Location:</strong> {loc.city}, {loc.country}</p>
                  <p><strong>Itinerary Sequence:</strong> Point #{loc.sequence_order} ({loc.location_type})</p>
                  <p><strong>Schedule Target:</strong> {loc.estimated_time ? new Date(loc.estimated_time).toLocaleString() : "N/A"}</p>
                </div>
              </Popup>
            </Marker>
          ))}

          {Object.entries(routesMap).map(([jobId, positions]) => (
            <Polyline
              key={jobId}
              positions={positions}
              pathOptions={{
                color: "#6366f1",
                weight: 2,
                opacity: 0.6,
                dashArray: "5, 10"
              }}
            />
          ))}
        </MapContainer>
      </CardContent>
    </Card>
  );
};

const OperationsMapSkeleton: React.FC = () => (
  <Card className="w-full h-[450px] border bg-background/30 flex flex-col">
    <div className="p-4 border-b flex justify-between items-center shrink-0">
      <Skeleton className="h-4 w-64" />
      <Skeleton className="h-4 w-36" />
    </div>
    <div className="grow w-full bg-muted/20 flex items-center justify-center">
      <Skeleton className="w-full h-full" />
    </div>
  </Card>
);

const OperationsMapError: React.FC<{ message?: string }> = ({ message }) => (
  <Card className="w-full h-[450px] border-rose-500/20 bg-rose-500/5 flex flex-col items-center justify-center text-center p-6">
    <AlertCircle className="h-8 w-8 text-rose-500 mb-2 animate-bounce" />
    <h4 className="text-sm font-bold uppercase tracking-wider text-rose-500">GIS Telemetry Canvas Disconnected</h4>
    <p className="text-xs text-muted-foreground mt-1 max-w-sm">
      Unable to load real-time coordinates. Verify downstream vector mapping layer configs. {message}
    </p>
  </Card>
);