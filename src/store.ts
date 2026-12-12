import { create } from 'zustand';
import { Feature } from 'geojson';
import { getCentroid } from './utils/geo';

export const mapLanguages = [
  { value: 'af', label: 'Afrikaans' },
  { value: 'sq', label: 'Albanian' },
  { value: 'am', label: 'Amharic' },
  { value: 'ar', label: 'Arabic' },
  { value: 'hy', label: 'Armenian' },
  { value: 'az', label: 'Azerbaijani' },
  { value: 'eu', label: 'Basque' },
  { value: 'be', label: 'Belarusian' },
  { value: 'bn', label: 'Bengali' },
  { value: 'bs', label: 'Bosnian' },
  { value: 'bg', label: 'Bulgarian' },
  { value: 'my', label: 'Burmese' },
  { value: 'ca', label: 'Catalan' },
  { value: 'zh-CN', label: 'Chinese (Simplified)' },
  { value: 'zh-TW', label: 'Chinese (Traditional)' },
  { value: 'hr', label: 'Croatian' },
  { value: 'cs', label: 'Czech' },
  { value: 'da', label: 'Danish' },
  { value: 'nl', label: 'Dutch' },
  { value: 'en', label: 'English' },
  { value: 'et', label: 'Estonian' },
  { value: 'fil', label: 'Filipino' },
  { value: 'fi', label: 'Finnish' },
  { value: 'fr', label: 'French' },
  { value: 'gl', label: 'Galician' },
  { value: 'ka', label: 'Georgian' },
  { value: 'de', label: 'German' },
  { value: 'el', label: 'Greek' },
  { value: 'gu', label: 'Gujarati' },
  { value: 'iw', label: 'Hebrew' },
  { value: 'hi', label: 'Hindi' },
  { value: 'hu', label: 'Hungarian' },
  { value: 'is', label: 'Icelandic' },
  { value: 'id', label: 'Indonesian' },
  { value: 'it', label: 'Italian' },
  { value: 'ja', label: 'Japanese' },
  { value: 'kn', label: 'Kannada' },
  { value: 'kk', label: 'Kazakh' },
  { value: 'km', label: 'Khmer' },
  { value: 'ko', label: 'Korean' },
  { value: 'ky', label: 'Kyrgyz' },
  { value: 'lo', label: 'Lao' },
  { value: 'lv', label: 'Latvian' },
  { value: 'lt', label: 'Lithuanian' },
  { value: 'mk', label: 'Macedonian' },
  { value: 'ms', label: 'Malay' },
  { value: 'ml', label: 'Malayalam' },
  { value: 'mr', label: 'Marathi' },
  { value: 'mn', label: 'Mongolian' },
  { value: 'ne', label: 'Nepali' },
  { value: 'no', label: 'Norwegian' },
  { value: 'fa', label: 'Persian' },
  { value: 'pl', label: 'Polish' },
  { value: 'pt', label: 'Portuguese' },
  { value: 'pa', label: 'Punjabi' },
  { value: 'ro', label: 'Romanian' },
  { value: 'ru', label: 'Russian' },
  { value: 'sr', label: 'Serbian' },
  { value: 'sk', label: 'Slovak' },
  { value: 'sl', label: 'Slovenian' },
  { value: 'es', label: 'Spanish' },
  { value: 'sw', label: 'Swahili' },
  { value: 'sv', label: 'Swedish' },
  { value: 'ta', label: 'Tamil' },
  { value: 'te', label: 'Telugu' },
  { value: 'th', label: 'Thai' },
  { value: 'tr', label: 'Turkish' },
  { value: 'uk', label: 'Ukrainian' },
  { value: 'ur', label: 'Urdu' },
  { value: 'uz', label: 'Uzbek' },
  { value: 'vi', label: 'Vietnamese' },
] as const;

export type MapLanguage = (typeof mapLanguages)[number]['value'];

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
  mapLanguage: MapLanguage;
  setMapLanguage: (language: MapLanguage) => void;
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

let worldBankCountriesPromise: Promise<any[]> | null = null;

async function resolveWorldBankCode(country: CountryFeature): Promise<string | null> {
  const existingCode = String(country.properties.iso_a3 || '').toUpperCase();
  if (/^[A-Z]{3}$/.test(existingCode)) return existingCode;

  if (!worldBankCountriesPromise) {
    worldBankCountriesPromise = fetch('https://api.worldbank.org/v2/country?format=json&per_page=400')
      .then((response) => response.ok ? response.json() : [])
      .then((data) => Array.isArray(data) ? data[1] || [] : [])
      .catch(() => []);
  }

  const countries = await worldBankCountriesPromise;
  const name = country.properties.name.toLowerCase();
  const match = countries.find((item: any) => {
    const worldBankName = String(item.name || '').toLowerCase();
    return worldBankName === name || worldBankName.startsWith(`${name},`) || name.startsWith(worldBankName);
  });

  return match?.id || null;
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
      const code = await resolveWorldBankCode(country);
      if (!code) return;

      const [countryResponse, populationResponse, areaResponse] = await Promise.all([
        fetch(`https://api.worldbank.org/v2/country/${encodeURIComponent(code)}?format=json`),
        fetch(`https://api.worldbank.org/v2/country/${encodeURIComponent(code)}/indicator/SP.POP.TOTL?format=json&per_page=1`),
        fetch(`https://api.worldbank.org/v2/country/${encodeURIComponent(code)}/indicator/AG.SRF.TOTL.K2?format=json&per_page=5`),
      ]);

      if (!countryResponse.ok || !populationResponse.ok || !areaResponse.ok) return;

      const [countryData, populationData, areaData] = await Promise.all([
        countryResponse.json(),
        populationResponse.json(),
        areaResponse.json(),
      ]);

      const countryDetails = Array.isArray(countryData) ? countryData[1]?.[0] : undefined;
      const populationRecord = Array.isArray(populationData) ? populationData[1]?.find((item: any) => item.value != null) : undefined;
      const areaRecord = Array.isArray(areaData) ? areaData[1]?.find((item: any) => item.value != null) : undefined;

      if (!countryDetails) return;

      const iso2 = countryDetails.iso2Code;
      const info = {
        population: populationRecord?.value,
        region: countryDetails.region?.value,
        subregion: undefined,
        capital: countryDetails.capitalCity ? [countryDetails.capitalCity] : undefined,
        area: areaRecord?.value,
        flag: iso2 ? `https://flagcdn.com/w80/${String(iso2).toLowerCase()}.png` : undefined,
      };

      set((state) => ({
        layers: state.layers.map(l => l.id === id ? { ...l, info } : l)
      }));
    } catch {
      // Country data is optional; the geometry and comparison controls remain usable.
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
  mapLanguage: 'en',
  setMapLanguage: (language) => set({ mapLanguage: language }),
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
