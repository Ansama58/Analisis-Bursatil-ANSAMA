import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { marketDataService } from '../services/marketDataService';
import { apiConfig } from '../services/apiConfig';
import { calculateAnsamaScores, getStoredWeights, saveStoredWeights } from '../services/aiScoringEngine';
import { calculatePredictiveEstimates } from '../services/aiPredictiveModel';
import { generateMultiAgentDeliberation } from '../services/aiMultiAgentEngine';
import { 
  getStoredRecommendations, 
  saveStoredRecommendations, 
  clearStoredRecommendations,
  resetDefaultRecommendations,
  calculateHistoricalSummary, 
  auditRecommendationsAgainstLive, 
  recordNewRecommendation 
} from '../services/historyAuditService';
import { 
  STOCKS_DATA as INITIAL_STOCKS, 
  GLOBAL_INDICES as INITIAL_INDICES,
  createCustomStock,
  POPULAR_STOCKS_CATALOG 
} from '../data/marketData';

const STORAGE_KEY_CUSTOM_STOCKS = 'ansama_custom_stocks';
const STORAGE_KEY_IS_BLANK = 'ansama_mode_blank';

/**
 * Migrates previously saved legacy generic stocks (identical rsi14=59.2 & rev=+11.8%)
 * to calibrated per-ticker profiles automatically.
 */
function upgradeSavedStockIfLegacy(stock) {
  if (!stock || !stock.symbol) return stock;
  const cleanSym = String(stock.symbol).toUpperCase().split('.')[0];
  const isLegacyGeneric =
    stock.technicalMetrics?.rsi14 === 59.2 &&
    stock.technicalMetrics?.macd === 'Alcista (+0.64)' &&
    stock.fundamentalMetrics?.revenueGrowthYoY === '+11.8%';

  if (isLegacyGeneric || INITIAL_STOCKS[cleanSym]) {
    // Only upgrade if it doesn't already have real customized live API data
    if (!stock._isLive && (isLegacyGeneric || stock.scores?.technical === 82)) {
      return createCustomStock({
        symbol: stock.symbol,
        name: stock.name,
        price: stock.price,
        market: stock.market,
        sector: stock.sector,
      });
    }
  }
  return stock;
}

function getInitialStocks() {
  if (typeof window === 'undefined') return INITIAL_STOCKS;
  try {
    const isBlank = localStorage.getItem(STORAGE_KEY_IS_BLANK) === 'true';
    const savedCustom = localStorage.getItem(STORAGE_KEY_CUSTOM_STOCKS);
    if (isBlank) {
      if (!savedCustom) return {};
      const parsed = JSON.parse(savedCustom);
      const upgraded = {};
      for (const [k, v] of Object.entries(parsed)) {
        upgraded[k] = upgradeSavedStockIfLegacy(v);
      }
      return upgraded;
    }
    if (savedCustom) {
      const parsed = JSON.parse(savedCustom);
      const upgraded = {};
      for (const [k, v] of Object.entries(parsed)) {
        upgraded[k] = upgradeSavedStockIfLegacy(v);
      }
      return { ...INITIAL_STOCKS, ...upgraded };
    }
  } catch (e) {
    console.warn('Error reading initial stocks:', e);
  }
  return INITIAL_STOCKS;
}

const MarketContext = createContext(null);

/**
 * Enriches any stock data object with the dynamic AI engine (Scoring, Multi-Agent & Horizon Predictor)
 */
export function enrichStockWithAi(rawStock, weights, horizon = '3M') {
  if (!rawStock) return rawStock;
  const scoring = calculateAnsamaScores(rawStock, weights);
  const predictions = calculatePredictiveEstimates(rawStock, horizon, scoring.ansamaScore);

  const horizonTargets = {
    ...(rawStock.targets || {}),
    targetPrice: predictions.targetPrice,
    stopLoss: predictions.stopLoss,
    entryZoneMin: predictions.entryZoneMin,
    entryZoneMax: predictions.entryZoneMax,
  };

  const stockForDelib = {
    ...rawStock,
    targets: horizonTargets,
  };

  const deliberation = generateMultiAgentDeliberation(stockForDelib, scoring, predictions);

  return {
    ...rawStock,
    ansamaScore: scoring.ansamaScore,
    bias: scoring.bias,
    biasColor: scoring.biasColor,
    scores: scoring.scores,
    elevatingFactors: scoring.elevatingFactors,
    reducingFactors: scoring.reducingFactors,
    weightsUsed: scoring.weights,
    targets: horizonTargets,
    probabilities: {
      outperform3M: predictions.outperformProbability,
      positiveReturn: predictions.positiveReturnProbability,
      downsideRisk: predictions.downsideRisk,
      targetReturnPotential: predictions.targetReturnPotential,
      potentialLoss: predictions.potentialLoss,
      confidence: predictions.confidence,
      riskRewardRatio: predictions.riskRewardRatio,
      horizon: predictions.horizon,
      horizonKey: predictions.horizonKey,
      allHorizons: predictions.allHorizons,
    },
    agentsDeliberation: deliberation,
  };
}

export function MarketProvider({ children }) {
  const [aiWeights, setAiWeights] = useState(() => getStoredWeights());
  const [selectedHorizon, setSelectedHorizon] = useState('3M'); // '1M' | '3M' | '6M' | '12M'

  // Pre-enrich initial stock dictionary with localStorage support
  const [isBlankMode, setIsBlankMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(STORAGE_KEY_IS_BLANK) === 'true';
  });
  const [rawStocks, setRawStocks] = useState(() => getInitialStocks());
  const [selectedTicker, setSelectedTicker] = useState(() => {
    const initial = getInitialStocks();
    const keys = Object.keys(initial);
    return keys.length > 0 ? keys[0] : null;
  });
  const [indices, setIndices] = useState(INITIAL_INDICES);
  const [marketNews, setMarketNews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAiDeliberating, setIsAiDeliberating] = useState(false);
  const [lastSync, setLastSync] = useState(new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  const [apiState, setApiState] = useState({
    config: apiConfig.getConfig(),
    statuses: apiConfig.getProviderStatuses(),
  });
  const [freshnessAlerts, setFreshnessAlerts] = useState([]);

  // Track Record & Audit state (Etapa 4)
  const [recommendations, setRecommendations] = useState(() => getStoredRecommendations());

  // Memoized enriched stocks with AI evaluation
  const stocks = useMemo(() => {
    const result = {};
    for (const [key, val] of Object.entries(rawStocks)) {
      result[key] = enrichStockWithAi(val, aiWeights, selectedHorizon);
    }
    return result;
  }, [rawStocks, aiWeights, selectedHorizon]);

  // Dynamic audit summary KPI calculation
  const historicalSummary = useMemo(() => {
    return calculateHistoricalSummary(recommendations);
  }, [recommendations]);

  // Subscribe to API config changes
  useEffect(() => {
    const unsub = apiConfig.subscribe((updated) => {
      setApiState(updated);
    });
    return unsub;
  }, []);

  // Initial load
  useEffect(() => {
    let isMounted = true;

    async function init() {
      setIsLoading(true);
      try {
        const [loadedIndices, loadedNews, currentStockData] = await Promise.all([
          marketDataService.getIndices(),
          marketDataService.getMarketNews(),
          selectedTicker ? marketDataService.getStock(selectedTicker) : Promise.resolve(null),
        ]);

        if (isMounted) {
          if (loadedIndices) setIndices(loadedIndices);
          if (loadedNews) setMarketNews(loadedNews);
          if (currentStockData && selectedTicker) {
            setRawStocks((prev) => ({
              ...prev,
              [selectedTicker]: currentStockData,
            }));
          }
          setFreshnessAlerts(marketDataService.checkDataFreshness());
          setLastSync(new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        }
      } catch (err) {
        console.warn('Initial market load error:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    init();
    return () => { isMounted = false; };
  }, []);

  // Load or refresh a specific stock when selected
  const selectTicker = useCallback(async (ticker) => {
    if (!ticker) return;
    const clean = ticker.toUpperCase().split('.')[0];
    setSelectedTicker(clean);

    // If we don't have fresh data for this ticker, fetch it
    if (!rawStocks[clean] || !rawStocks[clean]._lastSyncTimestamp || (Date.now() - rawStocks[clean]._lastSyncTimestamp > 60000)) {
      setIsLoading(true);
      try {
        const stockData = await marketDataService.getStock(clean);
        if (stockData) {
          setRawStocks((prev) => {
            const updated = {
              ...prev,
              [clean]: stockData,
            };
            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem(STORAGE_KEY_CUSTOM_STOCKS, JSON.stringify(updated));
              } catch (e) {
                console.warn('Error persisting stock selection:', e);
              }
            }
            return updated;
          });
        }
      } catch (err) {
        console.warn(`Error loading stock ${clean}:`, err);
      } finally {
        setIsLoading(false);
      }
    }
  }, [rawStocks]);

  // Re-run AI deliberation explicitly
  const runAiDeliberation = useCallback(async () => {
    setIsAiDeliberating(true);
    await new Promise(res => setTimeout(res, 800));
    setRawStocks(prev => ({ ...prev }));
    setIsAiDeliberating(false);
  }, []);

  // Update AI custom weights
  const updateAiWeights = useCallback((newWeights) => {
    setAiWeights(newWeights);
    saveStoredWeights(newWeights);
  }, []);

  // Record a recommendation into track record (Etapa 4)
  const recordRecommendation = useCallback((stockToRecord, horizon) => {
    const targetStock = stockToRecord || stocks[selectedTicker] || Object.values(stocks)[0];
    if (!targetStock) return null;
    const { updatedList, newEntry } = recordNewRecommendation(targetStock, horizon || selectedHorizon);
    setRecommendations(updatedList);
    return newEntry;
  }, [stocks, selectedTicker, selectedHorizon]);

  // Live audit verification against market (Etapa 4)
  const auditLiveRecommendations = useCallback(() => {
    setRecommendations((prev) => {
      const audited = auditRecommendationsAgainstLive(prev, stocks);
      saveStoredRecommendations(audited);
      return audited;
    });
  }, [stocks]);

  // Restore/import full recommendations from backup
  const restoreRecommendations = useCallback((newList) => {
    if (Array.isArray(newList)) {
      setRecommendations(newList);
      saveStoredRecommendations(newList);
    }
  }, []);

  // Refresh active stock data
  const refreshActiveStock = useCallback(async () => {
    setIsLoading(true);
    try {
      const updated = await marketDataService.getStock(selectedTicker, true);
      const updatedIndices = await marketDataService.getIndices(true);
      const updatedNews = await marketDataService.getMarketNews(true);

      if (updated) {
        setRawStocks((prev) => ({
          ...prev,
          [selectedTicker]: updated,
        }));
      }
      if (updatedIndices) setIndices(updatedIndices);
      if (updatedNews) setMarketNews(updatedNews);

      setFreshnessAlerts(marketDataService.checkDataFreshness());
      setLastSync(new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch (err) {
      console.warn('Refresh error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedTicker]);

  // Refresh entire terminal dataset
  const refreshAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const activeSymbols = Object.keys(rawStocks);
      const [updatedIndices, updatedNews] = await Promise.all([
        marketDataService.getIndices(true),
        marketDataService.getMarketNews(true),
      ]);

      if (activeSymbols.length > 0) {
        const refreshed = {};
        for (const sym of activeSymbols) {
          refreshed[sym] = await marketDataService.getStock(sym, true);
        }
        setRawStocks(refreshed);
      }
      if (updatedIndices) setIndices(updatedIndices);
      if (updatedNews) setMarketNews(updatedNews);

      setFreshnessAlerts(marketDataService.checkDataFreshness());
      setLastSync(new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch (err) {
      console.warn('Refresh all error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [rawStocks]);

  // Update API configuration
  const updateApiConfig = useCallback((newConfig) => {
    apiConfig.saveConfig(newConfig);
  }, []);

  // Test provider connection
  const testProvider = useCallback(async (providerId) => {
    return await apiConfig.testConnection(providerId);
  }, []);

  // Clear cache
  const clearCache = useCallback(() => {
    marketDataService.clearAllCache();
    setFreshnessAlerts([]);
  }, []);

  // Clear all stocks & history (Blank slate mode requested by user)
  const clearAllStocks = useCallback(() => {
    setRawStocks({});
    setSelectedTicker(null);
    setIsBlankMode(true);
    setRecommendations(clearStoredRecommendations());
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_IS_BLANK, 'true');
        localStorage.setItem(STORAGE_KEY_CUSTOM_STOCKS, JSON.stringify({}));
      } catch (e) {
        console.warn('Error saving blank mode state:', e);
      }
    }
  }, []);

  // Restore default benchmark/demo stocks & history
  const restoreDefaultStocks = useCallback(() => {
    setRawStocks(INITIAL_STOCKS);
    setSelectedTicker('NVDA');
    setIsBlankMode(false);
    setRecommendations(resetDefaultRecommendations());
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEY_IS_BLANK);
        localStorage.removeItem(STORAGE_KEY_CUSTOM_STOCKS);
      } catch (e) {
        console.warn('Error resetting demo stocks:', e);
      }
    }
  }, []);

  // Direct history clear / restore controls
  const clearHistory = useCallback(() => {
    setRecommendations(clearStoredRecommendations());
  }, []);

  const restoreDefaultHistory = useCallback(() => {
    setRecommendations(resetDefaultRecommendations());
  }, []);

  // Add a user custom stock (from form, catalog or ticker input)
  const addCustomStock = useCallback((stockInput) => {
    let newStockObj;
    if (typeof stockInput === 'string') {
      newStockObj = createCustomStock({ symbol: stockInput });
    } else {
      newStockObj = createCustomStock(stockInput);
    }

    const cleanSymbol = newStockObj.symbol.toUpperCase().split('.')[0];
    const key = cleanSymbol;

    setRawStocks(prev => {
      const updated = { ...prev, [key]: newStockObj };
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY_CUSTOM_STOCKS, JSON.stringify(updated));
        } catch (e) {
          console.warn('Error persisting custom stock:', e);
        }
      }
      return updated;
    });

    setSelectedTicker(key);
    return newStockObj;
  }, []);

  // Remove a stock from the analyzed universe
  const removeStock = useCallback((symbol) => {
    if (!symbol) return;
    const clean = symbol.toUpperCase().split('.')[0];
    setRawStocks(prev => {
      const updated = { ...prev };
      delete updated[clean];
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY_CUSTOM_STOCKS, JSON.stringify(updated));
        } catch (e) {
          console.warn('Error persisting removal:', e);
        }
      }
      return updated;
    });

    setSelectedTicker(prev => {
      if (prev === clean) {
        const remaining = Object.keys(rawStocks).filter(k => k !== clean);
        return remaining.length > 0 ? remaining[0] : null;
      }
      return prev;
    });
  }, [rawStocks]);

  // Search tickers
  const searchTickers = useCallback(async (query) => {
    return await marketDataService.searchSymbols(query);
  }, []);

  // Graceful current stock resolution
  const currentStock = (selectedTicker && stocks[selectedTicker]) 
    ? stocks[selectedTicker] 
    : (Object.values(stocks)[0] || null);

  const value = {
    stocks,
    selectedTicker,
    currentStock,
    indices,
    marketNews,
    isLoading,
    isAiDeliberating,
    lastSync,
    isBlankMode,
    apiConfig: apiState.config,
    providerStatuses: apiState.statuses,
    isLiveMode: apiState.config.connectionMode === 'live',
    freshnessAlerts,
    aiWeights,
    selectedHorizon,
    recommendations,
    historicalSummary,
    recordRecommendation,
    auditLiveRecommendations,
    restoreRecommendations,
    setSelectedHorizon,
    updateAiWeights,
    runAiDeliberation,
    selectTicker,
    refreshActiveStock,
    refreshAll,
    updateApiConfig,
    testProvider,
    clearCache,
    searchTickers,
    clearAllStocks,
    restoreDefaultStocks,
    clearHistory,
    restoreDefaultHistory,
    addCustomStock,
    removeStock,
    popularCatalog: POPULAR_STOCKS_CATALOG,
  };

  return <MarketContext.Provider value={value}>{children}</MarketContext.Provider>;
}

export function useMarket() {
  const context = useContext(MarketContext);
  if (!context) {
    throw new Error('useMarket must be used within a MarketProvider');
  }
  return context;
}
