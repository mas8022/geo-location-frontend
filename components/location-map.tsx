"use client";

import { useEffect } from "react";
import L from "leaflet";
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

type Location = {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: number;
};

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

function MoveMap({ location }: { location: Location }) {
  const map = useMap();

  useEffect(() => {
    map.setView([location.latitude, location.longitude], map.getZoom(), {
      animate: true,
    });
  }, [location, map]);

  return null;
}

export default function LocationMap({ location }: { location: Location }) {
  const position: [number, number] = [location.latitude, location.longitude];

  return (
    <MapContainer
      center={position}
      zoom={16}
      className="h-[70vh] w-full rounded-2xl"
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MoveMap location={location} />

      <Marker position={position}>
        <Popup>موقعیت فعلی کاربر</Popup>
      </Marker>

      {location.accuracy && (
        <Circle
          center={position}
          radius={location.accuracy}
          pathOptions={{
            color: "#f97316",
            fillOpacity: 0.15,
          }}
        />
      )}
    </MapContainer>
  );
}
