import { create } from 'zustand';
import { Feature } from 'geojson';
import { getCentroid } from './utils/geo';

export interface CountryFeature extends Feature {
  properties: {
    name: string;
    iso_a3: string;
    [key: string]: any;
  };
}

export interface CountryInfo {
  population?: number;
  region?: string;
  subregion?: string;
  capital?: string[];
  area?: number;
  flag?: string;
}

export interface Layer {
  id: string;
  country: CountryFeature;
  initialCenter: [number, number];
  currentCenter: [number, number];
  color: string;
  opacity: number;
  info?: CountryInfo;
}

interface MapStore {
  countries: CountryFeature[];
  setCountries: (c: CountryFeature[]) => void;
  layers: Layer[];
  addLayerBase: (country: CountryFeature) => void;
  removeLayer: (id: string) => void;
  updateLayerCenter: (id: string, center: [number, number]) => void;
  updateLayerOpacity: (id: string, opacity: number) => void;
  updateLayerColor: (id: string, color: string) => void;
  clearLayers: () => void;
  activeLayerId: string | null;
  setActiveLayerId: (id: string | null) => void;
  draggingLayerId: string | null;
  setDraggingLayerId: (id: string | null) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  resetMap: () => void;
  projection: 'mercator' | 'equirectangular';
  setProjection: (p: 'mercator' | 'equirectangular') => void;
  showAbout: boolean;
  setShowAbout: (show: boolean) => void;
  showHowItWorks: boolean;
  setShowHowItWorks: (show: boolean) => void;
}

const colors = [
  '#f43f5e', // rose
  '#8b5cf6', // violet
  '#3b82f6', // blue
  '#0ea5e9', // sky
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ef4444', // red
];

export const useStore = create<MapStore>((set, get) => ({
  countries: [],
  setCountries: (c) => set({ countries: c }),
  layers: [],
  addLayerBase: async (country) => {
    const id = Math.random().toString(36).substring(7);
    const initialCenter = getCentroid(country);
    const layers = get().layers;
    const color = colors[layers.length % colors.length];
    
    set({
      layers: [...get().layers, {
        id,
        country,
        initialCenter,
        currentCenter: initialCenter,
        color,
        opacity: 0.6
      }],
      searchQuery: '' // clear search on add
    });

    try {
      const q = country.id || country.properties.iso_a3;
      let res;
      if (q) {
        let code = String(q).padStart(3, '0');
        res = await fetch(`https://restcountries.com/v3.1/alpha/${code}`);
      } else {
        res = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(country.properties.name)}?fullText=true`);
      }
      if (res.ok) {
        const data = await res.json();
        if (data && data[0]) {
          const info = {
            population: data[0].population,
            region: data[0].region,
            subregion: data[0].subregion,
            capital: data[0].capital,
            area: data[0].area,
            flag: data[0].flags?.svg || data[0].flags?.png,
          };
          set((state) => ({
            layers: state.layers.map(l => l.id === id ? { ...l, info } : l)
          }));
        }
      }
    } catch (e) {
      console.warn("Could not fetch country info");
    }
  },
  removeLayer: (id) => set((state) => ({ layers: state.layers.filter(l => l.id !== id) })),
  updateLayerCenter: (id, center) => set((state) => ({
    layers: state.layers.map(l => l.id === id ? { ...l, currentCenter: center } : l)
  })),
  updateLayerOpacity: (id, opacity) => set((state) => ({
    layers: state.layers.map(l => l.id === id ? { ...l, opacity } : l)
  })),
  updateLayerColor: (id, color) => set((state) => ({
    layers: state.layers.map(l => l.id === id ? { ...l, color } : l)
  })),
  clearLayers: () => set({ layers: [] }),
  activeLayerId: null,
  setActiveLayerId: (id) => set({ activeLayerId: id }),
  draggingLayerId: null,
  setDraggingLayerId: (id) => set({ draggingLayerId: id }),
  darkMode: false,
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
  searchQuery: '',
  setSearchQuery: (q) => set({ searchQuery: q }),
  resetMap: () => set({ layers: [], activeLayerId: null, searchQuery: '' }),
  projection: 'mercator',
  setProjection: (p) => set({ projection: p }),
  showAbout: false,
  setShowAbout: (show) => set({ showAbout: show }),
  showHowItWorks: false,
  setShowHowItWorks: (show) => set({ showHowItWorks: show }),
}));
