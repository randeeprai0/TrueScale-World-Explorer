import { useEffect, useState } from 'react';
import { useStore } from '../store';
import { calculateStats } from '../utils/geo';
import { cn } from '../lib/utils';
import { getUiCopy, getUiLocale } from '../i18n';

export function Tooltip() {
  const activeLayerId = useStore(state => state.activeLayerId);
  const layers = useStore(state => state.layers);
  const darkMode = useStore(state => state.darkMode);
  const mapLanguage = useStore(state => state.mapLanguage);
  const copy = getUiCopy(mapLanguage);
  const uiLocale = getUiLocale(mapLanguage);

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  if (!activeLayerId) return null;

  const layer = layers.find(l => l.id === activeLayerId);
  if (!layer) return null;

  const { areaKmSq, mapAreaKmSq, distortion } = calculateStats(layer.country, layer.currentCenter);

  return (
    <div 
      className={cn(
        "pointer-events-none fixed z-[9999] p-3 rounded-xl shadow-2xl border backdrop-blur-md text-sm min-w-[200px]",
        darkMode ? "bg-slate-900/90 border-slate-700 text-slate-100" : "bg-white/90 border-slate-200 text-slate-900"
      )}
      style={{
        left: mousePos.x + 15,
        top: mousePos.y + 15
      }}
    >
      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-500/20">
        <div className="w-3 h-3 rounded-full shadow-inner" style={{ backgroundColor: layer.color }} />
        <strong className="font-semibold text-base leading-none">{layer.country.properties.name}</strong>
      </div>
      <div className="space-y-1.5 text-xs">
        <div className="flex justify-between gap-4">
          <span className={darkMode ? "text-slate-400" : "text-slate-500"}>{copy.trueArea}</span>
          <span className="font-mono font-medium">{areaKmSq.toLocaleString(uiLocale, { maximumFractionDigits: 0 })} km²</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className={darkMode ? "text-slate-400" : "text-slate-500"}>{copy.mapArea}</span>
          <span className="font-mono font-medium">{mapAreaKmSq.toLocaleString(uiLocale, { maximumFractionDigits: 0 })} km²</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className={darkMode ? "text-slate-400" : "text-slate-500"}>{copy.distortion}</span>
          <span className="font-mono font-medium">{distortion.toFixed(2)}x</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className={darkMode ? "text-slate-400" : "text-slate-500"}>{copy.latitude}</span>
          <span className="font-mono font-medium">{Math.abs(layer.currentCenter[1]).toLocaleString(uiLocale, { maximumFractionDigits: 1 })}° {layer.currentCenter[1] >= 0 ? copy.north : copy.south}</span>
        </div>
      </div>
    </div>
  );
}
