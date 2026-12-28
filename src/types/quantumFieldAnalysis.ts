export interface CoherenceInputEvent {
  id: string;
  type: 'shockwave' | 'realign' | 'preset' | 'mode' | 'topology' | 'tap' | 'breath' | 'dial' | 'aura';
  label: string;
  icon: string;
  color: string;
  delta: number;
  timestamp: number;
}

export interface CoherenceSessionPoint {
  timestamp: number;
  timeLabel: string;
  coherence: number; // 0 - 100%
  targetCoherence: number;
  entropy: number;   // 0 - 100
  stability: number; // 0 - 100%
  phaseDeg: number;  // 0 - 90 deg
  hemisphericBalance: number; // 50 = perfect balance, <50 left, >50 right
  kineticFlux: number;
  inputEvent?: CoherenceInputEvent;
}

export interface RadarAxisMetric {
  key: string;
  label: string;
  shortLabel: string;
  value: number; // 0 - 100%
  description: string;
}

export type AnalysisViewMode = 'timeline' | 'radar' | 'attractor' | 'spectral';

export interface NeuroSpectralBand {
  band: 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';
  name: string;
  rangeHz: string;
  power: number; // 0 - 100%
  color: string;
  meaning: string;
}
