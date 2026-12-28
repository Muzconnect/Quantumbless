// Quantumbless - Haptic Feedback & Vibration API Controller for Mobile Devices

export type HapticCoherenceThreshold = 60 | 75 | 85 | 90 | 95 | 98;

export interface HapticThresholdConfig {
  threshold: HapticCoherenceThreshold;
  name: string;
  pattern: number[]; // ms vibration, ms pause, ms vibration...
  description: string;
}

export type HapticResonanceRhythmId = 
  | 'binaural_flutter' 
  | 'sacred_carrier' 
  | 'cardiac_coherence' 
  | 'shamanic_trance' 
  | 'golden_spiral' 
  | 'zen_ocean';

export interface HapticResonanceRhythm {
  id: HapticResonanceRhythmId;
  name: string;
  category: string;
  icon: string;
  description: string;
  formula: string;
  basePattern: number[];
  getPatternForFrequency: (beatHz: number, carrierHz: number, speedMultiplier?: number) => number[];
  getIntervalMs: (beatHz: number, speedMultiplier?: number) => number;
}

export const COHERENCE_HAPTIC_THRESHOLDS: HapticThresholdConfig[] = [
  {
    threshold: 60,
    name: 'Начальная Стабилизация',
    pattern: [45],
    description: 'Мягкий одиночный импульс стабилизации биополя'
  },
  {
    threshold: 75,
    name: 'Синхронизация Полушарий',
    pattern: [50, 60, 50],
    description: 'Двойной ритмический импульс фазового согласования полушарий'
  },
  {
    threshold: 85,
    name: 'Глубокий Резонанс Поля',
    pattern: [60, 50, 70, 50, 80],
    description: 'Трёхфазная гармоническая волна глубокого тета/дельта транса'
  },
  {
    threshold: 90,
    name: '100% Фазовый Замок (Phase Lock)',
    pattern: [90, 40, 90, 40, 120],
    description: 'Чёткий акцентированный импульс полного фазового замка'
  },
  {
    threshold: 95,
    name: 'Сверх-Когерентность Самадхи',
    pattern: [120, 50, 140, 50, 160],
    description: 'Мощная волнообразная вибрация выхода в трансцендентное состояние'
  },
  {
    threshold: 98,
    name: 'Квантовая Сингулярность',
    pattern: [150, 60, 150, 60, 200, 60, 250],
    description: 'Кульминационный сакральный каскад пиковой когерентности'
  }
];

export const HAPTIC_RESONANCE_RHYTHMS: Record<HapticResonanceRhythmId, HapticResonanceRhythm> = {
  binaural_flutter: {
    id: 'binaural_flutter',
    name: 'Бинауральный Трепет',
    category: 'Нейромодуляция',
    icon: '🌊',
    description: 'Тактильная пульсация, синхронизированная напрямую с разницей полушарий (Δf биением)',
    formula: 'T_pulse = 1000 / Δf (Гц)',
    basePattern: [40, 45, 40],
    getPatternForFrequency: (beatHz: number) => {
      if (beatHz <= 3.5) return [60, 80, 50]; // Delta
      if (beatHz <= 7.5) return [40, 50, 40, 50, 40]; // Theta
      if (beatHz <= 13.0) return [30, 40, 30]; // Alpha
      return [25, 30, 25, 30, 35]; // Beta/Gamma
    },
    getIntervalMs: (beatHz: number, speed = 1.0) => {
      const base = beatHz <= 3.5 ? 1800 : beatHz <= 7.5 ? 1300 : beatHz <= 13 ? 1000 : 750;
      return Math.max(500, Math.round(base / speed));
    }
  },
  sacred_carrier: {
    id: 'sacred_carrier',
    name: 'Гармоника Сольфеджио',
    category: 'Сакральные Частоты',
    icon: '🔔',
    description: 'Волновой каскад микро-импульсов, отражающий архетипический строй несущей (432, 528, 639 Гц)',
    formula: 'Harmonics = Carrier_Octaves (Fibonacci)',
    basePattern: [45, 45, 60, 45, 75],
    getPatternForFrequency: (_beatHz: number, carrierHz: number) => {
      if (carrierHz < 400) return [70, 70, 90]; // 174, 285, 396
      if (carrierHz <= 550) return [45, 45, 60, 45, 75]; // 432, 528
      return [35, 35, 45, 35, 55, 35, 70]; // 639, 741, 852, 963
    },
    getIntervalMs: (_beatHz: number, speed = 1.0) => {
      return Math.max(800, Math.round(1600 / speed));
    }
  },
  cardiac_coherence: {
    id: 'cardiac_coherence',
    name: 'Сердечный Ритм 0.10 Гц',
    category: 'Биометрия',
    icon: '💓',
    description: 'Анатомический двухфазный удар сердца (Lub-Dub) с паузой вагусного покоя',
    formula: 'BPM = RSA Coherence (~60 BPM)',
    basePattern: [45, 60, 65],
    getPatternForFrequency: () => [45, 60, 65],
    getIntervalMs: (_beatHz: number, speed = 1.0) => {
      return Math.max(650, Math.round(1000 / speed)); // 60 BPM = 1 beat per second
    }
  },
  shamanic_trance: {
    id: 'shamanic_trance',
    name: 'Шаманский Тета-Драйв',
    category: 'Транс & Практики',
    icon: '🥁',
    description: 'Гипнотический синкопированный ритм 4/4 для глубокого отключения внутреннего диалога',
    formula: 'Cadence = 4-beat Shamanic Entrainment',
    basePattern: [50, 40, 35, 40, 35, 40, 75],
    getPatternForFrequency: () => [50, 40, 35, 40, 35, 40, 75],
    getIntervalMs: (_beatHz: number, speed = 1.0) => {
      return Math.max(900, Math.round(1400 / speed));
    }
  },
  golden_spiral: {
    id: 'golden_spiral',
    name: 'Спираль Фибоначчи',
    category: 'Сакральная Геометрия',
    icon: '🐚',
    description: 'Последовательность Фибоначчи (21, 34, 55, 89 мс) с золотым сечением между импульсами',
    formula: 'Golden Ratio: φ = 1.6180339...',
    basePattern: [21, 34, 34, 55, 55, 89],
    getPatternForFrequency: () => [21, 34, 34, 55, 55, 89],
    getIntervalMs: (_beatHz: number, speed = 1.0) => {
      return Math.max(1200, Math.round(2000 / speed));
    }
  },
  zen_ocean: {
    id: 'zen_ocean',
    name: 'Дзен Океан (Прилив-Отлив)',
    category: 'Медитативный Покой',
    icon: '🧘',
    description: 'Длинные просторные интервалы с мягким накатом волны для глубоких созерцательных пауз',
    formula: 'Oceanic Wave: Tide Breath In / Out',
    basePattern: [35, 120, 80],
    getPatternForFrequency: () => [35, 120, 80],
    getIntervalMs: (_beatHz: number, speed = 1.0) => {
      return Math.max(2000, Math.round(3400 / speed));
    }
  }
};

const STORAGE_KEY = 'qb_haptic_feedback_enabled_v1';
const RHYTHM_STORAGE_KEY = 'qb_haptic_active_rhythm_v1';
const RHYTHM_ENABLED_KEY = 'qb_haptic_rhythm_loop_enabled_v1';
const RHYTHM_SPEED_KEY = 'qb_haptic_rhythm_speed_v1';

class HapticFeedbackManager {
  private isEnabled: boolean = true;
  private lastTriggeredThreshold: number = 0;
  private lastHapticTimestamp: number = 0;
  private minIntervalBetweenThresholdsMs: number = 4000; // Prevent spamming within 4s

  // Live Resonance Rhythm Loop State
  private activeRhythmId: HapticResonanceRhythmId = 'binaural_flutter';
  private isRhythmLoopEnabled: boolean = false;
  private rhythmSpeedMultiplier: number = 1.0;
  private rhythmTimerId: number | null = null;
  private currentBeatHz: number = 10.5;
  private currentCarrierHz: number = 432;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        this.isEnabled = saved !== null ? saved === 'true' : true;

        const savedRhythm = localStorage.getItem(RHYTHM_STORAGE_KEY) as HapticResonanceRhythmId;
        if (savedRhythm && HAPTIC_RESONANCE_RHYTHMS[savedRhythm]) {
          this.activeRhythmId = savedRhythm;
        }

        const savedLoop = localStorage.getItem(RHYTHM_ENABLED_KEY);
        this.isRhythmLoopEnabled = savedLoop === 'true';

        const savedSpeed = localStorage.getItem(RHYTHM_SPEED_KEY);
        if (savedSpeed) this.rhythmSpeedMultiplier = parseFloat(savedSpeed) || 1.0;
      } catch {
        this.isEnabled = true;
      }
    }
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'navigator' in window && typeof navigator.vibrate === 'function';
  }

  public getIsEnabled(): boolean {
    return this.isEnabled && this.isSupported();
  }

  public setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
    try {
      localStorage.setItem(STORAGE_KEY, String(enabled));
    } catch {}
    if (enabled) {
      this.triggerCustomPattern([40, 40, 60]); // Confirm activation with gentle buzz
    } else {
      this.stopResonanceRhythmLoop();
    }
  }

  public getActiveRhythmId(): HapticResonanceRhythmId {
    return this.activeRhythmId;
  }

  public setActiveRhythmId(id: HapticResonanceRhythmId): void {
    if (HAPTIC_RESONANCE_RHYTHMS[id]) {
      this.activeRhythmId = id;
      try {
        localStorage.setItem(RHYTHM_STORAGE_KEY, id);
      } catch {}
      // Restart loop with new rhythm if active
      if (this.isRhythmLoopEnabled && this.rhythmTimerId) {
        this.startResonanceRhythmLoop(this.currentBeatHz, this.currentCarrierHz);
      }
    }
  }

  public getIsRhythmLoopEnabled(): boolean {
    return this.isRhythmLoopEnabled && this.getIsEnabled();
  }

  public setIsRhythmLoopEnabled(enabled: boolean): void {
    this.isRhythmLoopEnabled = enabled;
    try {
      localStorage.setItem(RHYTHM_ENABLED_KEY, String(enabled));
    } catch {}
    if (!enabled) {
      this.stopResonanceRhythmLoop();
    } else {
      this.startResonanceRhythmLoop(this.currentBeatHz, this.currentCarrierHz);
    }
  }

  public getRhythmSpeedMultiplier(): number {
    return this.rhythmSpeedMultiplier;
  }

  public setRhythmSpeedMultiplier(speed: number): void {
    this.rhythmSpeedMultiplier = Math.max(0.5, Math.min(2.5, speed));
    try {
      localStorage.setItem(RHYTHM_SPEED_KEY, String(this.rhythmSpeedMultiplier));
    } catch {}
    if (this.isRhythmLoopEnabled && this.rhythmTimerId) {
      this.startResonanceRhythmLoop(this.currentBeatHz, this.currentCarrierHz);
    }
  }

  /**
   * Start live rhythm pulsation in sync with active meditation frequency
   */
  public startResonanceRhythmLoop(beatHz: number, carrierHz: number): void {
    this.currentBeatHz = beatHz;
    this.currentCarrierHz = carrierHz;

    this.stopResonanceRhythmLoop();
    if (!this.isEnabled || !this.isRhythmLoopEnabled || !this.isSupported()) return;

    const rhythm = HAPTIC_RESONANCE_RHYTHMS[this.activeRhythmId];
    if (!rhythm) return;

    const pattern = rhythm.getPatternForFrequency(beatHz, carrierHz, this.rhythmSpeedMultiplier);
    const intervalMs = rhythm.getIntervalMs(beatHz, this.rhythmSpeedMultiplier);

    // Initial pulse
    this.triggerPattern(pattern);

    // Looping pulsation
    this.rhythmTimerId = window.setInterval(() => {
      if (!this.isEnabled || !this.isRhythmLoopEnabled) {
        this.stopResonanceRhythmLoop();
        return;
      }
      const pat = rhythm.getPatternForFrequency(this.currentBeatHz, this.currentCarrierHz, this.rhythmSpeedMultiplier);
      this.triggerPattern(pat);
    }, intervalMs);
  }

  /**
   * Update frequencies while loop is running without restarting interval if not needed
   */
  public updateResonanceFrequency(beatHz: number, carrierHz: number): void {
    this.currentBeatHz = beatHz;
    this.currentCarrierHz = carrierHz;
    if (this.isRhythmLoopEnabled && this.rhythmTimerId) {
      this.startResonanceRhythmLoop(beatHz, carrierHz);
    }
  }

  /**
   * Stop rhythm pulsation
   */
  public stopResonanceRhythmLoop(): void {
    if (this.rhythmTimerId) {
      clearInterval(this.rhythmTimerId);
      this.rhythmTimerId = null;
    }
  }

  /**
   * Test a specific rhythm pattern once
   */
  public testRhythm(id: HapticResonanceRhythmId, beatHz: number = 10.5, carrierHz: number = 432): void {
    const rhythm = HAPTIC_RESONANCE_RHYTHMS[id];
    if (!rhythm || !this.isSupported()) return;
    const pat = rhythm.getPatternForFrequency(beatHz, carrierHz, this.rhythmSpeedMultiplier);
    this.triggerPattern(pat);
  }

  /**
   * Evaluate live Coherence Score during deep meditation and trigger haptic feedback on new milestones
   */
  public evaluateCoherenceScore(currentScore: number, isMeditationActive: boolean = true): void {
    if (!this.isEnabled || !this.isSupported()) return;

    const now = performance.now();
    if (now - this.lastHapticTimestamp < this.minIntervalBetweenThresholdsMs) return;

    // Find the highest threshold reached
    for (let i = COHERENCE_HAPTIC_THRESHOLDS.length - 1; i >= 0; i--) {
      const cfg = COHERENCE_HAPTIC_THRESHOLDS[i];
      if (currentScore >= cfg.threshold) {
        // Trigger only if we crossed into a new higher threshold level
        if (cfg.threshold > this.lastTriggeredThreshold) {
          this.lastTriggeredThreshold = cfg.threshold;
          this.lastHapticTimestamp = now;
          this.triggerPattern(cfg.pattern);

          // Dispatch event for UI notifications or visual cues
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('quantum:hapticCoherenceThresholdCrossed', {
              detail: {
                threshold: cfg.threshold,
                name: cfg.name,
                score: currentScore,
                pattern: cfg.pattern
              }
            }));
          }
          break;
        }
      }
    }

    // Reset threshold memory if score drops significantly (hysteresis gap of 12%)
    if (this.lastTriggeredThreshold > 0 && currentScore < this.lastTriggeredThreshold - 12) {
      this.lastTriggeredThreshold = Math.max(0, currentScore - 5);
    }
  }

  /**
   * Gentle tactile click on button or gesture tap
   */
  public triggerLightTap(): void {
    if (!this.isEnabled || !this.isSupported()) return;
    try {
      navigator.vibrate(25);
    } catch {}
  }

  /**
   * Medium tactile pulse for state mutations or sacred tone changes
   */
  public triggerMediumPulse(): void {
    if (!this.isEnabled || !this.isSupported()) return;
    try {
      navigator.vibrate([40, 30, 40]);
    } catch {}
  }

  /**
   * Breath Metronome phase transition tick
   */
  public triggerBreathTick(phase: 'inhale' | 'hold' | 'exhale'): void {
    if (!this.isEnabled || !this.isSupported()) return;
    try {
      if (phase === 'inhale') navigator.vibrate([35, 30, 45]);
      else if (phase === 'hold') navigator.vibrate(30);
      else navigator.vibrate([45, 30, 30]);
    } catch {}
  }

  /**
   * Custom vibration array pattern execution
   */
  public triggerPattern(pattern: number[]): boolean {
    if (!this.isEnabled || !this.isSupported()) return false;
    try {
      return navigator.vibrate(pattern);
    } catch {
      return false;
    }
  }

  public triggerCustomPattern(pattern: number[]): boolean {
    return this.triggerPattern(pattern);
  }
}

export const hapticFeedback = new HapticFeedbackManager();
export default hapticFeedback;

