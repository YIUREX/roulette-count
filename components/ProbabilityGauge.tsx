
import React from 'react';
import { AnimatedNumber } from './AnimatedNumber';

interface ProbabilityGaugeProps {
  repeatProb: number;
  oppProb: number;
  activeColor: string;
  oppColor: string;
  repeatLabel: string;
  oppLabel: string;
  streakCount: number;
  isDark: boolean;
}

export const ProbabilityGauge: React.FC<ProbabilityGaugeProps> = ({ 
  repeatProb, 
  oppProb, 
  activeColor, 
  oppColor,
  repeatLabel,
  oppLabel,
  streakCount,
  isDark
}) => {
  const size = 180;
  const strokeWidth = 16;
  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  
  const repeatOffset = circumference - (repeatProb / 100) * circumference;
  const isHighStreak = streakCount >= 3;
  const isDangerous = streakCount >= 6; 
  const isNeutral = streakCount === 0;
  const isHex = activeColor.startsWith('#');

  // Determinar color de racha: Naranja para racha peligrosa, o el color activo
  let gaugeColor = isHex ? activeColor : null;
  if (isDangerous) gaugeColor = '#f97316'; 

  return (
    <div className="flex flex-col items-center justify-center w-full min-h-0 flex-1 py-4 transition-transform duration-700">
      <div className={`relative mb-4 group ${isHighStreak ? 'streak-active' : ''}`}>
        
        {/* Streak Alert Rings */}
        {isHighStreak && (
          <div 
            className={`absolute inset-0 z-0 ${!gaugeColor && !isHex ? activeColor.replace('bg-', 'text-') : ''}`}
            style={{ color: gaugeColor || activeColor }}
          >
            <div className="streak-ring streak-ring-1" />
            <div className="streak-ring streak-ring-2" />
            <div className="streak-ring streak-ring-3" />
          </div>
        )}

        {/* Dynamic Glow - Pulso moderado */}
        <div 
          className={`absolute inset-4 rounded-full blur-[45px] opacity-25 transition-all duration-1000 ${
            !isNeutral && !isHex && !gaugeColor ? activeColor : (isNeutral ? 'bg-slate-400 dark:bg-slate-700' : '')
          } ${isHighStreak ? (isDangerous ? 'animate-pulse-med' : 'animate-pulse-slow') : ''}`}
          style={gaugeColor ? { backgroundColor: gaugeColor } : (isHex ? { backgroundColor: activeColor } : {})}
        />
        
        <svg width={size} height={size} className="transform -rotate-90 relative z-10 transition-all duration-700">
          <circle
            cx={center}
            cy={center}
            r={radius}
            stroke={isDark ? "#1e293b" : "#e2e8f0"}
            strokeWidth={strokeWidth}
            fill="transparent"
            className="transition-colors duration-500"
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            stroke={gaugeColor || "currentColor"}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            style={{ 
              strokeDashoffset: repeatOffset,
              transition: 'all(0.8s cubic-bezier(0.34, 1.56, 0.64, 1))'
            }}
            strokeLinecap="round"
            fill="transparent"
            className={`${!isNeutral && !gaugeColor ? activeColor.replace('bg-', 'text-') : (isNeutral ? 'text-slate-400 dark:text-slate-600' : '')}`}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-20">
          <div className="flex flex-col items-center text-center transition-transform duration-700">
            <span className={`text-[9px] font-black uppercase leading-none tracking-[0.2em] mb-1 ${
              isDangerous ? 'text-orange-500' : 'text-slate-400 dark:text-slate-500'
            }`}>
              {isDangerous ? 'PELIGRO RACHA' : 'REPETIR'}
            </span>
            
            <AnimatedNumber 
              value={repeatProb} 
              decimals={2} 
              className={`text-4xl font-black transition-all duration-500 ${
                isDangerous ? 'text-orange-500' : (!isNeutral ? 'text-slate-900 dark:text-white' : 'text-slate-300 dark:text-slate-700')
              } ${isHighStreak ? 'scale-105' : ''}`}
            />
            <div className="flex items-center text-[14px] font-black text-slate-400 dark:text-slate-500 mt-[-4px] mb-1">%</div>

            <div className={`h-px w-10 my-1 transition-colors ${isDangerous ? 'bg-orange-500/50' : 'bg-slate-200 dark:bg-slate-800'}`} />
            
            <div className="flex items-baseline gap-0.5">
              <AnimatedNumber 
                value={oppProb} 
                decimals={1} 
                className={`text-2xl font-bold transition-all duration-500 ${
                  !isNeutral ? 'text-emerald-500 dark:text-emerald-400' : 'text-slate-300 dark:text-slate-700'
                }`}
              />
              <span className={`text-[10px] font-bold ${!isNeutral ? 'text-emerald-500/60' : 'text-slate-300/60'}`}>%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center px-4 animate-slide-up relative z-10 transition-all duration-700">
        <h3 className={`text-base font-black uppercase tracking-tight truncate max-w-[200px] transition-all duration-500 ${
          isDangerous ? 'text-orange-600 dark:text-orange-400' :
          (isHighStreak ? 'text-amber-500 dark:text-amber-400 scale-105' : 
          (!isNeutral ? 'text-slate-800 dark:text-white' : 'text-slate-400 dark:text-slate-600'))
        }`}>
          {!isNeutral ? `Racha de ${streakCount}` : 'Selecciona un resultado'}
        </h3>
        {isDangerous && (
          <div className="text-[8px] font-black text-orange-500/80 uppercase tracking-widest mt-1">
            Probabilidad de cambio alta
          </div>
        )}
      </div>
    </div>
  );
};
