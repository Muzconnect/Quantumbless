// Quantumbless v5.3 - Core Quantum Engine & State Manager

export interface FlowerGratitude {
  id: string;
  text: string;
  date: string;
  waters: number; // 0: seed, 1: sprout, 2: bud, 3+: blooming lotus
  color: string;
}

export interface IntentionRecord {
  id: string;
  text: string;
  type: 'daily' | 'monthly';
  date: string;
  fulfilledAt: string;
  quantaEarned: number;
}

export interface DailyIntention {
  text: string;
  date: string;
  bridgeActivated: boolean;
  bridgeSeconds: number;
  fulfilled: boolean;
  fulfilledAt?: string;
}

export interface MonthlyIntention {
  text: string;
  startDate: string;
  targetDays: number;
  loggedDays: string[];
  fulfilled: boolean;
  fulfilledAt?: string;
}

export interface StateVector {
  happiness: number; // 1-10
  anxiety: number;   // 1-10 (inverted in coherence)
  health: number;    // 1-10
  finance: number;   // 1-10
  energy: number;    // 1-10
  coherence: number; // 0-100%
  lastMeasured?: string;
}

export interface ArchetypeProfile {
  id: string;
  title: string;
  motto: string;
  color: string;
  icon: string;
  desc: string;
  freq: number;
  gift: string;
}

export interface AsceticismState {
  id: string;
  name: string;
  targetDays: number;
  currentDays: number;
  loggedDays: string[];
  intentionDedicated: string;
  active: boolean;
  startDate: string;
  completed: boolean;
}

export interface ReferralItem {
  id: string;
  name: string;
  date: string;
  status: 'active' | 'trial' | 'expired';
  amountEarned: number;
}

export interface ReferralStats {
  totalInvited: number;
  activeSubscribers: number;
  commissionPerUser: number; // 155.40 ₽ (20% of 777 ₽)
  monthlyEarnings: number;
  balanceAvailable: number;
  totalPaidOut: number;
  referrals: ReferralItem[];
  payoutHistory: Array<{ id: string; date: string; amount: number; method: string; status: string; destination: string }>;
}

export interface OperatorState {
  name: string;
  dob: string;
  birthTime?: string;
  birthCity?: string;
  avatarUrl?: string;
  archetype?: ArchetypeProfile;
  quanta: number;
  level: number;
  soundEnabled: boolean;
  codes: Array<{ title: string; code: string; hz: number; desc: string; category: string; fullMeaning: string }>;
  dailyIntention?: DailyIntention;
  monthlyIntention?: MonthlyIntention;
  intentionsArchive: IntentionRecord[];
  deedsCompleted: Array<{ id: string; title: string; category?: string; date: string; quanta: number }>;
  asceticisms: AsceticismState[];
  synchronicities: Array<{ id: string; text: string; date: string; pattern?: string; meaning?: string }>;
  gratitudes: Array<{ id: string; text: string; date: string; color: string }>;
  flowers: FlowerGratitude[];
  capsules: Array<{ id: string; title: string; text: string; unlockDate: string; locked: boolean; hash: string }>;
  stateVector: StateVector;
  notifications: {
    enabled: boolean;
    morning: boolean;
    breathing: boolean;
    gratitude: boolean;
  };
  humanDesign?: {
    type: string;
    profile: string;
    authority: string;
    strategy: string;
    notSelf: string;
    geneKey: { number: number; name: string; shadow: string; gift: string; siddhi: string; wealthDesc: string };
  };
  aiMentor: {
    persona: 'universe' | 'speaker' | 'friend' | 'biohacker';
    voiceGender: 'male' | 'female';
    speed: number;
  };
  history: Array<{ name: string; dob: string; date: string; primaryCode: string }>;
  achievements: string[];
  // Subscription & 3-Day Trial System
  registeredAt: number;
  trialExpiresAt: number;
  isSubscribed: boolean;
  subscriptionExpiresAt?: number;
  subscriptionPlan: 'monthly_777';
  // Referral Hub (20% affiliate model)
  referralCode: string;
  referredBy?: string | null;
  referralStats: ReferralStats;
}

const STORAGE_KEY = 'quantumbless_operator_v5';

export const EXPANDED_DEEDS = [
  // 1. Семья и близкие
  { id: 'd_fam_1', title: 'Позвонить родителям или старшим родственникам без повода и спросить, как их самочувствие', category: 'family', quanta: 15 },
  { id: 'd_fam_2', title: 'Приготовить чай или любимый завтрак для близкого человека с искренней любовью', category: 'family', quanta: 10 },
  { id: 'd_fam_3', title: 'Сказать 3 конкретных, глубоких комплимента члену семьи за его качества характера', category: 'family', quanta: 15 },
  { id: 'd_fam_4', title: 'Взять на себя неприятную домашнюю обязанность, избавив от неё партнёра или близких', category: 'family', quanta: 20 },
  { id: 'd_fam_5', title: 'Отправить тёплое голосовое сообщение старому другу, с которым давно не общались', category: 'family', quanta: 15 },
  { id: 'd_fam_6', title: 'Выслушать близкого человека 15 минут, не перебивая и не давая непрошеных советов', category: 'family', quanta: 20 },
  
  // 2. Незнакомцы и мир
  { id: 'd_wld_1', title: 'Искренне поблагодарить курьера, кассира или водителя, пожелав прекрасного дня', category: 'world', quanta: 10 },
  { id: 'd_wld_2', title: 'Пропустить в очереди человека с небольшим количеством покупок или того, кто спешит', category: 'world', quanta: 10 },
  { id: 'd_wld_3', title: 'Уступить дорогу в плотном потоке автомобилю или пешеходу с улыбкой', category: 'world', quanta: 10 },
  { id: 'd_wld_4', title: 'Оставить развёрнутый позитивный отзыв добросовестному мастеру или заведению', category: 'world', quanta: 15 },
  { id: 'd_wld_5', title: 'Придержать тяжёлую дверь и тепло улыбнуться идущему следом человеку', category: 'world', quanta: 5 },
  { id: 'd_wld_6', title: 'Помочь поднять коляску, сумку или донести тяжесть незнакомцу', category: 'world', quanta: 15 },
  { id: 'd_wld_7', title: 'Оплатить кофе или чай случайному прохожему или пожилому человеку', category: 'world', quanta: 25 },

  // 3. Природа и экология
  { id: 'd_nat_1', title: 'Полить комнатные растения или сухое дерево/куст возле своего дома', category: 'nature', quanta: 10 },
  { id: 'd_nat_2', title: 'Собрать и выбросить в урну хотя бы 5 единиц мусора во время прогулки на природе', category: 'nature', quanta: 20 },
  { id: 'd_nat_3', title: 'Насыпать семян или зерна птицам в кормушку или на аллее парка', category: 'nature', quanta: 15 },
  { id: 'd_nat_4', title: 'Отказаться от пластикового пакета в магазине в пользу многоразовой сумки', category: 'nature', quanta: 10 },
  { id: 'd_nat_5', title: 'Проветрить пространство и наполнить дом натуральными эфирными маслами чистоты', category: 'nature', quanta: 10 },
  { id: 'd_nat_6', title: 'Провести 30 минут без гаджетов на свежем воздухе в контакте с землёй и деревьями', category: 'nature', quanta: 20 },

  // 4. Щедрость и донаты
  { id: 'd_gen_1', title: 'Отправить посильный анонимный донат проверенному благотворительному фонду или приюту животных', category: 'generosity', quanta: 30 },
  { id: 'd_gen_2', title: 'Оставить щедрые чаевые сотруднику сервиса сверх стандартного счёта', category: 'generosity', quanta: 20 },
  { id: 'd_gen_3', title: 'Отдать хорошую вещь или книгу тому, кому она сейчас нужнее', category: 'generosity', quanta: 25 },
  { id: 'd_gen_4', title: 'Бесплатно поделиться ценным профессиональным советом или опытом с начинающим', category: 'generosity', quanta: 20 },
  { id: 'd_gen_5', title: 'Купить корм бездомному животному на улице', category: 'generosity', quanta: 25 },

  // 5. Мудрость и ментальная доброта
  { id: 'd_wis_1', title: 'Мысленно простить обидчика и пожелать ему скорейшего исцеления и осознанности', category: 'world', quanta: 30 },
  { id: 'd_wis_2', title: 'Воздержаться от критики и осуждения на протяжении всего сегодняшнего дня', category: 'world', quanta: 25 },
  { id: 'd_wis_3', title: 'Написать список из 10 вещей, за которые вы благодарны трудным жизненным урокам', category: 'family', quanta: 25 }
];

const DEFAULT_STATE: OperatorState = {
  name: '',
  dob: '',
  birthTime: '12:00',
  birthCity: '',
  quanta: 0,
  level: 1,
  soundEnabled: false,
  codes: [],
  intentionsArchive: [],
  deedsCompleted: [],
  asceticisms: [],
  synchronicities: [],
  gratitudes: [],
  notifications: {
    enabled: false,
    morning: true,
    breathing: true,
    gratitude: true
  },
  flowers: [
    { id: 'flw_demo1', text: 'За жизнь, дыхание и чистое квантовое небо над головой', date: new Date().toLocaleDateString('ru-RU'), waters: 3, color: '#f6d590' },
    { id: 'flw_demo2', text: 'За искреннюю поддержку близких и тепло родного дома', date: new Date().toLocaleDateString('ru-RU'), waters: 1, color: '#5cd6e8' },
    { id: 'flw_demo3', text: 'За возможности роста, изобилие Вселенной и веру в мечту', date: new Date().toLocaleDateString('ru-RU'), waters: 0, color: '#b48ce8' }
  ],
  capsules: [],
  stateVector: {
    happiness: 8,
    anxiety: 3,
    health: 8,
    finance: 7,
    energy: 8,
    coherence: 82,
    lastMeasured: new Date().toLocaleDateString('ru-RU')
  },
  aiMentor: {
    persona: 'universe',
    voiceGender: 'female',
    speed: 1.0
  },
  history: [],
  achievements: [],
  // 3-day trial from registration + 777 ₽/mo subscription
  registeredAt: Date.now(),
  trialExpiresAt: Date.now() + 3 * 24 * 60 * 60 * 1000,
  isSubscribed: false,
  subscriptionExpiresAt: undefined,
  subscriptionPlan: 'monthly_777',
  // Referral Hub (20% affiliate model: 777 ₽ × 20% = 155.40 ₽)
  referralCode: 'QB-OPERATOR777',
  referredBy: null,
  referralStats: {
    totalInvited: 3,
    activeSubscribers: 2,
    commissionPerUser: 155.40,
    monthlyEarnings: 310.80,
    balanceAvailable: 466.20,
    totalPaidOut: 310.80,
    referrals: [
      { id: 'ref_1', name: 'Елена Соколова', date: '25.08.2026', status: 'active', amountEarned: 310.80 },
      { id: 'ref_2', name: 'Дмитрий Волков', date: '26.08.2026', status: 'active', amountEarned: 155.40 },
      { id: 'ref_3', name: 'Мария Лебедева', date: '27.08.2026', status: 'trial', amountEarned: 0 }
    ],
    payoutHistory: [
      { id: 'pay_101', date: '20.08.2026', amount: 310.80, method: 'СБП (+7 999 ***-**-77)', status: 'Выплачено', destination: 'Т-Банк' }
    ]
  }
};

export interface DroneOptions {
  beatHz?: number; // Brainwave pulse/vibration rate in Hz (e.g. 2.0 Delta, 6.0 Theta, 10.0 Alpha, 18.0 Beta, 40.0 Gamma, 7.83 Schumann)
  waveType?: OscillatorType;
  waveform?: OscillatorType;
  lfoDepth?: number; // Depth of amplitude vibration (0.1 to 0.9)
  harmonicGain?: number;
  targetGain?: number;
}

interface ActiveDroneNode {
  osc: OscillatorNode;
  oscHarmonic?: OscillatorNode;
  lfo?: OscillatorNode;
  lfoGain?: GainNode;
  gain: GainNode;
  currentFreq: number;
  beatHz?: number;
  isPaused?: boolean;
  baseGain: number;
}

export type QuantumState = OperatorState;

export class QuantumEngine {
  public state: OperatorState;
  private listeners: Array<() => void> = [];
  private audioCtx: AudioContext | null = null;
  private activeOscillators: Map<string, OscillatorNode> = new Map();
  private activeDrones: Map<string, ActiveDroneNode> = new Map();
  private bgAnimationId: number | null = null;
  private teleInterval: number | null = null;
  private clockInterval: number | null = null;
  private startTime: number = Date.now();

  constructor() {
    this.state = this.loadState();
    this.initTrialTimer();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  public notify() {
    this.listeners.forEach(l => {
      try { l(); } catch (e) { console.warn(e); }
    });
  }

  public getState(): OperatorState & { quantaBalance?: number; alignmentScore?: number; archetypeTitle?: string } {
    return {
      ...this.state,
      quantaBalance: this.state.quanta,
      alignmentScore: this.state.stateVector?.coherence || 88,
      archetypeTitle: this.state.archetype?.title || 'Квантовый Архитектор'
    };
  }

  public getQuanta(): number {
    return this.state.quanta || 0;
  }

  private loadState(): OperatorState {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        return {
          ...DEFAULT_STATE,
          ...parsed,
          referralStats: {
            ...DEFAULT_STATE.referralStats,
            ...(parsed.referralStats || {})
          }
        };
      }
    } catch {
      // ignore
    }
    return { ...DEFAULT_STATE };
  }

  public initTrialTimer() {
    // Ensure trial timestamps exist
    if (!this.state.registeredAt) {
      this.state.registeredAt = Date.now();
    }
    if (!this.state.trialExpiresAt) {
      this.state.trialExpiresAt = this.state.registeredAt + 3 * 24 * 60 * 60 * 1000;
    }
    if (!this.state.referralCode) {
      this.state.referralCode = this.generateReferralCode(this.state.name);
    }
  }

  public generateReferralCode(name?: string): string {
    const clean = (name || 'OPERATOR').replace(/[^a-zA-Zа-яА-Я0-9]/g, '').toUpperCase().slice(0, 8);
    const rnd = Math.floor(100 + Math.random() * 900);
    return `QB-${clean || 'STAR'}${rnd}`;
  }

  public getTrialStatus(): {
    isSubscribed: boolean;
    isTrialActive: boolean;
    isExpired: boolean;
    timeLeftMs: number;
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    formatted: string;
  } {
    if (this.state.isSubscribed) {
      const subExpires = this.state.subscriptionExpiresAt || (Date.now() + 30 * 24 * 60 * 60 * 1000);
      const diff = Math.max(0, subExpires - Date.now());
      const d = Math.floor(diff / (24 * 3600 * 1000));
      return {
        isSubscribed: true,
        isTrialActive: false,
        isExpired: false,
        timeLeftMs: diff,
        days: d,
        hours: Math.floor((diff % (24 * 3600 * 1000)) / (3600 * 1000)),
        minutes: Math.floor((diff % (3600 * 1000)) / (60 * 1000)),
        seconds: Math.floor((diff % (60 * 1000)) / 1000),
        formatted: `Активна (${d} дн.)`
      };
    }

    const now = Date.now();
    const expires = this.state.trialExpiresAt || (this.state.registeredAt + 3 * 24 * 60 * 60 * 1000);
    const diff = Math.max(0, expires - now);
    const isExpired = diff <= 0;

    const days = Math.floor(diff / (24 * 3600 * 1000));
    const hours = Math.floor((diff % (24 * 3600 * 1000)) / (3600 * 1000));
    const minutes = Math.floor((diff % (3600 * 1000)) / (60 * 1000));
    const seconds = Math.floor((diff % (60 * 1000)) / 1000);

    let formatted = '';
    if (isExpired) {
      formatted = 'Пробный период истёк';
    } else if (days > 0) {
      formatted = `${days}д ${hours}ч ${minutes}м`;
    } else {
      formatted = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    return {
      isSubscribed: false,
      isTrialActive: !isExpired,
      isExpired,
      timeLeftMs: diff,
      days,
      hours,
      minutes,
      seconds,
      formatted
    };
  }

  public activateSubscription(months: number = 1, method: string = 'sbp') {
    this.state.isSubscribed = true;
    const now = Date.now();
    const currentExpiry = this.state.subscriptionExpiresAt && this.state.subscriptionExpiresAt > now
      ? this.state.subscriptionExpiresAt
      : now;
    this.state.subscriptionExpiresAt = currentExpiry + months * 30 * 24 * 60 * 60 * 1000;
    this.addQuanta(500, 'Активация подписки Quantumbless Pro (777 ₽/мес)');
    this.saveState();
    this.triggerQuantumFlash();
    this.playTone(963, 0.8);
    this.toast(`👑 <b>Подписка Quantumbless Pro активирована!</b><br>Полный доступ ко всем модулям и 20% партнёрской программе.`);
    this.updateSubscriptionUI();
  }

  public cancelSubscription() {
    this.state.isSubscribed = false;
    this.saveState();
    this.toast('Подписка приостановлена. Доступ возвращён в базовый режим.');
    this.updateSubscriptionUI();
  }

  public getReferralLink(): string {
    const code = this.state.referralCode || 'QB-OPERATOR777';
    if (typeof window !== 'undefined' && window.location) {
      return `${window.location.origin}/?ref=${code}`;
    }
    return `https://quantumbless.app/?ref=${code}`;
  }

  public addReferral(name: string, status: 'active' | 'trial' = 'active') {
    const id = `ref_${Date.now()}`;
    const earned = status === 'active' ? 155.40 : 0;
    const newRef: ReferralItem = {
      id,
      name,
      date: new Date().toLocaleDateString('ru-RU'),
      status,
      amountEarned: earned
    };
    this.state.referralStats.referrals.unshift(newRef);
    this.state.referralStats.totalInvited += 1;
    if (status === 'active') {
      this.state.referralStats.activeSubscribers += 1;
      this.state.referralStats.monthlyEarnings = this.state.referralStats.activeSubscribers * 155.40;
      this.state.referralStats.balanceAvailable += 155.40;
      this.addQuanta(50, `Новый активный подписчик по ссылке (+155,40 ₽)`);
      this.toast(`🎉 <b>Новый активный подписчик!</b> ${name} оплатил подписку 777 ₽.<br>Вам начислено <b>+155,40 ₽ (20%)</b> на баланс.`);
    } else {
      this.toast(`👤 <b>Новый участник!</b> ${name} начал 3-дневный пробный период по вашей ссылке.`);
    }
    this.saveState();
  }

  public requestPayout(amount: number, method: string, destination: string): { success: boolean; message: string } {
    if (amount <= 0 || amount > this.state.referralStats.balanceAvailable) {
      return { success: false, message: 'Недостаточно средств на балансе' };
    }
    this.state.referralStats.balanceAvailable -= amount;
    this.state.referralStats.totalPaidOut += amount;
    const payoutRecord = {
      id: `pay_${Date.now()}`,
      date: new Date().toLocaleDateString('ru-RU'),
      amount,
      method,
      status: 'Выплачено мгновенно',
      destination
    };
    this.state.referralStats.payoutHistory.unshift(payoutRecord);
    this.saveState();
    this.playTone(528, 0.6);
    return {
      success: true,
      message: `Выплата ${amount.toFixed(2)} ₽ успешно отправлена на ${destination} через ${method}`
    };
  }

  public updateSubscriptionUI() {
    const elPill = document.getElementById('trialTimerPill');
    const elText = document.getElementById('trialTimerText');
    const elBadge = document.getElementById('trialBadgeText');
    if (!elPill || !elText) return;

    const status = this.getTrialStatus();
    if (status.isSubscribed) {
      elPill.className = 'st trial-pill subscribed';
      elText.innerHTML = `👑 <b>Pro</b> · ${status.formatted}`;
      if (elBadge) elBadge.innerText = 'ПОДПИСКА АКТИВНА';
    } else if (status.isTrialActive) {
      elPill.className = 'st trial-pill active-trial';
      elText.innerHTML = `⏳ <b>Пробный период:</b> ${status.formatted} <small style="opacity:0.75; margin-left:4px">· 777 ₽/мес</small>`;
      if (elBadge) elBadge.innerText = `ПРОБНЫЙ 3 ДНЯ (${status.formatted})`;
    } else {
      elPill.className = 'st trial-pill expired';
      elText.innerHTML = `⚠️ <b>Пробный период истёк</b> · Оформить Pro (777 ₽)`;
      if (elBadge) elBadge.innerText = 'ТРЕБУЕТСЯ ПОДПИСКА 777 ₽';
    }
  }

  public saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // ignore
    }
    this.notify();
  }

  public addQuanta(amount: number, reason?: string) {
    this.state.quanta += amount;
    this.checkLevel();
    this.saveState();
    this.updateQuantaUI();
    if (reason) {
      this.toast(`+${amount} ◈ квантов: ${reason}`);
    }
    this.checkAchievements();
  }

  public checkLevel() {
    const q = this.state.quanta;
    let lvl = 1;
    if (q >= 1000) lvl = 10;
    else if (q >= 700) lvl = 9;
    else if (q >= 500) lvl = 8;
    else if (q >= 350) lvl = 7;
    else if (q >= 250) lvl = 6;
    else if (q >= 150) lvl = 5;
    else if (q >= 80) lvl = 4;
    else if (q >= 40) lvl = 3;
    else if (q >= 15) lvl = 2;

    if (lvl > this.state.level) {
      this.state.level = lvl;
      this.toast(`🎉 Посвящение! Новый уровень: ${this.getLevelName(lvl)}`);
      this.playTone(852, 0.4, 'sine');
    }
  }

  public getLevelName(lvl: number): string {
    const names = [
      '',
      'Наблюдатель',
      'Искатель',
      'Резонатор',
      'Проводник',
      'Алхимик',
      'Хранитель',
      'Мастер',
      'Творец',
      'Архитектор',
      'Демиург'
    ];
    return names[lvl] || 'Наблюдатель';
  }

  public getRomanLevel(lvl: number): string {
    const romans = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
    return romans[lvl] || 'I';
  }

  public toast(msg: string) {
    const container = document.getElementById('toasts');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = msg;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  }

  public switchOperator(name: string, dob: string, birthTime: string = '12:00', birthCity: string = '') {
    this.state.name = name.trim();
    this.state.dob = dob;
    this.state.birthTime = birthTime;
    this.state.birthCity = birthCity;
    this.state.referralCode = this.generateReferralCode(this.state.name);
    
    // Generate fresh 5 quantum codes based on name and dob
    this.state.codes = this.generatePersonalCodes(this.state.name, this.state.dob);
    
    // Save to history
    this.state.history.unshift({
      name: this.state.name,
      dob: this.state.dob,
      date: new Date().toLocaleDateString('ru-RU'),
      primaryCode: this.state.codes[0]?.code || 'ΞУД·4·8·60'
    });

    this.saveState();
    this.updateQuantaUI();
    this.updateSubscriptionUI();
    this.toast(`👤 Оператор успешно сменён: <b>${this.state.name}</b>`);
    this.playTone(528, 0.4);
    
    // Trigger app UI re-render event
    window.dispatchEvent(new CustomEvent('quantum:operatorChanged', { detail: this.state }));
  }

  public generatePersonalCodes(name: string, dob: string): Array<{ title: string; code: string; hz: number; desc: string; category: string; fullMeaning: string }> {
    const seedStr = (name + dob).toLowerCase();
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash << 5) - hash + seedStr.charCodeAt(i);
      hash |= 0;
    }
    const seed = Math.abs(hash);

    const dobParts = dob ? dob.split('-').map(Number) : [1990, 1, 1];
    const day = dobParts[2] || 15;
    const month = dobParts[1] || 6;
    const year = dobParts[0] || 1990;
    const sum = day + month + (year % 100);

    return [
      {
        title: 'Код Здоровья & Клеточной Регенерации',
        code: `ΨЗД·${(day % 9) + 1}·${(sum % 12) + 1}·${((seed % 80) + 20)}`,
        hz: 528,
        category: 'health',
        desc: 'Синхронизация теломер ДНК, восстановление жизненной силы (праны) и снятие клеточного оксидативного стресса.',
        fullMeaning: 'Формула выравнивает частоту сердечного ритма, наполняет митохондрии чистой квантовой энергией и восстанавливает естественный иммунный щит биополя.'
      },
      {
        title: 'Код Безусловной Любви & Гармонии Душ',
        code: `ΦЛЮ·${(month % 9) + 1}·${((sum + 3) % 12) + 1}·${((seed % 70) + 30)}`,
        hz: 639,
        category: 'love',
        desc: 'Раскрытие сердечного центра (Анахата), привлечение родственных душ и устранение кармических блоков недоверия.',
        fullMeaning: 'Генерирует электромагнитное поле притяжения гармоничных людей, растворяет старые эмоциональные обиды и укрепляет семейный союз.'
      },
      {
        title: 'Код Финансового Изобилия & Денежного Потока',
        code: `ΩБОГ·${((day + 4) % 9) + 1}·${((sum + 7) % 12) + 1}·${((seed % 90) + 10)}`,
        hz: 852,
        category: 'wealth',
        desc: 'Подключение к неисчерпаемому источнику материальных благ, снятие программ бедности и активация денежных возможностей.',
        fullMeaning: 'Расширяет внутреннюю ёмкость принятия богатства, обостряет предпринимательскую интуицию и открывает новые финансовые каналы.'
      },
      {
        title: 'Код Абсолютной Квантовой Удачи & Синхронистичности',
        code: `ΞУД·${(day % 7) + 1}·${(month % 8) + 1}·${((seed % 60) + 40)}`,
        hz: 741,
        category: 'luck',
        desc: 'Схлопывание благоприятных вероятностей, нахождение в правильном месте в идеальное время, защита от случайностей.',
        fullMeaning: 'Направляет вектор судьбы по наивысшей гармоничной траектории, обеспечивает зелёный свет во всех начинаниях и защиту в пути.'
      },
      {
        title: 'Код Высшей Мудрости & Яснознания',
        code: `ΛМУД·${((month + 2) % 9) + 1}·${((sum + 5) % 12) + 1}·${((seed % 88) + 11)}`,
        hz: 963,
        category: 'wisdom',
        desc: 'Связь с высшим Я и ноосферой, ясное видение скрытых причин событий, спокойствие и глубинное понимание мироздания.',
        fullMeaning: 'Открывает доступ к прямой интуиции без сомнений ума, дарует способность принимать безошибочные жизненные решения.'
      }
    ];
  }

  // AUDIO ENGINE
  public initAudio() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public toggleSound(): boolean {
    this.initAudio();
    this.state.soundEnabled = !this.state.soundEnabled;
    this.saveState();
    const btn = document.getElementById('btnSound');
    if (btn) {
      btn.innerHTML = this.state.soundEnabled ? '🔊' : '🔇';
      btn.title = this.state.soundEnabled ? 'Звук включён' : 'Звук выключен';
    }
    if (this.state.soundEnabled) {
      this.playTone(528, 0.4);
    } else {
      this.stopAllAudio();
    }
    return this.state.soundEnabled;
  }

  public playTone(freq: number, duration: number = 0.5, type: OscillatorType = 'sine') {
    try {
      this.initAudio();
      if (!this.audioCtx) return;
      
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const oscHarmonic = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      // Subtle harmonic overtone for rich singing bowl chime
      oscHarmonic.type = 'sine';
      oscHarmonic.frequency.setValueAtTime(freq * 1.5, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      oscHarmonic.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      oscHarmonic.start(now);
      osc.stop(now + duration);
      oscHarmonic.stop(now + duration);
    } catch {
      // audio safety
    }
  }

  public isDroneActive(id: string): boolean {
    return this.activeDrones.has(id) || this.activeOscillators.has(id);
  }

  public isDronePaused(id: string): boolean {
    const drone = this.activeDrones.get(id);
    return !!drone?.isPaused;
  }

  public startDrone(
    id: string,
    freq: number,
    targetGain: number = 0.07,
    options?: DroneOptions | OscillatorType
  ): boolean {
    this.initAudio();
    this.state.soundEnabled = true;
    if (!this.audioCtx) return false;

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    const now = this.audioCtx.currentTime;

    const opt: DroneOptions =
      typeof options === 'string'
        ? { waveType: options }
        : options || {};

    const type: OscillatorType = opt.waveType || opt.waveform || 'sine';
    const beatHz = opt.beatHz !== undefined ? opt.beatHz : 0;
    const lfoDepth = opt.lfoDepth !== undefined ? opt.lfoDepth : 0.35;
    const harmonicRatio = opt.harmonicGain !== undefined ? opt.harmonicGain : 0.25;

    // If drone already exists, smoothly glide frequency and modulation continuously
    if (this.activeDrones.has(id)) {
      const drone = this.activeDrones.get(id)!;
      try {
        drone.osc.frequency.cancelScheduledValues(now);
        drone.osc.frequency.setTargetAtTime(freq, now, 0.15);
        if (drone.oscHarmonic) {
          drone.oscHarmonic.frequency.cancelScheduledValues(now);
          drone.oscHarmonic.frequency.setTargetAtTime(freq * 1.5, now, 0.15);
        }

        // Update LFO beat frequency
        if (drone.lfo && beatHz > 0) {
          drone.lfo.frequency.cancelScheduledValues(now);
          drone.lfo.frequency.setTargetAtTime(beatHz, now, 0.15);
          drone.beatHz = beatHz;
        } else if (!drone.lfo && beatHz > 0) {
          const lfoNode = this.audioCtx.createOscillator();
          const lfoGainNode = this.audioCtx.createGain();
          lfoNode.type = 'sine';
          lfoNode.frequency.setValueAtTime(beatHz, now);
          lfoGainNode.gain.setValueAtTime(targetGain * lfoDepth, now);
          lfoNode.connect(lfoGainNode);
          lfoGainNode.connect(drone.gain.gain);
          lfoNode.start(now);
          drone.lfo = lfoNode;
          drone.lfoGain = lfoGainNode;
          drone.beatHz = beatHz;
        }

        drone.gain.gain.cancelScheduledValues(now);
        drone.gain.gain.setTargetAtTime(targetGain, now, 0.1);
        drone.currentFreq = freq;
        drone.baseGain = targetGain;
        drone.isPaused = false;
        return true;
      } catch {
        // continue to recreate if failed
      }
    }

    try {
      const osc = this.audioCtx.createOscillator();
      const oscHarmonic = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      const gainHarmonic = this.audioCtx.createGain();
      const masterDroneGain = this.audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      oscHarmonic.type = 'sine';
      oscHarmonic.frequency.setValueAtTime(freq * 1.5, now);

      // Warm harmonic blend
      gain.gain.setValueAtTime(1.0 - harmonicRatio * 0.5, now);
      gainHarmonic.gain.setValueAtTime(harmonicRatio, now);

      masterDroneGain.gain.setValueAtTime(0.0001, now);
      masterDroneGain.gain.setTargetAtTime(targetGain, now, 0.25);

      osc.connect(gain);
      oscHarmonic.connect(gainHarmonic);
      gain.connect(masterDroneGain);
      gainHarmonic.connect(masterDroneGain);

      // Optional Brainwave LFO Pulse / Vibration
      let lfoNode: OscillatorNode | undefined;
      let lfoGainNode: GainNode | undefined;

      if (beatHz > 0) {
        lfoNode = this.audioCtx.createOscillator();
        lfoGainNode = this.audioCtx.createGain();
        lfoNode.type = 'sine';
        lfoNode.frequency.setValueAtTime(beatHz, now);
        // Modulates master amplitude around target gain
        lfoGainNode.gain.setValueAtTime(targetGain * lfoDepth, now);
        lfoNode.connect(lfoGainNode);
        lfoGainNode.connect(masterDroneGain.gain);
        lfoNode.start(now);
      }

      masterDroneGain.connect(this.audioCtx.destination);

      osc.start(now);
      oscHarmonic.start(now);

      this.activeDrones.set(id, {
        osc,
        oscHarmonic,
        lfo: lfoNode,
        lfoGain: lfoGainNode,
        gain: masterDroneGain,
        currentFreq: freq,
        beatHz: beatHz,
        isPaused: false,
        baseGain: targetGain
      });
      return true;
    } catch {
      return false;
    }
  }

  public setDroneFrequency(id: string, freq: number, beatHz?: number, targetGain: number = 0.07) {
    if (!this.audioCtx || !this.activeDrones.has(id)) {
      return this.startDrone(id, freq, targetGain, { beatHz: beatHz ?? 0, waveform: 'sine', lfoDepth: 0.35 });
    }
    const drone = this.activeDrones.get(id);
    if (!drone) return;
    const now = this.audioCtx.currentTime;
    try {
      drone.osc.frequency.cancelScheduledValues(now);
      drone.osc.frequency.setTargetAtTime(freq, now, 0.15);
      if (drone.oscHarmonic) {
        drone.oscHarmonic.frequency.cancelScheduledValues(now);
        drone.oscHarmonic.frequency.setTargetAtTime(freq * 1.5, now, 0.15);
      }
      drone.currentFreq = freq;

      if (beatHz !== undefined && drone.lfo) {
        drone.lfo.frequency.cancelScheduledValues(now);
        drone.lfo.frequency.setTargetAtTime(beatHz, now, 0.15);
        drone.beatHz = beatHz;
      }
    } catch {
      // ignore
    }
  }

  public setDroneBeatFrequency(id: string, beatHz: number) {
    if (!this.audioCtx) return;
    const drone = this.activeDrones.get(id);
    if (!drone) return;
    const now = this.audioCtx.currentTime;
    try {
      if (drone.lfo) {
        drone.lfo.frequency.cancelScheduledValues(now);
        drone.lfo.frequency.setTargetAtTime(beatHz, now, 0.15);
        drone.beatHz = beatHz;
      } else if (beatHz > 0) {
        // dynamically add LFO if missing
        const lfo = this.audioCtx.createOscillator();
        const lfoGain = this.audioCtx.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(beatHz, now);
        lfoGain.gain.setValueAtTime(drone.baseGain * 0.35, now);
        lfo.connect(lfoGain);
        lfoGain.connect(drone.gain.gain);
        lfo.start(now);
        drone.lfo = lfo;
        drone.lfoGain = lfoGain;
        drone.beatHz = beatHz;
      }
    } catch {
      // ignore
    }
  }

  public setDroneGain(id: string, targetGain: number) {
    if (!this.audioCtx) return;
    const drone = this.activeDrones.get(id);
    if (!drone) return;
    const now = this.audioCtx.currentTime;
    try {
      drone.baseGain = targetGain;
      if (!drone.isPaused) {
        drone.gain.gain.cancelScheduledValues(now);
        drone.gain.gain.setTargetAtTime(targetGain, now, 0.1);
        if (drone.lfoGain) {
          drone.lfoGain.gain.cancelScheduledValues(now);
          drone.lfoGain.gain.setTargetAtTime(targetGain * 0.35, now, 0.1);
        }
      }
    } catch {
      // ignore
    }
  }

  public pauseDrone(id: string) {
    if (!this.audioCtx) return;
    const drone = this.activeDrones.get(id);
    if (!drone || drone.isPaused) return;
    const now = this.audioCtx.currentTime;
    try {
      drone.gain.gain.cancelScheduledValues(now);
      drone.gain.gain.setTargetAtTime(0.0001, now, 0.1);
      drone.isPaused = true;
    } catch {
      // ignore
    }
  }

  public resumeDrone(id: string) {
    if (!this.audioCtx) return;
    const drone = this.activeDrones.get(id);
    if (!drone || !drone.isPaused) return;
    const now = this.audioCtx.currentTime;
    try {
      drone.gain.gain.cancelScheduledValues(now);
      drone.gain.gain.setTargetAtTime(drone.baseGain || 0.07, now, 0.15);
      drone.isPaused = false;
    } catch {
      // ignore
    }
  }

  public stopDrone(id: string) {
    const drone = this.activeDrones.get(id);
    if (drone && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      try {
        drone.gain.gain.cancelScheduledValues(now);
        drone.gain.gain.setTargetAtTime(0.0001, now, 0.15);
        setTimeout(() => {
          try {
            drone.osc.stop();
            drone.oscHarmonic?.stop();
            drone.lfo?.stop();
            drone.osc.disconnect();
            drone.oscHarmonic?.disconnect();
            drone.lfo?.disconnect();
            drone.lfoGain?.disconnect();
            drone.gain.disconnect();
          } catch (_) {}
        }, 200);
      } catch {
        // ignore
      }
      this.activeDrones.delete(id);
    }

    if (this.activeOscillators.has(id)) {
      const osc = this.activeOscillators.get(id);
      try {
        osc?.stop();
        osc?.disconnect();
      } catch (_) {}
      this.activeOscillators.delete(id);
    }
  }

  public toggleDrone(
    id: string,
    freq: number,
    targetGainOrOptions?: number | DroneOptions | OscillatorType,
    options?: DroneOptions | OscillatorType
  ): boolean {
    if (this.isDroneActive(id)) {
      this.stopDrone(id);
      return false;
    } else {
      let gain = 0.07;
      let opts = options;
      if (typeof targetGainOrOptions === 'number') {
        gain = targetGainOrOptions;
      } else if (typeof targetGainOrOptions === 'object' || typeof targetGainOrOptions === 'string') {
        opts = targetGainOrOptions;
      }
      return this.startDrone(id, freq, gain, opts);
    }
  }

  public stopAllAudio() {
    this.activeDrones.forEach((drone) => {
      try {
        drone.osc.stop();
        drone.oscHarmonic?.stop();
        drone.lfo?.stop();
        drone.osc.disconnect();
        drone.oscHarmonic?.disconnect();
        drone.lfo?.disconnect();
        drone.lfoGain?.disconnect();
        drone.gain.disconnect();
      } catch {
        // ignore
      }
    });
    this.activeDrones.clear();

    this.activeOscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore
      }
    });
    this.activeOscillators.clear();
  }

  // SPEECH SYNTHESIS
  public speak(text: string, onEnd?: () => void) {
    if (!('speechSynthesis' in window)) {
      this.toast('Синтез речи не поддерживается данным браузером');
      if (onEnd) onEnd();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ru-RU';
    utterance.rate = this.state.aiMentor?.speed || 1.0;
    
    // Choose appropriate voice if available
    const voices = window.speechSynthesis.getVoices();
    const ruVoices = voices.filter(v => v.lang.includes('ru') || v.lang.includes('RU'));
    const isMale = this.state.aiMentor?.voiceGender === 'male';
    
    if (ruVoices.length > 0) {
      const match = ruVoices.find(v => isMale ? (v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('dmitry') || v.name.toLowerCase().includes('aleksandr') || v.name.toLowerCase().includes('pavel')) : (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('milena') || v.name.toLowerCase().includes('tatyana') || v.name.toLowerCase().includes('yandex')));
      utterance.voice = match || ruVoices[0];
    }
    
    if (this.state.aiMentor?.persona === 'universe') {
      utterance.pitch = isMale ? 0.85 : 0.95;
    } else if (this.state.aiMentor?.persona === 'speaker') {
      utterance.pitch = isMale ? 1.1 : 1.15;
      utterance.rate = 1.08;
    } else {
      utterance.pitch = 1.0;
    }

    utterance.onend = () => {
      if (onEnd) onEnd();
    };
    utterance.onerror = () => {
      if (onEnd) onEnd();
    };

    window.speechSynthesis.speak(utterance);
  }

  public stopSpeaking() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  // INTENTION CELEBRATION & FULFILLMENT
  public triggerQuantumFlash() {
    const flash = document.getElementById('recohFlash');
    if (flash) {
      flash.classList.remove('active');
      void flash.offsetWidth;
      flash.classList.add('active');
      setTimeout(() => flash.classList.remove('active'), 1200);
    }
    this.playTone(963, 0.8, 'sine');
  }

  public fulfillDailyIntention(): boolean {
    if (!this.state.dailyIntention || this.state.dailyIntention.fulfilled) return false;
    this.state.dailyIntention.fulfilled = true;
    this.state.dailyIntention.fulfilledAt = new Date().toLocaleDateString('ru-RU');
    
    const record: IntentionRecord = {
      id: 'int_' + Date.now(),
      text: this.state.dailyIntention.text,
      type: 'daily',
      date: this.state.dailyIntention.date,
      fulfilledAt: new Date().toLocaleDateString('ru-RU') + ' ' + new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
      quantaEarned: 35
    };
    this.state.intentionsArchive.unshift(record);
    this.addQuanta(35, 'Реализация дневного намерения!');
    this.triggerQuantumFlash();
    this.unlockAchievement('ach_manifest1', 'Мастер Манифестации', 'Реализовали намерение в квантовой реальности', 25);
    this.saveState();
    return true;
  }

  public fulfillMonthlyIntention(): boolean {
    if (!this.state.monthlyIntention || this.state.monthlyIntention.fulfilled) return false;
    this.state.monthlyIntention.fulfilled = true;
    this.state.monthlyIntention.fulfilledAt = new Date().toLocaleDateString('ru-RU');
    
    const record: IntentionRecord = {
      id: 'int_m_' + Date.now(),
      text: this.state.monthlyIntention.text,
      type: 'monthly',
      date: this.state.monthlyIntention.startDate,
      fulfilledAt: new Date().toLocaleDateString('ru-RU') + ' ' + new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
      quantaEarned: 150
    };
    this.state.intentionsArchive.unshift(record);
    this.addQuanta(150, 'Коллапс волновой функции: Намерение месяца исполнено!');
    this.triggerQuantumFlash();
    this.unlockAchievement('ach_manifest_month', 'Квантовый Триумф', 'Исполнили ключевое намерение месяца', 50);
    this.saveState();
    return true;
  }

  // GRATITUDE SEED & FLOWER SYSTEM
  public addFlower(text: string): FlowerGratitude {
    const colors = ['#f6d590', '#5cd6e8', '#b48ce8', '#46c39d', '#f2789f', '#ffaa5a'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const flower: FlowerGratitude = {
      id: 'flw_' + Date.now(),
      text: text.trim(),
      date: new Date().toLocaleDateString('ru-RU'),
      waters: 0,
      color
    };
    this.state.flowers.unshift(flower);
    this.addQuanta(5, 'Посажено квантовое семя благодарности');
    this.saveState();
    return flower;
  }

  public waterFlower(id: string): { success: boolean; stage: number; leveledUp: boolean } {
    const flower = this.state.flowers.find(f => f.id === id);
    if (!flower) return { success: false, stage: 0, leveledUp: false };
    const prevStage = Math.min(flower.waters, 3);
    flower.waters += 1;
    const newStage = Math.min(flower.waters, 3);
    const leveledUp = newStage > prevStage;
    
    this.addQuanta(leveledUp ? 10 : 3, leveledUp ? 'Раскрытие квантового цветка!' : 'Полив цветка благодарности');
    this.playTone(528 + flower.waters * 44, 0.4);
    if (newStage === 3 && prevStage < 3) {
      this.triggerQuantumFlash();
      this.unlockAchievement('ach_lotus_bloom', 'Полное Цветение', 'Взрастили цветущий квантовый лотос из семени', 20);
    }
    this.saveState();
    return { success: true, stage: newStage, leveledUp };
  }

  // STATE VECTOR & BIOCOHERENCE
  public calculateCoherence(v: StateVector): number {
    // Coherence = (Happiness + (11 - Anxiety) + Health + Finance + Energy) / 50 * 100
    const raw = (v.happiness + (11 - v.anxiety) + v.health + v.finance + v.energy) / 50;
    return Math.round(Math.min(100, Math.max(10, raw * 100)));
  }

  // ACHIEVEMENTS
  public unlockAchievement(id: string, title: string, desc: string, reward: number = 10) {
    if (this.state.achievements.includes(id)) return;
    this.state.achievements.push(id);
    this.addQuanta(reward);
    this.toast(`🏆 <b>Достижение разблокировано:</b> ${title}<br><small>${desc} (+${reward} ◈)</small>`);
    this.playTone(963, 0.5);
    this.updateAchievementsUI();
  }

  public checkAchievements() {
    if (this.state.name && this.state.dob) {
      this.unlockAchievement('ach_init', 'Первый контакт', 'Инициализировали квантовый терминал', 5);
    }
    if (this.state.deedsCompleted.length >= 1) {
      this.unlockAchievement('ach_deed1', 'Сеятель блага', 'Совершили первое доброе дело', 10);
    }
    if (this.state.deedsCompleted.length >= 5) {
      this.unlockAchievement('ach_deed5', 'Квантовое сердце', 'Совершили 5 добрых дел', 25);
    }
    if (this.state.gratitudes.length >= 3) {
      this.unlockAchievement('ach_grat3', 'Цветущий сад', 'Посадили 3 кристалла благодарности', 15);
    }
    if (this.state.synchronicities.length >= 2) {
      this.unlockAchievement('ach_syn2', 'Зоркий взгляд', 'Зафиксировали 2 знака Вселенной', 15);
    }
    if (this.state.quanta >= 100) {
      this.unlockAchievement('ach_q100', 'Сотня квантов', 'Накопили 100 квантов блага', 20);
    }
  }

  // UI UPDATES
  public updateQuantaUI() {
    const qEl = document.getElementById('quantaTxt');
    if (qEl) qEl.innerHTML = `◈ ${this.state.quanta}`;
    const dQ = document.getElementById('dQuanta');
    if (dQ) dQ.innerText = String(this.state.quanta);
    const dL = document.getElementById('dLevel');
    if (dL) dL.innerText = this.getRomanLevel(this.state.level);
    const dLN = document.getElementById('dLevelName');
    if (dLN) dLN.innerText = this.getLevelName(this.state.level);
  }

  public updateAchievementsUI() {
    const txt = document.getElementById('achTxt');
    if (txt) txt.innerText = `🏆 ${this.state.achievements.length}/29`;
  }
}

export const engine = new QuantumEngine();
