import React, { useEffect, useRef, useState, useMemo } from 'react';
import { MapContainer, TileLayer, WMSTileLayer, GeoJSON, useMap, useMapEvents, ScaleControl, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import { useStore, Layer } from '../store';
import { transformGeometry, inverseTransformPoint, transformPoint, containsPoint } from '../utils/geo';
import { cn } from '../lib/utils';
import { getUiCopy } from '../i18n';

const InteractiveLayer = React.memo(({ layer }: { layer: Layer }) => {
  const map = useMap();
  const geoJsonRef = useRef<L.GeoJSON>(null);
  const draggingLayerId = useStore(state => state.draggingLayerId);
  const setActiveLayerId = useStore(state => state.setActiveLayerId);

  const transformedGeometry = useMemo(() => {
    return transformGeometry(layer.country.geometry, layer.initialCenter, layer.currentCenter);
  }, [layer.country.geometry, layer.initialCenter, layer.currentCenter]);

  // Fast update for Leaflet without unmounting/react reconciliation overhead
  useEffect(() => {
    if (geoJsonRef.current) {
      geoJsonRef.current.clearLayers();
      const newGeoJson = {
        type: 'Feature',
        properties: layer.country.properties,
        geometry: transformedGeometry,
      } as GeoJSON.Feature;
      geoJsonRef.current.addData(newGeoJson);
    }
  }, [transformedGeometry, layer.country.properties]);

  useEffect(() => {
    if (geoJsonRef.current) {
      geoJsonRef.current.setStyle({
        fillColor: layer.color,
        color: layer.color,
        weight: 1.5,
        fillOpacity: layer.opacity,
      });
    }
  }, [layer.color, layer.opacity]);

  return (
    <GeoJSON
      ref={geoJsonRef}
      data={{ type: 'Feature', properties: layer.country.properties, geometry: transformedGeometry } as any}
      style={{
        fillColor: layer.color,
        color: layer.color,
        weight: 1.5,
        fillOpacity: layer.opacity,
        className: draggingLayerId === layer.id ? "cursor-grabbing" : "transition-opacity duration-200 cursor-grab hover:cursor-grab",
      }}
      eventHandlers={{
        click: (e) => L.DomEvent.stopPropagation(e.originalEvent),
        mouseover: () => {
          if (!draggingLayerId) setActiveLayerId(layer.id);
        },
        mouseout: () => {
          if (!draggingLayerId) setActiveLayerId(null);
        },
        mousedown: (e) => {
          L.DomEvent.stopPropagation(e.originalEvent);
          map.dragging.disable();
          
          const dragEvent = new CustomEvent('layerDragStart', {
            detail: {
              layerId: layer.id,
              startMouseLatLng: e.latlng,
              initialCenter: layer.initialCenter,
              currentCenter: layer.currentCenter,
            }
          });
          window.dispatchEvent(dragEvent);
        }
      }}
    />
  );
}, (prev, next) => {
  return prev.layer.currentCenter[0] === next.layer.currentCenter[0] &&
         prev.layer.currentCenter[1] === next.layer.currentCenter[1] &&
         prev.layer.color === next.layer.color &&
         prev.layer.opacity === next.layer.opacity &&
         prev.layer.id === next.layer.id;
});

function MapController() {
  const map = useMap();
  const updateLayerCenter = useStore(state => state.updateLayerCenter);
  const setActiveLayerId = useStore(state => state.setActiveLayerId);
  const setDraggingLayerId = useStore(state => state.setDraggingLayerId);
  const countries = useStore(state => state.countries);
  const addLayerBase = useStore(state => state.addLayerBase);
  
  const dragInfoRef = useRef<{
    layerId: string, 
    initialCenter: [number, number],
    M0: [number, number], // click point in original unprojected space
    lastCenter: [number, number]
  } | null>(null);

  useEffect(() => {
    const onStart = (e: any) => {
      const { layerId, startMouseLatLng, initialCenter, currentCenter } = e.detail;

      // Find the exact point in the original geometry that the user clicked
      const M0 = inverseTransformPoint(
        [startMouseLatLng.lng, startMouseLatLng.lat],
        initialCenter,
        currentCenter
      );

      dragInfoRef.current = {
        layerId,
        initialCenter,
        M0,
        lastCenter: currentCenter
      };
      
      setActiveLayerId(layerId);
      setDraggingLayerId(layerId);
      map.dragging.disable();
    };
    window.addEventListener('layerDragStart', onStart);
    return () => window.removeEventListener('layerDragStart', onStart);
  }, [setActiveLayerId, setDraggingLayerId, map]);

  const rafRef = useRef<number | null>(null);

  useMapEvents({
    click: (e) => {
      if (dragInfoRef.current) return;
      
      let lng = e.latlng.lng;
      while (lng > 180) lng -= 360;
      while (lng < -180) lng += 360;
      const point: [number, number] = [lng, e.latlng.lat];
      
      const clickedCountry = countries.find(c => containsPoint(c, point));
      if (clickedCountry) {
        addLayerBase(clickedCountry);
      }
    },
    mousemove: (e) => {
      if (dragInfoRef.current) {
        if (rafRef.current !== null) return; // Wait for previous frame

        rafRef.current = requestAnimationFrame(() => {
          if (!dragInfoRef.current) {
            rafRef.current = null;
            return;
          }
          const { layerId, initialCenter, M0 } = dragInfoRef.current;
          let C = dragInfoRef.current.lastCenter;
          let targetLat = e.latlng.lat;
          let targetLng = e.latlng.lng;

          const current_M0_latlng = transformPoint(M0, initialCenter, C);
          
          let m0_lng = current_M0_latlng[0];
          let m0_lat = current_M0_latlng[1];
          // Wrap m0_lng to be near targetLng
          while (m0_lng - targetLng > 180) m0_lng -= 360;
          while (m0_lng - targetLng < -180) m0_lng += 360;

          // Simple direct offset (geographic) works perfectly now that geoRotation doesn't twist
          let dlng = targetLng - m0_lng;
          let dlat = targetLat - m0_lat;

          C = [C[0] + dlng, C[1] + dlat];
          C[1] = Math.max(-85, Math.min(85, C[1]));
          
          if (C[0] > 180) C[0] -= 360;
          if (C[0] < -180) C[0] += 360;

          dragInfoRef.current.lastCenter = C;
          updateLayerCenter(layerId, C);
          
          rafRef.current = null;
        });
      }
    },
    mouseup: () => {
      if (dragInfoRef.current) {
        dragInfoRef.current = null;
        setDraggingLayerId(null);
        map.dragging.enable();
      }
    }
  });

  // Also handle window mouseup in case user drags outside map
  useEffect(() => {
    const onMouseUp = () => {
      if (dragInfoRef.current) {
        dragInfoRef.current = null;
        setDraggingLayerId(null);
        map.dragging.enable();
      }
    };
    window.addEventListener('mouseup', onMouseUp);
    return () => window.removeEventListener('mouseup', onMouseUp);
  }, [map, setDraggingLayerId]);

  return null;
}

function CustomMapControls() {
  const map = useMap();
  const darkMode = useStore(state => state.darkMode);
  const mapLanguage = useStore(state => state.mapLanguage);
  const copy = getUiCopy(mapLanguage);
  
  return (
    <div className={cn(
      "absolute right-4 top-4 z-[400] flex flex-col shadow-lg rounded-xl overflow-hidden pointer-events-auto border backdrop-blur-md",
      darkMode ? "bg-slate-800/90 border-slate-700/50" : "bg-white/90 border-slate-200/50"
    )}>
      <button 
        onClick={() => map.zoomIn()}
        aria-label={copy.zoomIn}
        className={cn(
          "w-10 h-10 flex items-center justify-center transition-colors border-b focus:outline-none",
          darkMode ? "text-slate-300 hover:bg-slate-700 border-slate-700/50" : "text-slate-700 hover:bg-slate-100 border-slate-200/50"
        )}
        title={copy.zoomIn}
      >
        <span className="text-2xl font-light leading-none">+</span>
      </button>
      <button 
        onClick={() => map.zoomOut()}
        aria-label={copy.zoomOut}
        className={cn(
          "w-10 h-10 flex items-center justify-center transition-colors focus:outline-none",
          darkMode ? "text-slate-300 hover:bg-slate-700" : "text-slate-700 hover:bg-slate-100"
        )}
        title={copy.zoomOut}
      >
        <span className="text-2xl font-light leading-none">−</span>
      </button>
    </div>
  );
}

export function Map() {
  const layers = useStore(state => state.layers);
  const darkMode = useStore(state => state.darkMode);
  const projection = useStore(state => state.projection);
  const countries = useStore(state => state.countries);
  const mapLanguage = useStore(state => state.mapLanguage);
  const indiaHighlight = countries.find(c => c.properties?.name?.toLowerCase() === 'india');

  // When switching to equirectangular, we can't easily change the leaflet CRS on the fly inside MapContainer
  // without remounting it, but we can change the Map CRS by providing a key to MapContainer
  
  return (
    <div id="map-container" className="w-full h-full absolute inset-0 z-0">
      <MapContainer 
        key={`map-${projection}`}
        center={[20, 0]} 
        zoom={3} 
        minZoom={2}
        crs={projection === 'equirectangular' ? L.CRS.EPSG4326 : L.CRS.EPSG3857}
        className="w-full h-full"
        worldCopyJump={true}
        zoomControl={false}
        scrollWheelZoom={true}
        doubleClickZoom={true}
        touchZoom={true}
      >
        {projection === 'equirectangular' ? (
          <>
            {/* Fallback country outlines if WMS/tile layer is slow to load or down */}
            {countries.map((c, index) => (
               <GeoJSON 
                 key={`country-${c.properties?.name || 'unknown'}-${index}`}
                 data={c} 
                 style={{ 
                   fillColor: darkMode ? '#0f172a' : '#e2e8f0', 
                   color: darkMode ? '#64748b' : '#cbd5e1', 
                   weight: 1, 
                   fillOpacity: 0.65 
                 }}
                 interactive={false}
               />
            ))}
            {darkMode && indiaHighlight && (
              <GeoJSON
                key="india-highlight"
                data={indiaHighlight}
                style={{
                  fillColor: 'transparent',
                  color: '#f97316',
                  weight: 2.5,
                  opacity: 0.95,
                  dashArray: '6 4',
                }}
                interactive={false}
              />
            )}
            <WMSTileLayer
              url="https://ows.terrestris.de/osm/service"
              layers="OSM-WMS"
              format="image/png"
              transparent={true}
              className={darkMode ? 'dark-map-tiles' : ''}
              attribution='&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, &copy; <a href="http://terrestris.de">terrestris</a>'
            />
          </>
        ) : (
          <TileLayer
            key={`${darkMode ? 'dark' : 'light'}-${mapLanguage}`}
            url={`https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&hl=${mapLanguage}`}
            className={darkMode ? 'dark-map-tiles' : ''}
            attribution='&copy; <a href="https://www.google.com/maps">Google Maps</a>'
          />
        )}
        <ScaleControl position="bottomright" />
        <CustomMapControls />
        {layers.map((l) => (
          <InteractiveLayer key={l.id} layer={l} />
        ))}
        <MapController />
      </MapContainer>
    </div>
  );
}