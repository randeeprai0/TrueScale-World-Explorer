import { X, Globe2, Move, Layers, HelpCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { getUiCopy } from '../i18n';
import type { MapLanguage } from '../store';

interface HowItWorksModalProps {
  onClose: () => void;
  darkMode: boolean;
  language: MapLanguage;
}

export function HowItWorksModal({ onClose, darkMode, language }: HowItWorksModalProps) {
  const copy = getUiCopy(language);

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="how-dialog-title">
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
            <span id="how-dialog-title">{copy.howTitle}</span>
          </h2>
          <button 
            onClick={onClose}
            aria-label={copy.close}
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
                <h4 className={cn("text-base font-semibold", darkMode ? "text-slate-200" : "text-slate-800")}>{copy.stepSearchHeading}</h4>
                <p className="mt-1 opacity-80 leading-relaxed">{copy.stepSearchBody}</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className={cn("p-3 rounded-xl shrink-0 h-fit", darkMode ? "bg-slate-800 text-emerald-400" : "bg-emerald-50 text-emerald-600")}>
                <Move className="w-6 h-6" />
              </div>
              <div>
                <h4 className={cn("text-base font-semibold", darkMode ? "text-slate-200" : "text-slate-800")}>{copy.stepDragHeading}</h4>
                <p className="mt-1 opacity-80 leading-relaxed">{copy.stepDragBody}</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className={cn("p-3 rounded-xl shrink-0 h-fit", darkMode ? "bg-slate-800 text-purple-400" : "bg-purple-50 text-purple-600")}>
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <h4 className={cn("text-base font-semibold", darkMode ? "text-slate-200" : "text-slate-800")}>{copy.stepCustomizeHeading}</h4>
                <p className="mt-1 opacity-80 leading-relaxed">{copy.stepCustomizeBody}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
