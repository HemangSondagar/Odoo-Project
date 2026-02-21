import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";
import toast from "react-hot-toast";
import L from "leaflet";
import "leaflet/dist/leaflet.css"; // ⭐ REQUIRED
import "./TablePages.css";

// Fix leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const activeVehicleIcon = L.icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export default function GPSTracking() {
  const { api } = useAuth();
  const mapRef = useRef(null);

  const [vehicles, setVehicles] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [tripRoute, setTripRoute] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // ⭐ Fetch vehicles
  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const res = await api("/gps-tracking/live/all");
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        const data = await res.json();
        setVehicles(Array.isArray(data) ? data : []);
        setError(null);
      } catch (e) {
        setError("Failed to load vehicle locations: " + e.message);
      }
      setLoading(false);
    };

    fetchVehicles();

    let interval;
    if (autoRefresh) interval = setInterval(fetchVehicles, 5000);
    return () => clearInterval(interval);
  }, [api, autoRefresh]);

  // ⭐ Resize map after render (fix broken tiles)
  useEffect(() => {
    if (mapRef.current) {
      setTimeout(() => {
        mapRef.current.invalidateSize?.();
      }, 300);
    }
  }, [vehicles]);

  // ⭐ Fetch trip route
  useEffect(() => {
    if (selectedTrip) {
      api(`/gps-tracking/trip/${selectedTrip}`)
        .then((r) => r.json())
        .then((data) =>
          setTripRoute(data.map((loc) => [loc.latitude, loc.longitude]))
        )
        .catch(() => toast.error("Failed to load trip route"));
    }
  }, [selectedTrip, api]);

  if (loading) return <div className="page-message">Loading map...</div>;
  if (error) return <div className="page-message error">{error}</div>;

  const mapCenter =
    vehicles.length > 0 && vehicles[0]?.latitude
      ? [vehicles[0].latitude, vehicles[0].longitude]
      : [22.3039, 70.8022]; // India fallback

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h1 className="page-title">🗺️ Live Fleet GPS Tracking</h1>

      <div
        style={{
          height: "500px",
          borderRadius: "10px",
          overflow: "hidden",
        }}
      >
        <MapContainer
          center={mapCenter}
          zoom={10}
          style={{ height: "100%", width: "100%" }}
          ref={mapRef}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap"
          />

          {vehicles.map((vehicle) =>
            vehicle.latitude ? (
              <Marker
                key={vehicle.vehicleId}
                position={[vehicle.latitude, vehicle.longitude]}
                icon={activeVehicleIcon}
              >
                <Popup>
                  <strong>{vehicle.name}</strong>
                  <br />
                  Plate: {vehicle.licensePlate}
                  <br />
                  Speed: {vehicle.speed ? `${vehicle.speed} km/h` : "N/A"}
                </Popup>
              </Marker>
            ) : null
          )}

          {tripRoute.length > 1 && (
            <Polyline positions={tripRoute} color="blue" />
          )}
        </MapContainer>
      </div>
    </motion.div>
  );
}