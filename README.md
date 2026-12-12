# TrueScale World Explorer

An interactive geographic visualization web app that lets users drag and compare countries on a world map while preserving their actual relative size across different latitudes. The project demonstrates Mercator projection distortion correction using real-time GIS scaling and country overlays.

---

# Features

* Interactive world map
* Search and select countries
* Drag countries across the globe
* Real-time true-size scaling correction
* Multi-country comparison overlays
* Zoom and pan support
* Country information panel
* Opacity controls for overlays
* Dark/Light mode
* Responsive UI for desktop and mobile
* Shareable comparison URLs
* Screenshot/export support

---

# Tech Stack

## Frontend

* React
* TypeScript
* Tailwind CSS
* React Leaflet
* Zustand

## GIS & Mapping

* d3-geo
* Turf.js
* TopoJSON
* GeoJSON

## Backend

No backend is required. Country data is loaded from public data sources in the browser.

---

# How It Works

Most world maps use the Mercator projection, which heavily distorts the size of countries near the poles. This project dynamically rescales country geometries as they are dragged across the map to preserve their true relative area.

Example:

* Greenland appears much larger than Africa on Mercator maps.
* This app visually corrects that distortion in real time.

---

# Project Structure

```bash
src/
├── components/
│   ├── AboutModal.tsx
│   ├── HowItWorksModal.tsx
│   ├── Map.tsx
│   ├── Sidebar.tsx
│   └── Tooltip.tsx
├── lib/
├── utils/
├── App.tsx
├── index.css
├── main.tsx
└── store.ts
```

---

# Installation

## Clone Repository

```bash
git clone https://github.com/randeeprai0/TrueScale-World-Explorer.git
cd TrueScale-World-Explorer
```

## Install Dependencies

```bash
npm install
```

## Start Development Server

```bash
npm run dev
```

---

# Scripts

```bash
npm run dev        # Start development server
npm run build      # Build production app
npm run preview    # Preview production build
npm run lint       # Run ESLint
```

---

# Data Sources

* Natural Earth Dataset
* GeoJSON Country Boundaries
* OpenStreetMap

---

# Core GIS Libraries

## d3-geo

Used for:

* Mercator projection calculations
* Dynamic geometry scaling
* Projection correction

## Turf.js

Used for:

* Geometry transformations
* Area calculations
* Spatial operations

---

# Key Functionalities

## Country Dragging

Users can drag countries across the map and see how projected size changes relative to latitude.

## Projection Correction

Country geometry is dynamically reprojected to preserve real-world area.

## Overlay Comparison

Multiple countries can be layered with adjustable transparency.

---

# Future Improvements

* 3D globe mode
* Historical country boundaries
* Population density overlays
* Animated projection transitions
* Educational comparison mode
* Satellite map support

---

# Performance Optimizations

* Lazy-loaded GeoJSON
* Memoized projection calculations
* Vector rendering
* Efficient drag handling
* Optimized re-renders

---

# Support the Creator

If TrueScale World Explorer is useful to you, support its creator by starring the project or connecting on social media:

<p align="center">
  <a href="https://github.com/randeeprai0/TrueScale-World-Explorer">
    <img alt="Star TrueScale World Explorer on GitHub" src="https://img.shields.io/github/stars/randeeprai0/TrueScale-World-Explorer?style=for-the-badge&logo=github&label=Star%20the%20project" />
  </a>
  <a href="https://github.com/randeeprai0">
    <img alt="Visit GitHub profile" src="https://img.shields.io/badge/GitHub-Visit%20profile-181717?style=for-the-badge&logo=github" />
  </a>
  <a href="https://www.linkedin.com/in/randeep-kumar-rai-291614321">
    <img alt="Connect on LinkedIn" src="https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" />
  </a>
  <a href="https://www.instagram.com/editing_auraa?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==">
    <img alt="Follow on Instagram" src="https://img.shields.io/badge/Instagram-Follow-E4405F?style=for-the-badge&logo=instagram&logoColor=white" />
  </a>
</p>

---

# Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Open a pull request

---

# License

MIT License

---
