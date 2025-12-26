
import { GameMode, ModeConfig } from './types';

export const DEFAULT_MODE_CONFIGS: Record<GameMode, ModeConfig> = {
  [GameMode.RED_BLACK]: {
    name: 'Color',
    options: [
      { id: 'left', label: 'ROJO', shortLabel: 'R', color: 'bg-red-600' },
      { id: 'right', label: 'NEGRO', shortLabel: 'N', color: 'bg-slate-900' }
    ]
  },
  [GameMode.EVEN_ODD]: {
    name: 'Paridad',
    options: [
      { id: 'left', label: 'PAR', shortLabel: 'P', color: 'bg-emerald-600' },
      { id: 'right', label: 'IMPAR', shortLabel: 'I', color: 'bg-indigo-600' }
    ]
  },
  [GameMode.HIGH_LOW]: {
    name: 'Rango',
    options: [
      { id: 'left', label: 'PASA (19-36)', shortLabel: 'PA', color: 'bg-amber-600' },
      { id: 'right', label: 'NO PASA (1-18)', shortLabel: 'NP', color: 'bg-teal-600' }
    ]
  },
  [GameMode.DOZENS]: {
    name: 'Docenas',
    options: [
      { id: 'd1', label: '1ª DOCENA (1-12)', shortLabel: '1D', color: 'bg-amber-500' },
      { id: 'd2', label: '2ª DOCENA (13-24)', shortLabel: '2D', color: 'bg-violet-600' },
      { id: 'd3', label: '3ª DOCENA (25-36)', shortLabel: '3D', color: 'bg-emerald-600' }
    ]
  },
  [GameMode.COLUMNS]: {
    name: 'Columnas',
    options: [
      { id: 'c1', label: '1ª COLUMNA', shortLabel: '1C', color: 'bg-indigo-500' },
      { id: 'c2', label: '2ª COLUMNA', shortLabel: '2C', color: 'bg-fuchsia-600' },
      { id: 'c3', label: '3ª COLUMNA', shortLabel: '3C', color: 'bg-cyan-600' }
    ]
  }
};
