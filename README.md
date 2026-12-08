# TelePort Express — *Wherever You Go, Desire to Travel.*

**Event:** AAGAZ Code Canvas — Round 2 (Offline)  
**Theme:** TelePort Express — *The World's First Teleportation Booking Website (2040)*  
**Live GitHub Pages URL (once enabled in repo settings):** `https://ffkushagra.github.io/AAGAZ/`

---

## Project Highlights & 5 Required Sections (Zero Templates)
1. **01 Hero:** **TelePort Express** brand, *"Wherever You Go, Desire to Travel."* tagline, live Delhi Hub real-time clock & wave countdown, interactive drag-reactive **3D Quantum Totem** (`#hero-portal-canvas`), and optional offline Web Audio soundscape (`js/audio.js`).
2. **02 How Teleportation Works:** Interactive **Scan → Transmit → Rebuild** Quantum Transit Lab with clickable phase tabs and an automated Canvas 2D full-sequence simulation (`js/animations.js`).
3. **03 Destinations:** 5 global arrival hubs (**Tokyo**, **Reykjavik**, **Zermatt**, **Cairo**, **New York**) styled as 3D tilt-reactive collectible cards—each with its own visual gradient, motif, weather, fare, and **"Preview Mood"** full-page atmosphere switcher.
4. **04 Booking Experience + Google Maps Journey Selector:**
   - **Click-Anywhere Pin Globe** + **Search Any City/Coordinates** (`GLOBAL_PLACES` offline index + online OpenStreetMap Nominatim geocoding) + **Live Google Maps View** embed (`maps.google.com`) so travelers can teleport anywhere beyond the 5 flagship hubs.
   - Real-time Haversine distance, transit seconds, cabin classes (*Standard*, *Business*, *VIP*), carry-on compression pods, `-10%` Night Wave discount, and digital **Quantum Boarding Pass** with deterministic SVG verification matrix & `localStorage` pass history.
5. **05 Safety & FAQs:** Interactive **Dual-Buffer Fail-Safe** stress simulator (*"Simulate Mid-Transit Power Drop"*), interactive **Matter Clearance Scanner**, and expandable traveler FAQ accordion.

---

## Project Structure
```text
├── index.html             # Semantic 5-section application & modals (relative asset paths)
├── css/
│   └── styles.css         # Grail-inspired #000000 / #FFCDFF editorial design & mood themes
├── js/
│   ├── data.js            # Hubs, 28+ global places, stage telemetry, scanner items, FAQs
│   ├── audio.js           # Offline Web Audio API quantum synthesizer
│   ├── animations.js      # Ambient starlight, 3D Totem, Scan->Rebuild lab, World Pin Map
│   ├── booking.js         # Distance/fare engine, coordinate parser, QR SVG & pass storage
│   └── app.js             # UI state, Google Maps sync, validation & modals
├── tests/
│   └── booking.test.mjs   # Automated Node test suite (11 tests)
├── server.mjs             # Zero-dependency local static HTTP server
└── README.md
```

---

## Installation & Running Locally

No `npm install`, build step, or external packages are required—everything runs natively on vanilla HTML5, CSS3, ES6 Modules, and Node.js.

### Prerequisites
- Any modern browser (Chrome, Edge, Firefox, Safari)
- **Node.js v18+** (tested on Node v24) — *optional, only needed for the local static server & unit tests*

### 1. Clone the Repository
```bash
git clone https://github.com/ffkushagra/AAGAZ.git
cd AAGAZ
```

### 2. Run Locally (Choose Any Option)
- **Option A — Using included Node static server (Recommended):**
  ```bash
  node server.mjs
  ```
  Then open **http://127.0.0.1:4173** in your browser.
- **Option B — Using Python:**
  ```bash
  python -m http.server 4173
  ```
  Then open **http://localhost:4173** in your browser.
- **Option C — VS Code Live Server:**
  Right-click `index.html` and choose **Open with Live Server**. *(Note: ES6 `<script type="module">` requires serving over `http://` rather than `file://`.)*

### 3. Run Automated Tests
```bash
node --test tests/booking.test.mjs
```

---

## Running Live on GitHub (GitHub Pages)
Because `index.html` sits at the repository root and all scripts/styles use relative paths (`css/styles.css`, `js/app.js`), this project runs directly on GitHub Pages with zero build configuration:
1. Open **https://github.com/ffkushagra/AAGAZ/settings/pages**
2. Under **Build and deployment → Source**, choose **Deploy from a branch**
3. Set **Branch** to `main` and folder to `/ (root)`, then click **Save**
4. After ~30 seconds, your live website will be accessible at **https://ffkushagra.github.io/AAGAZ/**

---

## AI Usage & Workflow Explanation (For Judges)
- **Human Direction:** Designed the 2040 Delhi-to-World concept, all 5 required sections, the *Wherever You Go, Desire to Travel.* tagline, Grail-inspired black-and-lavender visual direction, and Google Maps arbitrary-destination workflow.
- **AI Assistance:** Iteratively generated semantic HTML structure, custom CSS mood themes, Canvas 2D/3D math (`js/animations.js`), pure fare/distance calculation helpers (`js/booking.js`), and Node unit tests (`tests/booking.test.mjs`).
- **Verification:** Verified with `node --test tests/booking.test.mjs` (11/11 passing) and `node --check` across all JavaScript modules.
