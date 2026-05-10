# True Size Country Comparison Map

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
* Mapbox GL JS / D3.js
* Zustand

## GIS & Mapping

* d3-geo
* Turf.js
* TopoJSON
* GeoJSON

## Optional Backend

* Node.js
* Express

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
│
├── components/
│   ├── Map/
│   ├── Sidebar/
│   ├── CountryLayer/
│   ├── Controls/
│   └── InfoPanel/
│
├── hooks/
├── store/
├── utils/
├── data/
├── services/
├── styles/
└── App.tsx
```

---

# Installation

## Clone Repository

```bash
git clone https://github.com/your-username/true-size-map.git
cd true-size-map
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

# Environment Variables

Create a `.env` file:

```env
VITE_MAPBOX_TOKEN=your_mapbox_token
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
* Mapbox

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

# Inspiration

Inspired by:

[The True Size Of...](https://thetruesize.com/?utm_source=chatgpt.com)

---

# Author

Your Name
GitHub: [https://github.com/your-username](https://github.com/your-username)
