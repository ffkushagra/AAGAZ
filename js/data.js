/**
 * TelePort Express (2040) — Core Domain Data
 * Pure data module shared by UI and automated tests.
 */

export const HUBS = [
  {
    id: 'delhi',
    code: 'DEL',
    city: 'New Delhi',
    country: 'India',
    hubName: 'Connaught Place Flagship Hub',
    mood: 'default',
    moodLabel: 'SOLAR OBSIDIAN',
    accentColor: '#00f0ff',
    gradient: 'linear-gradient(135deg, #0b1a2f 0%, #16233b 55%, #3d1812 100%)',
    lat: 28.6139,
    lon: 77.209,
    baseFareInr: 18000,
    weather2040: '26°C • Filtered Sky',
    boothCount: '48 Active Booths',
    description: 'The birthplace of commercial teleportation. Step into Booth CP-01 beneath Connaught Place and materialize anywhere on Earth.',
    motif: 'arch'
  },
  {
    id: 'tokyo',
    code: 'TYO',
    city: 'Tokyo',
    country: 'Japan',
    hubName: 'Neo-Shibuya Skyport',
    mood: 'tokyo',
    moodLabel: 'CYBER NEON RAIN',
    accentColor: '#ff2e93',
    gradient: 'linear-gradient(135deg, #1b0736 0%, #3d0c4f 55%, #072947 100%)',
    lat: 35.6762,
    lon: 139.6503,
    baseFareInr: 42000,
    weather2040: '17°C • Hologram Mist',
    boothCount: '32 Skyport Pads',
    description: 'Arrive directly above Shibuya Crossing amidst neon rain curtains, acoustic-dampened plazas, and 24-hour ramen synth bars.',
    motif: 'tower'
  },
  {
    id: 'reykjavik',
    code: 'REK',
    city: 'Reykjavik',
    country: 'Iceland',
    hubName: 'Aurora Borealis Dome',
    mood: 'reykjavik',
    moodLabel: 'GLACIAL BIOLUME',
    accentColor: '#2ef2b1',
    gradient: 'linear-gradient(135deg, #04242b 0%, #0a4540 55%, #071b30 100%)',
    lat: 64.1466,
    lon: -21.9426,
    baseFareInr: 38500,
    weather2040: '-2°C • Emerald Aurora',
    boothCount: '18 Geothermal Pads',
    description: 'Step out of a warm geothermal glass dome directly beneath dancing green solar ribbons and steaming basalt lagoons.',
    motif: 'aurora'
  },
  {
    id: 'zermatt',
    code: 'ZMT',
    city: 'Zermatt',
    country: 'Swiss Alps',
    hubName: 'Matterhorn Cloud Spire',
    mood: 'zermatt',
    moodLabel: 'ALPINE GOLD',
    accentColor: '#ffd166',
    gradient: 'linear-gradient(135deg, #1a2234 0%, #2c3548 55%, #4a3414 100%)',
    lat: 46.0207,
    lon: 7.7491,
    baseFareInr: 35000,
    weather2040: '-5°C • Crisp Alpine Sun',
    boothCount: '14 Ridge Booths',
    description: 'Materialize at 3,800 meters inside a heated timber-titanium spire overlooking untouched powder slopes and golden peaks.',
    motif: 'peaks'
  },
  {
    id: 'cairo',
    code: 'CAI',
    city: 'Cairo',
    country: 'Egypt',
    hubName: 'New Giza Solar Oasis',
    mood: 'cairo',
    moodLabel: 'DESERT AMBER',
    accentColor: '#ff9f1c',
    gradient: 'linear-gradient(135deg, #2b1404 0%, #5c2808 55%, #1d1208 100%)',
    lat: 30.0444,
    lon: 31.2357,
    baseFareInr: 28000,
    weather2040: '29°C • Amber Dusk',
    boothCount: '22 Sandstone Pads',
    description: 'Exit a sandstone-cooled atrium just 900 meters from the Great Pyramids—timed with sunset shadows across the Giza plateau.',
    motif: 'pyramids'
  },
  {
    id: 'newyork',
    code: 'NYC',
    city: 'New York',
    country: 'USA',
    hubName: 'Manhattan Orbital Pier',
    mood: 'newyork',
    moodLabel: 'CHROME METROPOLIS',
    accentColor: '#3b82f6',
    gradient: 'linear-gradient(135deg, #06142e 0%, #0f2d5e 55%, #1b1f3b 100%)',
    lat: 40.7128,
    lon: -74.006,
    baseFareInr: 54000,
    weather2040: '14°C • Hudson Breeze',
    boothCount: '40 Pier Chambers',
    description: 'Step onto Pier 57 overlooking the Hudson skyline, synced with Manhattan micro-shuttle pods and Broadway sky-bridges.',
    motif: 'skyline'
  }
];

export const PROCESS_STAGES = {
  scan: {
    badge: 'PHASE 01 • 0.38 SECONDS',
    title: 'Cryo-Laser Sub-Atomic Scan',
    description:
      'As the Delhi booth doors seal, 4,096 femtosecond LIDAR arrays capture your exact quantum state—every cell, neural synapse, and carry-on item—encrypting 4.2 zettabytes into a zero-loss blueprint while verifying your consciousness signature.',
    specs: [
      { label: 'Resolution', val: '10⁻¹⁵ m (Femtoscale)' },
      { label: 'Buffer Safety', val: 'Dual-Checksums' },
      { label: 'Passenger Feel', val: 'Warm Mint Breeze' }
    ],
    callout:
      'No-Cloning Guarantee: Under the 2040 Heisenberg Protocol, your origin pattern dissolves simultaneously as transmission locks—there is only ever one you.'
  },
  transmit: {
    badge: 'PHASE 02 • 0.86 SECONDS',
    title: 'Entangled Fiber-Photonic Relay',
    description:
      'Your encrypted matter stream rides Bose-Einstein entangled photon corridors routed through subterranean superconducting cables and low-orbit quantum mirrors—bypassing air traffic, oceans, and jet lag.',
    specs: [
      { label: 'Carrier Speed', val: '0.994c Effective' },
      { label: 'Encryption', val: 'QKD-4096 Lock' },
      { label: 'Packet Loss', val: '0.000000%' }
    ],
    callout:
      'Zero-Interception Link: Any external tampering collapses the photon key instantly, triggering a 0.004ms rollback before departure occurs.'
  },
  rebuild: {
    badge: 'PHASE 03 • 0.58 SECONDS',
    title: 'Coherent Atom-by-Atom Materialization',
    description:
      'Inside the arrival hub—pre-warmed to your destination micro-climate—a synchronized matter-assembly field reconstructs your exact atomic lattice. The door chimes, mist clears, and you step out refreshed.',
    specs: [
      { label: 'Fidelity Lock', val: '99.999999%' },
      { label: 'Bio-Sync', val: 'Heartbeat Matched' },
      { label: 'Door Open', val: '< 2.4s Total' }
    ],
    callout:
      'Seamless Transition: Pressure, humidity, and gravity vectors match seamlessly so there is zero dizziness or motion sickness.'
  }
};

export const SCANNER_ITEMS = {
  laptop: {
    title: 'Quantum Laptop & Electronics',
    mass: '1.2 kg',
    status: 'cleared',
    verdict: 'CLEARED • POCKET CARRY',
    desc: 'Solid-state electronics, phones, and encrypted drives pass effortlessly. Solid-state memories are checksummed identically with zero data loss.'
  },
  coffee: {
    title: 'Hot Masala Chai Cup',
    mass: '0.35 kg',
    status: 'cleared',
    verdict: 'CLEARED • THERMAL LOCKED',
    desc: 'Liquids in sealed or open travel cups are stabilized at exact molecular velocity—your chai arrives in Tokyo at the same 72°C you poured in Delhi.'
  },
  pet: {
    title: 'Pet Cat (Milo, 4.1 kg)',
    mass: '4.1 kg',
    status: 'compressed',
    verdict: 'POD REQUIRED • BIO-COMFORT',
    desc: 'Living pets travel safely inside a glass Acoustic Comfort Carrier synced to your booth wave. Zero sedation needed, and treats await at arrival.'
  },
  pacemaker: {
    title: 'Neural / Cardiac Medical Implant',
    mass: '0.08 kg',
    status: 'cleared',
    verdict: 'CLEARED • BIO-PRIORITY',
    desc: 'Titanium and bio-ceramic medical devices are automatically flagged by the pre-scan and shielded under ISO-2040 Medical Priority Calibration.'
  },
  gold: {
    title: '50 kg Gold Bullion Suitcase',
    mass: '50.0 kg',
    status: 'compressed',
    verdict: 'CARGO CRATE • +ENERGY TARIFF',
    desc: 'Dense heavy metals require extra assembly wattage. Select the Quantum Cargo Crate option in booking to reserve dedicated power.'
  },
  fireworks: {
    title: 'Pressurized Lithium & Fireworks',
    mass: '2.4 kg',
    status: 'restricted',
    verdict: 'RESTRICTED • LEAVE AT HUB',
    desc: 'Unstable volatile propellants and pressurized reactive canisters cannot enter a cryo-scan field. Store them free in Delhi Hub Smart Lockers.'
  }
};

export const SAFETY_FAQS = [
  {
    q: 'Is teleportation actually safe? How does the Dual-Buffer guarantee work?',
    a: 'Yes. Since our 2040 commercial launch across 4.8 million passenger transits, TelePort Express holds a 100.000% zero-injury safety record. Before a single atom leaves Delhi, our Dual-Buffer Checksum verifies that the destination booth is clear, power reserves exceed 300%, and your quantum hash matches to 10⁻¹⁵ precision.'
  },
  {
    q: 'Does it make a clone and destroy the original me?',
    a: 'No—that is a 20th-century sci-fi myth. Under the Heisenberg No-Cloning Protocol, quantum state transfer is strictly one-to-one: your quantum wave function is transferred continuously rather than copied. Consciousness continuity remains unbroken—you literally blink in Delhi and open your eyes in your destination.'
  },
  {
    q: 'What if the power goes out or internet drops mid-teleport?',
    a: 'Every hub runs independent subterranean fusion-capacitor banks rated for 72 hours off-grid. If the relay link experiences even 0.01% jitter, the 0.004ms Fail-Safe Rollback aborts transmission and keeps you completely intact inside the origin Delhi booth.'
  },
  {
    q: 'Can I travel with family or carry luggage?',
    a: 'Absolutely. Groups of up to 6 travelers can book the same synchronized wave across adjacent booths so you step out together. Personal items up to 5 kg travel in your hands for free, while heavier bags go into our Matter-Compression Pods.'
  },
  {
    q: 'Will I feel dizzy or get jet lag?',
    a: 'Zero motion sickness—because you never accelerate physically! However, jumping from 11:00 AM Delhi to 10:30 PM New York can surprise your circadian clock, so our Business & VIP booths gently shift booth lighting to match your destination.'
  }
];

/**
 * Extended Global Coordinate Index for custom destination picking outside the 5 flagship hubs.
 * Also supports arbitrary lat/lon or live geocoding when online.
 */
export const GLOBAL_PLACES = [
  { name: 'London, UK', code: 'LON', lat: 51.5072, lon: -0.1276 },
  { name: 'Paris, France', code: 'PAR', lat: 48.8566, lon: 2.3522 },
  { name: 'Dubai, UAE', code: 'DXB', lat: 25.2048, lon: 55.2708 },
  { name: 'Singapore', code: 'SIN', lat: 1.3521, lon: 103.8198 },
  { name: 'Sydney, Australia', code: 'SYD', lat: -33.8688, lon: 151.2093 },
  { name: 'Seoul, South Korea', code: 'SEL', lat: 37.5665, lon: 126.978 },
  { name: 'Mumbai, India', code: 'BOM', lat: 19.076, lon: 72.8777 },
  { name: 'Bengaluru, India', code: 'BLR', lat: 12.9716, lon: 77.5946 },
  { name: 'Goa, India', code: 'GOI', lat: 15.2993, lon: 74.124 },
  { name: 'Leh, Ladakh', code: 'IXL', lat: 34.1526, lon: 77.5771 },
  { name: 'Bangkok, Thailand', code: 'BKK', lat: 13.7563, lon: 100.5018 },
  { name: 'Bali, Indonesia', code: 'DPS', lat: -8.3405, lon: 115.092 },
  { name: 'Rome, Italy', code: 'ROM', lat: 41.9028, lon: 12.4964 },
  { name: 'Istanbul, Turkey', code: 'IST', lat: 41.0082, lon: 28.9784 },
  { name: 'Zurich, Switzerland', code: 'ZRH', lat: 47.3769, lon: 8.5417 },
  { name: 'Santorini, Greece', code: 'JTR', lat: 36.3932, lon: 25.4615 },
  { name: 'Los Angeles, USA', code: 'LAX', lat: 34.0522, lon: -118.2437 },
  { name: 'San Francisco, USA', code: 'SFO', lat: 37.7749, lon: -122.4194 },
  { name: 'Toronto, Canada', code: 'YYZ', lat: 43.6532, lon: -79.3832 },
  { name: 'Rio de Janeiro, Brazil', code: 'RIO', lat: -22.9068, lon: -43.1729 },
  { name: 'Cape Town, South Africa', code: 'CPT', lat: -33.9249, lon: 18.4241 },
  { name: 'Nairobi, Kenya', code: 'NBO', lat: -1.2921, lon: 36.8219 },
  { name: 'Maldives (Malé)', code: 'MLE', lat: 4.1755, lon: 73.5093 },
  { name: 'Kyoto, Japan', code: 'KYO', lat: 35.0116, lon: 135.7681 },
  { name: 'Amsterdam, Netherlands', code: 'AMS', lat: 52.3676, lon: 4.9041 },
  { name: 'Barcelona, Spain', code: 'BCN', lat: 41.3874, lon: 2.1686 },
  { name: 'Berlin, Germany', code: 'BER', lat: 52.52, lon: 13.405 },
  { name: 'Kathmandu, Nepal', code: 'KTM', lat: 27.7172, lon: 85.324 }
];
