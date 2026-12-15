# TrueScale World Explorer

<div align="center">

![TrueScale World Explorer](https://img.shields.io/badge/TrueScale-World%20Explorer-2563EB?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=0F172A)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge)

**See countries at their true relative size — wherever you place them on the map.**

[Features](#-features) · [Quick start](#-quick-start) · [How to explore](#-how-to-explore) · [How it works](#-how-it-works) · [Contributing](#-contributing)

</div>

---

## 🌍 The idea

The Mercator projection makes countries near the poles look much larger than they really are. **TrueScale World Explorer** lets you compare countries interactively by dragging them across the map and dynamically correcting their size for latitude.

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Mercator distortion</strong><br/>
      Greenland appears much larger than Africa.
    </td>
    <td width="50%" align="center">
      <strong>TrueScale view</strong><br/>
      Move, compare, and see relative land area more clearly.
    </td>
  </tr>
</table>

---

## ✨ Features

<table>
  <tr>
    <td><strong>🗺️ Interactive map</strong><br/>Pan, zoom, and drag countries around the globe.</td>
    <td><strong>🔍 Country search</strong><br/>Find countries quickly with the searchable sidebar.</td>
  </tr>
  <tr>
    <td><strong>📐 True-size correction</strong><br/>Rescale geometries in real time as locations change.</td>
    <td><strong>🧩 Multi-country overlays</strong><br/>Compare several countries at once with adjustable opacity.</td>
  </tr>
  <tr>
    <td><strong>🌐 Map languages</strong><br/>Choose a map language and adapt the interface direction.</td>
    <td><strong>🌗 Light and dark modes</strong><br/>Switch themes for comfortable viewing.</td>
  </tr>
  <tr>
    <td><strong>📊 Country details</strong><br/>Explore population and area information from public data sources.</td>
    <td><strong>📤 Sharing and export</strong><br/>Share comparison URLs and export map screenshots.</td>
  </tr>
</table>

---

## 🚀 Quick start

<details open>
<summary><strong>Run locally</strong></summary>

Requires **Node.js 20+** and **npm**.

```bash
git clone https://github.com/randeeprai0/TrueScale-World-Explorer.git
cd TrueScale-World-Explorer
npm install
npm run dev
```

Open `http://localhost:3000`.

</details>

<details>
<summary><strong>Production build</strong></summary>

```bash
npm run build
npm run preview
```

The Vite production output is generated in `dist/`.

</details>

<details>
<summary><strong>Available scripts</strong></summary>

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server on port 3000 |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run the TypeScript type check |

</details>

---

## 🧭 How to explore

1. **Search** — Enter a country name in the sidebar.
2. **Select** — Click a country to add it to the active comparison.
3. **Drag** — Move the country across the map.
4. **Compare** — Add another country and adjust overlay opacity.
5. **Inspect** — Open the country information panel for population and area details.
6. **Share or export** — Copy the comparison URL or save a screenshot.

<details>
<summary><strong>⌨️ UI controls</strong></summary>

- Scroll or pinch to zoom.
- Drag the map background to pan.
- Use the sidebar to search, add, remove, and inspect countries.
- Use the theme control to switch between light and dark modes.
- Use the overlay controls to adjust comparison visibility.

</details>

---

## 🔬 How it works

The app starts with country geometries, then applies projection-aware scaling when a country moves across the map:

```mermaid
flowchart LR
    A[Country GeoJSON] --> B[Map coordinates]
    B --> C[Latitude-aware scaling]
    C --> D[Corrected geometry]
    D --> E[Interactive overlay]
```

- **d3-geo** supports map projections and geometry calculations.
- **Turf.js** performs spatial and area operations.
- **TopoJSON / GeoJSON** supply and organize country boundaries.
- **React Leaflet** renders the interactive map and controls.
- **Zustand** manages comparison and UI state.
- **Natural Earth** provides the base world geometry.
- **World Bank** and **FlagCDN** supply country metadata and flags.

> [!TIP]
> Compare countries of very different sizes — for example, Greenland and India — to see Mercator distortion and latitude-aware correction in action.

---

## 🧱 Project structure

```text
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
public/
└── india.geojson
```

---

## 🛠️ Tech stack

| Area | Technology |
| --- | --- |
| UI | React 19, TypeScript |
| Styling | Tailwind CSS |
| Map | React Leaflet, Leaflet |
| GIS | d3-geo, Turf.js, TopoJSON, GeoJSON |
| State | Zustand |
| Build | Vite |
| Export | html-to-image |

---

## ❓ FAQ

<details>
<summary><strong>Does this app use a backend?</strong></summary>

No. Country geometry and supported public metadata are loaded in the browser.

</details>

<details>
<summary><strong>Why does a country change size when it moves?</strong></summary>

The app recalculates geometry based on map position and latitude so the overlay better represents relative true size.

</details>

<details>
<summary><strong>Can I run this on a mobile device?</strong></summary>

Yes. The interface is responsive, and map gestures use touch-friendly pan, zoom, and pinch interactions.

</details>

---

## ❤️ Support the project

If TrueScale World Explorer helps you, the easiest ways to support it are to:

- ⭐ **Star** the repository
- 🐛 **Report** bugs or misleading visual behavior
- 💡 **Suggest** educational features or data improvements
- 🔀 **Open** a pull request

<p align="center">
  <a href="https://github.com/randeeprai0/TrueScale-World-Explorer">
    <img alt="Star TrueScale World Explorer" src="https://img.shields.io/github/stars/randeeprai0/TrueScale-World-Explorer?style=for-the-badge&logo=github&label=Star%20the%20project" />
  </a>
  <a href="https://github.com/randeeprai0">
    <img alt="Visit GitHub profile" src="https://img.shields.io/badge/GitHub-Follow-181717?style=for-the-badge&logo=github&logoColor=white" />
  </a>
  <a href="https://www.linkedin.com/in/randeep-kumar-rai-291614321">
    <img alt="Connect on LinkedIn" src="https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" />
  </a>
  <a href="https://www.instagram.com/editing_auraa?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==">
    <img alt="Follow on Instagram" src="https://img.shields.io/badge/Instagram-Follow-E4405F?style=for-the-badge&logo=instagram&logoColor=white" />
  </a>
</p>

---

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a focused feature branch.
3. Make and test your changes.
4. Run `npm run lint && npm run build`.
5. Open a pull request with screenshots or a short recording when UI behavior changes.

Please keep changes scoped and preserve the existing responsive and accessible interaction patterns.

---

## 📚 Data sources

- [World Atlas](https://github.com/topojson/world-atlas) — world country geometry
- [Natural Earth](https://www.naturalearthdata.com/) — geographic boundary data
- [World Bank Open Data](https://data.worldbank.org/) — population and surface area metadata
- [OpenStreetMap](https://www.openstreetmap.org/) — map attribution

---

## 📄 License

Released under the MIT License.
