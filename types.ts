
export enum GameMode {
  RED_BLACK = 'ROJO / NEGRO',
  EVEN_ODD = 'PAR / IMPAR',
  HIGH_LOW = 'PASA / NO PASA',
  DOZENS = 'DOCENAS',
  COLUMNS = 'COLUMNAS'
}

export interface OutcomeOption {
  id: string;
  label: string;
  shortLabel: string;
  color: string;
}

export interface ModeConfig {
  name: string;
  options: OutcomeOption[];
}

export interface StreakState {
  activeId: string | null;
  count: number;
  history: Array<{ optionId: string; mode: GameMode }>;
}
