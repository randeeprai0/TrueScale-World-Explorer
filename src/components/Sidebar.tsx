import { useState, useMemo, useRef, useEffect } from 'react';
import { mapLanguages, useStore, Layer } from '../store';
import { Search, X, MapPin, Trash2, Moon, Sun, Target, ChevronLeft, ChevronDown, Check, Menu, Globe2, Languages, Map as MapIcon, Info, Camera, Loader2, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { formatUiText, getLocalizedLanguageName, getLocalizedRegionName, getUiCopy, getUiLocale } from '../i18n';
import { AboutModal } from './AboutModal';
import { HowItWorksModal } from './HowItWorksModal';

export function Sidebar() {
  const { 
    countries, 
    layers, 
    addLayerBase, 
    removeLayer, 
    updateLayerOpacity,
    updateLayerColor,
    darkMode, 
    toggleDarkMode,
    mapLanguage,
    setMapLanguage,
    searchQuery,
    setSearchQuery,
    resetMap,
    projection,
    setProjection,
    showAbout,
    setShowAbout,
    showHowItWorks,
    setShowHowItWorks
  } = useStore();

  const [isOpen, setIsOpen] = useState(true);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isLanguagePickerOpen, setIsLanguagePickerOpen] = useState(false);
  const [languageSearchQuery, setLanguageSearchQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const languagePickerRef = useRef<HTMLDivElement>(null);
  const languageSearchRef = useRef<HTMLInputElement>(null);
  const languageButtonRef = useRef<HTMLButtonElement>(null);

  const selectedLanguage = mapLanguages.find(language => language.value === mapLanguage)
    ?? { value: 'en', label: 'English' };
  const uiLocale = getUiLocale(mapLanguage);
  const copy = getUiCopy(mapLanguage);
  const filteredLanguages = mapLanguages.filter(language => {
    const query = languageSearchQuery.trim().toLowerCase();
    const localizedName = getLocalizedLanguageName(language.value, uiLocale).toLowerCase();
    return !query || language.label.toLowerCase().includes(query) ||
      localizedName.includes(query) || language.value.toLowerCase().includes(query);
  });

  const takeScreenshot = async () => {
    const mapElement = document.getElementById('map-container');
    if (!mapElement) return;

    try {
      setIsCapturing(true);
      
      // Wait a moment for UI states to settle if needed
      await new Promise(resolve => setTimeout(resolve, 100));

      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(mapElement, {
        cacheBust: true,
        // Optional: you can filter out map controls if you don't want them in the screenshot
        // filter: (node) => !node.classList?.contains('leaflet-control-container')
      });
      
      const link = document.createElement('a');
      link.download = `true-size-map-${new Date().toISOString().slice(0, 10)}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to take screenshot', err);
      alert(getUiCopy(useStore.getState().mapLanguage).screenshotFailed);
    } finally {
      setIsCapturing(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K to focus search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
      // Esc to clear search or stop dragging
      if (e.key === 'Escape') {
        setSearchQuery('');
        setIsLanguagePickerOpen(false);
        setLanguageSearchQuery('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSearchQuery]);

  useEffect(() => {
    if (!isLanguagePickerOpen) return;

    languageSearchRef.current?.focus();
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!languagePickerRef.current?.contains(event.target as Node)) {
        setIsLanguagePickerOpen(false);
        setLanguageSearchQuery('');
      }
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [isLanguagePickerOpen]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return countries.filter(c => {
      const name = (c.properties.name || '').toLowerCase();
      // Use iso_a3 as backup
      const id = (c.properties.iso_a3 || c.id || '').toString().toLowerCase();
      return name.includes(q) || id.includes(q);
    }).slice(0, 10);
  }, [searchQuery, countries]);

  return (
    <>
      <div className={cn(
        "absolute left-4 top-4 z-[9999] pointer-events-auto flex items-center gap-3 backdrop-blur-xl px-4 py-3 rounded-2xl shadow-xl border",
        darkMode ? "bg-slate-900/80 border-slate-700/50" : "bg-white/80 border-slate-200/50"
      )}>
        <Globe2 className={cn("w-6 h-6", darkMode ? "text-blue-400" : "text-blue-600")} />
        <h1 className={cn("font-bold tracking-tight text-lg", darkMode ? "text-slate-100" : "text-slate-900")}>
          TrueScale
          <span className={cn("font-normal ml-1.5 text-sm", darkMode ? "text-slate-400" : "text-slate-500")}>
            World Explorer
          </span>
        </h1>
      </div>

      <div className={cn(
        "absolute left-4 top-20 bottom-4 w-[calc(100vw-2rem)] max-w-80 flex flex-col gap-4 z-[9999] pointer-events-none transition-transform duration-300",
        isOpen ? "translate-x-0" : "-translate-x-[calc(100%+2rem)]"
      )}>
      {/* Search Panel */}
      <div className={cn(
        "pointer-events-auto flex flex-col rounded-2xl shadow-xl border overflow-hidden backdrop-blur-xl mb-4 shrink-0",
        darkMode ? "bg-slate-900/80 border-slate-700/50" : "bg-white/80 border-slate-200/50"
      )}>
        <div className="relative p-3 border-b border-transparent">
          <Search className={cn("absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4", darkMode ? "text-slate-400" : "text-slate-500")} />
          <input
            ref={searchRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label={copy.searchCountries}
            placeholder={copy.searchCountryPlaceholder}
            className={cn(
              "w-full pl-10 pr-4 py-2 rounded-xl outline-none transition-all placeholder:text-sm text-sm font-medium",
              darkMode 
                ? "bg-slate-800/50 focus:bg-slate-800 text-slate-100 placeholder:text-slate-500" 
                : "bg-slate-100/50 focus:bg-slate-100 text-slate-900 placeholder:text-slate-400"
            )}
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              aria-label={copy.clearSearch}
              title={copy.clearSearch}
              className={cn("absolute right-6 top-1/2 -translate-y-1/2 p-1 rounded-full", darkMode ? "hover:bg-slate-700 text-slate-400" : "hover:bg-slate-200 text-slate-500")}
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <div ref={languagePickerRef} className="relative px-3 pb-2">
          <div className={cn(
            "flex items-center gap-2 rounded-lg px-1.5 py-1 transition-colors",
            darkMode ? "hover:bg-slate-800/70" : "hover:bg-slate-100/70",
            projection === 'equirectangular' && "opacity-60"
          )}>
            <Languages className={cn("w-4 h-4 shrink-0", darkMode ? "text-slate-400" : "text-slate-500")} />
            <div className="min-w-0 flex-1">
              <p className={cn("text-[10px] font-medium", darkMode ? "text-slate-400" : "text-slate-500")}>
                {copy.mapLabelLanguage}
              </p>
              <p className={cn("truncate text-xs", darkMode ? "text-slate-200" : "text-slate-700")}>
                {getLocalizedLanguageName(selectedLanguage.value, uiLocale)}
              </p>
            </div>
            <button
              ref={languageButtonRef}
              type="button"
              aria-label={copy.chooseMapLabelLanguage}
              aria-haspopup="listbox"
              aria-expanded={isLanguagePickerOpen}
              title={copy.chooseMapLabelLanguage}
              onClick={() => {
                setLanguageSearchQuery('');
                setIsLanguagePickerOpen(open => !open);
              }}
              className={cn(
                "rounded-lg p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                darkMode ? "text-slate-300 hover:bg-slate-700" : "text-slate-600 hover:bg-slate-100",
                projection === 'equirectangular' && "cursor-not-allowed"
              )}
            >
              <ChevronDown className={cn("h-4 w-4 transition-transform", isLanguagePickerOpen && "rotate-180")} />
            </button>
          </div>

          {isLanguagePickerOpen && (
            <div className={cn(
              "mt-2 overflow-hidden rounded-xl border shadow-lg",
              darkMode ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-white"
            )}>
              <div className={cn(
                "flex items-center gap-2 border-b px-3",
                darkMode ? "border-slate-800" : "border-slate-100"
              )}>
                <Search className={cn("h-4 w-4 shrink-0", darkMode ? "text-slate-500" : "text-slate-400")} />
                <input
                  ref={languageSearchRef}
                  type="search"
                  role="combobox"
                  aria-label={copy.searchLanguages}
                  aria-controls="map-language-options"
                  aria-expanded="true"
                  aria-autocomplete="list"
                  value={languageSearchQuery}
                  onChange={event => setLanguageSearchQuery(event.target.value)}
                  placeholder={copy.searchLanguages}
                  className={cn(
                    "min-w-0 flex-1 bg-transparent py-2.5 text-xs outline-none",
                    darkMode ? "text-slate-100 placeholder:text-slate-500" : "text-slate-800 placeholder:text-slate-400"
                  )}
                />
                {languageSearchQuery && (
                  <button
                    type="button"
                    aria-label={copy.clearLanguageSearch}
                    onClick={() => setLanguageSearchQuery('')}
                    className={cn("rounded p-1", darkMode ? "text-slate-400 hover:bg-slate-800" : "text-slate-500 hover:bg-slate-100")}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <div
                id="map-language-options"
                role="listbox"
                aria-label={copy.mapLabelLanguages}
                className="max-h-44 overflow-y-auto p-1.5"
              >
                {filteredLanguages.length > 0 ? filteredLanguages.map(language => (
                  <button
                    key={language.value}
                    type="button"
                    role="option"
                    aria-selected={language.value === mapLanguage}
                    onClick={() => {
                      setMapLanguage(language.value);
                      setIsLanguagePickerOpen(false);
                      setLanguageSearchQuery('');
                      languageButtonRef.current?.focus();
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                      language.value === mapLanguage
                        ? darkMode ? "bg-blue-500/15 font-semibold text-blue-300" : "bg-blue-50 font-semibold text-blue-700"
                        : darkMode ? "text-slate-300 hover:bg-slate-800" : "text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    {getLocalizedLanguageName(language.value, uiLocale)}
                    {language.value === mapLanguage && <Check className="h-3.5 w-3.5" />}
                  </button>
                )) : (
                  <p className={cn("px-3 py-4 text-center text-xs", darkMode ? "text-slate-500" : "text-slate-400")}>
                    {copy.noMatchingLanguages}
                  </p>
                )}
              </div>
              <p className={cn(
                "border-t px-3 py-2 text-[10px]",
                darkMode ? "border-slate-800 text-slate-500" : "border-slate-100 text-slate-400"
              )}>
                {formatUiText(copy.languageOptionsCount, { count: mapLanguages.length })}
                {' · '}
                {copy.interfaceLanguagesNote}
              </p>
            </div>
          )}
        </div>
        {projection === 'equirectangular' && (
          <p className={cn(
            "px-4 pb-3 text-[11px]",
            darkMode ? "text-slate-500" : "text-slate-400"
          )}>
            {copy.mapLanguageMercatorNote}
          </p>
        )}
        
        {searchResults.length > 0 && (
          <div className={cn("max-h-60 overflow-y-auto w-full p-2 border-t", darkMode ? "border-slate-800" : "border-slate-200")}>
            {searchResults.map(country => (
              <button
                key={`${country.properties.iso_a3 || country.id || country.properties.name}-${country.properties.name}`}
                onClick={() => addLayerBase(country)}
                className={cn(
                  "w-full text-left px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-3 transition-colors",
                  darkMode ? "hover:bg-slate-800 text-slate-200" : "hover:bg-slate-100 text-slate-700"
                )}
              >
                <MapPin className="w-3.5 h-3.5 opacity-50" />
                {country.properties.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Layers Panel */}
      <div className={cn(
        "pointer-events-auto flex-1 flex flex-col overflow-hidden",
      )}>
        <div className={cn("p-4 flex items-center justify-between rounded-2xl shadow-xl border backdrop-blur-xl mb-4 shrink-0", darkMode ? "bg-slate-900/80 border-slate-700/50" : "bg-white/80 border-slate-200/50")}>
          <h2 className={cn("text-xs font-bold uppercase tracking-wider", darkMode ? "text-slate-400" : "text-slate-500")}>
            {formatUiText(copy.yourMap, { count: layers.length })}
          </h2>
          <div className="flex items-center gap-1">
            <button
              onClick={takeScreenshot}
              disabled={isCapturing}
              aria-label={copy.downloadScreenshot}
              title={copy.screenshot}
              className={cn("p-1.5 rounded-lg transition-colors", darkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-100 text-slate-500", isCapturing && "opacity-50 cursor-not-allowed")}
            >
              {isCapturing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setProjection(projection === 'mercator' ? 'equirectangular' : 'mercator')}
              aria-label={projection === 'mercator' ? copy.switchToEquirectangular : copy.switchToMercator}
              title={projection === 'mercator' ? copy.switchToEquirectangular : copy.switchToMercator}
              className={cn("p-1.5 rounded-lg transition-colors", darkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-100 text-slate-500", projection === 'equirectangular' && "text-blue-500 bg-blue-500/10 hover:bg-blue-500/20")}
            >
              {projection === 'mercator' ? <Globe2 className="w-4 h-4" /> : <MapIcon className="w-4 h-4" />}
            </button>
            <button
              onClick={resetMap}
              aria-label={copy.clearAll}
              title={copy.clearAll}
              className={cn("p-1.5 rounded-lg transition-colors", darkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-100 text-slate-500")}
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={toggleDarkMode}
              aria-label={darkMode ? copy.switchToLightTheme : copy.switchToDarkTheme}
              title={copy.toggleTheme}
              className={cn("p-1.5 rounded-lg transition-colors", darkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-100 text-slate-500")}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-3 pb-4 scrollbar-none">
          {layers.length === 0 ? (
            <div className={cn("rounded-2xl shadow-xl border backdrop-blur-xl flex flex-col items-center justify-center text-center p-6", darkMode ? "bg-slate-900/80 border-slate-700/50 text-slate-500" : "bg-white/80 border-slate-200/50 text-slate-400")}>
              <Target className="w-8 h-8 mb-3 opacity-50" />
              <p className="text-sm font-medium">{copy.emptyMap}</p>
            </div>
          ) : (
            layers.map(layer => (
              <div 
                key={layer.id} 
                className="p-3 rounded-xl shadow-lg border-2 flex flex-col gap-3 transition-colors relative" 
                style={{ 
                  backgroundColor: layer.color + '20', // transparent tint
                  borderColor: layer.color,
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 max-w-[80%]">
                    <input 
                      type="color" 
                      value={layer.color}
                      onChange={(e) => updateLayerColor(layer.id, e.target.value)}
                      aria-label={formatUiText(copy.changeCountryColor, { country: layer.country.properties.name })}
                      className="w-5 h-5 rounded cursor-pointer border-0 p-0 bg-transparent shrink-0" 
                    />
                    <span className={cn("text-base font-bold flex items-center gap-2 truncate drop-shadow-sm", darkMode ? "text-slate-100" : "text-slate-800")}>
                      {layer.info?.flag && (
                        <img
                          src={layer.info.flag}
                          alt={formatUiText(copy.countryFlag, { country: layer.country.properties.name })}
                          className="w-6 h-4 object-cover rounded-sm shadow-sm"
                        />
                      )}
                      <span className="truncate">{layer.country.properties.name}</span>
                    </span>
                  </div>
                  <button 
                    onClick={() => removeLayer(layer.id)}
                    aria-label={formatUiText(copy.removeCountry, { country: layer.country.properties.name })}
                    title={formatUiText(copy.removeCountry, { country: layer.country.properties.name })}
                    className={cn("p-1.5 rounded-md hover:bg-black/10 transition-colors opacity-70 hover:opacity-100", darkMode ? "text-slate-100" : "text-slate-800")}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                {layer.info && (
                  <div className={cn("grid grid-cols-2 gap-2 text-[11px] p-2 rounded-lg font-medium tracking-wide", darkMode ? "bg-black/20 text-slate-200" : "bg-white/50 text-slate-700")}>
                    {layer.info.region && (
                      <div className="flex flex-col">
                        <span className="font-bold opacity-60 uppercase tracking-wider text-[9px]">{copy.region}</span>
                        <span className="truncate">{getLocalizedRegionName(layer.info.subregion || layer.info.region, uiLocale)}</span>
                      </div>
                    )}
                    {layer.info.population && (
                      <div className="flex flex-col">
                        <span className="font-bold opacity-60 uppercase tracking-wider text-[9px]">{copy.population}</span>
                        <span>{layer.info.population.toLocaleString(uiLocale)}</span>
                      </div>
                    )}
                    {layer.info.area && (
                      <div className="flex flex-col">
                        <span className="font-bold opacity-60 uppercase tracking-wider text-[9px]">{copy.baseArea}</span>
                        <span>{layer.info.area.toLocaleString(uiLocale)} km²</span>
                      </div>
                    )}
                    {layer.info.capital && layer.info.capital.length > 0 && (
                      <div className="flex flex-col">
                        <span className="font-bold opacity-60 uppercase tracking-wider text-[9px]">{copy.capital}</span>
                        <span className="truncate">{layer.info.capital[0]}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-3 mt-1">
                  <span className={cn("text-[10px] uppercase font-bold tracking-widest opacity-60", darkMode ? "text-slate-200" : "text-slate-800")}>{copy.opacity}</span>
                  <input 
                    type="range" 
                    min="0.1" 
                    max="1" 
                    step="0.1" 
                    value={layer.opacity}
                    onChange={(e) => updateLayerOpacity(layer.id, parseFloat(e.target.value))}
                    aria-label={formatUiText(copy.countryOpacity, { country: layer.country.properties.name })}
                    className="flex-1 h-1.5 rounded-lg appearance-none cursor-pointer border border-black/10"
                    style={{ background: layer.color, appearance: 'none' }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      {/* Collapse Option Below */}
      <div className={cn("pointer-events-auto flex flex-col gap-2 shrink-0 transition-opacity duration-300", isOpen ? "opacity-100" : "opacity-0 invisible")}>
        <button
          onClick={() => setIsOpen(false)}
          className={cn(
            "w-full py-2.5 px-4 rounded-2xl shadow-xl border backdrop-blur-xl flex items-center justify-center gap-2 text-sm font-semibold transition-colors",
            darkMode ? "bg-slate-900/80 border-slate-700/50 hover:bg-slate-800 text-slate-300" : "bg-white/80 border-slate-200/50 hover:bg-slate-100 text-slate-600"
          )}
        >
          <ChevronLeft className="w-4 h-4" />
          {copy.collapsePanel}
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAbout(true)}
            className={cn(
              "flex-1 py-2 px-3 rounded-xl shadow-lg border backdrop-blur-xl flex items-center justify-center gap-2 text-sm font-semibold transition-colors",
              darkMode ? "bg-slate-900/80 border-slate-700/50 hover:bg-slate-800 text-slate-300" : "bg-white/80 border-slate-200/50 hover:bg-slate-100 text-slate-600"
            )}
          >
            {copy.about}
          </button>
          <button
            onClick={() => setShowHowItWorks(true)}
            className={cn(
              "flex-1 py-2 px-3 rounded-xl shadow-lg border backdrop-blur-xl flex items-center justify-center gap-2 text-sm font-semibold transition-colors",
              darkMode ? "bg-slate-900/80 border-slate-700/50 hover:bg-slate-800 text-slate-300" : "bg-white/80 border-slate-200/50 hover:bg-slate-100 text-slate-600"
            )}
          >
            {copy.howItWorks}
          </button>
        </div>
      </div>

      {/* Expand Button Handle when collapsed */}
      <button 
        className={cn(
          "absolute top-4 -right-14 p-3 rounded-xl shadow-lg pointer-events-auto transition-all duration-300 backdrop-blur-xl border flex items-center justify-center",
          !isOpen ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-full pointer-events-none hidden",
          darkMode ? "bg-slate-900/80 border-slate-700/50 text-slate-200 hover:bg-slate-800" : "bg-white/80 border-slate-200/50 text-slate-700 hover:bg-slate-100"
        )}
        onClick={() => setIsOpen(true)}
        title={copy.expandPanel}
      >
        <Menu className="w-5 h-5" />
      </button>
      
      {showAbout && <AboutModal onClose={() => setShowAbout(false)} darkMode={darkMode} language={mapLanguage} />}
      {showHowItWorks && <HowItWorksModal onClose={() => setShowHowItWorks(false)} darkMode={darkMode} language={mapLanguage} />}
    </div>
    </>
  );
}
