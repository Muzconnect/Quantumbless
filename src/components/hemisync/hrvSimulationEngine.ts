// Quantumbless - Heart Rate & HRV Biometric Glow Simulation Engine

export type HrvSimulationPreset = 
  | 'coherence_flow' 
  | 'zen_meditation' 
  | 'active_focus' 
  | 'stress_turbulence' 
  | 'manual';

export interface HrvBiometricState {
  // Cardiac Core Metrics
  heartRate: number; // BPM (45 - 140)
  targetHeartRate: number;
  rmssd: number; // Root Mean Square of Successive Differences in ms (15 - 120 ms)
  targetRmssd: number;
  sdnn: number; // Standard Deviation of NN intervals in ms
  coherencePercent: number; // 0 - 100%
  vagalTone: number; // 0.0 - 1.0 (parasympathetic dominance)
  
  // Real-time Wave & Impulse Dynamics
  cardiacPhase: number; // 0 to 2*PI
  systolicImpulse: number; // 0.0 to 1.0 (sharp peak during ventricular contraction)
  respiratoryPhase: number; // 0 to 2*PI (~0.1 Hz breathing wave, 6 breaths/min)
  ecgVoltage: number; // Simulated millivolts for running waveform (-0.5 to 1.5 mV)
  
  // Glow Modulation Settings
  isSyncEnabled: boolean;
  activePreset: HrvSimulationPreset;
  baseGlowMultiplier: number; // 0.5x to 2.0x
  pulseBloomEnabled: boolean;
  pulseBloomAmplitude: number; // 0.05 to 0.45
  chromaticHeartShift: boolean; // Blends rose/emerald heart resonance with theme color
  effectiveGlowIntensity: number; // Final computed intensity multiplier
  
  // Tapping & Timestamp Telemetry
  lastBeatTimestamp: number;
  lastTapTimestamps: number[];
}

export const HRV_PRESETS_INFO: Record<HrvSimulationPreset, {
  name: string;
  subtitle: string;
  defaultBpm: number;
  defaultRmssd: number;
  expectedCoherence: number;
  color: string;
  glowDesc: string;
  description: string;
}> = {
  coherence_flow: {
    name: 'Сердечная Когерентность 0.1 Гц',
    subtitle: 'Резонансное дыхание & гармония ВНС',
    defaultBpm: 62,
    defaultRmssd: 84,
    expectedCoherence: 94,
    color: '#10b981',
    glowDesc: 'Широкое, глубокое, бархатистое свечение с мягким дыхательным расцветом 0.1 Гц',
    description: 'Синхронизация сердечного ритма с дыханием (RSA). Оптимальный баланс парасимпатической и симпатической систем, максимальная ясность.'
  },
  zen_meditation: {
    name: 'Глубокий Дзен / Самадхи',
    subtitle: 'Высокий вагусный тонус & клеточный покой',
    defaultBpm: 52,
    defaultRmssd: 98,
    expectedCoherence: 98,
    color: '#06b6d4',
    glowDesc: 'Эфирный океанический ореол с редкими, глубокими гармоническими импульсами',
    description: 'Состояние глубокой медитации, замедленный пульс, доминирование блуждающего нерва, соматическая регенерация.'
  },
  active_focus: {
    name: 'Когнитивный Поток',
    subtitle: 'Умеренная активация & рабочий фокус',
    defaultBpm: 74,
    defaultRmssd: 50,
    expectedCoherence: 76,
    color: '#38bdf8',
    glowDesc: 'Четкое, динамичное свечение с ровным ритмическим пульсом',
    description: 'Состояние продуктивной интеллектуальной деятельности, умеренная симпатическая активация без признаков дистресса.'
  },
  stress_turbulence: {
    name: 'Ментальная Турбулентность',
    subtitle: 'Низкая вариабельность & адреналиновый джиттер',
    defaultBpm: 94,
    defaultRmssd: 22,
    expectedCoherence: 25,
    color: '#f43f5e',
    glowDesc: 'Суженный, мерцающий контур с учащенным поверхностным биением',
    description: 'Симпатическое перевозбуждение, хаотичный интервальный разброс RR-интервалов, сниженная сердечная когерентность.'
  },
  manual: {
    name: 'Ручная Калибровка',
    subtitle: 'Индивидуальные слайдеры и тапер пульса',
    defaultBpm: 68,
    defaultRmssd: 65,
    expectedCoherence: 80,
    color: '#a855f7',
    glowDesc: 'Настраиваемая интенсивность и частота по вашим параметрам',
    description: 'Позволяет протестировать любые комбинации ЧСС (BPM) и вариабельности (HRV) в реальном времени.'
  }
};

const STORAGE_KEY = 'qb_hrv_glow_simulation_v1';

export class HrvSimulationEngine {
  private state: HrvBiometricState;
  private listeners: Array<(state: HrvBiometricState) => void> = [];
  private animFrameId: number | null = null;
  private lastUpdateTime: number = performance.now();
  private tapTimestamps: number[] = [];

  constructor() {
    this.state = this.loadInitialState();
    this.startLoop();
  }

  private loadInitialState(): HrvBiometricState {
    const defaultState: HrvBiometricState = {
      heartRate: 64,
      targetHeartRate: 64,
      rmssd: 78,
      targetRmssd: 78,
      sdnn: 82,
      coherencePercent: 92,
      vagalTone: 0.82,
      cardiacPhase: 0,
      systolicImpulse: 0,
      respiratoryPhase: 0,
      ecgVoltage: 0,
      isSyncEnabled: true,
      activePreset: 'coherence_flow',
      baseGlowMultiplier: 1.15,
      pulseBloomEnabled: true,
      pulseBloomAmplitude: 0.22,
      chromaticHeartShift: true,
      effectiveGlowIntensity: 1.25,
      lastBeatTimestamp: performance.now(),
      lastTapTimestamps: []
    };

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...defaultState,
          ...parsed,
          cardiacPhase: 0,
          systolicImpulse: 0,
          respiratoryPhase: 0,
          ecgVoltage: 0,
          lastBeatTimestamp: performance.now()
        };
      }
    } catch {}

    return defaultState;
  }

  public getState(): HrvBiometricState {
    return { ...this.state };
  }

  public subscribe(listener: (state: HrvBiometricState) => void): () => void {
    this.listeners.push(listener);
    listener(this.getState());
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    const s = this.getState();
    this.listeners.forEach(l => {
      try { l(s); } catch (e) { console.warn(e); }
    });

    // Also broadcast custom window event for other modules
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('quantum:hrvBiometricUpdate', { detail: s }));
    }
  }

  public persist() {
    try {
      const { heartRate, targetHeartRate, rmssd, targetRmssd, isSyncEnabled, activePreset, baseGlowMultiplier, pulseBloomEnabled, pulseBloomAmplitude, chromaticHeartShift } = this.state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        heartRate,
        targetHeartRate,
        rmssd,
        targetRmssd,
        isSyncEnabled,
        activePreset,
        baseGlowMultiplier,
        pulseBloomEnabled,
        pulseBloomAmplitude,
        chromaticHeartShift
      }));
    } catch {}
  }

  public setPreset(preset: HrvSimulationPreset) {
    const pInfo = HRV_PRESETS_INFO[preset];
    if (!pInfo) return;

    this.state.activePreset = preset;
    this.state.targetHeartRate = pInfo.defaultBpm;
    this.state.targetRmssd = pInfo.defaultRmssd;
    this.persist();
    this.notify();
  }

  public setTargetHeartRate(bpm: number) {
    const clamped = Math.max(40, Math.min(150, Math.round(bpm)));
    this.state.targetHeartRate = clamped;
    this.state.activePreset = 'manual';
    this.persist();
    this.notify();
  }

  public setTargetRmssd(rmssd: number) {
    const clamped = Math.max(10, Math.min(130, Math.round(rmssd)));
    this.state.targetRmssd = clamped;
    this.state.activePreset = 'manual';
    this.persist();
    this.notify();
  }

  public toggleSync(enabled?: boolean) {
    this.state.isSyncEnabled = enabled !== undefined ? enabled : !this.state.isSyncEnabled;
    this.persist();
    this.notify();
  }

  public setBaseGlowMultiplier(mult: number) {
    this.state.baseGlowMultiplier = Math.max(0.4, Math.min(2.5, +mult.toFixed(2)));
    this.persist();
    this.notify();
  }

  public setPulseBloomAmplitude(amp: number) {
    this.state.pulseBloomAmplitude = Math.max(0.0, Math.min(0.5, +amp.toFixed(2)));
    this.persist();
    this.notify();
  }

  public togglePulseBloom(enabled?: boolean) {
    this.state.pulseBloomEnabled = enabled !== undefined ? enabled : !this.state.pulseBloomEnabled;
    this.persist();
    this.notify();
  }

  public toggleChromaticShift(enabled?: boolean) {
    this.state.chromaticHeartShift = enabled !== undefined ? enabled : !this.state.chromaticHeartShift;
    this.persist();
    this.notify();
  }

  /**
   * User taps in rhythm to simulate or calibrate their actual heart rate
   */
  public recordHeartbeatTap() {
    const now = performance.now();
    this.tapTimestamps.push(now);

    // Keep last 6 taps within 4 seconds
    this.tapTimestamps = this.tapTimestamps.filter(t => now - t <= 4500);

    if (this.tapTimestamps.length >= 2) {
      const intervals: number[] = [];
      for (let i = 1; i < this.tapTimestamps.length; i++) {
        intervals.push(this.tapTimestamps[i] - this.tapTimestamps[i - 1]);
      }
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      if (avgInterval > 300 && avgInterval < 1600) {
        const calculatedBpm = Math.round(60000 / avgInterval);
        
        // Calculate instantaneous successive differences for HRV estimation
        let diffSumSquares = 0;
        for (let i = 1; i < intervals.length; i++) {
          const diff = intervals[i] - intervals[i - 1];
          diffSumSquares += diff * diff;
        }
        const calculatedRmssd = intervals.length > 1 
          ? Math.round(Math.sqrt(diffSumSquares / (intervals.length - 1)))
          : this.state.rmssd;

        this.state.targetHeartRate = Math.max(45, Math.min(140, calculatedBpm));
        if (calculatedRmssd > 12) {
          this.state.targetRmssd = Math.max(15, Math.min(110, calculatedRmssd));
        }
        this.state.activePreset = 'manual';
        this.persist();
      }
    }

    this.state.lastTapTimestamps = [...this.tapTimestamps];
    this.notify();
  }

  /**
   * Continuous real-time simulation tick loop
   */
  private startLoop() {
    const loop = () => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - this.lastUpdateTime) / 1000); // in seconds
      this.lastUpdateTime = now;

      // 1. Smoothly interpolate Heart Rate & RMSSD towards target
      const bpmDiff = this.state.targetHeartRate - this.state.heartRate;
      this.state.heartRate += bpmDiff * Math.min(1, dt * 1.8);

      const rmssdDiff = this.state.targetRmssd - this.state.rmssd;
      this.state.rmssd += rmssdDiff * Math.min(1, dt * 1.5);

      // 2. Respiratory Sinus Arrhythmia (~0.1 Hz breathing resonance)
      this.state.respiratoryPhase = (this.state.respiratoryPhase + dt * 0.10 * Math.PI * 2) % (Math.PI * 2);
      const rsaFactor = Math.sin(this.state.respiratoryPhase); // -1 (exhale) to +1 (inhale)

      // Slight natural biological heart rate oscillation based on RMSSD
      const rsaBpmModulation = (this.state.rmssd / 80) * 3.5 * rsaFactor;
      const instantaneousBpm = Math.max(40, this.state.heartRate + rsaBpmModulation);

      // 3. Advance cardiac phase
      const phaseAdvance = (instantaneousBpm / 60) * Math.PI * 2 * dt;
      const prevPhase = this.state.cardiacPhase;
      this.state.cardiacPhase = (this.state.cardiacPhase + phaseAdvance) % (Math.PI * 2);

      // Detect R-peak (systole pulse trigger)
      const beatJustFired = prevPhase > Math.PI * 1.6 && this.state.cardiacPhase <= Math.PI * 0.4;
      if (beatJustFired) {
        this.state.lastBeatTimestamp = now;
      }

      // 4. Calculate instantaneous systolic impulse (0.0 to 1.0)
      // Sharp peak at cardiacPhase ~ 0.25 (R-peak in QRS complex), then gentle exponential decay
      const p = this.state.cardiacPhase / (Math.PI * 2); // 0.0 to 1.0
      let impulse = 0;
      if (p >= 0.16 && p <= 0.28) {
        // R-peak surge
        const rNorm = 1 - Math.abs((p - 0.22) / 0.06);
        impulse = Math.pow(Math.max(0, rNorm), 2.5);
      } else if (p > 0.28 && p <= 0.50) {
        // T-wave repolarization echo
        const tNorm = 1 - Math.abs((p - 0.38) / 0.12);
        impulse = Math.max(0, tNorm) * 0.28;
      }
      this.state.systolicImpulse = impulse;

      // 5. Calculate synthetic ECG/PPG voltage
      let ecg = 0;
      if (p >= 0.06 && p <= 0.14) {
        // P-wave (atrial depolarization)
        ecg = 0.22 * Math.sin(((p - 0.06) / 0.08) * Math.PI);
      } else if (p >= 0.18 && p <= 0.20) {
        // Q-deflection
        ecg = -0.15;
      } else if (p > 0.20 && p <= 0.24) {
        // R-peak
        ecg = 1.35 * Math.sin(((p - 0.20) / 0.04) * Math.PI);
      } else if (p > 0.24 && p <= 0.27) {
        // S-deflection
        ecg = -0.28;
      } else if (p >= 0.32 && p <= 0.46) {
        // T-wave (ventricular repolarization)
        ecg = 0.38 * Math.sin(((p - 0.32) / 0.14) * Math.PI);
      }
      this.state.ecgVoltage = ecg;

      // 6. Calculate Coherence & Autonomic Balance
      // Higher RMSSD and closer to 0.1 Hz breathing -> higher coherence
      const rmssdScore = Math.min(100, (this.state.rmssd / 95) * 100);
      const bpmOptimality = 100 - Math.min(100, Math.abs(this.state.heartRate - 62) * 1.5);
      const compositeCoherence = Math.round(rmssdScore * 0.65 + bpmOptimality * 0.35);
      this.state.coherencePercent = Math.max(10, Math.min(100, compositeCoherence));
      this.state.vagalTone = +(this.state.rmssd / 110).toFixed(2);
      this.state.sdnn = Math.round(this.state.rmssd * 1.08);

      // 7. Calculate Dynamic Effective Background Glow Intensity
      if (this.state.isSyncEnabled) {
        // Base coherence scalar: 0.75x to 1.35x
        const coherenceScalar = 0.75 + (this.state.coherencePercent / 100) * 0.60;
        // Breathing wave expansion: +/- 12% in sync with respiration (RSA)
        const breathingModulation = 1 + (this.state.coherencePercent / 100) * 0.12 * rsaFactor;
        // Heartbeat systolic pulse bloom: micro-burst on each R-peak
        const pulseBloom = this.state.pulseBloomEnabled 
          ? (this.state.systolicImpulse * this.state.pulseBloomAmplitude) 
          : 0;

        const computed = this.state.baseGlowMultiplier * coherenceScalar * breathingModulation * (1 + pulseBloom);
        this.state.effectiveGlowIntensity = +computed.toFixed(3);
      } else {
        this.state.effectiveGlowIntensity = this.state.baseGlowMultiplier;
      }

      this.notify();
      this.animFrameId = requestAnimationFrame(loop);
    };

    this.animFrameId = requestAnimationFrame(loop);
  }

  public destroy() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }
}

// Global Singleton Instance
export const hrvSimulationEngine = new HrvSimulationEngine();
export default hrvSimulationEngine;
