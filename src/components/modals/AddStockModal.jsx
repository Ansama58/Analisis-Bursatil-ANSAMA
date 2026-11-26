import React, { useState } from 'react';
import { 
  Building2, 
  Search, 
  Plus, 
  Check, 
  X, 
  Sparkles, 
  Globe, 
  TrendingUp, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { useMarket } from '../../context/MarketContext';

export default function AddStockModal({ isOpen, onClose }) {
  const { addCustomStock, popularCatalog, stocks } = useMarket();
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' | 'manual'
  const [searchFilter, setSearchFilter] = useState('');
  
  // Manual form state
  const [manualSymbol, setManualSymbol] = useState('');
  const [manualName, setManualName] = useState('');
  const [manualMarket, setManualMarket] = useState('Europe'); // 'Europe' | 'US'
  const [manualPrice, setManualPrice] = useState('');
  const [manualSector, setManualSector] = useState('');
  const [addedNotice, setAddedNotice] = useState(null);

  if (!isOpen) return null;

  const handleAddFromCatalog = (item) => {
    addCustomStock({
      symbol: item.symbol,
      name: item.name,
      market: item.market,
      exchange: item.exchange,
      currency: item.currency,
      sector: item.sector,
      price: item.price,
      per: item.per,
      dividendYield: item.dividendYield,
    });
    setAddedNotice(`¡${item.name} (${item.symbol}) añadida al terminal!`);
    setTimeout(() => {
      setAddedNotice(null);
      onClose();
    }, 900);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualSymbol.trim()) return;

    const cleanSym = manualSymbol.trim().toUpperCase();
    const isEur = manualMarket === 'Europe';
    const currency = isEur ? '€' : '$';
    const exchange = isEur ? 'BME (IBEX 35)' : 'NASDAQ / NYSE';

    const newStock = addCustomStock({
      symbol: cleanSym,
      name: manualName.trim() || cleanSym,
      market: manualMarket,
      exchange,
      currency,
      price: manualPrice ? parseFloat(manualPrice) : (isEur ? 22.50 : 145.00),
      sector: manualSector.trim() || (isEur ? 'Mercado Continuo / IBEX 35' : 'Renta Variable EE.UU.'),
    });

    setAddedNotice(`¡${newStock.name} (${newStock.symbol}) agregada correctamente!`);
    setTimeout(() => {
      setAddedNotice(null);
      onClose();
      setManualSymbol('');
      setManualName('');
      setManualPrice('');
      setManualSector('');
    }, 900);
  };

  const filteredCatalog = (popularCatalog || []).filter(item => {
    const q = searchFilter.toLowerCase();
    return item.symbol.toLowerCase().includes(q) ||
           item.name.toLowerCase().includes(q) ||
           item.sector.toLowerCase().includes(q);
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="max-w-2xl w-full terminal-card p-5 sm:p-6 bg-[#0b132b] border border-blue-900/70 shadow-2xl space-y-4 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-600/20 text-cyan-400 border border-blue-500/30">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white uppercase font-mono tracking-wide">
                Añadir Empresa para Analizar
              </h3>
              <p className="text-[11px] text-slate-400">
                Incorpora cualquier valor al motor de cálculo cuantitativo y debate multi-agente
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Notice */}
        {addedNotice && (
          <div className="p-3 rounded-lg bg-emerald-950/80 border border-emerald-700 text-emerald-300 font-mono text-xs flex items-center gap-2 animate-fade-in shrink-0">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{addedNotice}</span>
          </div>
        )}

        {/* Tab switch */}
        <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2 shrink-0">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'catalog'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Valores Sugeridos (IBEX 35 & Wall St)</span>
          </button>

          <button
            onClick={() => setActiveTab('manual')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'manual'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Introducir Ticker Libre</span>
          </button>
        </div>

        {/* Tab 1: Catalog view */}
        {activeTab === 'catalog' && (
          <div className="space-y-3 overflow-hidden flex flex-col flex-1">
            <div className="relative shrink-0">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filtrar por nombre o ticker (Santander, BBVA, Repsol, Apple...)"
                className="w-full pl-9 pr-3 py-2 bg-slate-900/90 border border-slate-700/80 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-sans"
              />
            </div>

            <div className="overflow-y-auto space-y-2 pr-1 flex-1 max-h-[380px]">
              {filteredCatalog.map((item) => {
                const cleanSym = item.symbol.split('.')[0];
                const isAlreadyAdded = !!stocks[cleanSym];

                return (
                  <div
                    key={item.symbol}
                    className="p-3 rounded-lg bg-slate-900/70 border border-slate-800 hover:border-slate-700 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-extrabold text-white text-xs">
                          {item.symbol}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                          {item.exchange}
                        </span>
                        <span className="text-[10px] text-slate-500 truncate">
                          &bull; {item.sector}
                        </span>
                      </div>
                      <div className="text-xs text-slate-300 font-medium truncate mt-0.5">
                        {item.name}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right font-mono">
                        <div className="text-xs font-bold text-white">
                          {item.price} {item.currency}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          PER: <span className="text-slate-200">{item.per}x</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleAddFromCatalog(item)}
                        disabled={isAlreadyAdded}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-all ${
                          isAlreadyAdded
                            ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-default'
                            : 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-900/40'
                        }`}
                      >
                        {isAlreadyAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Cargada</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Añadir</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Manual ticker entry */}
        {activeTab === 'manual' && (
          <form onSubmit={handleManualSubmit} className="space-y-3.5 text-xs overflow-y-auto flex-1 pr-1">
            <div className="p-3 bg-blue-950/30 border border-blue-800/40 rounded-lg text-[11px] text-slate-300">
              <strong className="text-cyan-300">Motor de Modelado Universal:</strong> Puedes introducir cualquier ticker de renta variable (ej: <code className="text-white">BBVA.MC</code>, <code className="text-white">REP.MC</code>, <code className="text-white">TSLA</code>, <code className="text-white">AAPL</code>). El sistema calculará automáticamente sus 6 bloques de puntuación cuantitativa, soportes/resistencias y debate de agentes.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1 font-mono">Ticker / Símbolo (*):</label>
                <input
                  type="text"
                  required
                  value={manualSymbol}
                  onChange={(e) => setManualSymbol(e.target.value.toUpperCase())}
                  placeholder="Ej: REP.MC, BBVA, AAPL"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono text-xs focus:outline-none focus:border-blue-500 uppercase font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-mono">Nombre de la Empresa:</label>
                <input
                  type="text"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="Ej: Repsol S.A."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-slate-400 block mb-1 font-mono">Mercado:</label>
                <select
                  value={manualMarket}
                  onChange={(e) => setManualMarket(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono text-xs focus:outline-none focus:border-blue-500"
                >
                  <option value="Europe">Europa (IBEX 35 / DAX / Euronext)</option>
                  <option value="US">Estados Unidos (NASDAQ / NYSE)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-mono">Precio Actual ({manualMarket === 'Europe' ? '€' : '$'}):</label>
                <input
                  type="number"
                  step="0.01"
                  value={manualPrice}
                  onChange={(e) => setManualPrice(e.target.value)}
                  placeholder="Ej: 14.50 (Opcional)"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-mono">Sector:</label>
                <input
                  type="text"
                  value={manualSector}
                  onChange={(e) => setManualSector(e.target.value)}
                  placeholder="Ej: Energía, Banca..."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-mono font-bold shadow-lg shadow-blue-900/50 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Incorporar Empresa</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
