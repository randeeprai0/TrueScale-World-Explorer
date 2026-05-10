import { X, Globe2, Move, Layers, HelpCircle } from 'lucide-react';
import { cn } from '../lib/utils';

interface HowItWorksModalProps {
  onClose: () => void;
  darkMode: boolean;
}

export function HowItWorksModal({ onClose, darkMode }: HowItWorksModalProps) {
  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className={cn("absolute inset-0 backdrop-blur-sm transition-opacity", darkMode ? "bg-black/60" : "bg-black/40")}
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className={cn(
        "relative w-full max-w-lg max-h-[80vh] rounded-2xl shadow-2xl flex flex-col pointer-events-auto",
        darkMode ? "bg-slate-900 border border-slate-700" : "bg-white border border-slate-200"
      )}>
        <div className={cn("px-6 py-4 border-b flex items-center justify-between shrink-0", darkMode ? "border-slate-800" : "border-slate-100")}>
          <h2 className={cn("text-xl font-bold flex items-center gap-2", darkMode ? "text-slate-100" : "text-slate-800")}>
            <HelpCircle className="w-5 h-5 text-emerald-500" />
            How It Works
          </h2>
          <button 
            onClick={onClose}
            className={cn("p-2 rounded-xl transition-colors", darkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-100 text-slate-500")}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className={cn("p-6 overflow-y-auto space-y-6 text-sm leading-relaxed", darkMode ? "text-slate-300" : "text-slate-600")}>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className={cn("p-3 rounded-xl shrink-0 h-fit", darkMode ? "bg-slate-800 text-blue-400" : "bg-blue-50 text-blue-600")}>
                <Globe2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className={cn("text-base font-semibold", darkMode ? "text-slate-200" : "text-slate-800")}>1. Search and Select</h4>
                <p className="mt-1 opacity-80 leading-relaxed">Use the search box in the sidebar to find a country, or simply click on any country directly on the map to add it as a draggable geometry. It will appear with a random color.</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className={cn("p-3 rounded-xl shrink-0 h-fit", darkMode ? "bg-slate-800 text-emerald-400" : "bg-emerald-50 text-emerald-600")}>
                <Move className="w-6 h-6" />
              </div>
              <div>
                <h4 className={cn("text-base font-semibold", darkMode ? "text-slate-200" : "text-slate-800")}>2. Drag to Compare</h4>
                <p className="mt-1 opacity-80 leading-relaxed">Click and drag the generated country shapes across the map. As you move them towards or away from the equator, they mathematically adjust in size to compensate for Mercator distortion, giving you a true sense of scale.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className={cn("p-3 rounded-xl shrink-0 h-fit", darkMode ? "bg-slate-800 text-purple-400" : "bg-purple-50 text-purple-600")}>
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <h4 className={cn("text-base font-semibold", darkMode ? "text-slate-200" : "text-slate-800")}>3. Customization & Data</h4>
                <p className="mt-1 opacity-80 leading-relaxed">Check the sidebar to change the color and adjust the opacity of each country. You'll also see real-time data including the flag, population, geographical region, and square area in km².</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
