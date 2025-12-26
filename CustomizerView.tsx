
import React, { useState } from 'react';
import { GameMode, ModeConfig } from '../types';

interface CustomizerViewProps {
  configs: Record<GameMode, ModeConfig>;
  appAccentColor: string;
  onUpdateAppAccent: (color: string) => void;
  onBack: () => void;
  onUpdateColor: (mode: GameMode, optionId: string, color: string) => void;
}

const COLOR_PALETTE = [
  '#dc2626', '#0f172a', '#059669', '#4f46e5', 
  '#d97706', '#0d9488', '#7c3aed', '#c026d3', 
  '#0891b2', '#e11d48', '#ea580c', '#2563eb'
];

export const CustomizerView: React.FC<CustomizerViewProps> = ({ 
  configs, 
  appAccentColor, 
  onUpdateAppAccent, 
  onBack, 
  onUpdateColor 
}) => {
  const [activeMode, setActiveMode] = useState<GameMode>(GameMode.RED_BLACK);
  const currentConfig = configs[activeMode];
  const [selectedOptId, setSelectedOptId] = useState<string>(currentConfig.options[0].id);
  const [showColorModal, setShowColorModal] = useState<'option' | 'app' | null>(null);
  const [tempColor, setTempColor] = useState('#ffffff');

  const isHex = (color: string) => color.startsWith('#');
  const activeOptionColor = currentConfig.options.find(o => o.id === selectedOptId)?.color || '';

  const openPicker = (type: 'option' | 'app', initial: string) => {
    // If initial is a tailwind class like bg-red-600, we convert or just use a default
    const color = initial.startsWith('#') ? initial : '#6366f1';
    setTempColor(color);
    setShowColorModal(type);
  };

  const handleApplyColor = () => {
    if (showColorModal === 'option') {
      onUpdateColor(activeMode, selectedOptId, tempColor);
    } else if (showColorModal === 'app') {
      onUpdateAppAccent(tempColor);
    }
    setShowColorModal(null);
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full p-4 gap-4 max-w-md mx-auto overflow-hidden bg-slate-50 dark:bg-[#020617] transition-colors duration-500 relative">
      <header className="flex justify-between items-center px-2 py-2">
        <button 
          onClick={onBack}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 active:scale-90 transition-all hover:bg-slate-300 dark:hover:bg-slate-700"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex flex-col items-center">
          <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-[0.2em] uppercase">DISEÑO</h1>
          <span className="text-[8px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">Personalizar Aplicación</span>
        </div>
        <div className="w-10" />
      </header>

      <main className="flex-1 flex flex-col gap-4 overflow-hidden relative">
        <div className="glass-panel rounded-[2.5rem] p-6 flex flex-col gap-6 flex-1 min-h-0 bg-white/70 dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 shadow-xl transition-all overflow-y-auto no-scrollbar animate-slide-up">
          
          {/* SECTOR: COLOR DE LA APP */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
               <div className="w-1.5 h-4 bg-accent rounded-full" />
               <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Color de la App</label>
            </div>
            <div className="flex items-center gap-3">
               <button 
                 onClick={() => openPicker('app', appAccentColor)}
                 className="flex-1 py-3 px-4 rounded-xl flex items-center justify-between bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 active:scale-95 transition-all"
               >
                 <span className="text-[10px] font-black text-slate-500 uppercase">Principal</span>
                 <div className="w-6 h-6 rounded-lg border border-white/20 shadow-sm" style={{ backgroundColor: appAccentColor }} />
               </button>
            </div>
          </section>

          {/* SECTOR: MODO */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
               <div className="w-1.5 h-4 bg-slate-400 rounded-full" />
               <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Modo de Juego</label>
            </div>
            <div className="flex overflow-x-auto no-scrollbar gap-2 pb-1">
              {Object.values(GameMode).map(m => (
                <button
                  key={m}
                  onClick={() => {
                    setActiveMode(m);
                    setSelectedOptId(configs[m].options[0].id);
                  }}
                  className={`flex-shrink-0 px-4 py-2.5 rounded-xl font-black text-[9px] uppercase transition-all border ${
                    activeMode === m 
                      ? 'bg-accent text-white border-accent shadow-lg shadow-accent/20' 
                      : 'bg-white/50 dark:bg-white/5 text-slate-400 border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </section>

          {/* SECTOR: OPCIÓN */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
               <div className="w-1.5 h-4 bg-slate-400 rounded-full" />
               <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Seleccionar Opción</label>
            </div>
            <div className="flex gap-2">
              {currentConfig.options.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setSelectedOptId(opt.id)}
                  className={`flex-1 py-3 rounded-xl font-black uppercase text-[10px] transition-all border-2 ${
                    selectedOptId === opt.id 
                      ? 'border-accent bg-accent/5 text-accent' 
                      : 'border-transparent bg-white/50 dark:bg-white/5 text-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          {/* SECTOR: COLORES */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
               <div className="w-1.5 h-4 bg-slate-400 rounded-full" />
               <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Paleta para {currentConfig.options.find(o => o.id === selectedOptId)?.label}</label>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {COLOR_PALETTE.map(color => (
                <button
                  key={color}
                  onClick={() => onUpdateColor(activeMode, selectedOptId, color)}
                  className={`aspect-square rounded-2xl transition-all active:scale-90 shadow-md ${
                    activeOptionColor === color 
                      ? 'ring-4 ring-accent ring-offset-4 dark:ring-offset-slate-900 scale-105 z-10' 
                      : 'hover:scale-105 opacity-90'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
              
              {/* Botón Personalizado Mejorado */}
              <button 
                onClick={() => openPicker('option', activeOptionColor)}
                className="relative aspect-square rounded-2xl bg-white/80 dark:bg-white/5 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-white/20 transition-all hover:border-accent group overflow-hidden"
              >
                 <div 
                   className="w-8 h-8 rounded-full border-2 border-white/20 shadow-xl flex items-center justify-center transition-transform group-hover:scale-110"
                   style={{ backgroundColor: isHex(activeOptionColor) && !COLOR_PALETTE.includes(activeOptionColor) ? activeOptionColor : 'transparent' }}
                 >
                    {(!isHex(activeOptionColor) || COLOR_PALETTE.includes(activeOptionColor)) && (
                      <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                      </svg>
                    )}
                 </div>
                 <span className="text-[7px] font-black text-slate-400 dark:text-slate-500 uppercase mt-1">NUEVO</span>
              </button>
            </div>
          </section>

          {/* PANEL DE PREVISUALIZACIÓN */}
          <section className="mt-auto p-5 rounded-[2rem] bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex flex-col items-center gap-4 transition-all">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Vista Previa Real</span>
            <div className="flex flex-wrap justify-center gap-5 w-full">
              {currentConfig.options.map(opt => (
                <div key={opt.id} className="flex flex-col items-center gap-2 animate-pop">
                  <div 
                    className={`w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center text-white font-black text-sm transition-all duration-500 ${selectedOptId === opt.id ? 'ring-2 ring-accent ring-offset-2 dark:ring-offset-slate-900' : ''}`}
                    style={isHex(opt.color) ? { backgroundColor: opt.color } : {}}
                  >
                    {opt.shortLabel}
                  </div>
                  <span className={`text-[8px] font-black transition-colors ${selectedOptId === opt.id ? 'text-accent' : 'text-slate-500 dark:text-slate-400'} uppercase max-w-[65px] text-center leading-tight`}>
                    {opt.label}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <button 
          onClick={onBack}
          className="w-full py-5 rounded-[1.8rem] bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black uppercase tracking-[0.2em] text-xs active:scale-95 transition-all shadow-2xl animate-slide-up"
          style={{ animationDelay: '0.1s' }}
        >
          Aplicar y Salir
        </button>
      </main>

      {/* CUSTOM COLOR PICKER MODAL */}
      {showColorModal && (
        <div className="absolute inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-md animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full rounded-[2.5rem] p-8 shadow-2xl border border-white/10 animate-pop flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-widest">Color Personal</h3>
              <button onClick={() => setShowColorModal(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="flex flex-col items-center gap-6">
              <div 
                className="w-24 h-24 rounded-3xl shadow-2xl border-4 border-white/20 relative group overflow-hidden"
                style={{ backgroundColor: tempColor }}
              >
                <input 
                  type="color" 
                  value={tempColor} 
                  onChange={(e) => setTempColor(e.target.value)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 bg-black/20 transition-opacity">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                </div>
              </div>

              <div className="w-full space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Código HEX</label>
                <input 
                  type="text" 
                  value={tempColor.toUpperCase()}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.startsWith('#') && val.length <= 7) setTempColor(val);
                  }}
                  className="w-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl py-4 px-6 text-center text-lg font-black tracking-widest text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all uppercase"
                />
              </div>
            </div>

            <button 
              onClick={handleApplyColor}
              className="w-full py-5 rounded-2xl bg-accent text-white font-black uppercase tracking-[0.2em] text-sm active:scale-95 transition-all shadow-lg"
            >
              Confirmar Color
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
