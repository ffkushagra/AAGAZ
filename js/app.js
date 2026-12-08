/**
 * TelePort Express (2040) — Main Application Controller
 */

import { HUBS, GLOBAL_PLACES, PROCESS_STAGES, SCANNER_ITEMS, SAFETY_FAQS } from './data.js';
import { quantumAudio } from './audio.js';
import {
  initAmbientCanvas,
  initHeroPortal,
  createProcessVisualizer,
  initWorldMapCanvas
} from './animations.js';
import {
  calculateQuote,
  resolveLocalPlace,
  formatInr,
  generateQuantumPassId,
  buildQuantumMatrixSvg,
  loadSavedPasses,
  saveQuantumPass,
  deleteSavedPass
} from './booking.js';

document.addEventListener('DOMContentLoaded', () => {
  initAmbientCanvas();
  const heroPortal = initHeroPortal();

  // ---- Grail-Inspired Scroll-Driven Reveal Animations ----
  const revealTargets = document.querySelectorAll('.reveal-up');
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealTargets.forEach((el) => revealObs.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  // ---- Header Mobile Menu & Sound Toggle ----
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mainNav = document.getElementById('main-nav');
  mobileMenuBtn?.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  mainNav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  const soundBtn = document.getElementById('sound-toggle-btn');
  soundBtn?.addEventListener('click', () => {
    const on = quantumAudio.toggle();
    soundBtn.setAttribute('aria-pressed', String(on));
    const label = soundBtn.querySelector('.btn-label-sm');
    if (label) label.textContent = on ? 'Audio: On' : 'Audio: Off';
  });

  // ---- Real-Time Clock & Wave Sync ----
  const localTimeEl = document.getElementById('live-local-time');
  const waveEl = document.getElementById('next-wave-countdown');
  function updateClockTelemetry() {
    const now = new Date();
    if (localTimeEl) {
      localTimeEl.textContent = now.toLocaleTimeString('en-GB', { hour12: false });
    }
    if (waveEl) {
      const secsLeft = 60 - now.getSeconds();
      waveEl.textContent = `00:${String(secsLeft === 60 ? 0 : secsLeft).padStart(2, '0')}`;
    }
  }
  updateClockTelemetry();
  setInterval(updateClockTelemetry, 1000);

  // ---- 01 Hero Portal Interactions ----
  const pulseBtn = document.getElementById('hero-test-pulse-btn');
  const phaseLabel = document.getElementById('hero-phase-label');
  const quickDestSelect = document.getElementById('hero-quick-dest');
  const heroRouteChip = document.getElementById('hero-portal-route');
  const heroLockBtn = document.getElementById('hero-jump-book-btn');

  pulseBtn?.addEventListener('click', () => {
    heroPortal.triggerPulse();
    quantumAudio.playPortalSweep();
    if (phaseLabel) {
      phaseLabel.textContent = 'QUANTUM LOCK TESTED • OK';
      setTimeout(() => {
        phaseLabel.textContent = 'ENTANGLED STANDBY';
      }, 1800);
    }
  });

  quickDestSelect?.addEventListener('change', () => {
    const targetHub = HUBS.find((h) => h.id === quickDestSelect.value);
    if (targetHub && heroRouteChip) {
      heroRouteChip.textContent = `DEL → ${targetHub.code}`;
    }
    heroPortal.triggerPulse();
    quantumAudio.playChime(600, 0.12);
  });

  heroLockBtn?.addEventListener('click', () => {
    const destId = quickDestSelect?.value || 'tokyo';
    selectDestinationAndScroll(destId);
  });

  // ---- 02 How Teleportation Works (Scan -> Transmit -> Rebuild) ----
  const stageTabs = document.querySelectorAll('.stage-tab');
  const stageBadge = document.getElementById('stage-badge');
  const stageTitle = document.getElementById('stage-title');
  const stageDesc = document.getElementById('stage-description');
  const stageSpecs = document.getElementById('stage-specs-grid');
  const stageCallout = document.querySelector('.stage-callout');
  const runSimBtn = document.getElementById('run-process-sim-btn');

  function updateStageDetails(stageKey) {
    const info = PROCESS_STAGES[stageKey];
    if (!info) return;

    stageTabs.forEach((btn) => {
      const active = btn.dataset.stage === stageKey;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (stageBadge) stageBadge.textContent = info.badge;
    if (stageTitle) stageTitle.textContent = info.title;
    if (stageDesc) stageDesc.textContent = info.description;
    if (stageSpecs) {
      stageSpecs.innerHTML = info.specs
        .map(
          (s) =>
            `<div class="spec-box"><span class="spec-label">${s.label}</span><span class="spec-val mono">${s.val}</span></div>`
        )
        .join('');
    }
    if (stageCallout) stageCallout.textContent = info.callout;
  }

  const processViz = createProcessVisualizer({
    onStageAutoChange: (stageKey) => {
      updateStageDetails(stageKey);
      quantumAudio.playChime(stageKey === 'scan' ? 440 : stageKey === 'transmit' ? 660 : 880, 0.14);
    },
    onSimComplete: () => {
      if (runSimBtn) {
        runSimBtn.disabled = false;
        runSimBtn.innerHTML = '<span class="play-icon">&#9654;</span> Replay 3-Stage Simulation';
      }
      quantumAudio.playConfirmChord();
    }
  });

  stageTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const stage = tab.dataset.stage;
      updateStageDetails(stage);
      processViz.setStage(stage);
      quantumAudio.playChime(520, 0.1);
    });
  });

  runSimBtn?.addEventListener('click', () => {
    runSimBtn.disabled = true;
    runSimBtn.textContent = 'Simulation Running...';
    processViz.playSequence();
  });

  // ---- 03 Destinations (Distinct Styles, Moods & Travel Details) ----
  const destinationsGrid = document.getElementById('destinations-grid');
  const resetMoodBtn = document.getElementById('reset-mood-btn');

  function getMotifSvg(motif) {
    switch (motif) {
      case 'tower':
        return '<svg class="dest-banner-svg" viewBox="0 0 120 100" fill="none" stroke="#fff" stroke-width="2"><path d="M60 10L45 90M60 10L75 90M40 55H80M35 75H85M20 90H100"/></svg>';
      case 'aurora':
        return '<svg class="dest-banner-svg" viewBox="0 0 120 100" fill="none" stroke="#fff" stroke-width="2"><path d="M10 65Q40 15 70 50T115 25M15 80Q45 35 75 65T115 45"/></svg>';
      case 'peaks':
        return '<svg class="dest-banner-svg" viewBox="0 0 120 100" fill="none" stroke="#fff" stroke-width="2"><path d="M10 90L45 25L70 65L90 35L115 90Z"/></svg>';
      case 'pyramids':
        return '<svg class="dest-banner-svg" viewBox="0 0 120 100" fill="none" stroke="#fff" stroke-width="2"><path d="M10 90L48 25L86 90ZM65 90L92 45L118 90Z"/></svg>';
      case 'skyline':
        return '<svg class="dest-banner-svg" viewBox="0 0 120 100" fill="none" stroke="#fff" stroke-width="2"><path d="M15 90V45H35V90M42 90V20H64V90M70 90V35H95V90"/></svg>';
      default:
        return '<svg class="dest-banner-svg" viewBox="0 0 120 100" fill="none" stroke="#fff" stroke-width="2"><circle cx="60" cy="50" r="32"/><circle cx="60" cy="50" r="16"/></svg>';
    }
  }

  function setPageMood(mood) {
    document.documentElement.setAttribute('data-theme-mood', mood || 'default');
    document.querySelectorAll('.dest-btn-mood').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mood === mood);
    });
  }

  resetMoodBtn?.addEventListener('click', () => {
    setPageMood('default');
    quantumAudio.playChime(400, 0.1);
  });

  function renderDestinations() {
    if (!destinationsGrid) return;
    const displayHubs = HUBS.filter((h) => h.id !== 'delhi');

    destinationsGrid.innerHTML = displayHubs
      .map((hub) => {
        const quoteFromDelhi = calculateQuote({ fromId: 'delhi', toId: hub.id, passengers: 1 });
        return `
          <article class="dest-card" style="--card-accent: ${hub.accentColor}; --card-gradient: ${hub.gradient};">
            <div class="dest-visual-banner">
              ${getMotifSvg(hub.motif)}
              <div class="dest-top-tags">
                <span class="dest-mood-pill">${hub.moodLabel}</span>
                <span class="dest-time-pill">${quoteFromDelhi.transitSeconds}s from DEL</span>
              </div>
              <div class="dest-banner-title">
                <h3>${hub.city}, ${hub.country}</h3>
                <span>${hub.hubName}</span>
              </div>
            </div>
            <div class="dest-body">
              <p class="dest-desc">${hub.description}</p>
              <div class="dest-meta-grid">
                <div><span>2040 Local Mood</span><strong>${hub.weather2040}</strong></div>
                <div><span>Arrival Capacity</span><strong>${hub.boothCount}</strong></div>
                <div><span>Distance</span><strong class="mono">${quoteFromDelhi.distanceKm.toLocaleString('en-IN')} km</strong></div>
                <div><span>Fare from Delhi</span><strong class="mono">${formatInr(quoteFromDelhi.total)}</strong></div>
              </div>
              <div class="dest-actions">
                <button type="button" class="dest-btn-mood" data-mood="${hub.mood}">Preview Mood</button>
                <button type="button" class="dest-btn-book" data-dest="${hub.id}">Teleport Here &rarr;</button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    destinationsGrid.querySelectorAll('.dest-btn-mood').forEach((btn) => {
      btn.addEventListener('click', () => {
        setPageMood(btn.dataset.mood);
        quantumAudio.playPortalSweep();
      });
    });

    destinationsGrid.querySelectorAll('.dest-btn-book').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectDestinationAndScroll(btn.dataset.dest);
      });
    });

    // 3D Tactile Collectible Card Tilt + Holographic Foil Spotlight
    destinationsGrid.querySelectorAll('.dest-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 7;
        const ry = (px - 0.5) * 9;
        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  renderDestinations();

  // ---- 04 Interactive Booking Experience ----
  const fromSelect = document.getElementById('book-from');
  const toSelect = document.getElementById('book-to');
  const swapBtn = document.getElementById('swap-route-btn');
  const dateInput = document.getElementById('book-date');
  const waveSelect = document.getElementById('book-wave');
  const luggageSelect = document.getElementById('book-luggage');
  const paxInput = document.getElementById('book-passengers');
  const paxDisplay = document.getElementById('pax-display');
  const paxMinus = document.getElementById('pax-minus');
  const paxPlus = document.getElementById('pax-plus');
  const cabinCards = document.querySelectorAll('.cabin-card');
  const bookingForm = document.getElementById('booking-form');
  const routeErrorMsg = document.getElementById('route-error-msg');
  const formErrorBanner = document.getElementById('form-error-banner');
  const confirmBtn = document.getElementById('confirm-booking-btn');

  // Populate Hub Dropdowns & Google Maps Journey Selector
  let customDestination = null;

  const placesDatalist = document.getElementById('global-places-list');
  if (placesDatalist) {
    const allChoices = [
      ...HUBS.map((h) => `${h.city}, ${h.country}`),
      ...GLOBAL_PLACES.map((p) => p.name)
    ];
    placesDatalist.innerHTML = allChoices.map((n) => `<option value="${n}"></option>`).join('');
  }

  function populateRouteSelects() {
    if (!fromSelect || !toSelect) return;
    const prevFrom = fromSelect.value || 'delhi';
    const prevTo = toSelect.value || '';

    const hubOpts = HUBS.map(
      (h) => `<option value="${h.id}">${h.city} (${h.code}) — ${h.hubName}</option>`
    ).join('');

    fromSelect.innerHTML = hubOpts;
    fromSelect.value = prevFrom;

    let toHtml = '<option value="">— Select hub or pick anywhere on Google Maps —</option>' + hubOpts;
    if (customDestination) {
      toHtml += `<option value="custom">Custom Pin: ${customDestination.city} (${customDestination.lat.toFixed(2)}°, ${customDestination.lon.toFixed(2)}°)</option>`;
    }
    toSelect.innerHTML = toHtml;
    toSelect.value = customDestination && prevTo === 'custom' ? 'custom' : prevTo;
  }

  populateRouteSelects();

  // Default Date picker to today's real date (no hardcoded dummy date)
  if (dateInput) {
    const todayIso = new Date().toISOString().split('T')[0];
    dateInput.min = todayIso;
    dateInput.value = '';
  }

  // Google Maps UI Elements & Mode Toggle
  const mapSearchInput = document.getElementById('map-search-input');
  const mapSearchBtn = document.getElementById('map-search-btn');
  const tabPinMap = document.getElementById('tab-pin-map');
  const tabLiveGmaps = document.getElementById('tab-live-gmaps');
  const pinMapPane = document.getElementById('pin-map-pane');
  const liveGmapsPane = document.getElementById('live-gmaps-pane');
  const gmapsIframe = document.getElementById('gmaps-iframe');
  const gmapsExtLink = document.getElementById('gmaps-ext-link');
  const mapPickedReadout = document.getElementById('map-picked-readout');

  function syncGoogleMapsView(targetObj) {
    if (!targetObj) return;
    const q = `${targetObj.lat},${targetObj.lon}`;
    if (gmapsIframe) {
      gmapsIframe.src = `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=10&output=embed`;
    }
    if (gmapsExtLink) {
      gmapsExtLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
    }
    if (mapPickedReadout) {
      mapPickedReadout.textContent = `Selected: ${targetObj.city} (${targetObj.lat.toFixed(3)}°, ${targetObj.lon.toFixed(3)}°)`;
    }
  }

  const worldMap = initWorldMapCanvas({
    hubs: HUBS,
    onPickCoords: (lat, lon) => {
      customDestination = {
        id: 'custom',
        code: 'MAP',
        city: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
        hubName: 'Custom Google Maps Drop-Point',
        lat,
        lon,
        baseFareInr: 32000
      };
      populateRouteSelects();
      toSelect.value = 'custom';
      syncGoogleMapsView(customDestination);
      refreshBookingSummary();
      quantumAudio.playChime(680, 0.12);
    }
  });

  tabPinMap?.addEventListener('click', () => {
    tabPinMap.classList.add('active');
    tabLiveGmaps?.classList.remove('active');
    tabPinMap.setAttribute('aria-selected', 'true');
    tabLiveGmaps?.setAttribute('aria-selected', 'false');
    if (pinMapPane) pinMapPane.hidden = false;
    if (liveGmapsPane) liveGmapsPane.hidden = true;
  });

  tabLiveGmaps?.addEventListener('click', () => {
    tabLiveGmaps.classList.add('active');
    tabPinMap?.classList.remove('active');
    tabLiveGmaps.setAttribute('aria-selected', 'true');
    tabPinMap?.setAttribute('aria-selected', 'false');
    if (pinMapPane) pinMapPane.hidden = true;
    if (liveGmapsPane) liveGmapsPane.hidden = false;

    const activeTarget =
      toSelect.value === 'custom'
        ? customDestination
        : HUBS.find((h) => h.id === toSelect.value) || HUBS[0];
    syncGoogleMapsView(activeTarget);
  });

  async function handleMapSearch() {
    const query = mapSearchInput?.value.trim();
    if (!query) return;

    let found = resolveLocalPlace(query);

    // If not in offline gazetteer & user is online, query OpenStreetMap Nominatim geocoder
    if (!found && typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        mapSearchBtn.disabled = true;
        mapSearchBtn.textContent = 'Locating...';
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`
        );
        const json = await res.json();
        if (Array.isArray(json) && json.length > 0) {
          const hit = json[0];
          const shortName = hit.display_name.split(',').slice(0, 2).join(', ');
          found = {
            id: 'custom',
            code: shortName.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'MAP',
            city: shortName,
            hubName: 'Custom Global Coordinate',
            lat: Number(hit.lat),
            lon: Number(hit.lon),
            baseFareInr: 32000
          };
        }
      } catch {
        // Fallback handled below
      } finally {
        mapSearchBtn.disabled = false;
        mapSearchBtn.textContent = 'Locate';
      }
    }

    if (!found) {
      if (mapPickedReadout) {
        mapPickedReadout.textContent = `Could not resolve "${query}" offline — try clicking directly on the map or enter "lat, lon".`;
      }
      return;
    }

    if (found.id !== 'custom') {
      customDestination = null;
      populateRouteSelects();
      toSelect.value = found.id;
      setPageMood(found.mood);
    } else {
      customDestination = found;
      populateRouteSelects();
      toSelect.value = 'custom';
    }
    syncGoogleMapsView(found);
    refreshBookingSummary();
    quantumAudio.playPortalSweep();
  }

  mapSearchBtn?.addEventListener('click', handleMapSearch);
  mapSearchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleMapSearch();
    }
  });

  function getSelectedCabin() {
    const checked = document.querySelector('input[name="cabin"]:checked');
    return checked ? checked.value : 'economy';
  }

  function resetSummaryEmpty(fromHub) {
    document.getElementById('sum-from-code').textContent = fromHub ? fromHub.code : 'DEL';
    document.getElementById('sum-from-name').textContent = fromHub ? fromHub.city : 'New Delhi';
    document.getElementById('sum-to-code').textContent = '—';
    document.getElementById('sum-to-name').textContent = 'Select Destination';
    document.getElementById('sum-transit-time').textContent = '— sec';
    document.getElementById('sum-distance').textContent = '— km';
    document.getElementById('sum-datetime').textContent = dateInput?.value || 'Select date';
    document.getElementById('sum-base-fare').textContent = '—';
    document.getElementById('sum-luggage-fare').textContent = '—';
    document.getElementById('sum-tax-fare').textContent = '—';
    document.getElementById('sum-total-price').textContent = '—';
    document.getElementById('sum-discount-row').hidden = true;
    document.getElementById('sum-eco-note').textContent =
      'Pick any global hub or drop a Google Maps pin to calculate time & CO₂ savings.';
  }

  function refreshBookingSummary() {
    const fromHub = HUBS.find((h) => h.id === fromSelect.value);
    const isCustomTo = toSelect.value === 'custom' && customDestination;

    if (!toSelect.value) {
      if (routeErrorMsg) routeErrorMsg.hidden = true;
      if (confirmBtn) confirmBtn.disabled = false;
      resetSummaryEmpty(fromHub);
      worldMap.setRoute(fromHub, null);
      return null;
    }

    const quote = calculateQuote({
      fromId: fromSelect.value,
      toId: isCustomTo ? undefined : toSelect.value,
      customTo: isCustomTo ? customDestination : null,
      passengers: Number(paxInput.value),
      cabin: getSelectedCabin(),
      luggage: luggageSelect.value,
      wave: waveSelect.value
    });

    if (!quote.valid) {
      if (routeErrorMsg) {
        routeErrorMsg.textContent = quote.error;
        routeErrorMsg.hidden = false;
      }
      if (confirmBtn) confirmBtn.disabled = true;
      worldMap.setRoute(fromHub, null);
      return null;
    }

    if (routeErrorMsg) routeErrorMsg.hidden = true;
    if (confirmBtn) confirmBtn.disabled = false;

    worldMap.setRoute(quote.fromHub, quote.toHub);
    syncGoogleMapsView(quote.toHub);

    document.getElementById('sum-from-code').textContent = quote.fromHub.code;
    document.getElementById('sum-from-name').textContent = quote.fromHub.city;
    document.getElementById('sum-to-code').textContent = quote.toHub.code;
    document.getElementById('sum-to-name').textContent = quote.toHub.city;
    document.getElementById('sum-transit-time').textContent = `${quote.transitSeconds} sec`;
    document.getElementById('sum-distance').textContent = `${quote.distanceKm.toLocaleString('en-IN')} km`;

    const shortWave = waveSelect.value.split('—')[0].trim();
    document.getElementById('sum-datetime').textContent =
      `${dateInput.value || 'Select date'} • ${shortWave}`;
    document.getElementById('sum-pax-class').textContent = `${quote.paxCount} × ${quote.cabinLabel}`;
    document.getElementById('sum-base-fare').textContent = formatInr(quote.baseFare);
    document.getElementById('sum-luggage-fare').textContent = formatInr(quote.luggageFare);

    const discRow = document.getElementById('sum-discount-row');
    if (quote.discount > 0) {
      discRow.hidden = false;
      document.getElementById('sum-discount-amt').textContent = `-${formatInr(quote.discount)}`;
    } else {
      discRow.hidden = true;
    }

    document.getElementById('sum-tax-fare').textContent = formatInr(quote.tax);
    document.getElementById('sum-total-price').textContent = formatInr(quote.total);
    document.getElementById('sum-eco-note').innerHTML =
      `Saves <strong>${quote.jetTimeLabel}</strong> and <strong>${quote.co2SavedKg.toLocaleString('en-IN')} kg CO₂</strong> compared to a conventional flight.`;

    return quote;
  }

  function selectDestinationAndScroll(destId) {
    if (toSelect) {
      customDestination = null;
      populateRouteSelects();
      toSelect.value = destId;
      if (fromSelect.value === destId) {
        fromSelect.value = destId === 'delhi' ? 'tokyo' : 'delhi';
      }
      const targetHub = HUBS.find((h) => h.id === destId);
      if (targetHub) setPageMood(targetHub.mood);
      refreshBookingSummary();
    }
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
    quantumAudio.playChime(640, 0.14);
  }

  swapBtn?.addEventListener('click', () => {
    if (toSelect.value === 'custom') return;
    const prevFrom = fromSelect.value;
    if (toSelect.value) {
      fromSelect.value = toSelect.value;
      toSelect.value = prevFrom;
    }
    refreshBookingSummary();
    quantumAudio.playChime(500, 0.1);
  });

  [fromSelect, toSelect, dateInput, waveSelect, luggageSelect].forEach((el) => {
    el?.addEventListener('change', refreshBookingSummary);
  });

  paxMinus?.addEventListener('click', () => {
    const val = Math.max(1, Number(paxInput.value) - 1);
    paxInput.value = String(val);
    paxDisplay.textContent = String(val);
    refreshBookingSummary();
  });

  paxPlus?.addEventListener('click', () => {
    const val = Math.min(6, Number(paxInput.value) + 1);
    paxInput.value = String(val);
    paxDisplay.textContent = String(val);
    refreshBookingSummary();
  });

  cabinCards.forEach((card) => {
    card.addEventListener('click', () => {
      cabinCards.forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
      refreshBookingSummary();
      quantumAudio.playChime(580, 0.1);
    });
  });

  refreshBookingSummary();

  // ---- Booking Submission & Quantum Pass Modal ----
  const confirmModal = document.getElementById('confirmation-modal');
  const modalSequence = document.getElementById('modal-sequence');
  const boardingPassWrap = document.getElementById('boarding-pass-wrap');
  const closeConfirmModalBtn = document.getElementById('close-confirm-modal');
  const donePassBtn = document.getElementById('done-pass-btn');
  const printPassBtn = document.getElementById('print-pass-btn');

  function populatePassModal(passRecord) {
    document.getElementById('pass-route-heading').textContent =
      `${passRecord.fromCity.toUpperCase()} (${passRecord.fromCode}) → ${passRecord.toCity.toUpperCase()} (${passRecord.toCode})`;
    document.getElementById('pass-id-code').textContent = passRecord.id;
    document.getElementById('pass-traveler').textContent = passRecord.travelerName;
    document.getElementById('pass-date').textContent = passRecord.date;
    document.getElementById('pass-wave').textContent = `${passRecord.waveShort} • Booth ${passRecord.boothGate}`;
    document.getElementById('pass-duration').textContent = `${passRecord.transitSeconds} sec`;
    document.getElementById('pass-class').textContent = `${passRecord.paxCount} × ${passRecord.cabinLabel}`;
    document.getElementById('pass-total').textContent = formatInr(passRecord.total);
    document.getElementById('pass-qr-box').innerHTML = buildQuantumMatrixSvg(passRecord.id + passRecord.travelerName);
  }

  bookingForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const quote = refreshBookingSummary();
    if (!quote) {
      formErrorBanner.textContent = 'Please select an arrival hub or drop a destination pin on the Google Maps selector.';
      formErrorBanner.hidden = false;
      return;
    }

    if (!dateInput.value) {
      formErrorBanner.textContent = 'Please select your departure date.';
      formErrorBanner.hidden = false;
      return;
    }

    const nameInput = document.getElementById('book-name');
    const emailInput = document.getElementById('book-email');
    const travelerName = nameInput.value.trim();
    const travelerEmail = emailInput.value.trim();

    if (!travelerName || !travelerEmail || !travelerEmail.includes('@')) {
      formErrorBanner.textContent = 'Please enter a valid traveler name and Bio-ID email to lock your Quantum Pass.';
      formErrorBanner.hidden = false;
      return;
    }
    formErrorBanner.hidden = true;

    const passRecord = {
      id: generateQuantumPassId(),
      travelerName,
      travelerEmail,
      fromCity: quote.fromHub.city,
      fromCode: quote.fromHub.code,
      toCity: quote.toHub.city,
      toCode: quote.toHub.code,
      date: dateInput.value,
      waveShort: waveSelect.value.split('—')[0].trim(),
      boothGate: `${quote.fromHub.code}-0${Math.floor(Math.random() * 8) + 1}`,
      transitSeconds: quote.transitSeconds,
      paxCount: quote.paxCount,
      cabinLabel: quote.cabinLabel,
      total: quote.total
    };

    saveQuantumPass(passRecord);
    updatePassesBadge();

    confirmModal.hidden = false;
    modalSequence.hidden = false;
    boardingPassWrap.hidden = true;
    quantumAudio.playPortalSweep();

    setTimeout(() => {
      modalSequence.hidden = true;
      boardingPassWrap.hidden = false;
      populatePassModal(passRecord);
      quantumAudio.playConfirmChord();
    }, 1150);
  });

  function closeConfirmModal() {
    confirmModal.hidden = true;
  }

  closeConfirmModalBtn?.addEventListener('click', closeConfirmModal);
  donePassBtn?.addEventListener('click', closeConfirmModal);
  printPassBtn?.addEventListener('click', () => window.print());

  // ---- Saved Passes Drawer ----
  const myPassesBtn = document.getElementById('my-passes-btn');
  const passesModal = document.getElementById('passes-modal');
  const closePassesModalBtn = document.getElementById('close-passes-modal');
  const passCountBadge = document.getElementById('pass-count-badge');
  const savedPassesList = document.getElementById('saved-passes-list');

  function updatePassesBadge() {
    const passes = loadSavedPasses();
    if (passCountBadge) passCountBadge.textContent = String(passes.length);
  }

  function renderSavedPasses() {
    const passes = loadSavedPasses();
    if (!savedPassesList) return;
    if (passes.length === 0) {
      savedPassesList.innerHTML = '<p style="color: var(--text-secondary);">No Quantum Passes booked yet. Lock your first trip below!</p>';
      return;
    }

    savedPassesList.innerHTML = passes
      .map(
        (p) => `
      <div class="saved-pass-item">
        <div>
          <strong class="mono" style="color: var(--accent-primary);">${p.id}</strong>
          <div><strong>${p.fromCity} (${p.fromCode}) &rarr; ${p.toCity} (${p.toCode})</strong></div>
          <small style="color: var(--text-secondary);">${p.travelerName} &bull; ${p.date} &bull; ${formatInr(p.total)}</small>
        </div>
        <div style="display:flex; gap:0.5rem;">
          <button type="button" class="btn-primary-sm view-pass-btn" data-id="${p.id}">Open Pass</button>
          <button type="button" class="btn-ghost-sm del-pass-btn" data-id="${p.id}">Cancel</button>
        </div>
      </div>
    `
      )
      .join('');

    savedPassesList.querySelectorAll('.view-pass-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = loadSavedPasses().find((x) => x.id === btn.dataset.id);
        if (found) {
          passesModal.hidden = true;
          confirmModal.hidden = false;
          modalSequence.hidden = true;
          boardingPassWrap.hidden = false;
          populatePassModal(found);
        }
      });
    });

    savedPassesList.querySelectorAll('.del-pass-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        deleteSavedPass(btn.dataset.id);
        updatePassesBadge();
        renderSavedPasses();
      });
    });
  }

  myPassesBtn?.addEventListener('click', () => {
    renderSavedPasses();
    passesModal.hidden = false;
  });

  closePassesModalBtn?.addEventListener('click', () => {
    passesModal.hidden = true;
  });

  updatePassesBadge();

  // ---- 05 Safety Fail-Safe Simulator ----
  const anomalyBtn = document.getElementById('trigger-anomaly-btn');
  const fsStatusText = document.getElementById('failsafe-status-text');
  const fsBufferA = document.getElementById('fs-buffer-a');
  const fsBufferB = document.getElementById('fs-buffer-b');
  const fsLog = document.getElementById('failsafe-log');

  anomalyBtn?.addEventListener('click', () => {
    anomalyBtn.disabled = true;
    fsStatusText.textContent = 'ANOMALY DETECTED • ROLLBACK IN 0.004ms';
    fsStatusText.className = 'mono status-alert';
    fsBufferB.style.width = '38%';
    fsBufferB.classList.add('warn');
    fsLog.innerHTML = '&gt; Solar flare jitter detected on Tokyo link.<br>&gt; Origin Buffer A frozen at 100% — traveler never left Delhi!';
    quantumAudio.playChime(280, 0.2, 'sawtooth');

    setTimeout(() => {
      fsStatusText.textContent = 'RECOVERED • TRAVELER SAFE IN DELHI BOOTH';
      fsStatusText.className = 'mono status-ok';
      fsBufferB.style.width = '100%';
      fsBufferB.classList.remove('warn');
      fsLog.innerHTML = '&gt; Backup fusion bank engaged. Link re-verified.<br>&gt; Zero data loss. Ready for clean re-launch.';
      anomalyBtn.disabled = false;
      quantumAudio.playChime(620, 0.16);
    }, 2200);
  });

  // ---- 05 Carry-On Matter Clearance Scanner ----
  const scanChips = document.querySelectorAll('.scan-chip');
  const scanVerdictPill = document.getElementById('scan-verdict-pill');
  const scanItemMass = document.getElementById('scan-item-mass');
  const scanItemTitle = document.getElementById('scan-item-title');
  const scanItemDesc = document.getElementById('scan-item-desc');

  scanChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const info = SCANNER_ITEMS[chip.dataset.item];
      if (!info) return;

      scanChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');

      scanVerdictPill.textContent = info.verdict;
      scanVerdictPill.className = `verdict-pill ${info.status}`;
      scanItemMass.textContent = `Mass: ${info.mass}`;
      scanItemTitle.textContent = info.title;
      scanItemDesc.textContent = info.desc;
      quantumAudio.playChime(info.status === 'restricted' ? 240 : 540, 0.12);
    });
  });

  // ---- 05 Safety FAQ Accordion ----
  const faqList = document.getElementById('faq-list');
  if (faqList) {
    faqList.innerHTML = SAFETY_FAQS.map(
      (item, idx) => `
      <div class="faq-item ${idx === 0 ? 'open' : ''}">
        <button type="button" class="faq-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}">
          <span>${item.q}</span>
          <span class="faq-icon">+</span>
        </button>
        <div class="faq-answer" ${idx === 0 ? '' : 'hidden'}>
          ${item.a}
        </div>
      </div>
    `
    ).join('');

    faqList.querySelectorAll('.faq-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const parent = btn.closest('.faq-item');
        const answer = parent.querySelector('.faq-answer');
        const isOpen = parent.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(isOpen));
        answer.hidden = !isOpen;
        quantumAudio.playChime(460, 0.08);
      });
    });
  }

  // ---- Judges AI Brief Modal ----
  const aiBriefBtn = document.getElementById('open-ai-brief-btn');
  const aiBriefModal = document.getElementById('ai-brief-modal');
  const closeAiBriefBtn = document.getElementById('close-ai-brief-modal');

  aiBriefBtn?.addEventListener('click', () => {
    aiBriefModal.hidden = false;
  });
  closeAiBriefBtn?.addEventListener('click', () => {
    aiBriefModal.hidden = true;
  });

  // Close any modal on backdrop click or Escape
  [confirmModal, passesModal, aiBriefModal].forEach((modal) => {
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) modal.hidden = true;
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      [confirmModal, passesModal, aiBriefModal].forEach((m) => {
        if (m) m.hidden = true;
      });
    }
  });
});
