import { 
  CoherenceBurst, 
  ActivePeerNode, 
  CoherenceGroupNode, 
  BurstNotification 
} from '../types/coherenceBurst';
import { engine } from '../quantumbless';

type BurstCallback = (burst: CoherenceBurst) => void;
type PeersCallback = (peers: ActivePeerNode[], groups: CoherenceGroupNode[], globalPct: number) => void;
type GlobalEchoCallback = (echo: { id: string; text: string; authorName: string; entityName: string; matchedScore: number; timestamp: number }) => void;
type ConnectionCallback = (isConnected: boolean) => void;

const NOTIFICATIONS_STORAGE_KEY = 'quantum_coherence_burst_notifications_v1';

class CoherenceBurstService {
  private ws: WebSocket | null = null;
  private isConnected: boolean = false;
  private reconnectTimeout: any = null;
  private reconnectAttempts: number = 0;
  private currentCoherence: number = 92.0;
  private currentFrequencyHz: number = 528;
  private activeBurst: CoherenceBurst | null = null;
  private peers: ActivePeerNode[] = [];
  private groups: CoherenceGroupNode[] = [];
  private globalCoherencePct: number = 94.6;

  private burstListeners: Set<BurstCallback> = new Set();
  private peersListeners: Set<PeersCallback> = new Set();
  private globalEchoListeners: Set<GlobalEchoCallback> = new Set();
  private connectionListeners: Set<ConnectionCallback> = new Set();

  constructor() {
    this.initAudioHook();
  }

  private initAudioHook() {
    // Audio context will be activated on user interaction
  }

  public connect(): void {
    if (typeof window === 'undefined') return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = window.location.host;
      const wsUrl = `${protocol}//${host}/ws`;

      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.notifyConnection(true);
        this.sendIdentify();
      };

      this.ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          this.handleServerMessage(msg);
        } catch (err) {
          console.debug('Failed to parse WS message:', err);
        }
      };

      this.ws.onclose = () => {
        this.isConnected = false;
        this.notifyConnection(false);
        this.scheduleReconnect();
      };

      this.ws.onerror = (err) => {
        console.debug('Coherence WS connection notice:', err);
        this.isConnected = false;
        this.notifyConnection(false);
      };
    } catch (e) {
      console.debug('Coherence WS fallback mode active', e);
      this.pollRestState();
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
    const delay = Math.min(10000, 1500 * Math.pow(1.5, this.reconnectAttempts++));
    this.reconnectTimeout = setTimeout(() => {
      this.connect();
    }, delay);
  }

  private handleServerMessage(msg: { type: string; payload: any }): void {
    switch (msg.type) {
      case 'state:init':
      case 'coherence:peers_updated':
        if (msg.payload?.peers) this.peers = msg.payload.peers;
        if (msg.payload?.groups) this.groups = msg.payload.groups;
        if (msg.payload?.globalCoherencePct) this.globalCoherencePct = msg.payload.globalCoherencePct;
        this.notifyPeers();
        break;

      case 'coherence:burst':
        if (msg.payload) {
          this.handleNewBurst(msg.payload);
        }
        break;

      case 'burst:global_echo':
        if (msg.payload) {
          this.globalEchoListeners.forEach(cb => cb(msg.payload));
        }
        break;

      default:
        break;
    }
  }

  private handleNewBurst(burst: CoherenceBurst): void {
    this.activeBurst = burst;
    this.playBurstHarmonicChime(burst.resonanceHz || 528);

    // Add to notification log
    this.saveNotification({
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      burstId: burst.id,
      type: burst.type,
      title: burst.headline,
      subtitle: burst.description,
      timestamp: Date.now(),
      matchedScore: burst.matchedScore,
      avatar: burst.targetEntity?.avatar || '⚡',
      entityName: burst.targetEntity?.name || 'Поле',
      isRead: false,
      quantaAwarded: burst.quantaReward
    });

    // Notify listeners
    this.burstListeners.forEach(cb => cb(burst));
  }

  public sendIdentify(): void {
    let operatorName = 'Квантовый Оператор';
    let avatar = '🧘';
    let archetype = 'Исследователь Поля';
    try {
      if (engine.state.name) operatorName = engine.state.name;
      if (engine.state.archetype?.title) archetype = engine.state.archetype.title;
      if (engine.state.archetype?.icon) avatar = engine.state.archetype.icon;
    } catch {}

    const payload = {
      operatorId: 'op_' + operatorName.replace(/\s+/g, '_').toLowerCase(),
      name: operatorName,
      avatar,
      archetype,
      frequencyHz: this.currentFrequencyHz,
      coherenceScore: this.currentCoherence
    };

    this.send({ type: 'coherence:identify', payload });
  }

  public updateCoherence(score: number, frequencyHz?: number): void {
    this.currentCoherence = Number(score.toFixed(1));
    if (frequencyHz) this.currentFrequencyHz = frequencyHz;

    this.send({
      type: 'coherence:update',
      payload: {
        coherenceScore: this.currentCoherence,
        frequencyHz: this.currentFrequencyHz
      }
    });
  }

  public triggerTestBurst(): void {
    if (this.isConnected && this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.send({ type: 'coherence:trigger_test_burst', payload: {} });
    } else {
      // Offline fallback burst generator
      const targetGroup = this.groups[0] || {
        id: 'group_theta_focus10',
        name: 'Круг Focus 10 (Mind Awake)',
        icon: '🧘',
        carrierHz: 432,
        averageCoherence: 94.0,
        activeMembersCount: 18,
        intention: 'Mind Awake / Body Asleep фазовый замок',
        chamberCode: '#MONROE-10'
      };

      const testBurst: CoherenceBurst = {
        id: `burst_offline_${Date.now()}`,
        type: 'group_match',
        timestamp: Date.now(),
        matchedScore: Math.round(targetGroup.averageCoherence),
        clientScore: Math.round(targetGroup.averageCoherence),
        phaseDelta: 0.0,
        targetEntity: {
          id: targetGroup.id,
          name: targetGroup.name,
          avatar: targetGroup.icon,
          frequencyHz: targetGroup.carrierHz,
          type: 'group',
          memberCount: targetGroup.activeMembersCount,
          intention: targetGroup.intention,
          chamberCode: targetGroup.chamberCode
        },
        quantaReward: 50,
        resonanceHz: targetGroup.carrierHz,
        multiplier: 3.0,
        durationSeconds: 60,
        expiresAt: Date.now() + 60000,
        headline: `⚡ COHERENCE BURST: Фазовый Замок ${Math.round(targetGroup.averageCoherence)}%!`,
        description: `Полная сонастройка с группой «${targetGroup.name}» на частоте ${targetGroup.carrierHz} Гц. Квантовый всплеск активирован!`
      };
      this.handleNewBurst(testBurst);
    }
  }

  public async celebrateBurstInFeed(burst: CoherenceBurst, customReflection?: string): Promise<boolean> {
    try {
      let authorName = 'Квантовый Оператор';
      let authorAvatar = '⚡';
      let authorArchetype = 'Мастер Резонанса';
      try {
        if (engine.state.name) authorName = engine.state.name;
        if (engine.state.archetype?.title) authorArchetype = engine.state.archetype.title;
        if (engine.state.archetype?.icon) authorAvatar = engine.state.archetype.icon;
      } catch {}

      const response = await fetch('/api/coherence/burst/celebrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          burst,
          authorName,
          authorAvatar,
          authorArchetype,
          authorFrequencyHz: burst.resonanceHz || 528,
          customReflection
        })
      });

      if (response.ok) {
        // Award quanta to local engine
        try {
          engine.addQuanta(burst.quantaReward || 35, `Coherence Burst с ${burst.targetEntity.name}`);
          engine.toast(`⚡ Coherence Burst опубликован в Social Feed! Получено +${burst.quantaReward} ◈`);
          engine.triggerQuantumFlash();
        } catch {}

        // Mark active burst claimed
        if (this.activeBurst && this.activeBurst.id === burst.id) {
          this.activeBurst.isClaimed = true;
        }

        // Trigger feed reload event
        window.dispatchEvent(new CustomEvent('quantum:socialPostPublished'));
        return true;
      }
    } catch (err) {
      console.warn('Error publishing burst to feed:', err);
    }
    return false;
  }

  public playBurstHarmonicChime(fundamentalHz: number = 528): void {
    try {
      // Play dual harmonic Solfeggio chord for Coherence Burst
      engine.playTone(fundamentalHz, 0.45, 'sine');
      setTimeout(() => {
        engine.playTone(fundamentalHz * 1.5, 0.55, 'sine');
      }, 120);
      setTimeout(() => {
        engine.playTone(fundamentalHz * 2.0, 0.65, 'sine');
      }, 240);
    } catch {}
  }

  private send(data: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify(data));
      } catch (err) {
        console.debug('Failed to send WS data:', err);
      }
    }
  }

  private async pollRestState(): Promise<void> {
    try {
      const res = await fetch('/api/coherence/state');
      if (res.ok) {
        const data = await res.json();
        if (data.peers) this.peers = data.peers;
        if (data.groups) this.groups = data.groups;
        if (data.globalCoherencePct) this.globalCoherencePct = data.globalCoherencePct;
        this.notifyPeers();
      }
    } catch {}
  }

  // --- Notification Storage Helpers ---
  public getNotifications(): BurstNotification[] {
    try {
      const saved = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  }

  public saveNotification(notif: BurstNotification): void {
    const list = this.getNotifications();
    const updated = [notif, ...list.slice(0, 30)];
    try {
      localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  }

  public markNotificationsRead(): void {
    const list = this.getNotifications().map(n => ({ ...n, isRead: true }));
    try {
      localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(list));
    } catch {}
  }

  public clearNotifications(): void {
    try {
      localStorage.removeItem(NOTIFICATIONS_STORAGE_KEY);
    } catch {}
  }

  // --- Subscription Listeners ---
  public onBurst(cb: BurstCallback): () => void {
    this.burstListeners.add(cb);
    return () => this.burstListeners.delete(cb);
  }

  public onPeersUpdate(cb: PeersCallback): () => void {
    this.peersListeners.add(cb);
    // Initial call
    cb(this.peers, this.groups, this.globalCoherencePct);
    return () => this.peersListeners.delete(cb);
  }

  public onGlobalEcho(cb: GlobalEchoCallback): () => void {
    this.globalEchoListeners.add(cb);
    return () => this.globalEchoListeners.delete(cb);
  }

  public onConnectionChange(cb: ConnectionCallback): () => void {
    this.connectionListeners.add(cb);
    cb(this.isConnected);
    return () => this.connectionListeners.delete(cb);
  }

  private notifyPeers(): void {
    this.peersListeners.forEach(cb => cb(this.peers, this.groups, this.globalCoherencePct));
  }

  private notifyConnection(state: boolean): void {
    this.connectionListeners.forEach(cb => cb(state));
  }

  public getActiveBurst(): CoherenceBurst | null {
    return this.activeBurst;
  }

  public dismissActiveBurst(): void {
    this.activeBurst = null;
  }
}

export const coherenceBurstService = new CoherenceBurstService();
