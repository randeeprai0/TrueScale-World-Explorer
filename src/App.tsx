/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import * as topojson from 'topojson-client';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { useStore, CountryFeature } from './store';
import { Map } from './components/Map';
import { Sidebar } from './components/Sidebar';
import { Tooltip } from './components/Tooltip';
import { getUiLocale } from './i18n';
import 'leaflet/dist/leaflet.css';

export default function App() {
  const setCountries = useStore((state) => state.setCountries);
  const mapLanguage = useStore((state) => state.mapLanguage);
  const uiLocale = getUiLocale(mapLanguage);

  useEffect(() => {
    async function loadData() {
      try {
        const [response, indiaResponse] = await Promise.all([
          fetch('https://unpkg.com/world-atlas@2.0.2/countries-50m.json'),
          fetch('/india.geojson')
        ]);
        const topology = await response.json();
        const indiaGeojson = await indiaResponse.json();
        
        // Convert TopoJSON to GeoJSON
        const geojson = topojson.feature(topology, topology.objects.countries) as unknown as GeoJSON.FeatureCollection;
        
        // Filter out invalid features and map to CountryFeature
        const countries = geojson.features.filter(f => f.properties && f.properties.name) as CountryFeature[];

        // Replace India's geometry with accurate India boundary
        const indiaIdx = countries.findIndex(c => c.properties.name === 'India');
        if (indiaIdx >= 0 && indiaGeojson.features?.[0]?.geometry) {
          countries[indiaIdx].geometry = indiaGeojson.features[0].geometry;
        }
        
        // Sort alphabetically by name
        countries.sort((a, b) => a.properties.name.localeCompare(b.properties.name));
        
        setCountries(countries);
      } catch (error) {
        console.error('Failed to load country data:', error);
      }
    }
    
    loadData();
  }, [setCountries]);

  return (
    <div lang={uiLocale} dir={uiLocale === 'ar' ? 'rtl' : 'ltr'} className="relative w-full h-screen overflow-hidden font-sans bg-slate-900 text-slate-100 flex selection:bg-blue-500/30">
      <Map />
      <Sidebar />
      <Tooltip />
      <SpeedInsights />
    </div>
  );
}
