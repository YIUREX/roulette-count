
import React, { useState, useEffect } from 'react';
import { AnimatedNumber } from './AnimatedNumber';

interface StatCardProps {
  label: string;
  count: number;
  color: string;
  onAdd: () => void;
  isActive: boolean;
  isDark: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({ 
  label, 
  count, 
  color, 
  onAdd, 
  isActive,
  isDark
}) => {
  const [animate, setAnimate] = useState(false);
  const isHex = color.startsWith('#');

  // Niveles de intensidad revisados: simplificados sin "Modo Dios"
  const isHighStreak = count >= 3;
  const isDangerous = count >= 6; // Racha media-alta (Naranja)

  useEffect(() => {
    if (count !== 0) {
      setAnimate(true);
      const timer = setTimeout(() => setAnimate(false), 300);
      return () => clearTimeout(timer);
    }
  }, [count]);

  // Escala progresiva controlada
  const scale = isDangerous ? 1.05 : (isHighStreak ? 1.02 : 1);
  const glowIntensity = Math.min(count * 3, 30);
  const shadowColor = isDangerous ? 'rgba(249, 115, 22, 0.4)' : 'rgba(255, 255, 255, 0.1)';

  return (
    <div 
      className={`relative flex flex-col items-center p-2 rounded-xl transition-all duration-500 ${
        isActive 
          ? 'bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 shadow-sm' 
          : 'bg-slate-200/30 dark:bg-slate-900/30 border border-transparent opacity-60'
      } ${animate ? 'animate-pop' : ''} ${isHighStreak ? 'ring-2 ring-accent/10' : ''}`}
      style={{ transform: `scale(${scale})` }}
    >
      <div className="flex justify-center items-center w-full mb-2 px-1 text-center h-4">
        <span className={`text-[7px] font-black uppercase tracking-widest transition-colors leading-tight ${
          isDangerous ? 'text-orange-500' : 'text-slate-500 dark:text-slate-400'
        }`}>
          {isDangerous ? 'RACHA ALTA' : label}
        </span>
      </div>

      <button
        onClick={onAdd}
        style={{
          ...(isHex ? { backgroundColor: color } : {}),
          boxShadow: isHighStreak ? `0 0 ${glowIntensity}px ${shadowColor}` : 'none'
        }}
        className={`w-full py-4 rounded-xl font-black transition-all active:scale-90 shadow-lg ${!isHex ? color : ''} text-white flex flex-col items-center justify-center gap-0 active:brightness-90 hover:brightness-110 min-h-[70px] relative overflow-hidden ${
          isDangerous ? 'animate-pulse-med' : (isHighStreak ? 'animate-pulse-slow' : '')
        }`}
      >
        <div className="relative z-10 flex flex-col items-center">
          <AnimatedNumber 
            value={count} 
            className="font-black leading-none transition-all text-2xl"
          />
          <span className="text-[7px] opacity-80 uppercase tracking-tighter mt-1 font-bold">
            Racha
          </span>
        </div>
        
        {isHighStreak && (
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 pointer-events-none animate-pulse" />
        )}
      </button>
    </div>
  );
};
