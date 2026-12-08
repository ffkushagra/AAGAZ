/**
 * TelePort Express (2040) — Booking Calculation, Validation & Pass Persistence
 * Pure calculation helpers are exported so Node tests can validate them directly.
 */

import { HUBS, GLOBAL_PLACES } from './data.js';

export const CABIN_MULTIPLIERS = {
  economy: { label: 'Quantum Standard', multiplier: 1.0, timeFactor: 1.0 },
  business: { label: 'Entangled Business', multiplier: 1.45, timeFactor: 0.85 },
  vip: { label: 'Zero-Lag VIP Private', multiplier: 2.1, timeFactor: 0.72 }
};

export const LUGGAGE_FEES = {
  pocket: { label: 'Pocket Essentials (5 kg)', fee: 0 },
  cabin: { label: 'Compressed Cabin Pod (25 kg)', fee: 3500 },
  expedition: { label: 'Quantum Cargo Crate (70 kg)', fee: 9000 }
};

const STORAGE_KEY = 'teleport_express_passes_v1';

/**
 * Great-circle Haversine distance in km between two hubs.
 */
export function calculateHubDistanceKm(fromHub, toHub) {
  if (!fromHub || !toHub || fromHub.id === toHub.id) return 0;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(toHub.lat - fromHub.lat);
  const dLon = toRad(toHub.lon - fromHub.lon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(fromHub.lat)) *
      Math.cos(toRad(toHub.lat)) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Parses either "lat, lon" coordinates or searches local HUBS + GLOBAL_PLACES.
 */
export function resolveLocalPlace(query) {
  const q = String(query || '').trim();
  if (!q) return null;

  const coordMatch = q.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (coordMatch) {
    const lat = Math.max(-85, Math.min(85, Number(coordMatch[1])));
    const lon = Math.max(-180, Math.min(180, Number(coordMatch[2])));
    return {
      id: 'custom',
      code: 'MAP',
      city: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
      hubName: 'Custom Google Maps Drop-Point',
      lat,
      lon,
      baseFareInr: 32000
    };
  }

  const lower = q.toLowerCase();
  const hubMatch = HUBS.find(
    (h) => h.city.toLowerCase().includes(lower) || h.code.toLowerCase() === lower
  );
  if (hubMatch) return hubMatch;

  const placeMatch = GLOBAL_PLACES.find(
    (p) => p.name.toLowerCase().includes(lower) || p.code.toLowerCase() === lower
  );
  if (placeMatch) {
    return {
      id: 'custom',
      code: placeMatch.code,
      city: placeMatch.name,
      hubName: `${placeMatch.name} Relay Pad`,
      lat: placeMatch.lat,
      lon: placeMatch.lon,
      baseFareInr: 32000
    };
  }

  return null;
}

/**
 * Calculates total teleportation fare, transit time, and eco savings.
 * Supports either Hub IDs or a customTo / customFrom coordinate object from Google Maps.
 */
export function calculateQuote({
  fromId,
  toId,
  customFrom = null,
  customTo = null,
  passengers = 1,
  cabin = 'economy',
  luggage = 'pocket',
  wave = ''
}) {
  const fromHub = customFrom || HUBS.find((h) => h.id === fromId);
  const toHub = customTo || HUBS.find((h) => h.id === toId);

  if (!fromHub || !toHub) {
    return { valid: false, error: 'Select both a departure hub and an arrival destination.' };
  }
  const sameCoords =
    Math.abs(fromHub.lat - toHub.lat) < 0.05 && Math.abs(fromHub.lon - toHub.lon) < 0.05;
  if ((fromHub.id !== 'custom' && fromHub.id === toHub.id) || sameCoords) {
    return {
      valid: false,
      error: 'Origin and destination hubs cannot be the same. Please select two different cities.'
    };
  }

  const paxCount = Math.max(1, Math.min(6, Number(passengers) || 1));
  const cabinInfo = CABIN_MULTIPLIERS[cabin] || CABIN_MULTIPLIERS.economy;
  const luggageInfo = LUGGAGE_FEES[luggage] || LUGGAGE_FEES.pocket;

  const distanceKm = calculateHubDistanceKm(fromHub, toHub);
  // Base seconds scale realistically from ~0.85s (short hop) to ~2.4s (antipodal)
  const rawSeconds = 0.72 + distanceKm / 7800;
  const transitSeconds = Number((rawSeconds * cabinInfo.timeFactor).toFixed(2));

  // Route fare combines destination tier + distance component
  const destBaseFare = toHub.baseFareInr || 32000;
  const routePerPax = Math.round((destBaseFare * 0.65 + distanceKm * 2.55) / 100) * 100;
  const baseFare = Math.round(routePerPax * paxCount * cabinInfo.multiplier);
  const luggageFare = luggageInfo.fee * paxCount;

  const isOffPeak = wave.includes('Night Entanglement');
  const discount = isOffPeak ? Math.round((baseFare + luggageFare) * 0.1) : 0;

  const subtotal = baseFare + luggageFare - discount;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  // Eco & time savings vs conventional 2040 aviation
  const jetHours = Math.max(1.5, distanceKm / 820);
  const hrs = Math.floor(jetHours);
  const mins = Math.round((jetHours - hrs) * 60);
  const co2SavedKg = Math.round(distanceKm * 0.2 * paxCount);

  return {
    valid: true,
    fromHub,
    toHub,
    distanceKm,
    transitSeconds,
    paxCount,
    cabinLabel: cabinInfo.label,
    luggageLabel: luggageInfo.label,
    baseFare,
    luggageFare,
    discount,
    tax,
    total,
    jetTimeLabel: `${hrs}h ${mins}m`,
    co2SavedKg
  };
}

export function formatInr(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function generateQuantumPassId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `QTX-2040-${suffix}`;
}

/**
 * Generates a deterministic SVG visual QR-style quantum verification matrix.
 */
export function buildQuantumMatrixSvg(seedString) {
  const size = 7;
  let hash = 2166136261;
  for (let i = 0; i < seedString.length; i++) {
    hash ^= seedString.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  let rects = '';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const bit = ((hash >> ((x + y * size) % 24)) ^ (x * 7 + y * 13)) & 1;
      const isCorner = (x < 2 && y < 2) || (x > 4 && y < 2) || (x < 2 && y > 4);
      if (bit || isCorner) {
        rects += `<rect x="${x * 10 + 4}" y="${y * 10 + 4}" width="8" height="8" rx="1.5" fill="#050811"/>`;
      }
    }
  }
  return `<svg viewBox="0 0 78 78" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
}

export function loadSavedPasses() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveQuantumPass(passRecord) {
  const existing = loadSavedPasses();
  const updated = [passRecord, ...existing].slice(0, 12);
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }
  return updated;
}

export function deleteSavedPass(passId) {
  const updated = loadSavedPasses().filter((p) => p.id !== passId);
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }
  return updated;
}
