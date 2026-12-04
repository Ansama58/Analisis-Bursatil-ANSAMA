import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { HelpCircle, X, BookOpen, MousePointerClick } from 'lucide-react';
import { COLUMN_GLOSSARY } from '../data/glossaryData';

const GlossaryContext = createContext(null);

export function GlossaryProvider({ children }) {
  const [activeTip, setActiveTip] = useState(null); // { key, title, meaning, interpretation, x, y }

  const closeGlossary = useCallback(() => {
    setActiveTip(null);
  }, []);

  const openGlossary = useCallback((e, key, customInfo = null) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
      e.stopPropagation();
    }

    const entry = customInfo || COLUMN_GLOSSARY[key];
    if (!entry) return;

    const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const cardW = 340;
    const cardH = 220;

    const rawX = e?.clientX ?? vw / 2;
    const rawY = e?.clientY ?? vh / 2;

    const x = Math.min(Math.max(12, rawX + 10), vw - cardW - 12);
    const y = Math.min(Math.max(12, rawY + 10), vh - cardH - 12);

    setActiveTip({
      key,
      title: entry.title,
      meaning: entry.meaning,
      interpretation: entry.interpretation,
      x,
      y,
    });
  }, []);

  useEffect(() => {
    if (!activeTip) return;

    const handleKey = (ev) => {
      if (ev.key === 'Escape') closeGlossary();
    };
    const handleClickOutside = () => {
      closeGlossary();
    };

    window.addEventListener('keydown', handleKey);
    window.addEventListener('click', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('click', handleClickOutside);
    };
  }, [activeTip, closeGlossary]);

  return (
    <GlossaryContext.Provider value={{ openGlossary, closeGlossary }}>
      {children}

      {/* Floating Right-Click Column Notification Popover */}
      {activeTip && (
        <div
          onClick={(e) => e.stopPropagation()}
          onContextMenu={(e) => e.preventDefault()}
          style={{ left: `${activeTip.x}px`, top: `${activeTip.y}px` }}
          className="no-print fixed z-[100] w-[340px] max-w-[92vw] rounded-xl bg-[#091229]/95 backdrop-blur-md border border-cyan-500/60 shadow-2xl shadow-blue-950/80 p-4 text-left animate-fade-in"
          role="dialog"
          aria-label={activeTip.title}
        >
          <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shrink-0">
                <BookOpen className="w-3.5 h-3.5" />
              </span>
              <div>
                <div className="text-[9px] font-mono uppercase tracking-wider text-cyan-400 font-bold">
                  Definición de Columna / Métrica
                </div>
                <h4 className="text-xs font-bold text-white font-mono leading-tight">
                  {activeTip.title}
                </h4>
              </div>
            </div>
            <button
              onClick={closeGlossary}
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
              title="Cerrar (ESC)"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-2.5 space-y-2 text-[11px] leading-relaxed font-sans">
            <div>
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">
                Qué contiene / Significado:
              </span>
              <p className="text-slate-200 mt-0.5">{activeTip.meaning}</p>
            </div>

            {activeTip.interpretation && (
              <div className="p-2 rounded-lg bg-blue-950/40 border border-blue-800/40">
                <span className="text-[10px] font-mono font-bold text-cyan-300 uppercase block">
                  Cómo interpretarlo:
                </span>
                <p className="text-slate-300 mt-0.5">{activeTip.interpretation}</p>
              </div>
            )}
          </div>

          <div className="mt-2.5 pt-1.5 border-t border-slate-800/80 flex items-center justify-between text-[9px] font-mono text-slate-500">
            <span className="flex items-center gap-1">
              <MousePointerClick className="w-3 h-3 text-cyan-500" />
              Clic derecho en cualquier columna para consultar
            </span>
            <span>ESC cerrar</span>
          </div>
        </div>
      )}
    </GlossaryContext.Provider>
  );
}

export function useGlossary() {
  const ctx = useContext(GlossaryContext);
  if (!ctx) {
    return { openGlossary: () => {}, closeGlossary: () => {} };
  }
  return ctx;
}

/**
 * Reusable wrapper for table headers and metric labels.
 * Intercepts right-click (onContextMenu) to display the floating column guide.
 */
export function ColHint({ k, customInfo, children, className = '', inline = false }) {
  const { openGlossary } = useGlossary();

  return (
    <span
      onContextMenu={(e) => openGlossary(e, k, customInfo)}
      title="Botón derecho del ratón: ver qué significa esta columna"
      className={`${inline ? 'inline-flex' : 'inline-flex'} items-center gap-1 cursor-help border-b border-dotted border-slate-600 hover:border-cyan-400 hover:text-cyan-300 transition-colors ${className}`}
    >
      <span>{children}</span>
      <HelpCircle className="no-print w-2.5 h-2.5 text-slate-500 shrink-0 opacity-70" />
    </span>
  );
}
