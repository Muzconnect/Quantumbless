// Quantum Audio & Bioacoustic Engine (Web Audio API Synthesizer)
// Provides generative Solfeggio tones, binaural beats (Theta, Alpha, Gamma, Delta, Beta),
// isochronic pulses, colored noise (pink, brown, quantum cosmic), resonant singing bowls,
// and real-time Audio Analyser hooks for oscilloscope visualization.

export type BrainwaveMode = 
  | 'delta' 
  | 'theta' 
  | 'alpha' 
  | 'beta' 
  | 'gamma' 
  | 'solfeggio174'
  | 'solfeggio285'
  | 'solfeggio396'
  | 'solfeggio417'
  | 'solfeggio528' 
  | 'solfeggio639'
  | 'solfeggio741'
  | 'solfeggio852'
  | 'solfeggio963'
  | 'solfeggio432'
  | 'schumann783'
  | 'custom';

export type NoiseType = 'none' | 'pink' | 'brown' | 'white' | 'quantum_rain';

export interface SolfeggioFrequencyDef {
  hz: number;
  name: string;
  nameRu: string;
  chakra: string;
  chakraRu: string;
  benefits: string;
  color: string;
}

export const SOLFEGGIO_FREQUENCIES: SolfeggioFrequencyDef[] = [
  { hz: 174, name: 'Pain Relief & Grounding', nameRu: 'Снятие боли и заземление', chakra: 'Root / Physical Foundation', chakraRu: 'Муладхара / Физический фундамент', benefits: 'Естественный анестетик, снимает физическое напряжение', color: '#e53e3e' },
  { hz: 285, name: 'Tissue Regeneration', nameRu: 'Клеточная регенерация', chakra: 'Sacral / Etheric Blueprint', chakraRu: 'Свадхистана / Эфирный каркас', benefits: 'Восстановление тканей, ускорение заживления и обновление', color: '#dd6b20' },
  { hz: 396, name: 'Liberation from Fear & Guilt', nameRu: 'Освобождение от страха и вины', chakra: 'Root / Grounding', chakraRu: 'Муладхара / Корневой центр', benefits: 'Устранение подсознательных блоков и защитных барьеров', color: '#d69e2e' },
  { hz: 417, name: 'Facilitating Change & Clearing', nameRu: 'Трансформация и очищение', chakra: 'Sacral / Flow', chakraRu: 'Свадхистана / Творческий поток', benefits: 'Растворение травмирующего опыта, запуск перемен', color: '#38a169' },
  { hz: 432, name: 'Verdi Cosmic Harmonic', nameRu: 'Природный строй Вселенной (Верди)', chakra: 'Heart & Cosmos', chakraRu: 'Сердечный резонанс', benefits: 'Гармонизация биоритмов с природными колебаниями материи', color: '#319795' },
  { hz: 528, name: 'Transformation & Miracle Tone', nameRu: 'Золотая частота ДНК и Чудес', chakra: 'Anahata / Solar Heart', chakraRu: 'Анахата / Сердечный центр', benefits: 'Восстановление структуры ДНК, чувство безусловной любви', color: '#e8b45a' },
  { hz: 639, name: 'Harmonizing Relationships', nameRu: 'Гармония связей и единство', chakra: 'Anahata / Interconnection', chakraRu: 'Анахата / Межличностный резонанс', benefits: 'Укрепление коммуникации, эмпатии и квантовой связи', color: '#3182ce' },
  { hz: 741, name: 'Awakening Intuition & Detox', nameRu: 'Интуиция и очищение от токсинов', chakra: 'Vishuddha / Throat', chakraRu: 'Вишудха / Горловой центр', benefits: 'Очищение электромагнитного поля, ясность самовыражения', color: '#805ad5' },
  { hz: 852, name: 'Spiritual Order & Third Eye', nameRu: 'Возвращение к духовному порядку', chakra: 'Ajna / Third Eye', chakraRu: 'Аджна / Третий глаз', benefits: 'Пробуждение глубокой интуиции, распознавание иллюзий', color: '#d53f8c' },
  { hz: 963, name: 'Crown Chakra & Pure Oneness', nameRu: 'Коронный свет и чистое единство', chakra: 'Sahasrara / Crown', chakraRu: 'Сахасрара / Венец', benefits: 'Соединение с высшим сознанием и полем бесконечного потенциала', color: '#9b51e0' }
];

export interface SoundscapePreset {
  id: BrainwaveMode;
  name: string;
  category: string;
  baseFreq: number;
  beatFreq: number; // binaural offset
  description: string;
  purpose: string;
  color: string;
  icon: string;
}

export const SOUNDSCAPE_PRESETS: SoundscapePreset[] = [
  {
    id: 'theta',
    name: 'Тета-Погружение (6.0 Гц)',
    category: 'Глубинная Интроспекция',
    baseFreq: 216,
    beatFreq: 6.0,
    description: 'Частота глубокой медитации, доступа к подсознанию и квантовой суперпозиции образов.',
    purpose: 'Идеально для написания инсайтов, дневника и снов',
    color: '#9f7aea',
    icon: '🔮'
  },
  {
    id: 'alpha',
    name: 'Альфа-Ясность (10.0 Гц)',
    category: 'Творческий Поток',
    baseFreq: 288,
    beatFreq: 10.0,
    description: 'Состояние спокойного бодрствования, озарений, интеграции метафорических карт.',
    purpose: 'Для работы с МАК-раскладами и планами',
    color: '#4fd1c5',
    icon: '🌊'
  },
  {
    id: 'gamma',
    name: 'Гамма-Озарение (40.0 Гц)',
    category: 'Квантовый Синтез',
    baseFreq: 432,
    beatFreq: 40.0,
    description: 'Высшая когнитивная когерентность, связывание разрозненных смыслов в единое целое.',
    purpose: 'Для синтеза ИИ-ментора и квантовых шагов',
    color: '#ecc94b',
    icon: '⚡'
  },
  {
    id: 'delta',
    name: 'Дельта-Регенерация (2.5 Гц)',
    category: 'Глубокий Покой',
    baseFreq: 108,
    beatFreq: 2.5,
    description: 'Состояние восстановления энергоинформационного поля и снятия ментального шума.',
    purpose: 'Для вечерних ретроспектив и сна',
    color: '#63b3ed',
    icon: '🌌'
  },
  {
    id: 'beta',
    name: 'Бета-Фокус (16.0 Гц)',
    category: 'Высокая Продуктивность',
    baseFreq: 256,
    beatFreq: 16.0,
    description: 'Состояние высокой концентрации, активного решения задач и аналитической ясности.',
    purpose: 'Для фокус-спринтов и планирования',
    color: '#ed8936',
    icon: '🎯'
  },
  {
    id: 'solfeggio528',
    name: '528 Гц · Трансформация & ДНК',
    category: 'Частоты Сольфеджио',
    baseFreq: 528,
    beatFreq: 0,
    description: 'Золотая частота гармонизации ДНК, исцеления и открытого сердца.',
    purpose: 'Квантовая гармонизация и благодарность',
    color: '#e8b45a',
    icon: '✨'
  },
  {
    id: 'solfeggio432',
    name: '432 Гц · Природный Резонанс Верди',
    category: 'Частоты Сольфеджио',
    baseFreq: 432,
    beatFreq: 7.83, // Schumann resonance offset
    description: 'Космический строй вселенной и резонанс Шумана для заземления поля.',
    purpose: 'Уравновешивание эмоционального вектора',
    color: '#68d391',
    icon: '🌱'
  },
  {
    id: 'schumann783',
    name: '7.83 Гц · Резонанс Шумана',
    category: 'Геомагнитный Пульс',
    baseFreq: 196,
    beatFreq: 7.83,
    description: 'Основная электромагнитная частота ионосферы Земли для тотальной синхронизации.',
    purpose: 'Заземление и стабилизация биополя',
    color: '#48bb78',
    icon: '🌍'
  },
  {
    id: 'solfeggio963',
    name: '963 Гц · Коронное Сознание',
    category: 'Частоты Сольфеджио',
    baseFreq: 963,
    beatFreq: 8.0,
    description: 'Связь с Высшим Я и полем чистой суперпозиции возможностей.',
    purpose: 'Глубокая трансцендентная медитация',
    color: '#b794f4',
    icon: '👑'
  }
];

class QuantumBioacousticEngine {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private currentPreset: SoundscapePreset = SOUNDSCAPE_PRESETS[0];
  private volume: number = 0.35; // 0.0 to 1.0

  // Sound Lab custom parameters
  private customBaseFreq: number = 432;
  private customBeatFreq: number = 7.83;
  private customNoiseType: NoiseType = 'pink';
  private customNoiseVol: number = 0.15;
  private isochronicRate: number = 0; // 0 = off, >0 = pulses/sec
  private breathSyncEnabled: boolean = false;

  // Web Audio Nodes
  private leftOsc: OscillatorNode | null = null;
  private rightOsc: OscillatorNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private noiseNode: AudioNode | null = null;
  private isochronicGain: GainNode | null = null;
  private isochronicOsc: OscillatorNode | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private analyserNode: AnalyserNode | null = null;

  // Listeners for UI reactive sync
  private listeners: Array<() => void> = [];

  private initCtx() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public getAudioContext(): AudioContext | null {
    return this.ctx;
  }

  public getAnalyserNode(): AnalyserNode | null {
    return this.analyserNode;
  }

  public subscribe(cb: () => void): () => void {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter(l => l !== cb);
    };
  }

  private notify() {
    this.listeners.forEach(cb => {
      try {
        cb();
      } catch (e) {
        console.error(e);
      }
    });
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getCurrentPreset(): SoundscapePreset {
    return this.currentPreset;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
    this.notify();
  }

  public getCustomConfig() {
    return {
      baseFreq: this.customBaseFreq,
      beatFreq: this.customBeatFreq,
      noiseType: this.customNoiseType,
      noiseVol: this.customNoiseVol,
      isochronicRate: this.isochronicRate,
      breathSync: this.breathSyncEnabled
    };
  }

  public setCustomParams(params: {
    baseFreq?: number;
    beatFreq?: number;
    noiseType?: NoiseType;
    noiseVol?: number;
    isochronicRate?: number;
    breathSync?: boolean;
  }) {
    if (params.baseFreq !== undefined) this.customBaseFreq = params.baseFreq;
    if (params.beatFreq !== undefined) this.customBeatFreq = params.beatFreq;
    if (params.noiseType !== undefined) this.customNoiseType = params.noiseType;
    if (params.noiseVol !== undefined) this.customNoiseVol = params.noiseVol;
    if (params.isochronicRate !== undefined) this.isochronicRate = params.isochronicRate;
    if (params.breathSync !== undefined) this.breathSyncEnabled = params.breathSync;

    // Real-time frequency update if playing
    if (this.isPlaying && this.ctx) {
      const now = this.ctx.currentTime;
      if (this.leftOsc) {
        this.leftOsc.frequency.setTargetAtTime(this.customBaseFreq, now, 0.08);
      }
      if (this.rightOsc) {
        const rFreq = this.customBeatFreq > 0 ? this.customBaseFreq + this.customBeatFreq : this.customBaseFreq;
        this.rightOsc.frequency.setTargetAtTime(rFreq, now, 0.08);
      }
      if (this.subOsc) {
        this.subOsc.frequency.setTargetAtTime(Math.max(40, this.customBaseFreq / 2), now, 0.08);
      }
      if (this.isochronicOsc && this.isochronicRate > 0) {
        this.isochronicOsc.frequency.setTargetAtTime(this.isochronicRate, now, 0.08);
      }
    }
    this.notify();
  }

  public toggle(preset?: SoundscapePreset) {
    if (this.isPlaying) {
      if (preset && preset.id !== this.currentPreset.id) {
        this.startSoundscape(preset);
      } else {
        this.stopSoundscape();
      }
    } else {
      this.startSoundscape(preset || this.currentPreset);
    }
  }

  public startCustomSoundscape(baseFreq: number, beatFreq: number, name = 'Кастомный Резонанс') {
    this.customBaseFreq = baseFreq;
    this.customBeatFreq = beatFreq;
    const customPreset: SoundscapePreset = {
      id: 'custom',
      name: `${name} (${baseFreq} Гц + ${beatFreq} Гц)`,
      category: 'Лаборатория Биоакустики',
      baseFreq,
      beatFreq,
      description: `Персональная генеративная частота ${baseFreq} Гц со сдвигом ${beatFreq} Гц.`,
      purpose: 'Тонкая настройка сознания под персональную частоту',
      color: '#00f0ff',
      icon: '🎛️'
    };
    this.startSoundscape(customPreset);
  }

  public startSoundscape(preset: SoundscapePreset) {
    this.initCtx();
    if (!this.ctx) return;

    this.stopSoundscape(false);
    this.currentPreset = preset;
    this.customBaseFreq = preset.baseFreq;
    this.customBeatFreq = preset.beatFreq;
    this.isPlaying = true;

    try {
      const now = this.ctx.currentTime;

      // Realtime Analyser for UI visualizers
      this.analyserNode = this.ctx.createAnalyser();
      this.analyserNode.fftSize = 256;
      this.analyserNode.smoothingTimeConstant = 0.85;

      // Master Gain with smooth fade in
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.001, now);
      this.masterGain.gain.exponentialRampToValueAtTime(Math.max(0.01, this.volume), now + 0.8);
      this.masterGain.connect(this.analyserNode);
      this.analyserNode.connect(this.ctx.destination);

      // Lowpass filter for smooth organic warmth
      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.setValueAtTime(Math.min(1800, preset.baseFreq * 2.5 + 400), now);
      this.filterNode.Q.setValueAtTime(1.2, now);

      // Isochronic Pulsing Gain Stage
      if (this.isochronicRate > 0) {
        this.isochronicGain = this.ctx.createGain();
        this.isochronicOsc = this.ctx.createOscillator();
        this.isochronicOsc.type = 'sine';
        this.isochronicOsc.frequency.setValueAtTime(this.isochronicRate, now);

        const lfoDepth = this.ctx.createGain();
        lfoDepth.gain.setValueAtTime(0.4, now);
        this.isochronicGain.gain.setValueAtTime(0.6, now);

        this.isochronicOsc.connect(lfoDepth);
        lfoDepth.connect(this.isochronicGain.gain);
        this.isochronicOsc.start(now);

        this.filterNode.connect(this.isochronicGain);
        this.isochronicGain.connect(this.masterGain);
      } else {
        this.filterNode.connect(this.masterGain);
      }

      // Stereo Panner / Merger for true Binaural separation
      const merger = this.ctx.createChannelMerger(2);
      merger.connect(this.filterNode);

      // Left Channel Oscillator
      this.leftOsc = this.ctx.createOscillator();
      this.leftOsc.type = 'sine';
      this.leftOsc.frequency.setValueAtTime(preset.baseFreq, now);

      const leftGain = this.ctx.createGain();
      leftGain.gain.setValueAtTime(0.38, now);
      this.leftOsc.connect(leftGain);
      leftGain.connect(merger, 0, 0); // left channel
      this.leftOsc.start(now);

      // Right Channel Oscillator (Base + Beat offset)
      this.rightOsc = this.ctx.createOscillator();
      this.rightOsc.type = 'sine';
      const rightFreq = preset.beatFreq > 0 ? preset.baseFreq + preset.beatFreq : preset.baseFreq;
      this.rightOsc.frequency.setValueAtTime(rightFreq, now);

      const rightGain = this.ctx.createGain();
      rightGain.gain.setValueAtTime(0.38, now);
      this.rightOsc.connect(rightGain);
      rightGain.connect(merger, 0, 1); // right channel
      this.rightOsc.start(now);

      // Sub-harmonic warm Drone
      this.subOsc = this.ctx.createOscillator();
      this.subOsc.type = 'triangle';
      this.subOsc.frequency.setValueAtTime(Math.max(40, preset.baseFreq / 2), now);

      const subGain = this.ctx.createGain();
      subGain.gain.setValueAtTime(0.12, now);
      this.subOsc.connect(subGain);
      subGain.connect(this.filterNode);
      this.subOsc.start(now);

      // Ambient Colored Noise Buffer
      if (this.customNoiseType !== 'none') {
        this.noiseNode = this.createNoiseNode(this.customNoiseType, now, this.customNoiseVol);
        if (this.noiseNode) {
          this.noiseNode.connect(this.filterNode);
        }
      }
    } catch (e) {
      console.error('Failed to start soundscape:', e);
    }

    this.notify();
  }

  private createNoiseNode(type: NoiseType, now: number, vol = 0.1): AudioNode | null {
    if (!this.ctx) return null;
    const sampleRate = this.ctx.sampleRate;
    const bufferSize = sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'pink') {
        lastOut = (lastOut * 0.94) + (white * 0.06);
        data[i] = lastOut * 0.45;
      } else if (type === 'brown') {
        lastOut = (lastOut + (0.02 * white)) / 1.02;
        data[i] = lastOut * 1.5;
      } else if (type === 'quantum_rain') {
        const drop = Math.random() > 0.98 ? Math.random() * 0.5 : 0;
        lastOut = (lastOut * 0.9) + (white * 0.08) + drop;
        data[i] = lastOut * 0.35;
      } else {
        // white noise
        data[i] = white * 0.12;
      }
    }

    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(vol, now);

    noiseSource.connect(noiseGain);
    noiseSource.start(now);

    return noiseGain;
  }

  public stopSoundscape(notifyChange = true) {
    if (!this.isPlaying && !this.masterGain) return;

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      try {
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
        setTimeout(() => {
          try {
            this.leftOsc?.stop();
            this.rightOsc?.stop();
            this.subOsc?.stop();
            this.isochronicOsc?.stop();
            this.leftOsc?.disconnect();
            this.rightOsc?.disconnect();
            this.subOsc?.disconnect();
            this.isochronicGain?.disconnect();
            this.noiseNode?.disconnect();
            this.masterGain?.disconnect();
            this.analyserNode?.disconnect();
          } catch {
            // cleanup safely
          }
          this.leftOsc = null;
          this.rightOsc = null;
          this.subOsc = null;
          this.isochronicOsc = null;
          this.isochronicGain = null;
          this.noiseNode = null;
          this.masterGain = null;
          this.analyserNode = null;
        }, 550);
      } catch {
        // ignore
      }
    }

    this.isPlaying = false;
    if (notifyChange) {
      this.notify();
    }
  }

  private breathSwellDepth: number = 0.8;
  private bowlChimeEnabled: boolean = true;
  private noiseGainNode: GainNode | null = null;

  public getBreathSwellDepth(): number {
    return this.breathSwellDepth;
  }

  public setBreathSwellDepth(depth: number) {
    this.breathSwellDepth = Math.max(0, Math.min(1, depth));
    this.notify();
  }

  public getBowlChimeEnabled(): boolean {
    return this.bowlChimeEnabled;
  }

  public setBowlChimeEnabled(enabled: boolean) {
    this.bowlChimeEnabled = enabled;
    this.notify();
  }

  // Modulate soundscape dynamically with breathing rhythm
  public applyBreathModulation(phase: 'inhale' | 'hold' | 'exhale' | 'pause', progress: number) {
    if (!this.isPlaying || !this.ctx || !this.filterNode) return;
    try {
      const now = this.ctx.currentTime;
      const depth = this.breathSwellDepth;
      
      let baseCutoff = 600;
      let targetCutoff = 800;
      let targetQ = 1.2;

      if (phase === 'inhale') {
        // Organic crescendo swell: filter opens up, overtone expands
        const clampedProgress = Math.max(0, Math.min(1, progress));
        targetCutoff = 500 + clampedProgress * (1200 * depth);
        targetQ = 1.0 + clampedProgress * 1.5;
      } else if (phase === 'hold') {
        // Shimmering crystal resonance at top of inhale
        targetCutoff = 500 + 1200 * depth;
        targetQ = 2.2;
      } else if (phase === 'exhale') {
        // Soothing decrescendo wave: filter contracts gently
        const clampedProgress = Math.max(0, Math.min(1, progress));
        targetCutoff = (500 + 1200 * depth) - clampedProgress * (1100 * depth);
        targetQ = 1.4 - clampedProgress * 0.4;
      } else {
        // Pause / grounding void
        targetCutoff = 480;
        targetQ = 0.9;
      }

      this.filterNode.frequency.setTargetAtTime(Math.max(200, Math.min(3200, targetCutoff)), now, 0.08);
      this.filterNode.Q.setTargetAtTime(targetQ, now, 0.08);

      // Modulate sub-oscillator slightly to create deep diaphragmatic grounding
      if (this.subOsc) {
        const baseSub = Math.max(40, this.customBaseFreq / 2);
        const subMod = phase === 'inhale' ? baseSub * (1 + progress * 0.08 * depth) : baseSub;
        this.subOsc.frequency.setTargetAtTime(subMod, now, 0.1);
      }
    } catch (_) {}
  }

  // Phase transition harmonic bell / singing bowl
  public playBreathPhaseChime(phaseName: string, customHz?: number) {
    if (!this.bowlChimeEnabled) return;
    const upper = (phaseName || '').toUpperCase();
    let hz = customHz || 528;
    if (upper.includes('ВДОХ') || upper.includes('INHALE')) {
      hz = customHz || 528; // 528 Hz DNA / Heart expansion
    } else if (upper.includes('ЗАДЕРЖ') || upper.includes('HOLD')) {
      hz = customHz ? customHz * 1.25 : 639; // 639 Hz Connection / Stillness
    } else if (upper.includes('ВЫДОХ') || upper.includes('EXHALE')) {
      hz = customHz ? customHz * 0.8 : 432; // 432 Hz Earth / Grounding release
    } else if (upper.includes('ПАУЗ') || upper.includes('PAUSE')) {
      hz = customHz ? customHz * 0.75 : 396; // 396 Hz Root / Calm foundation
    }
    this.playSingingBowl(hz);
  }

  // Play single harmonic frequency tone
  public playTone(freq = 528, duration = 0.45, type: OscillatorType = 'sine') {
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22 * (this.volume || 0.5), now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.08);
    } catch {
      // safe ignore
    }
  }

  // Interactive subtle chime
  public playInsightChime(frequency = 528) {
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, now);
      osc.frequency.exponentialRampToValueAtTime(frequency * 1.5, now + 0.12);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18 * this.volume, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 1.25);
    } catch {
      // safe ignore
    }
  }

  // Resonant Tibetan Singing Bowl
  public playSingingBowl(rootHz = 432) {
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [rootHz, rootHz * 2.02, rootHz * 3.01, rootHz * 4.2].forEach((f, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now);

        const vol = (0.24 / (idx + 1)) * (this.volume || 0.5);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8 + idx * 0.6);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 3.6);
      });
    } catch {
      // safe
    }
  }
}

export const bioacousticEngine = new QuantumBioacousticEngine();
