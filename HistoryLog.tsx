
import React from 'react';
import { GameMode, ModeConfig } from '../types';

interface HistoryLogProps {
  history: Array<{ optionId: string; mode: GameMode }>;
  config: ModeConfig;
}

export const HistoryLog: React.FC<HistoryLogProps> = ({ history, config }) => {
  if (history.length === 0) {
    return (
      <div className="flex-1 glass-panel rounded-2xl flex items-center justify-center text-[10px] text-slate-400 dark:text-slate-600 bg-white/50 dark:bg-slate-900/30 border border-slate-200 dark:border-white/5 uppercase font-black tracking-tighter transition-colors">
        Esperando datos...
      </div>
    );
  }

  return (
    <div className="flex-1 glass-panel rounded-2xl p-2.5 flex items-center overflow-x-auto no-scrollbar gap-2 bg-white/50 dark:bg-slate-900/30 border border-slate-200 dark:border-white/5 transition-colors shadow-inner">
      {history.map((item, idx) => {
        if (item.optionId === 'ZERO') {
          return (
            <div 
              key={idx}
              className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-[10px] font-black text-white shadow-lg animate-pop bg-emerald-600"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              0
            </div>
          );
        }
        
        const opt = config.options.find(o => o.id === item.optionId);
        const isHex = opt?.color.startsWith('#');
        return (
          <div 
            key={idx}
            className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-[10px] font-black text-white shadow-lg animate-pop duration-300 ${
              opt && !isHex ? opt.color : (!opt ? 'bg-slate-500' : '')
            }`}
            style={{ ...((isHex ? { backgroundColor: opt?.color } : {})), animationDelay: `${idx * 0.05}s` }}
          >
            {opt ? opt.shortLabel : '?'}
          </div>
        );
      })}
    </div>
  );
};
