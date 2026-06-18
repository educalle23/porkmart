// // maps.js — loads the Google Maps API dynamically, draws the delivery
// // coverage map, geocodes a plain-text address into coordinates, and
// // validates whether it falls inside the delivery zone.

// import { qs } from "./ui.js";

// // Sample delivery coverage polygon (lat/lng).
// // Replace with the real coordinates of your delivery area.
// const DELIVERY_ZONE = [
//   { lat: -8.1116, lng: -79.0288 },
//   { lat: -8.1116, lng: -78.95 },
//   { lat: -8.05, lng: -78.95 },
//   { lat: -8.05, lng: -79.0288 },
// ];

// let map;
// let scriptLoadPromise = null;

// function getApiKey() {
//   return import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
// }

// function loadGoogleMapsScript(apiKey) {
//   if (scriptLoadPromise) return scriptLoadPromise;

//   scriptLoadPromise = new Promise((resolve, reject) => {
//     if (window.google?.maps) {
//       resolve();
//       return;
//     }
//     const script = document.createElement("script");
//     script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=geometry`;
//     script.async = true;
//     script.onload = resolve;
//     script.onerror = reject;
//     document.head.appendChild(script);
//   });

//   return scriptLoadPromise;
// }

// // Loads the Maps script if needed. Returns false if there's no API key yet,
// // so callers can show a friendly placeholder instead of crashing.
// export async function ensureMapsLoaded() {
//   const apiKey = getApiKey();
//   if (!apiKey) return false;
//   try {
//     await loadGoogleMapsScript(apiKey);
//     return true;
//   } catch (error) {
//     console.error("Google Maps failed to load:", error);
//     scriptLoadPromise = null; // permite reintentar la próxima vez
//     return false;
//   }
// }

// function isInsideDeliveryZone(point) {
//   const polygon = new google.maps.Polygon({ paths: DELIVERY_ZONE });
//   return google.maps.geometry.poly.containsLocation(point, polygon);
// }

// export async function initDeliveryMap() {
//   const mapContainer = qs("#delivery-map");
//   if (!mapContainer) return;

//   const loaded = await ensureMapsLoaded();
//   if (!loaded) {
//     mapContainer.innerHTML = `<p class="map-placeholder">
//       Add your VITE_GOOGLE_MAPS_API_KEY to the .env file to see the coverage map.
//     </p>`;
//     return;
//   }

//   map = new google.maps.Map(mapContainer, {
//     center: DELIVERY_ZONE[0],
//     zoom: 12,
//   });

//   new google.maps.Polygon({
//     paths: DELIVERY_ZONE,
//     strokeColor: "#2C7A4B",
//     fillColor: "#2C7A4B",
//     fillOpacity: 0.2,
//     map,
//   });
// }

// // Turns a plain-text address into { lat, lng, formattedAddress }, or null
// // if it can't be found / there's no API key yet. This is what lets the
// // checkout form just ask for a street + city instead of raw coordinates.
// export async function geocodeAddress(addressString) {
//   const loaded = await ensureMapsLoaded();
//   if (!loaded) return null;

//   const geocoder = new google.maps.Geocoder();

//   return new Promise((resolve) => {
//     geocoder.geocode({ address: addressString }, (results, status) => {
//       if (status === "OK" && results[0]) {
//         const location = results[0].geometry.location;
//         resolve({
//           lat: location.lat(),
//           lng: location.lng(),
//           formattedAddress: results[0].formatted_address,
//         });
//       } else {
//         resolve(null);
//       }
//     });
//   });
// }

// export function isAddressInDeliveryZone(lat, lng) {
//   if (!window.google?.maps) return false;
//   const point = new google.maps.LatLng(lat, lng);
//   return isInsideDeliveryZone(point);
// }

// document.addEventListener("DOMContentLoaded", initDeliveryMap);

// maps.js — draws the delivery coverage map with Leaflet + OpenStreetMap
// (both free, no API key, no billing) and geocodes plain-text addresses
// using OpenStreetMap's free Nominatim service.

import { qs } from "./ui.js";

// Sample delivery coverage polygon (lat/lng). Replace with your real area.
const DELIVERY_ZONE = [
  [-8.1116, -79.0288],
  [-8.1116, -78.95],
  [-8.05, -78.95],
  [-8.05, -79.0288],
];

export function initDeliveryMap() {
  const mapContainer = qs("#delivery-map");
  if (!mapContainer || !window.L) return;

  const map = window.L.map(mapContainer).setView(DELIVERY_ZONE[0], 12);

  window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(map);

  window.L.polygon(DELIVERY_ZONE, { color: "#2C7A4B" }).addTo(map);
}

// Plain JS point-in-polygon check (ray casting algorithm) — no library needed.
function isPointInPolygon(lat, lng, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [latI, lngI] = polygon[i];
    const [latJ, lngJ] = polygon[j];
    const intersects =
      lngI > lng !== lngJ > lng &&
      lat < ((latJ - latI) * (lng - lngI)) / (lngJ - lngI) + latI;
    if (intersects) inside = !inside;
  }
  return inside;
}

export function isAddressInDeliveryZone(lat, lng) {
  return isPointInPolygon(lat, lng, DELIVERY_ZONE);
}

// Turns a plain-text address into { lat, lng, formattedAddress } using
// Nominatim. Returns null if it can't be found.
export async function geocodeAddress(addressString) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(addressString)}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Nominatim responded with ${response.status}`);
    const results = await response.json();
    if (!results.length) return null;

    return {
      lat: Number(results[0].lat),
      lng: Number(results[0].lon),
      formattedAddress: results[0].display_name,
    };
  } catch (error) {
    console.error("Geocoding error:", error);
    return null;
  }
}