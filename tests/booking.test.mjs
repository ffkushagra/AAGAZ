import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  calculateHubDistanceKm,
  calculateQuote,
  resolveLocalPlace,
  formatInr,
  generateQuantumPassId,
  buildQuantumMatrixSvg
} from '../js/booking.js';
import { HUBS, PROCESS_STAGES, SCANNER_ITEMS, SAFETY_FAQS } from '../js/data.js';

test('HUBS contains Delhi and at least 3 distinct destinations', () => {
  const delhi = HUBS.find((h) => h.id === 'delhi');
  const others = HUBS.filter((h) => h.id !== 'delhi');
  assert.ok(delhi, 'Delhi hub must exist');
  assert.ok(others.length >= 3, 'At least 3 destinations required');

  const moods = new Set(others.map((h) => h.mood));
  assert.equal(moods.size, others.length, 'Each destination must have a unique mood');
});

test('PROCESS_STAGES covers Scan, Transmit, and Rebuild', () => {
  assert.ok(PROCESS_STAGES.scan);
  assert.ok(PROCESS_STAGES.transmit);
  assert.ok(PROCESS_STAGES.rebuild);
});

test('SAFETY_FAQS and SCANNER_ITEMS cover safety, failures, and carry-on rules', () => {
  assert.ok(SAFETY_FAQS.length >= 3);
  assert.ok(Object.keys(SCANNER_ITEMS).length >= 3);
});

test('calculateHubDistanceKm returns 0 for same hub and positive km for different hubs', () => {
  const delhi = HUBS.find((h) => h.id === 'delhi');
  const tokyo = HUBS.find((h) => h.id === 'tokyo');
  assert.equal(calculateHubDistanceKm(delhi, delhi), 0);
  const dist = calculateHubDistanceKm(delhi, tokyo);
  assert.ok(dist > 5500 && dist < 6200, `Unexpected DEL-TYO distance: ${dist}`);
});

test('calculateQuote rejects identical origin and destination', () => {
  const res = calculateQuote({ fromId: 'delhi', toId: 'delhi', passengers: 1 });
  assert.equal(res.valid, false);
  assert.match(res.error, /cannot be the same/i);
});

test('calculateQuote computes fare, transitSeconds, tax, and off-peak discount accurately', () => {
  const std = calculateQuote({
    fromId: 'delhi',
    toId: 'tokyo',
    passengers: 2,
    cabin: 'economy',
    luggage: 'cabin',
    wave: '08:00 IST — Morning Wave'
  });
  assert.equal(std.valid, true);
  assert.equal(std.paxCount, 2);
  assert.equal(std.luggageFare, 7000);
  assert.equal(std.discount, 0);
  assert.equal(std.tax, Math.round((std.baseFare + std.luggageFare) * 0.05));
  assert.equal(std.total, std.baseFare + std.luggageFare + std.tax);
  assert.ok(std.transitSeconds > 0.5 && std.transitSeconds < 3.0);

  const night = calculateQuote({
    fromId: 'delhi',
    toId: 'tokyo',
    passengers: 2,
    cabin: 'economy',
    luggage: 'cabin',
    wave: '21:15 IST — Night Entanglement'
  });
  assert.ok(night.discount > 0, 'Night wave should apply 10% off-peak discount');
  assert.ok(night.total < std.total, 'Night wave total must be lower than morning wave');
});

test('VIP cabin reduces transit time and increases fare vs Standard', () => {
  const std = calculateQuote({ fromId: 'delhi', toId: 'newyork', cabin: 'economy' });
  const vip = calculateQuote({ fromId: 'delhi', toId: 'newyork', cabin: 'vip' });
  assert.ok(vip.transitSeconds < std.transitSeconds);
  assert.ok(vip.total > std.total);
});

test('formatInr, generateQuantumPassId, and buildQuantumMatrixSvg work as expected', () => {
  assert.equal(formatInr(44100), '₹44,100');
  assert.match(generateQuantumPassId(), /^QTX-2040-[A-Z2-9]{4}$/);
  const svg = buildQuantumMatrixSvg('QTX-2040-TEST');
  assert.ok(svg.startsWith('<svg') && svg.includes('<rect'));
});

test('resolveLocalPlace resolves places outside the 5 hubs and raw coordinates', () => {
  const paris = resolveLocalPlace('Paris');
  assert.ok(paris);
  assert.equal(paris.id, 'custom');
  assert.equal(paris.code, 'PAR');

  const coords = resolveLocalPlace('48.8566, 2.3522');
  assert.ok(coords);
  assert.equal(coords.id, 'custom');
  assert.equal(coords.code, 'MAP');
  assert.ok(Math.abs(coords.lat - 48.8566) < 0.001);
});

test('calculateQuote supports custom Google Maps destination coordinates', () => {
  const paris = resolveLocalPlace('Paris');
  const quote = calculateQuote({
    fromId: 'delhi',
    customTo: paris,
    passengers: 2,
    cabin: 'business'
  });
  assert.equal(quote.valid, true);
  assert.ok(quote.distanceKm > 6300 && quote.distanceKm < 6900);
  assert.ok(quote.transitSeconds > 0.5 && quote.transitSeconds < 2.5);
  assert.ok(quote.total > 0);
});

test('all DOM element IDs referenced in JS exist in index.html', () => {
  const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
  const jsFiles = ['js/app.js', 'js/animations.js'];
  const missing = [];

  for (const file of jsFiles) {
    const src = fs.readFileSync(path.resolve(file), 'utf8');
    const matches = src.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g);
    for (const m of matches) {
      const id = m[1];
      if (!html.includes(`id="${id}"`)) {
        missing.push(`${file}: #${id}`);
      }
    }
  }

  assert.deepEqual(missing, [], `Missing DOM IDs in index.html: ${missing.join(', ')}`);
});
