import React, { useState } from 'react';
import { LayoutDashboard, LineChart, BrainCircuit, ListOrdered, Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import IndicesBar from './components/IndicesBar';
import ErrorBoundary from './components/ErrorBoundary';

import DashboardScreen from './components/screens/DashboardScreen';
import AnalyzerScreen from './components/screens/AnalyzerScreen';
import AiReportScreen from './components/screens/AiReportScreen';
import WatchlistScreen from './components/screens/WatchlistScreen';
import ScreenerScreen from './components/screens/ScreenerScreen';
import ComparatorScreen from './components/screens/ComparatorScreen';
import HistoryScreen from './components/screens/HistoryScreen';

import AuthModal from './components/modals/AuthModal';
import SourcesModal from './components/modals/SourcesModal';
import BackupModal from './components/modals/BackupModal';
import AiConfigModal from './components/modals/AiConfigModal';
import AddStockModal from './components/modals/AddStockModal';

import { MarketProvider } from './context/MarketContext';
import { GlossaryProvider } from './context/GlossaryContext';

const SCREEN_TITLES = {
  dashboard: '1. Panel Principal',
  analyzer: '2. Analizador Cuantitativo de Valores',
  'ai-report': '3. Informe IA & Debate Multi-Agente',
  watchlist: '4. Lista de Seguimiento ANSAMA',
  screener: '5. Buscador de Oportunidades (Screener)',
  comparator: '6. Comparador de Empresas Cara a Cara',
  history: '7. Histórico y Auditoría de Predicciones',
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Security & Modals
  const [password, setPassword] = useState('ansama');
  const [isLocked, setIsLocked] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'auth' | 'sources' | 'backup' | null

  return (
    <MarketProvider>
      <GlossaryProvider>
      <div className="print-root flex h-screen w-screen overflow-hidden bg-[#070b18] text-slate-100 font-sans">
        {/* Lateral Dark Navy Sidebar (Desktop & Mobile Drawer) */}
        <Sidebar
          currentScreen={currentScreen}
          setCurrentScreen={setCurrentScreen}
          openModal={setActiveModal}
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        {/* Main Terminal Area */}
        <div className="print-main flex-1 flex flex-col h-full overflow-hidden min-w-0">
          {/* Header Bar */}
          <Header
            onLockTerminal={() => setIsLocked(true)}
            onOpenSources={() => setActiveModal('sources')}
            onOpenAddStock={() => setActiveModal('add-stock')}
            onToggleMobileMenu={() => setIsMobileMenuOpen(prev => !prev)}
            isMobileMenuOpen={isMobileMenuOpen}
          />

          {/* Global Market Indices Ticker Bar */}
          <IndicesBar />

          {/* Scrollable Content Viewport */}
          <main className="print-scroll flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 pb-20 md:pb-12 bg-[#080d1e]">
            {/* Formal Print / PDF Report Header (Hidden on screen, visible on print/PDF) */}
            <div className="print-only mb-4 pb-3 border-b-2 border-slate-300">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600">
                    ANSAMA ANALYTICS &bull; Terminal Bursátil Inteligente
                  </div>
                  <h1 className="text-lg font-black text-slate-900 mt-0.5">
                    {SCREEN_TITLES[currentScreen] || 'Informe del Terminal'}
                  </h1>
                </div>
                <div className="text-right text-xs font-mono text-slate-600">
                  <div>Fecha de emisión: {new Date().toLocaleDateString('es-ES')} {new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</div>
                  <div>Documento generado en formato imprimible / PDF</div>
                </div>
              </div>
            </div>

            <div className="max-w-[1600px] mx-auto pb-4 md:pb-12">
              <ErrorBoundary>
                {currentScreen === 'dashboard' && (
                  <DashboardScreen
                    setCurrentScreen={setCurrentScreen}
                    onOpenAddStock={() => setActiveModal('add-stock')}
                  />
                )}

                {currentScreen === 'analyzer' && (
                  <AnalyzerScreen
                    setCurrentScreen={setCurrentScreen}
                    onOpenAddStock={() => setActiveModal('add-stock')}
                  />
                )}

                {currentScreen === 'ai-report' && (
                  <AiReportScreen
                    onOpenAiConfig={() => setActiveModal('aiconfig')}
                    onOpenAddStock={() => setActiveModal('add-stock')}
                  />
                )}

                {currentScreen === 'watchlist' && (
                  <WatchlistScreen
                    setCurrentScreen={setCurrentScreen}
                    onOpenAddStock={() => setActiveModal('add-stock')}
                  />
                )}

                {currentScreen === 'screener' && (
                  <ScreenerScreen
                    setCurrentScreen={setCurrentScreen}
                    onOpenAddStock={() => setActiveModal('add-stock')}
                  />
                )}

                {currentScreen === 'comparator' && (
                  <ComparatorScreen
                    setCurrentScreen={setCurrentScreen}
                    onOpenAddStock={() => setActiveModal('add-stock')}
                  />
                )}

                {currentScreen === 'history' && (
                  <HistoryScreen
                    setCurrentScreen={setCurrentScreen}
                    onOpenAddStock={() => setActiveModal('add-stock')}
                  />
                )}
              </ErrorBoundary>
            </div>
          </main>

          {/* Mobile Bottom Navigation Bar (md:hidden) */}
          <nav className="no-print md:hidden fixed bottom-0 left-0 right-0 h-14 bg-[#090f20]/95 backdrop-blur-md border-t border-slate-800 flex items-center justify-around px-2 z-30 select-none">
            <button
              onClick={() => { setCurrentScreen('dashboard'); setIsMobileMenuOpen(false); }}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                currentScreen === 'dashboard' ? 'text-blue-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 mb-0.5" />
              <span className="text-[10px]">Panel</span>
            </button>

            <button
              onClick={() => { setCurrentScreen('analyzer'); setIsMobileMenuOpen(false); }}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                currentScreen === 'analyzer' ? 'text-blue-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LineChart className="w-4 h-4 mb-0.5" />
              <span className="text-[10px]">Analizador</span>
            </button>

            <button
              onClick={() => { setCurrentScreen('ai-report'); setIsMobileMenuOpen(false); }}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                currentScreen === 'ai-report' ? 'text-cyan-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BrainCircuit className="w-4 h-4 mb-0.5" />
              <span className="text-[10px]">Informe IA</span>
            </button>

            <button
              onClick={() => { setCurrentScreen('watchlist'); setIsMobileMenuOpen(false); }}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                currentScreen === 'watchlist' ? 'text-blue-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ListOrdered className="w-4 h-4 mb-0.5" />
              <span className="text-[10px]">Watchlist</span>
            </button>

            <button
              onClick={() => setIsMobileMenuOpen(prev => !prev)}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                isMobileMenuOpen ? 'text-cyan-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Menu className="w-4 h-4 mb-0.5" />
              <span className="text-[10px]">Menú</span>
            </button>
          </nav>
        </div>

        {/* Modals */}
        <AuthModal
          isOpen={activeModal === 'auth'}
          onClose={() => setActiveModal(null)}
          currentPassword={password}
          onChangePassword={setPassword}
          isLocked={isLocked}
          onUnlock={() => setIsLocked(false)}
        />

        <SourcesModal
          isOpen={activeModal === 'sources'}
          onClose={() => setActiveModal(null)}
        />

        <BackupModal
          isOpen={activeModal === 'backup'}
          onClose={() => setActiveModal(null)}
        />

        <AiConfigModal
          isOpen={activeModal === 'aiconfig'}
          onClose={() => setActiveModal(null)}
        />

        <AddStockModal
          isOpen={activeModal === 'add-stock'}
          onClose={() => setActiveModal(null)}
        />
      </div>
      </GlossaryProvider>
    </MarketProvider>
  );
}
