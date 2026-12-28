// Quantumbless - Adaptive Theme & Typography Resonance Engine
import { QuantumAuraProfile } from '../types/quantumAura';
import { getSavedQuantumAuraProfile, hslToHex } from './quantumAuraEngine';

export type ThemeSyncMode = 'hybrid_reactive' | 'quantum_aura' | 'frequency' | 'manual';

export interface TypographyProfile {
  id: string;
  name: string;
  headingFont: string;
  displayFont: string;
  bodyFont: string;
  accentStyle: 'sacred' | 'cyber' | 'monastic' | 'somatic';
  description: string;
}

export const TYPOGRAPHY_PROFILES: Record<string, TypographyProfile> = {
  sacred_cinzel: {
    id: 'sacred_cinzel',
    name: 'Сакральный Цинзель (Cinzel)',
    headingFont: "'Cinzel Decorative', 'Cinzel', Georgia, serif",
    displayFont: "'Cinzel', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', -apple-system, sans-serif",
    accentStyle: 'sacred',
    description: 'Величественная геометрия для высших частот Самадхи (852–1111 Гц, Сахасрара)'
  },
  alchemical_garamond: {
    id: 'alchemical_garamond',
    name: 'Алхимический Гарамон (Cormorant)',
    headingFont: "'Cormorant Garamond', Georgia, serif",
    displayFont: "'Outfit', -apple-system, sans-serif",
    bodyFont: "'Plus Jakarta Sans', -apple-system, sans-serif",
    accentStyle: 'monastic',
    description: 'Поэтичный, текучий строй для сердечных гармоник (432–528 Гц, Анахата)'
  },
  cyber_unbounded: {
    id: 'cyber_unbounded',
    name: 'Квантовый Унбаундед (Unbounded)',
    headingFont: "'Unbounded', -apple-system, sans-serif",
    displayFont: "'Unbounded', -apple-system, sans-serif",
    bodyFont: "'Plus Jakarta Sans', -apple-system, sans-serif",
    accentStyle: 'cyber',
    description: 'Футуристический технологичный контур для ясности и Гамма-синхронизации (40 Гц, Вишудха)'
  },
  somatic_outfit: {
    id: 'somatic_outfit',
    name: 'Соматический Аутфит (Outfit)',
    headingFont: "'Outfit', 'Plus Jakarta Sans', sans-serif",
    displayFont: "'Plus Jakarta Sans', sans-serif",
    bodyFont: "'Plus Jakarta Sans', -apple-system, sans-serif",
    accentStyle: 'somatic',
    description: 'Мягкий органический гротеск для глубокого соматического покоя и Дельта-пустоты (174–396 Гц)'
  }
};

export interface AppliedThemeSnapshot {
  mode: ThemeSyncMode;
  name: string;
  frequencyHz?: number;
  auraProfileName?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  glowColor: string;
  typography: TypographyProfile;
  timestamp: number;
}

const STORAGE_MODE_KEY = 'qb_theme_sync_mode_v2';
const STORAGE_TYPO_KEY = 'qb_theme_typography_adaptive_enabled_v1';

class AdaptiveThemeEngine {
  private syncMode: ThemeSyncMode = 'hybrid_reactive';
  private isTypographyEnabled: boolean = true;
  private currentSnapshot: AppliedThemeSnapshot | null = null;
  private isAudioPlaying: boolean = false;
  private lastFrequencyHz: number = 432;
  private lastBandName: string = 'alpha';

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const savedMode = localStorage.getItem(STORAGE_MODE_KEY) as ThemeSyncMode;
        if (savedMode && ['hybrid_reactive', 'quantum_aura', 'frequency', 'manual'].includes(savedMode)) {
          this.syncMode = savedMode;
        }
        const savedTypo = localStorage.getItem(STORAGE_TYPO_KEY);
        this.isTypographyEnabled = savedTypo !== null ? savedTypo === 'true' : true;
      } catch {}
    }
  }

  public getSyncMode(): ThemeSyncMode {
    return this.syncMode;
  }

  public setSyncMode(mode: ThemeSyncMode): void {
    this.syncMode = mode;
    try {
      localStorage.setItem(STORAGE_MODE_KEY, mode);
    } catch {}
    this.reapplyCurrentState();
  }

  public getIsTypographyEnabled(): boolean {
    return this.isTypographyEnabled;
  }

  public setIsTypographyEnabled(enabled: boolean): void {
    this.isTypographyEnabled = enabled;
    try {
      localStorage.setItem(STORAGE_TYPO_KEY, String(enabled));
    } catch {}
    this.reapplyCurrentState();
  }

  public getCurrentSnapshot(): AppliedThemeSnapshot | null {
    return this.currentSnapshot;
  }

  /**
   * Determine matching typography based on frequency or chakra
   */
  public resolveTypography(frequencyHz: number): TypographyProfile {
    if (frequencyHz >= 800) {
      return TYPOGRAPHY_PROFILES.sacred_cinzel; // 852, 963, 1111 Hz
    } else if (frequencyHz >= 600 || (frequencyHz >= 30 && frequencyHz < 100)) {
      return TYPOGRAPHY_PROFILES.cyber_unbounded; // 639, 741 Hz, or Gamma (40 Hz)
    } else if (frequencyHz >= 415 || (frequencyHz >= 7 && frequencyHz < 15)) {
      return TYPOGRAPHY_PROFILES.alchemical_garamond; // 432, 528 Hz, Theta/Heart/Alpha
    } else {
      return TYPOGRAPHY_PROFILES.somatic_outfit; // 174, 285, 396 Hz, Delta/Root
    }
  }

  /**
   * Apply Theme driven by the user's personal Quantum Aura profile
   */
  public applyQuantumAuraTheme(profile?: QuantumAuraProfile): void {
    const aura = profile || getSavedQuantumAuraProfile();
    const typo = this.resolveTypography(aura.frequencyHz || 528);
    const root = document.documentElement;

    const baseHue = aura.baseHue;
    const sat = aura.saturation;
    const light = aura.lightness;

    // Atmospheric dynamic background gradient based on Aura Hue
    const h1 = baseHue;
    const h2 = (baseHue + 38) % 360;
    const h3 = (baseHue - 32 + 360) % 360;

    const bgGradient = `radial-gradient(1200px 800px at 80% -10%, hsla(${h2}, ${sat}%, 22%, 0.28), transparent 60%), radial-gradient(900px 700px at -10% 28%, hsla(${h1}, ${sat}%, 18%, 0.22), transparent 55%), radial-gradient(760px 520px at 50% 112%, hsla(${h3}, ${sat}%, 16%, 0.18), transparent 60%), linear-gradient(#03050d, #060918 42%, #02040a)`;
    const brandGradient = `linear-gradient(120deg, hsla(${h2}, 95%, 75%, 1), #f0f6ff 45%, hsla(${h1}, 95%, 65%, 1))`;
    const topbarBg = `hsla(${baseHue}, 50%, 6%, 0.95)`;

    // Core Theme CSS Variables
    root.style.setProperty('--bg-body-grad', bgGradient);
    root.style.setProperty('--brand-grad', brandGradient);
    root.style.setProperty('--topbar-bg', topbarBg);
    root.style.setProperty('--quantum-primary', aura.hex);
    root.style.setProperty('--quantum-secondary', aura.leftColor);
    root.style.setProperty('--quantum-accent', aura.rightColor);
    root.style.setProperty('--quantum-active-glow', aura.glowColor);

    // Mapped palette variables
    root.style.setProperty('--line', `hsla(${h1}, 80%, 60%, 0.22)`);
    root.style.setProperty('--line2', `hsla(${h2}, 85%, 65%, 0.36)`);
    root.style.setProperty('--cyan', aura.hex);
    root.style.setProperty('--teal', aura.centerColor);
    root.style.setProperty('--gold', aura.rightColor);
    root.style.setProperty('--gold2', `hsla(${h2}, 90%, 75%, 1)`);
    root.style.setProperty('--rose', aura.leftColor);

    // Typography Variables
    if (this.isTypographyEnabled) {
      root.style.setProperty('--font-display', typo.displayFont);
      root.style.setProperty('--font-sacred', typo.headingFont);
      root.style.setProperty('--font-sans', typo.bodyFont);
      root.setAttribute('data-quantum-typo', typo.id);
    }

    root.setAttribute('data-quantum-theme-source', 'quantum_aura');
    root.setAttribute('data-quantum-aura-id', aura.id);

    this.currentSnapshot = {
      mode: 'quantum_aura',
      name: `Аура: ${aura.name}`,
      auraProfileName: aura.name,
      primaryColor: aura.hex,
      secondaryColor: aura.leftColor,
      accentColor: aura.rightColor,
      glowColor: aura.glowColor,
      typography: typo,
      timestamp: Date.now()
    };

    window.dispatchEvent(new CustomEvent('quantum:themeShifted', {
      detail: this.currentSnapshot
    }));
  }

  /**
   * Apply Theme driven by specific Hemi-Sync Frequency
   */
  public applyFrequencyTheme(frequencyHz: number, bandName?: string, customColor?: string): void {
    const root = document.documentElement;
    this.lastFrequencyHz = frequencyHz;
    if (bandName) this.lastBandName = bandName;

    const typo = this.resolveTypography(frequencyHz);

    // Map Frequency to Sacred Palette
    let primaryHex = customColor || '#06b6d4';
    let baseHue = 196;
    let name = `${frequencyHz} Гц Резонанс`;

    if (frequencyHz >= 1000) {
      primaryHex = '#f59e0b'; baseHue = 45; name = '1111 Гц · Ангельский Обертон';
    } else if (frequencyHz >= 900) {
      primaryHex = '#a855f7'; baseHue = 275; name = '963 Гц · Коронный Самадхи';
    } else if (frequencyHz >= 800) {
      primaryHex = '#6366f1'; baseHue = 242; name = '852 Гц · Интуитивный Индиго';
    } else if (frequencyHz >= 700) {
      primaryHex = '#818cf8'; baseHue = 230; name = '741 Гц · Око Видения';
    } else if (frequencyHz >= 600) {
      primaryHex = '#38bdf8'; baseHue = 205; name = '639 Гц · Сердечный Мост';
    } else if (frequencyHz >= 500) {
      primaryHex = '#10b981'; baseHue = 152; name = '528 Гц · Частота Трансформации';
    } else if (frequencyHz >= 400) {
      primaryHex = '#06b6d4'; baseHue = 192; name = '432 Гц · Вердиев Природный Строй';
    } else if (frequencyHz >= 350) {
      primaryHex = '#eab308'; baseHue = 48; name = '396 Гц · Освобождение Поля';
    } else if (frequencyHz >= 250) {
      primaryHex = '#f97316'; baseHue = 25; name = '285 Гц · Квантовая Регенерация';
    } else if (frequencyHz >= 100) {
      primaryHex = '#ef4444'; baseHue = 358; name = '174 Гц · Коренное Заземление';
    } else if (frequencyHz >= 30) {
      primaryHex = '#c084fc'; baseHue = 280; name = `${frequencyHz.toFixed(1)} Гц · Гамма Сверхсознание`;
    } else if (frequencyHz >= 13) {
      primaryHex = '#fbbf24'; baseHue = 45; name = `${frequencyHz.toFixed(1)} Гц · Бета Фокус & Ясность`;
    } else if (frequencyHz >= 8) {
      primaryHex = '#34d399'; baseHue = 155; name = `${frequencyHz.toFixed(1)} Гц · Альфа Спокойствие`;
    } else if (frequencyHz >= 4) {
      primaryHex = '#38bdf8'; baseHue = 200; name = `${frequencyHz.toFixed(1)} Гц · Тета / Шуман Резонанс`;
    } else {
      primaryHex = '#818cf8'; baseHue = 235; name = `${frequencyHz.toFixed(1)} Гц · Дельта Глубокий Покой`;
    }

    const h1 = baseHue;
    const h2 = (baseHue + 42) % 360;
    const h3 = (baseHue - 35 + 360) % 360;

    const bgGradient = `radial-gradient(1200px 800px at 80% -10%, hsla(${h2}, 85%, 24%, 0.26), transparent 60%), radial-gradient(900px 700px at -10% 28%, hsla(${h1}, 80%, 20%, 0.22), transparent 55%), radial-gradient(760px 520px at 50% 112%, hsla(${h3}, 75%, 18%, 0.16), transparent 60%), linear-gradient(#03050c, #060917 42%, #020409)`;
    const brandGradient = `linear-gradient(120deg, hsla(${h2}, 95%, 72%, 1), #f0f6ff 45%, hsla(${h1}, 95%, 60%, 1))`;
    const topbarBg = `hsla(${baseHue}, 55%, 6%, 0.95)`;
    const glowColor = primaryHex;

    root.style.setProperty('--bg-body-grad', bgGradient);
    root.style.setProperty('--brand-grad', brandGradient);
    root.style.setProperty('--topbar-bg', topbarBg);
    root.style.setProperty('--quantum-primary', primaryHex);
    root.style.setProperty('--quantum-active-glow', glowColor);
    root.style.setProperty('--quantum-accent', `hsl(${h2}, 90%, 65%)`);

    root.style.setProperty('--line', `hsla(${h1}, 80%, 60%, 0.22)`);
    root.style.setProperty('--line2', `hsla(${h2}, 85%, 65%, 0.36)`);
    root.style.setProperty('--cyan', primaryHex);
    root.style.setProperty('--teal', `hsl(${h3}, 80%, 55%)`);
    root.style.setProperty('--gold', `hsl(${h2}, 90%, 65%)`);

    // Typography Variables
    if (this.isTypographyEnabled) {
      root.style.setProperty('--font-display', typo.displayFont);
      root.style.setProperty('--font-sacred', typo.headingFont);
      root.style.setProperty('--font-sans', typo.bodyFont);
      root.setAttribute('data-quantum-typo', typo.id);
    }

    root.setAttribute('data-quantum-theme-source', 'frequency');
    root.setAttribute('data-quantum-hz', String(frequencyHz));

    this.currentSnapshot = {
      mode: 'frequency',
      name,
      frequencyHz,
      primaryColor: primaryHex,
      secondaryColor: `hsl(${h3}, 80%, 55%)`,
      accentColor: `hsl(${h2}, 90%, 65%)`,
      glowColor,
      typography: typo,
      timestamp: Date.now()
    };

    window.dispatchEvent(new CustomEvent('quantum:themeShifted', {
      detail: this.currentSnapshot
    }));
  }

  /**
   * Handle Audio State Changes across the platform (Hemi-Sync / Sequencer)
   */
  public handleAudioStateChange(detail: any): void {
    if (!detail) return;
    this.isAudioPlaying = Boolean(detail.isPlaying);

    if (this.syncMode === 'manual') return;

    if (this.syncMode === 'quantum_aura') {
      this.applyQuantumAuraTheme();
      return;
    }

    const targetHz = detail.carrierHz || (detail.beatHz && detail.beatHz > 0 ? detail.beatHz : null);

    if (this.syncMode === 'frequency') {
      if (targetHz) {
        this.applyFrequencyTheme(targetHz, detail.bandName, detail.color);
      }
      return;
    }

    // Hybrid Reactive Mode:
    // When audio is playing -> adapt to frequency & band
    // When audio stops -> smoothly relax back to personal Quantum Aura!
    if (this.isAudioPlaying && targetHz) {
      this.applyFrequencyTheme(targetHz, detail.bandName, detail.color);
    } else {
      this.applyQuantumAuraTheme();
    }
  }

  /**
   * Reapply current state when settings change
   */
  public reapplyCurrentState(): void {
    if (this.syncMode === 'quantum_aura') {
      this.applyQuantumAuraTheme();
    } else if (this.syncMode === 'frequency' || (this.syncMode === 'hybrid_reactive' && this.isAudioPlaying)) {
      this.applyFrequencyTheme(this.lastFrequencyHz, this.lastBandName);
    } else {
      this.applyQuantumAuraTheme();
    }
  }
}

export const adaptiveThemeEngine = new AdaptiveThemeEngine();
export default adaptiveThemeEngine;
