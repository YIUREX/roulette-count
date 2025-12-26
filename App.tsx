
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { GameMode, StreakState, ModeConfig } from './types';
import { DEFAULT_MODE_CONFIGS } from './constants';
import { StatCard } from './components/StatCard';
import { HistoryLog } from './components/HistoryLog';
import { ProbabilityGauge } from './components/ProbabilityGauge';
import { CustomizerView } from './components/CustomizerView';

const STORAGE_KEYS = {
  STATES: 'racha_app_states_v3',
  MODE: 'racha_app_mode_v3',
  THEME: 'racha_app_theme_v3',
  CONFIGS: 'racha_app_configs_v3',
  ACCENT: 'racha_app_accent_v3'
};

const App: React.FC = () => {
  const [view, setView] = useState<'main' | 'customize'>('main');
  const [activeMode, setActiveMode] = useState<GameMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MODE);
    return (saved as GameMode) || GameMode.RED_BLACK;
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [accentColor, setAccentColor] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ACCENT);
    return saved || '#6366f1';
  });

  const [showModeMenu, setShowModeMenu] = useState(false);
  
  const [configs, setConfigs] = useState<Record<GameMode, ModeConfig>>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CONFIGS);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return DEFAULT_MODE_CONFIGS;
  });

  const [states, setStates] = useState<Record<GameMode, StreakState>>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.STATES);
    let initialStates: any = {};
    if (saved) {
      try { initialStates = JSON.parse(saved); } catch (e) { console.error(e); }
    }
    Object.values(GameMode).forEach(m => {
      if (!initialStates[m]) {
        initialStates[m] = { activeId: null, count: 0, history: [] };
      }
    });
    return initialStates;
  });

  useEffect(() => {
    document.documentElement.style.setProperty('--accent-color', accentColor);
    localStorage.setItem(STORAGE_KEYS.ACCENT, accentColor);
  }, [accentColor]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(isDark));
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => { localStorage.setItem(STORAGE_KEYS.STATES, JSON.stringify(states)); }, [states]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.MODE, activeMode); }, [activeMode]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.CONFIGS, JSON.stringify(configs)); }, [configs]);

  const currentConfig = configs[activeMode];
  const currentState = states[activeMode] || { activeId: null, count: 0, history: [] };

  const calculateProbability = useCallback((count: number, totalOptions: number) => {
    if (count === 0) return 100 / totalOptions;
    // La fórmula de probabilidad de racha: (1/opciones)^n
    return (100 / totalOptions) * Math.pow(1 / totalOptions, count);
  }, []);

  const handleInput = (optionId: string) => {
    setStates(prev => {
      const modeState = prev[activeMode];
      const isZero = optionId === 'ZERO';
      const isRepeat = !isZero && modeState.activeId === optionId;
      
      return {
        ...prev,
        [activeMode]: {
          activeId: isZero ? null : optionId,
          count: isRepeat ? modeState.count + 1 : (isZero ? 0 : 1),
          history: [{ optionId, mode: activeMode }, ...modeState.history].slice(0, 20)
        }
      };
    });
  };

  const handleUndo = () => {
    setStates(prev => {
      const modeState = prev[activeMode];
      if (!modeState || modeState.history.length === 0) return prev;
      const newHistory = modeState.history.slice(1);
      let newCount = 0;
      let newActiveId = null;
      if (newHistory.length > 0) {
        newActiveId = newHistory[0].optionId === 'ZERO' ? null : newHistory[0].optionId;
        if (newActiveId) {
          for (const item of newHistory) {
            if (item.optionId === newActiveId) newCount++;
            else break;
          }
        }
      }
      return { ...prev, [activeMode]: { activeId: newActiveId, count: newCount, history: newHistory } };
    });
  };

  const resetCurrent = () => {
    setStates(prev => ({
      ...prev,
      [activeMode]: { activeId: null, count: 0, history: [] }
    }));
  };

  const updateOptionColor = (mode: GameMode, optionId: string, newColor: string) => {
    setConfigs(prev => {
      const newOptions = prev[mode].options.map(opt => 
        opt.id === optionId ? { ...opt, color: newColor } : opt
      );
      return {
        ...prev,
        [mode]: { ...prev[mode], options: newOptions }
      };
    });
  };

  const activeStreakInfo = useMemo(() => {
    const numOptions = currentConfig.options.length;
    const probRepeat = calculateProbability(currentState.count, numOptions);
    const probOpposite = 100 - probRepeat;
    const activeOpt = currentConfig.options.find(o => o.id === currentState.activeId);
    
    return {
      repeatLabel: activeOpt ? activeOpt.label : "Selecciona",
      probRepeat,
      probOpposite,
      count: currentState.count,
      activeColor: activeOpt ? activeOpt.color : "bg-slate-400 dark:bg-slate-700",
    };
  }, [currentState, currentConfig, calculateProbability]);

  if (view === 'customize') {
    return (
      <CustomizerView 
        configs={configs}
        appAccentColor={accentColor}
        onUpdateAppAccent={setAccentColor}
        onBack={() => setView('main')} 
        onUpdateColor={updateOptionColor}
      />
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] w-full p-4 gap-4 max-w-md mx-auto overflow-hidden transition-colors duration-500">
      <header className="flex flex-col gap-3">
        <div className="flex justify-between items-center px-2">
          <button 
            onClick={() => setShowModeMenu(true)}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 transition-all hover:scale-110 active:scale-90"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h7" /></svg>
          </button>
          <div className="flex flex-col items-center">
            <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-[0.2em] uppercase transition-colors">ROULETTE COUNT</h1>
            <span className="text-[8px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">{activeMode}</span>
          </div>
          <button 
            onClick={() => setIsDark(!isDark)}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 transition-all hover:scale-110 active:scale-90"
          >
            {isDark ? <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 18v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg> : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>}
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-4 overflow-hidden relative">
        <div className="glass-panel rounded-[2.5rem] p-4 flex flex-col items-center justify-between flex-1 min-h-0 bg-white/70 dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 shadow-xl transition-all">
          
          <ProbabilityGauge 
            repeatProb={activeStreakInfo.probRepeat}
            oppProb={activeStreakInfo.probOpposite}
            activeColor={activeStreakInfo.activeColor}
            oppColor="bg-slate-400"
            repeatLabel={activeStreakInfo.repeatLabel}
            oppLabel="Cambio"
            streakCount={activeStreakInfo.count}
            isDark={isDark}
          />

          <div className="w-full flex flex-col gap-3">
            {/* BOTÓN CERO: Crucial para tracking real */}
            <button 
              onClick={() => handleInput('ZERO')}
              className="w-full py-3 rounded-2xl bg-emerald-600/10 dark:bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-black uppercase tracking-[0.3em] text-[10px] active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Marcar Cero (0)
            </button>

            <div className={`grid ${currentConfig.options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'} gap-2 w-full animate-slide-up`}>
              {currentConfig.options.map((opt) => (
                <StatCard 
                  key={opt.id}
                  label={opt.label}
                  count={currentState.activeId === opt.id ? currentState.count : 0}
                  color={opt.color}
                  onAdd={() => handleInput(opt.id)}
                  isActive={currentState.activeId === opt.id}
                  isDark={isDark}
                />
              ))}
            </div>
          </div>
        </div>

        {showModeMenu && (
          <div className="absolute inset-0 z-50 bg-white/98 dark:bg-slate-950/98 backdrop-blur-2xl rounded-[2.5rem] flex flex-col p-8 animate-panel-in shadow-2xl border border-slate-200/50 dark:border-white/10 overflow-hidden">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-widest">MODOS</h2>
              <button onClick={() => setShowModeMenu(false)} className="w-12 h-12 flex items-center justify-center rounded-full bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-white active:scale-90 transition-all border border-slate-200 dark:border-transparent">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 pr-1">
              <div className="grid grid-cols-1 gap-3">
                {Object.values(GameMode).map((m) => (
                  <button
                    key={m}
                    onClick={() => { setActiveMode(m); setShowModeMenu(false); }}
                    className={`flex items-center justify-between w-full py-6 px-6 rounded-2xl transition-all border-2 ${
                      activeMode === m 
                        ? 'bg-accent text-white border-accent shadow-xl shadow-accent/30' 
                        : 'bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-400 border-slate-100 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/10 active:bg-slate-200 dark:active:bg-white/15'
                    }`}
                  >
                    <span className={`font-black uppercase tracking-widest text-sm ${activeMode === m ? 'text-white' : ''}`}>{m}</span>
                    {activeMode === m && (
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>

              <div className="pt-8 border-t border-slate-100 dark:border-white/10 flex flex-col gap-4">
                <button 
                  onClick={() => { setView('customize'); setShowModeMenu(false); }}
                  className="w-full py-6 rounded-2xl bg-accent/10 text-accent border-2 border-accent/20 font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 active:scale-95 transition-all shadow-md active:bg-accent/20"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  Personalizar Diseño
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3 h-28 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex justify-between items-center px-1">
            <h2 className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700"></span>
              Historial
            </h2>
            <div className="flex items-center gap-4">
              <button onClick={handleUndo} disabled={currentState.history.length === 0}
                className={`text-[10px] font-black uppercase transition-all p-1 flex items-center gap-1 active:scale-90 ${
                  currentState.history.length > 0 ? 'text-accent opacity-100 cursor-pointer' : 'text-slate-400 opacity-0 pointer-events-none'
                }`}
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" /></svg>
                Deshacer
              </button>
              <button 
                onClick={resetCurrent} 
                className="text-[10px] font-black text-red-500 hover:text-red-400 uppercase transition-all p-1 active:scale-90"
              >
                Limpiar
              </button>
            </div>
          </div>
          <HistoryLog history={currentState.history} config={currentConfig} />
        </div>
      </main>
    </div>
  );
};

export default App;
