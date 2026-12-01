import React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

import "leaflet/dist/leaflet.css";

const URGENCY_COLOR = {
  high: "#dc2626",
  medium: "#d97706",
  low: "#16a34a",
};

const STATUS_LABEL = {
  active: "Active",
  "in-progress": "In progress",
  resolved: "Resolved",
};

function createPin(urgency) {
  const color = URGENCY_COLOR[urgency] || "#64748b";

  return L.divIcon({
    className: "map-pin-wrap",
    html: `<span class="map-pin" style="--pin:${color}"></span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -12],
  });
}

export default function MapView({ reports }) {
  return (
    <MapContainer
      center={[28.55, 77.22]}
      zoom={10}
      scrollWheelZoom={false}
      className="map-canvas"
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {reports.map((report) => (
        <Marker
          key={report.id}
          position={[report.lat, report.lng]}
          icon={createPin(report.urgency)}
        >
          <Popup>
            <div className="map-popup">
              <strong>{report.title}</strong>
              <span>{report.location}</span>
              <div className="map-popup-meta">
                <span className={`dot dot-${report.urgency}`} />
                {report.urgency} urgency
              </div>
              <small>{STATUS_LABEL[report.status] || report.status}</small>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
