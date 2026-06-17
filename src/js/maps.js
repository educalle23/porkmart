// maps.js — loads the Google Maps API dynamically, draws the delivery
// coverage map, and validates whether an address falls inside the zone.

import { qs, showToast } from "./ui.js";

// Sample delivery coverage polygon (lat/lng).
// Replace with the real coordinates of your delivery area.
const DELIVERY_ZONE = [
  { lat: -8.1116, lng: -79.0288 },
  { lat: -8.1116, lng: -78.95 },
  { lat: -8.05, lng: -78.95 },
  { lat: -8.05, lng: -79.0288 },
];

let map;

function loadGoogleMapsScript(apiKey) {
  return new Promise((resolve, reject) => {
    if (window.google?.maps) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=geometry`;
    script.async = true;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function isInsideDeliveryZone(point) {
  const polygon = new google.maps.Polygon({ paths: DELIVERY_ZONE });
  return google.maps.geometry.poly.containsLocation(point, polygon);
}

export async function initDeliveryMap() {
  const mapContainer = qs("#delivery-map");
  if (!mapContainer) return;

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    mapContainer.innerHTML = `<p class="map-placeholder">
      Add your VITE_GOOGLE_MAPS_API_KEY to the .env file to see the coverage map.
    </p>`;
    return;
  }

  await loadGoogleMapsScript(apiKey);

  map = new google.maps.Map(mapContainer, {
    center: DELIVERY_ZONE[0],
    zoom: 12,
  });

  new google.maps.Polygon({
    paths: DELIVERY_ZONE,
    strokeColor: "#2C7A4B",
    fillColor: "#2C7A4B",
    fillOpacity: 0.2,
    map,
  });
}

export function checkAddressInZone(lat, lng) {
  if (!window.google?.maps) {
    showToast("The map hasn't loaded yet", "error");
    return false;
  }
  const point = new google.maps.LatLng(lat, lng);
  return isInsideDeliveryZone(point);
}

document.addEventListener("DOMContentLoaded", initDeliveryMap);
