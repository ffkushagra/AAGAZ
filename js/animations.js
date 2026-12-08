/**
 * TelePort Express (2040) — Grail-Inspired Interactive 3D & 2D Canvas Engines
 * 1. Ambient Starlight & Quantum Particle Field
 * 2. Hero 3D Interactive Quantum Totem (Mouse-drag & hover reactive icosahedron)
 * 3. How Teleportation Works: Scan -> Transmit -> Rebuild visualizer
 */

export function initAmbientCanvas() {
  const canvas = document.getElementById('quantum-bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const mouse = { x: width / 2, y: height / 2 };
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = Array.from({ length: 48 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.28,
    vy: (Math.random() - 0.5) * 0.28,
    r: Math.random() * 1.6 + 0.6
  }));

  function frame() {
    ctx.clearRect(0, 0, width, height);
    const accent =
      getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim() ||
      '#ffcdff';

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      const dxm = mouse.x - p.x;
      const dym = mouse.y - p.y;
      const distMouse = Math.hypot(dxm, dym);
      if (distMouse < 150) {
        p.x -= dxm * 0.003;
        p.y -= dym * 0.003;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.38;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < 115) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = accent;
          ctx.globalAlpha = (1 - dist / 115) * 0.1;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  frame();
}

/**
 * Interactive 3D Rotating Quantum Totem (Grail-style WebGL-feel in zero-dependency Canvas 3D)
 */
export function initHeroPortal() {
  const canvas = document.getElementById('hero-portal-canvas');
  if (!canvas) return { triggerPulse: () => {} };
  const ctx = canvas.getContext('2d');

  // Golden ratio icosahedron vertices & edges
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
  ].map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return [x / len, y / len, z / len];
  });

  const edges = [];
  for (let i = 0; i < rawVerts.length; i++) {
    for (let j = i + 1; j < rawVerts.length; j++) {
      const d = Math.hypot(
        rawVerts[i][0] - rawVerts[j][0],
        rawVerts[i][1] - rawVerts[j][1],
        rawVerts[i][2] - rawVerts[j][2]
      );
      if (d < 1.15) edges.push([i, j]);
    }
  }

  let rotX = 0.4;
  let rotY = 0.6;
  let velX = 0.004;
  let velY = 0.008;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let pulseStrength = 0;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });

  window.addEventListener('pointerup', () => {
    dragging = false;
  });

  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    velY = dx * 0.006;
    velX = dy * 0.006;
    rotY += dx * 0.01;
    rotX += dy * 0.01;
  });

  function project([x, y, z], w, h, scale) {
    // Rotate X
    const cy = Math.cos(rotX), sy = Math.sin(rotX);
    const y1 = y * cy - z * sy;
    const z1 = y * sy + z * cy;
    // Rotate Y
    const cx = Math.cos(rotY), sx = Math.sin(rotY);
    const x2 = x * cx + z1 * sx;
    const z2 = -x * sx + z1 * cx;

    const perspective = 3.2 / (3.2 - z2);
    return {
      x: w / 2 + x2 * scale * perspective,
      y: h / 2 + y1 * scale * perspective,
      z: z2
    };
  }

  function render() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (!dragging) {
      rotX += velX;
      rotY += velY;
      velX *= 0.96;
      velY = velY * 0.96 + 0.007 * 0.04;
    }

    const accent =
      getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim() ||
      '#ffcdff';
    const secondary =
      getComputedStyle(document.documentElement).getPropertyValue('--accent-secondary').trim() ||
      '#c084fc';

    // Core Aura
    const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 145 + pulseStrength * 45);
    grad.addColorStop(0, accent);
    grad.addColorStop(0.4, 'rgba(255, 60, 172, 0.28)');
    grad.addColorStop(0.75, 'rgba(139, 92, 246, 0.14)');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.62 + pulseStrength * 0.35;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 160, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 3D Projected Totem
    const scale = 88 + pulseStrength * 18;
    const pts = rawVerts.map((v) => project(v, w, h, scale));

    edges.forEach(([i, j]) => {
      const a = pts[i];
      const b = pts[j];
      const depthAlpha = Math.max(0.24, Math.min(0.98, (a.z + b.z + 2.2) * 0.34));
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = depthAlpha > 0.6 ? accent : secondary;
      ctx.globalAlpha = depthAlpha;
      ctx.lineWidth = depthAlpha > 0.6 ? 2.1 : 1.25;
      ctx.stroke();
    });

    pts.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.z > 0 ? 3.5 : 2.1, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = Math.max(0.3, (p.z + 1.4) * 0.48);
      ctx.fill();
    });

    // Dual Chromatic Orbital Rings
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(rotY * 0.4);
    ctx.beginPath();
    ctx.ellipse(0, 0, 130, 42, 0.35, 0, Math.PI * 2);
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.48;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.rotate(-rotY * 0.8);
    ctx.beginPath();
    ctx.ellipse(0, 0, 118, 36, -0.45, 0, Math.PI * 2);
    ctx.strokeStyle = secondary;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    if (pulseStrength > 0.02) {
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, (1 - pulseStrength) * 160 + 25, 0, Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.2;
      ctx.globalAlpha = pulseStrength;
      ctx.stroke();
      pulseStrength *= 0.93;
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(render);
  }

  render();

  return {
    triggerPulse: () => {
      pulseStrength = 1;
      velY += 0.04;
    }
  };
}

/**
 * 02 How Teleportation Works — Scan -> Transmit -> Rebuild Interactive Visualizer
 */
export function createProcessVisualizer({ onStageAutoChange, onSimComplete }) {
  const canvas = document.getElementById('process-canvas');
  if (!canvas) {
    return { setStage: () => {}, playSequence: () => {} };
  }
  const ctx = canvas.getContext('2d');

  let currentStage = 'scan';
  let simPlaying = false;
  let simElapsed = 0;
  let tick = 0;

  const hudStateEl = document.getElementById('sim-hud-state');
  const hudTimerEl = document.getElementById('sim-hud-timer');
  const progressEl = document.getElementById('sim-progress-fill');

  function drawTravelerSilhouette(x, y, alpha, scanProgress = 1, color = '#ffcdff') {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.2;

    ctx.beginPath();
    ctx.arc(0, -48, 12, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(0, 14);
    ctx.moveTo(-20, -18);
    ctx.lineTo(0, -28);
    ctx.lineTo(20, -18);
    ctx.moveTo(-14, 52);
    ctx.lineTo(0, 14);
    ctx.lineTo(14, 52);
    ctx.stroke();

    const nodes = [
      [0, -48], [0, -26], [-18, -18], [18, -18], [0, 14], [-12, 50], [12, 50]
    ];
    nodes.forEach(([nx, ny], idx) => {
      if (idx / nodes.length <= scanProgress) {
        ctx.beginPath();
        ctx.arc(nx, ny, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    ctx.restore();
  }

  function drawBooth(x, y, label, accent) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.roundRect(-48, -82, 96, 162, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(-38, 66, 76, 5);
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, 0, 100);
    ctx.restore();
  }

  function drawFrame() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const accent =
      getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim() ||
      '#ffcdff';
    const secondary =
      getComputedStyle(document.documentElement).getPropertyValue('--accent-secondary').trim() ||
      '#c084fc';

    tick += 0.035;

    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += 40) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    const leftX = 125;
    const rightX = w - 125;
    const boothY = h / 2 - 4;

    drawBooth(leftX, boothY, 'DELHI BOOTH CP-01', accent);
    drawBooth(rightX, boothY, 'ARRIVAL HUB PAD', secondary);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(leftX + 52, boothY - 25);
    ctx.quadraticCurveTo(w / 2, 42, rightX - 52, boothY - 25);
    ctx.strokeStyle =
      currentStage === 'transmit' ? accent : 'rgba(255, 255, 255, 0.16)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = currentStage === 'transmit' ? 2.5 : 1.5;
    ctx.stroke();
    ctx.restore();

    if (currentStage === 'scan') {
      const scanWave = (Math.sin(tick * 1.8) + 1) / 2;
      const scanY = boothY - 68 + scanWave * 130;

      drawTravelerSilhouette(leftX, boothY, 0.95, 1, accent);

      ctx.save();
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 3;
      ctx.shadowBlur = 14;
      ctx.shadowColor = secondary;
      ctx.beginPath();
      ctx.moveTo(leftX - 42, scanY);
      ctx.lineTo(leftX + 42, scanY);
      ctx.stroke();
      ctx.restore();

      if (hudStateEl) hudStateEl.textContent = 'STAGE: 01 // CRYO-LASER QUANTUM SCAN';
      if (progressEl && !simPlaying) progressEl.style.width = '33.3%';
    } else if (currentStage === 'transmit') {
      drawTravelerSilhouette(leftX, boothY, 0.25, 0.4, accent);

      for (let i = 0; i < 9; i++) {
        const t = (tick * 0.45 + i * 0.11) % 1;
        const p0 = { x: leftX + 52, y: boothY - 25 };
        const p1 = { x: w / 2, y: 42 };
        const p2 = { x: rightX - 52, y: boothY - 25 };

        const px = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
        const py = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;

        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? accent : secondary;
        ctx.fill();
      }

      if (hudStateEl) hudStateEl.textContent = 'STAGE: 02 // ENTANGLED PHOTON RELAY';
      if (progressEl && !simPlaying) progressEl.style.width = '66.6%';
    } else if (currentStage === 'rebuild') {
      const matWave = (Math.sin(tick * 1.6) + 1) / 2;
      drawTravelerSilhouette(rightX, boothY, 0.4 + matWave * 0.6, 0.4 + matWave * 0.6, secondary);

      ctx.save();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(rightX, boothY + 60 - matWave * 115, 36, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (hudStateEl) hudStateEl.textContent = 'STAGE: 03 // COHERENT RECONSTRUCTION';
      if (progressEl && !simPlaying) progressEl.style.width = '100%';
    }

    if (simPlaying) {
      simElapsed += 0.016;
      const pct = Math.min(100, (simElapsed / 4.5) * 100);
      if (progressEl) progressEl.style.width = `${pct}%`;
      if (hudTimerEl) hudTimerEl.textContent = `ELAPSED: ${(simElapsed * 0.4).toFixed(2)}s`;

      if (simElapsed < 1.5 && currentStage !== 'scan') {
        currentStage = 'scan';
        onStageAutoChange?.('scan');
      } else if (simElapsed >= 1.5 && simElapsed < 3.0 && currentStage !== 'transmit') {
        currentStage = 'transmit';
        onStageAutoChange?.('transmit');
      } else if (simElapsed >= 3.0 && currentStage !== 'rebuild') {
        currentStage = 'rebuild';
        onStageAutoChange?.('rebuild');
      }

      if (simElapsed >= 4.5) {
        simPlaying = false;
        onSimComplete?.();
      }
    }

    requestAnimationFrame(drawFrame);
  }

  drawFrame();

  return {
    setStage: (stage) => {
      simPlaying = false;
      currentStage = stage;
      if (hudTimerEl) hudTimerEl.textContent = 'ELAPSED: LIVE PREVIEW';
    },
    playSequence: () => {
      simElapsed = 0;
      currentStage = 'scan';
      simPlaying = true;
      onStageAutoChange?.('scan');
    }
  };
}

/**
 * Interactive Global Map Canvas for clicking anywhere on Earth to pick a custom destination.
 */
export function initWorldMapCanvas({ hubs, onPickCoords }) {
  const canvas = document.getElementById('world-map-canvas');
  if (!canvas) return { setRoute: () => {} };
  const ctx = canvas.getContext('2d');

  let fromCoord = hubs[0];
  let toCoord = null;
  let pulse = 0;

  // Simplified continent landmass polygons [lon, lat] for clean dark cartography
  const LANDMASSES = [
    // North America
    [[-168,65],[-140,70],[-95,70],[-60,55],[-70,42],[-82,25],[-95,18],[-84,9],[-78,9],[-92,15],[-115,32],[-125,49],[-150,60]],
    // South America
    [[-78,9],[-62,11],[-35,-6],[-42,-23],[-54,-34],[-68,-54],[-74,-45],[-71,-18],[-81,-5]],
    // Europe
    [[-9,37],[-9,43],[0,51],[10,55],[24,65],[40,67],[58,62],[45,45],[28,41],[16,38],[4,43]],
    // Africa
    [[-17,15],[-5,35],[12,37],[32,31],[44,12],[51,11],[40,-10],[28,-33],[18,-34],[12,-15],[8,4],[-8,5]],
    // Asia
    [[35,38],[58,62],[95,73],[140,70],[170,65],[155,52],[135,35],[122,30],[108,15],[100,2],[80,8],[68,24],[52,26],[35,31]],
    // Australia
    [[114,-22],[130,-12],[143,-11],[153,-26],[147,-38],[135,-35],[115,-34]]
  ];

  function toXY(lon, lat, w, h) {
    const x = ((lon + 180) / 360) * w;
    const y = ((90 - lat) / 180) * h;
    return [x, y];
  }

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const lon = Number((px * 360 - 180).toFixed(4));
    const lat = Number((90 - py * 180).toFixed(4));
    onPickCoords?.(lat, lon);
  });

  function draw() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const accent =
      getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim() ||
      '#ffcdff';
    const secondary =
      getComputedStyle(document.documentElement).getPropertyValue('--accent-secondary').trim() ||
      '#c084fc';

    pulse += 0.05;

    // Lat/Lon Graticule
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let lon = -150; lon <= 150; lon += 30) {
      const [gx] = toXY(lon, 0, w, h);
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      const [, gy] = toXY(0, lat, w, h);
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    // Continents
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    LANDMASSES.forEach((poly) => {
      ctx.beginPath();
      poly.forEach(([lon, lat], idx) => {
        const [x, y] = toXY(lon, lat, w, h);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Flagship Hub Dots
    hubs.forEach((hub) => {
      const [hx, hy] = toXY(hub.lon, hub.lat, w, h);
      ctx.beginPath();
      ctx.arc(hx, hy, 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fill();
    });

    // Origin Marker
    if (fromCoord) {
      const [fx, fy] = toXY(fromCoord.lon, fromCoord.lat, w, h);
      ctx.beginPath();
      ctx.arc(fx, fy, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#4ade80';
      ctx.fill();
    }

    // Active Destination Pin + Arc
    if (fromCoord && toCoord) {
      const [fx, fy] = toXY(fromCoord.lon, fromCoord.lat, w, h);
      const [tx, ty] = toXY(toCoord.lon, toCoord.lat, w, h);
      const midX = (fx + tx) / 2;
      const midY = Math.min(fy, ty) - Math.min(85, Math.abs(tx - fx) * 0.28 + 24);

      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.quadraticCurveTo(midX, midY, tx, ty);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving Photon Dot
      const t = (pulse * 0.32) % 1;
      const px = (1 - t) * (1 - t) * fx + 2 * (1 - t) * t * midX + t * t * tx;
      const py = (1 - t) * (1 - t) * fy + 2 * (1 - t) * t * midY + t * t * ty;
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      // Pulsing Destination Ring
      const rRing = 6 + (Math.sin(pulse * 2) + 1) * 4;
      ctx.beginPath();
      ctx.arc(tx, ty, rRing, 0, Math.PI * 2);
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(tx, ty, 5, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
    }

    requestAnimationFrame(draw);
  }

  draw();

  return {
    setRoute: (from, to) => {
      fromCoord = from;
      toCoord = to;
    }
  };
}
