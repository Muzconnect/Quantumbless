import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Mic, MicOff, Sparkles, X, Check, Radio, Volume2, 
  RotateCcw, Send, AlertCircle 
} from 'lucide-react';
import { engine } from '../quantumbless';

export type GratitudeType = 'synchronicity' | 'manifestation' | 'gratitude' | 'sign';

export interface QuantumGratitudeEntry {
  id: string;
  type: GratitudeType;
  title: string;
  text: string;
  date: string;
  time: string;
  timestamp: number;
  intensity: number; // 50 - 100%
  hz: number;
  color: string;
  resonanceWaters: number; // 0..3+ (waters/blessings)
  tags: string[];
}

const TYPE_CONFIG: Record<GratitudeType, { label: string; icon: string; color: string; badgeClass: string; defaultHz: number }> = {
  synchronicity: {
    label: 'Синхроничность',
    icon: '🌌',
    color: '#5cd6e8',
    badgeClass: 'badge-cyan',
    defaultHz: 741
  },
  manifestation: {
    label: 'Манифестация',
    icon: '✨',
    color: '#e8b45a',
    badgeClass: 'badge-gold',
    defaultHz: 528
  },
  gratitude: {
    label: 'Благодарность',
    icon: '💫',
    color: '#f6d590',
    badgeClass: 'badge-gold2',
    defaultHz: 432
  },
  sign: {
    label: 'Знак Вселенной',
    icon: '🔮',
    color: '#b48ce8',
    badgeClass: 'badge-violet',
    defaultHz: 852
  }
};

const INITIAL_ENTRIES: QuantumGratitudeEntry[] = [
  {
    id: 'syn_demo_1',
    type: 'synchronicity',
    title: 'Зеркальный код времени 11:11',
    text: 'Посмотрел на часы ровно в 11:11 сразу после глубокого инсайта о новом квантовом проекте. Мысль и физический мир вошли в мгновенный унисон.',
    date: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }),
    time: '11:11:00',
    timestamp: Date.now() - 3600000 * 4,
    intensity: 95,
    hz: 741,
    color: '#5cd6e8',
    resonanceWaters: 2,
    tags: ['11:11', 'Вдохновение', 'Квантовый Код']
  },
  {
    id: 'syn_demo_2',
    type: 'manifestation',
    title: 'Мгновенное разрешение финансовой задачи',
    text: 'После утренней дыхательной практики на частоте 528 Гц пришла неожиданная выплата и подтверждение важного соглашения, превышающее ожидания.',
    date: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }),
    time: '14:20:15',
    timestamp: Date.now() - 3600000 * 2,
    intensity: 98,
    hz: 528,
    color: '#e8b45a',
    resonanceWaters: 3,
    tags: ['Изобилие', '528 Гц', 'Материализация']
  },
  {
    id: 'syn_demo_3',
    type: 'gratitude',
    title: 'Глубокая благодарность полю жизни',
    text: 'Искренняя признательность за ясность ума, мир в сердце, поддержку родных и непрерывное квантовое руководство Вселенной на каждом шагу пути.',
    date: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }),
    time: '08:45:30',
    timestamp: Date.now() - 3600000 * 6,
    intensity: 92,
    hz: 432,
    color: '#f6d590',
    resonanceWaters: 1,
    tags: ['Покой', 'Сердце', 'Единство']
  }
];

const SUGGESTED_PROMPTS = [
  { type: 'synchronicity' as GratitudeType, title: 'Синхронный звонок или встреча', text: 'Подумал о человеке, и он вышел на связь в течение нескольких минут.' },
  { type: 'manifestation' as GratitudeType, title: 'Квантовое исполнение намерения', text: 'Загаданное в Фокус-Мосте намерение проявилось в физической реальности без сопротивления.' },
  { type: 'gratitude' as GratitudeType, title: 'Благодарность телу и здоровью', text: 'Благодарю каждую клетку своего тела за энергию, жизнестойкость и когерентность.' },
  { type: 'sign' as GratitudeType, title: 'Символ или вещее сновидение', text: 'Увидел повторяющийся сакральный символ, указавший верный поворот в решении ситуации.' }
];

export const QuantumGratitude: React.FC = () => {
  // State
  const [entries, setEntries] = useState<QuantumGratitudeEntry[]>(() => {
    try {
      const saved = localStorage.getItem('qb_quantum_gratitude_log');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to load quantum gratitude from storage', e);
    }
    return INITIAL_ENTRIES;
  });

  // Form State
  const [selectedType, setSelectedType] = useState<GratitudeType>('synchronicity');
  const [titleInput, setTitleInput] = useState<string>('');
  const [textInput, setTextInput] = useState<string>('');
  const [tagInput, setTagInput] = useState<string>('');
  const [intensity, setIntensity] = useState<number>(90);
  const [hzInput, setHzInput] = useState<number>(TYPE_CONFIG.synchronicity.defaultHz);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [activeCardSound, setActiveCardSound] = useState<string | null>(null);

  // 1-Tap Voice-to-Text Entry State
  const [isVoiceActive, setIsVoiceActive] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voiceTranscript, setVoiceTranscript] = useState<string>('');
  const [voiceInterim, setVoiceInterim] = useState<string>('');
  const [voiceType, setVoiceType] = useState<GratitudeType>('gratitude');
  const [voiceStatus, setVoiceStatus] = useState<string>('');
  const [hasSpeechApi, setHasSpeechApi] = useState<boolean>(true);
  const recognitionRef = useRef<any>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isSectionVisible, setIsSectionVisible] = useState<boolean>(true);

  // Monitor section visibility so FAB shows when gratitude section is in view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSectionVisible(entry.isIntersecting);
      },
      { threshold: 0.06, rootMargin: '140px 0px 140px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Stop voice recognition safely
  const stopVoiceRecognition = () => {
    try {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    } catch {}
    setIsListening(false);
  };

  // Start 1-Tap Voice-to-Text Recognition
  const startVoiceRecognition = (type?: GratitudeType) => {
    if (type) setVoiceType(type);
    setIsVoiceActive(true);
    setVoiceStatus('Инициализация микрофона...');

    try {
      const SpeechClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechClass) {
        setHasSpeechApi(false);
        setVoiceStatus('Web Speech API недоступен в этом браузере. Вы можете ввести текст вручную.');
        return;
      }

      setHasSpeechApi(true);

      // Clean up previous instance
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }

      const recognition = new SpeechClass();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'ru-RU';

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceStatus('Слушаю вас... Говорите искренне');
        try { engine.playTone(528, 0.25, 'sine'); } catch {}
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        if (final) {
          setVoiceTranscript(prev => (prev ? `${prev} ${final.trim()}` : final.trim()));
        }
        setVoiceInterim(interim);
      };

      recognition.onerror = (event: any) => {
        console.warn('Voice recognition error', event);
        if (event.error === 'not-allowed') {
          setVoiceStatus('Доступ к микрофону заблокирован. Разрешите микрофон в браузере.');
        } else if (event.error === 'no-speech') {
          setVoiceStatus('Голос не обнаружен. Попробуйте сказать снова.');
        } else {
          setVoiceStatus(`Статус: ${event.error || 'ошибка распознавания'}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch (err) {
      console.warn('Failed to start speech recognition', err);
      setHasSpeechApi(false);
      setVoiceStatus('Не удалось запустить распознавание речи.');
      setIsListening(false);
    }
  };

  const toggleVoiceRecognition = () => {
    if (isListening) {
      stopVoiceRecognition();
      setVoiceStatus('Запись приостановлена');
    } else {
      startVoiceRecognition();
    }
  };

  // 1-Tap Commit from Voice HUD
  const handleVoiceCommit = () => {
    const fullText = (voiceTranscript + ' ' + voiceInterim).trim();
    if (!fullText) {
      engine.toast('⚠️ Надиктуйте текст благодарности перед сохранением');
      return;
    }

    const now = new Date();
    const dateFormatted = now.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    const timeFormatted = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    // Derive concise title from the spoken phrase
    const words = fullText.split(/\s+/);
    const titleSnippet = words.slice(0, 5).join(' ');
    const title = `${TYPE_CONFIG[voiceType].label}: ${titleSnippet}${words.length > 5 ? '...' : ''}`;

    const newEntry: QuantumGratitudeEntry = {
      id: `qg_voice_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      type: voiceType,
      title,
      text: fullText,
      date: dateFormatted,
      time: timeFormatted,
      timestamp: Date.now(),
      intensity: 95,
      hz: TYPE_CONFIG[voiceType].defaultHz,
      color: TYPE_CONFIG[voiceType].color,
      resonanceWaters: 1,
      tags: [TYPE_CONFIG[voiceType].label, 'Голос', '1-Tap Voice']
    };

    const updated = [newEntry, ...entries];
    persistEntries(updated);

    const bonus = 25;
    engine.addQuanta(bonus, `Голосовая фиксация: ${title}`);
    engine.triggerQuantumFlash();
    engine.playTone(newEntry.hz, 0.5, 'sine');
    setTimeout(() => engine.playTone(newEntry.hz * 1.5, 0.35, 'sine'), 160);

    engine.toast(`🎙️ <b>Голосовая благодарность сохранена!</b><br>«${title}» занесена в локальную хронику (+${bonus} ◈)`);

    stopVoiceRecognition();
    setIsVoiceActive(false);
    setVoiceTranscript('');
    setVoiceInterim('');
  };

  // Transfer voice transcript directly into creator form
  const handleTransferToForm = () => {
    const fullText = (voiceTranscript + ' ' + voiceInterim).trim();
    if (!fullText) return;

    setSelectedType(voiceType);
    setTextInput(fullText);
    const words = fullText.split(/\s+/);
    setTitleInput(`${TYPE_CONFIG[voiceType].label}: ${words.slice(0, 5).join(' ')}`);
    setTagInput(`${TYPE_CONFIG[voiceType].label}, Голос`);
    
    stopVoiceRecognition();
    setIsVoiceActive(false);
    setVoiceTranscript('');
    setVoiceInterim('');

    engine.toast('📝 Голосовой текст перенесён в форму редактора');
    document.querySelector('.qg-form-frame')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Clean up speech recognition on unmount
  useEffect(() => {
    return () => {
      stopVoiceRecognition();
    };
  }, []);

  // Save to localStorage and Engine
  const persistEntries = (newEntries: QuantumGratitudeEntry[]) => {
    setEntries(newEntries);
    try {
      localStorage.setItem('qb_quantum_gratitude_log', JSON.stringify(newEntries));
      
      // Update engine state
      engine.state.synchronicities = newEntries
        .filter(e => e.type === 'synchronicity' || e.type === 'sign')
        .map(e => ({
          id: e.id,
          text: `${e.title}: ${e.text}`,
          date: e.date,
          pattern: e.type,
          meaning: `${e.intensity}% когерентности [${e.time}]`
        }));

      engine.state.gratitudes = newEntries
        .filter(e => e.type === 'gratitude' || e.type === 'manifestation')
        .map(e => ({
          id: e.id,
          text: `${e.title}: ${e.text}`,
          date: e.date,
          color: e.color
        }));

      engine.saveState();
      window.dispatchEvent(new CustomEvent('quantum:gratitudeAdded'));
    } catch (e) {
      console.warn('Storage sync warning', e);
    }
  };

  // Update Hz when type changes if not manually modified
  const handleTypeSelect = (t: GratitudeType) => {
    setSelectedType(t);
    setHzInput(TYPE_CONFIG[t].defaultHz);
  };

  // Handle Add Entry
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) {
      engine.toast('⚠️ Пожалуйста, опишите синхроничность или благодарность');
      return;
    }

    setIsSubmitting(true);
    const now = new Date();
    const dateFormatted = now.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    const timeFormatted = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const generatedTitle = titleInput.trim() || `${TYPE_CONFIG[selectedType].label} [${timeFormatted}]`;
    const parsedTags = tagInput
      .split(',')
      .map(t => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    if (parsedTags.length === 0) {
      parsedTags.push(TYPE_CONFIG[selectedType].label);
    }

    const newEntry: QuantumGratitudeEntry = {
      id: `qg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      type: selectedType,
      title: generatedTitle,
      text: textInput.trim(),
      date: dateFormatted,
      time: timeFormatted,
      timestamp: Date.now(),
      intensity: intensity,
      hz: hzInput || TYPE_CONFIG[selectedType].defaultHz,
      color: TYPE_CONFIG[selectedType].color,
      resonanceWaters: 1,
      tags: parsedTags
    };

    const updated = [newEntry, ...entries];
    persistEntries(updated);

    // Rewards & Effects
    const quantaBonus = selectedType === 'manifestation' ? 30 : selectedType === 'synchronicity' ? 25 : 20;
    engine.addQuanta(quantaBonus, `Квантовая фиксация: ${generatedTitle}`);
    engine.triggerQuantumFlash();
    engine.playTone(newEntry.hz, 0.6, 'sine');
    setTimeout(() => engine.playTone(newEntry.hz * 1.25, 0.4, 'sine'), 180);

    engine.toast(`✨ <b>${TYPE_CONFIG[selectedType].label} зафиксирована!</b><br>Запись сохранена в локальной хроно-матрице. Начислено +${quantaBonus} ◈`);

    // Reset Form
    setTitleInput('');
    setTextInput('');
    setTagInput('');
    setIsSubmitting(false);
  };

  // Water / Bless an Entry (Raises Resonance & Quanta)
  const waterEntry = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = entries.map(item => {
      if (item.id === id) {
        const nextWaters = (item.resonanceWaters || 0) + 1;
        engine.playTone(item.hz, 0.4);
        engine.addQuanta(5, `Квантовое усиление благодарности: ${item.title}`);
        engine.toast(`🌊 <b>Резонанс усилен!</b> Уровень насыщения: ${nextWaters}x (+5 ◈)`);
        return { ...item, resonanceWaters: nextWaters };
      }
      return item;
    });
    persistEntries(updated);
  };

  // Delete Entry
  const deleteEntry = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Удалить эту запись из Квантовой Хроники?')) {
      const updated = entries.filter(item => item.id !== id);
      persistEntries(updated);
      engine.toast('🗑️ Запись удалена');
    }
  };

  // Play Sound for Card
  const playCardTone = (entry: QuantumGratitudeEntry) => {
    setActiveCardSound(entry.id);
    engine.playTone(entry.hz, 0.7, 'sine');
    setTimeout(() => setActiveCardSound(null), 1200);
  };

  // Copy entry text
  const copyEntry = (entry: QuantumGratitudeEntry, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`«${entry.title}»\n${entry.text}\n[Зафиксировано: ${entry.date} ${entry.time} | Резонанс: ${entry.hz} Гц] #Quantumbless`);
    engine.toast('📋 Запись скопирована в буфер обмена');
  };

  // Quick Prompt Selector
  const applyPrompt = (p: typeof SUGGESTED_PROMPTS[0]) => {
    setSelectedType(p.type);
    setTitleInput(p.title);
    setTextInput(p.text);
    setHzInput(TYPE_CONFIG[p.type].defaultHz);
    engine.toast('💡 Шаблон применён к форме');
  };

  // Filtered & Searched List
  const filteredEntries = useMemo(() => {
    return entries.filter(entry => {
      const matchesFilter = activeFilter === 'all' || entry.type === activeFilter;
      const matchesSearch = searchQuery === '' || 
        entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesFilter && matchesSearch;
    });
  }, [entries, activeFilter, searchQuery]);

  // Statistics
  const stats = useMemo(() => {
    const total = entries.length;
    const synchroCount = entries.filter(e => e.type === 'synchronicity').length;
    const manifCount = entries.filter(e => e.type === 'manifestation').length;
    const gratCount = entries.filter(e => e.type === 'gratitude').length;
    const avgIntensity = total > 0 
      ? Math.round(entries.reduce((acc, curr) => acc + curr.intensity, 0) / total) 
      : 85;

    return { total, synchroCount, manifCount, gratCount, avgIntensity };
  }, [entries]);

  return (
    <section ref={sectionRef} id="quantumGratitudeSec" className="sec-pad" style={{ position: 'relative' }}>
      <div className="container" style={{ maxWidth: '1120px', margin: '0 auto' }}>
        
        {/* Header with High-Contrast Typography & Glow */}
        <div className="sec-head" style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div className="sec-tag">✦ NOOSPHERE SYNCHRONICITY & MANIFESTATION ✦</div>
          <h2 className="sec-title" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(20px, 3vw, 28px)', color: '#f1f6fd', textShadow: '0 0 20px rgba(232,180,90,0.4)', justifyContent: 'center', letterSpacing: '0.02em' }}>
            Квантовая Благодарность и Синхроничности
          </h2>
          <p className="sec-sub" style={{ maxWidth: '680px', margin: '0 auto', fontSize: '14px', color: 'var(--txt-dim)', lineHeight: '1.75', letterSpacing: '0.005em' }}>
            Фиксация квантовых совпадений, проявленных намерений и знаков поля с точным временным якорем и сохранением в локальной хронике
          </p>
        </div>

        {/* Top Summary Metrics Bar */}
        <div className="dash qg-summary-dash" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '24px' }}>
          <div className="panel dash-cell sigil-box" style={{ padding: '14px 16px', borderLeft: '3px solid var(--gold)' }}>
            <div className="dk" style={{ color: 'var(--gold2)' }}>Всего Записей в Хронике</div>
            <div className="dv" style={{ color: '#fff', fontSize: '20px' }}>{stats.total}</div>
            <div className="du">Локально сохранено</div>
          </div>

          <div className="panel dash-cell sigil-box" style={{ padding: '14px 16px', borderLeft: '3px solid var(--cyan)' }}>
            <div className="dk" style={{ color: 'var(--cyan2)' }}>Синхроничности (Знаки)</div>
            <div className="dv" style={{ color: 'var(--cyan)', fontSize: '20px' }}>{stats.synchroCount}</div>
            <div className="du">Квантовые совпадения</div>
          </div>

          <div className="panel dash-cell sigil-box" style={{ padding: '14px 16px', borderLeft: '3px solid var(--teal)' }}>
            <div className="dk" style={{ color: 'var(--teal)' }}>Проявлено Манифестаций</div>
            <div className="dv" style={{ color: '#a7f3d0', fontSize: '20px' }}>{stats.manifCount}</div>
            <div className="du">Материализовано</div>
          </div>

          <div className="panel dash-cell sigil-box" style={{ padding: '14px 16px', borderLeft: '3px solid var(--violet)' }}>
            <div className="dk" style={{ color: 'var(--violet)' }}>Средняя Когерентность</div>
            <div className="dv" style={{ color: 'var(--gold2)', fontSize: '20px' }}>{stats.avgIntensity}%</div>
            <div className="du">Частотный резонанс</div>
          </div>
        </div>

        {/* Main Workspace Layout */}
        <div className="qg-layout-grid">
          
          {/* LEFT: Entry Creator Form */}
          <div className="sigil-frame qg-form-frame" style={{ padding: 'clamp(16px, 2.5vw, 24px)', border: '1px solid rgba(232, 180, 90, 0.3)', width: '100%', boxSizing: 'border-box' }}>
            <div className="sigil-corners">
              <span className="sigil-corner-tl"></span>
              <span className="sigil-corner-tr"></span>
              <span className="sigil-corner-bl"></span>
              <span className="sigil-corner-br"></span>
            </div>
            <div className="sigil-watermark"></div>

            <div style={{ position: 'relative', zIndex: 1, width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px' }}>
                <span style={{ fontSize: '20px' }}>✍️</span>
                <div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', color: '#f1f6fd', margin: 0, letterSpacing: '0.01em' }}>
                    Зафиксировать Событие
                  </h3>
                  <div style={{ fontSize: '11px', color: 'var(--mut)' }}>
                    Якорение волновой функции в моменте Здесь и Сейчас
                  </div>
                </div>
              </div>

              {/* Type Selector Tabs */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '10.5px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--mut)', marginBottom: '8px', fontFamily: 'var(--font-mono)' }}>
                  Тип квантового события:
                </label>
                <div className="qg-type-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px' }}>
                  {(['synchronicity', 'manifestation', 'gratitude', 'sign'] as GratitudeType[]).map(t => {
                    const cfg = TYPE_CONFIG[t];
                    const isSel = selectedType === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleTypeSelect(t)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: `1px solid ${isSel ? cfg.color : 'rgba(255,255,255,0.1)'}`,
                          background: isSel ? `rgba(${t === 'manifestation' ? '232,180,90' : t === 'synchronicity' ? '92,214,232' : t === 'gratitude' ? '246,213,144' : '180,140,232'}, 0.16)` : 'rgba(0,0,0,0.35)',
                          color: isSel ? '#fff' : 'var(--txt-dim)',
                          fontSize: '11.5px',
                          fontWeight: isSel ? 700 : 500,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          textAlign: 'left',
                          boxSizing: 'border-box'
                        }}
                      >
                        <span style={{ fontSize: '13px' }}>{cfg.icon}</span>
                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cfg.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Template Prompts */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--dim)' }}>
                    Быстрые импульсы:
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {SUGGESTED_PROMPTS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => applyPrompt(p)}
                      className="chip"
                      style={{ fontSize: '10px', padding: '3px 8px', background: 'rgba(255,255,255,0.04)' }}
                    >
                      {p.title.split(' ')[0]} {p.title.split(' ')[1] || ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Form Fields */}
              <form onSubmit={handleSubmit} style={{ width: '100%' }}>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '10.5px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--mut)', marginBottom: '6px', fontFamily: 'var(--font-mono)' }}>
                    Тема / Заголовок:
                  </label>
                  <input
                    type="text"
                    placeholder="Например: 11:11 на часах или Звонок партнёра"
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      background: '#0d1a2c',
                      border: '1px solid var(--line2)',
                      borderRadius: '6px',
                      padding: '10px 12px',
                      color: 'var(--txt)',
                      fontSize: '13px',
                      fontFamily: 'inherit'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label style={{ display: 'block', fontSize: '10.5px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--mut)', fontFamily: 'var(--font-mono)', margin: 0 }}>
                      Описание квантового опыта: <span style={{ color: 'var(--red)' }}>*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => startVoiceRecognition(selectedType)}
                      className="chip"
                      style={{
                        fontSize: '11px',
                        padding: '2px 8px',
                        background: 'rgba(232, 180, 90, 0.15)',
                        borderColor: 'rgba(232, 180, 90, 0.4)',
                        color: 'var(--gold2)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        cursor: 'pointer'
                      }}
                      title="Надиктовать голосом через 1-Tap Voice"
                    >
                      <Mic style={{ width: '12px', height: '12px' }} />
                      <span>Голосовой ввод</span>
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    placeholder="Опишите, что произошло, ваши ощущения в теле и как Вселенная подтвердила намерение..."
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      background: '#0d1a2c',
                      border: '1px solid var(--line2)',
                      borderRadius: '6px',
                      padding: '10px 12px',
                      color: 'var(--txt)',
                      fontSize: '13px',
                      lineHeight: '1.6',
                      fontFamily: 'inherit',
                      resize: 'vertical'
                    }}
                  />
                </div>

                {/* Slider for Intensity / Coherence */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                    <span style={{ color: 'var(--mut)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Сила Резонанса:</span>
                    <span style={{ color: 'var(--gold2)', fontWeight: 700 }}>{intensity}% Когерентности</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="100"
                    value={intensity}
                    onChange={(e) => setIntensity(Number(e.target.value))}
                    style={{ width: '100%', accentColor: 'var(--gold)', cursor: 'pointer' }}
                  />
                </div>

                {/* Tags & Frequency Row */}
                <div className="qg-tags-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px', marginBottom: '18px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--dim)', marginBottom: '4px', fontFamily: 'var(--font-mono)' }}>
                      Теги (через запятую):
                    </label>
                    <input
                      type="text"
                      placeholder="Изобилие, Знак, 11:11"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        background: '#0d1a2c',
                        border: '1px solid var(--line2)',
                        borderRadius: '6px',
                        padding: '8px 10px',
                        color: 'var(--txt)',
                        fontSize: '12px'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--dim)', marginBottom: '4px', fontFamily: 'var(--font-mono)' }}>
                      Частота (Гц):
                    </label>
                    <select
                      value={hzInput}
                      onChange={(e) => setHzInput(Number(e.target.value))}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        background: '#0d1a2c',
                        border: '1px solid var(--line2)',
                        borderRadius: '6px',
                        padding: '8px 10px',
                        color: 'var(--cyan2)',
                        fontSize: '12px',
                        fontFamily: 'var(--font-mono)'
                      }}
                    >
                      <option value={432}>432 Гц · Покой</option>
                      <option value={528}>528 Гц · Чудеса</option>
                      <option value={639}>639 Гц · Сердце</option>
                      <option value={741}>741 Гц · Интуиция</option>
                      <option value={852}>852 Гц · Порядок</option>
                      <option value={963}>963 Гц · Космос</option>
                    </select>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn gold"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    fontSize: '13px',
                    fontWeight: 700,
                    letterSpacing: '0.02em',
                    boxShadow: '0 4px 20px rgba(232,180,90,0.3)',
                    cursor: 'pointer',
                    whiteSpace: 'normal',
                    lineHeight: '1.4'
                  }}
                >
                  {isSubmitting ? 'Сохранение в хроно-матрице...' : '✦ Зафиксировать в Квантовой Хронике (+25 ◈)'}
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT: Chronicle Log & Timeline Filter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* Filter & Search Bar */}
            <div className="panel" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', color: 'var(--dim)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginRight: '4px' }}>
                  Фильтр:
                </span>
                {[
                  { id: 'all', label: 'Все' },
                  { id: 'synchronicity', label: '🌌 Синхроничности' },
                  { id: 'manifestation', label: '✨ Манифестации' },
                  { id: 'gratitude', label: '💫 Благодарности' },
                  { id: 'sign', label: '🔮 Знаки' }
                ].map(f => (
                  <button
                    key={f.id}
                    onClick={() => setActiveFilter(f.id)}
                    className={`btn btn-sm ${activeFilter === f.id ? 'active' : ''}`}
                    style={{
                      fontSize: '11.5px',
                      padding: '4px 10px',
                      borderColor: activeFilter === f.id ? 'var(--gold)' : 'rgba(255,255,255,0.1)',
                      background: activeFilter === f.id ? 'rgba(232,180,90,0.2)' : 'transparent',
                      color: activeFilter === f.id ? 'var(--gold2)' : 'var(--txt-dim)'
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div style={{ flex: '1 1 200px', maxWidth: '260px' }}>
                <input
                  type="text"
                  placeholder="🔍 Поиск по хроникам..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    background: '#091322',
                    border: '1px solid var(--line2)',
                    borderRadius: '6px',
                    padding: '6px 12px',
                    color: 'var(--txt)',
                    fontSize: '12px'
                  }}
                />
              </div>
            </div>

            {/* List of Entries */}
            {filteredEntries.length === 0 ? (
              <div className="sigil-frame" style={{ padding: '40px 24px', textAlign: 'center' }}>
                <div style={{ fontSize: '32px', marginBottom: '10px' }}>🌌</div>
                <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--gold2)', marginBottom: '6px', fontFamily: 'var(--font-display)' }}>
                  Квантовая хроника чиста
                </div>
                <p style={{ fontSize: '13px', color: 'var(--mut)', maxWidth: '400px', margin: '0 auto' }}>
                  Событий по выбранному фильтру не найдено. Зафиксируйте первую синхроничность или благодарность сегодняшнего дня!
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {filteredEntries.map(entry => {
                  const cfg = TYPE_CONFIG[entry.type] || TYPE_CONFIG.synchronicity;
                  const isPlayingThis = activeCardSound === entry.id;

                  return (
                    <div
                      key={entry.id}
                      className="sigil-frame"
                      style={{
                        padding: '20px 22px',
                        borderLeft: `4px solid ${cfg.color}`,
                        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                        background: 'linear-gradient(135deg, rgba(14,24,42,0.95) 0%, rgba(8,14,26,0.98) 100%)'
                      }}
                    >
                      {/* Sigil Corners */}
                      <div className="sigil-corners">
                        <span className="sigil-corner-tl"></span>
                        <span className="sigil-corner-tr"></span>
                        <span className="sigil-corner-bl"></span>
                        <span className="sigil-corner-br"></span>
                      </div>

                      {/* Header Row */}
                      <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                            <span style={{ fontSize: '16px' }}>{cfg.icon}</span>
                            <span className="badge" style={{ borderColor: `${cfg.color}50`, color: cfg.color, background: `${cfg.color}15`, fontSize: '10.5px', fontFamily: 'var(--font-mono)', padding: '2px 8px' }}>
                              {cfg.label}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--mut)', fontFamily: 'var(--font-mono)' }}>
                              📅 {entry.date} · ⏱️ <b style={{ color: 'var(--txt)' }}>{entry.time}</b>
                            </span>
                          </div>

                          <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', color: '#fff', margin: 0, letterSpacing: '0.01em' }}>
                            {entry.title}
                          </h4>
                        </div>

                        {/* Top Right Badges & Controls */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            onClick={() => playCardTone(entry)}
                            className={`btn btn-sm ${isPlayingThis ? 'active' : ''}`}
                            style={{
                              fontSize: '11px',
                              padding: '3px 8px',
                              borderColor: `${cfg.color}40`,
                              color: cfg.color,
                              background: isPlayingThis ? `${cfg.color}30` : 'rgba(0,0,0,0.3)'
                            }}
                            title="Прослушать резонансную частоту записи"
                          >
                            {isPlayingThis ? '🔊 Звучит' : `🔈 ${entry.hz} Гц`}
                          </button>

                          <button
                            onClick={(e) => copyEntry(entry, e)}
                            className="iconbtn"
                            style={{ width: '28px', height: '28px', minWidth: '28px', fontSize: '11px' }}
                            title="Скопировать запись"
                          >
                            📋
                          </button>

                          <button
                            onClick={(e) => deleteEntry(entry.id, e)}
                            className="iconbtn"
                            style={{ width: '28px', height: '28px', minWidth: '28px', fontSize: '11px', color: 'var(--red)' }}
                            title="Удалить запись"
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      {/* Content Body */}
                      <div className="sacred-parchment" style={{ position: 'relative', zIndex: 1, padding: '14px 18px', background: 'rgba(0,0,0,0.35)', borderLeft: `2px solid ${cfg.color}70`, marginBottom: '14px', wordBreak: 'break-word', overflowWrap: 'break-word' }}>
                        <p className="illuminated-lead" style={{ margin: 0, fontSize: '13.5px', lineHeight: '1.75', color: 'var(--txt-dim)', wordBreak: 'break-word', overflowWrap: 'break-word' }}>
                          {entry.text}
                        </p>
                      </div>

                      {/* Footer Row: Tags, Resonance Level, and Watering */}
                      <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '10px' }}>
                        
                        {/* Tags list */}
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                          {entry.tags.map((tag, tIdx) => (
                            <span key={tIdx} style={{ fontSize: '10.5px', color: 'var(--cyan2)', background: 'rgba(92,214,232,0.08)', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(92,214,232,0.2)', fontFamily: 'var(--font-mono)' }}>
                              #{tag}
                            </span>
                          ))}
                          <span style={{ fontSize: '11px', color: 'var(--dim)', fontFamily: 'var(--font-mono)', marginLeft: '4px' }}>
                            · Сила: <b style={{ color: 'var(--gold2)' }}>{entry.intensity}%</b>
                          </span>
                        </div>

                        {/* Interactive Quantum Lotus Blessing / Watering */}
                        <div>
                          <button
                            onClick={(e) => waterEntry(entry.id, e)}
                            className="btn btn-sm"
                            style={{
                              fontSize: '11.5px',
                              padding: '4px 12px',
                              borderColor: 'rgba(232,180,90,0.35)',
                              background: 'linear-gradient(90deg, rgba(232,180,90,0.12), rgba(92,214,232,0.08))',
                              color: 'var(--gold2)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}
                            title="Усилить благодарность и получить +5 ◈"
                          >
                            <span>🪷 Насытить Лотос ({entry.resonanceWaters || 1}x)</span>
                            <span style={{ color: 'var(--teal)', fontWeight: 700 }}>+5 ◈</span>
                          </button>
                        </div>

                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>

        </div>

        {/* CSS Keyframes for Voice FAB and Soundwave Animations */}
        <style>{`
          @keyframes qgWaveBounce {
            0% { transform: scaleY(0.3); opacity: 0.6; }
            100% { transform: scaleY(1.3); opacity: 1; }
          }
          @keyframes qgVoiceSlideUp {
            from { opacity: 0; transform: translateY(12px) scale(0.96); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
          .qg-voice-fab-btn:hover {
            transform: scale(1.05);
          }
          .qg-voice-fab-btn:active {
            transform: scale(0.96);
          }
        `}</style>

        {/* ============================================================== */}
        {/* --- FLOATING ACTION BUTTON (FAB) & 1-TAP VOICE JOURNAL HUD --- */}
        {/* ============================================================== */}
        <div
          className="qg-fab-wrapper"
          style={{
            position: 'fixed',
            bottom: '26px',
            right: '26px',
            zIndex: 42,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: '12px',
            pointerEvents: isSectionVisible ? 'auto' : 'none',
            opacity: isSectionVisible ? 1 : 0,
            transform: isSectionVisible ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.9)',
            transition: 'opacity 0.3s ease, transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        >
          {/* Voice Journaling Popover HUD Card */}
          {isVoiceActive && (
            <div
              className="qg-voice-hud-card"
              style={{
                width: 'min(92vw, 380px)',
                background: 'rgba(8, 14, 28, 0.96)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(232, 180, 90, 0.45)',
                borderRadius: '20px',
                padding: '18px 20px',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.75), 0 0 30px rgba(232, 180, 90, 0.25)',
                color: '#f0f6ff',
                position: 'relative',
                animation: 'qgVoiceSlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                boxSizing: 'border-box'
              }}
            >
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div 
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: isListening ? 'rgba(244, 63, 94, 0.2)' : 'rgba(232, 180, 90, 0.2)',
                      border: `1px solid ${isListening ? '#f43f5e' : '#e8b45a'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '13px'
                    }}
                  >
                    {isListening ? (
                      <span style={{ display: 'block', width: '8px', height: '8px', borderRadius: '50%', background: '#f43f5e', animation: 'ping 1s cubic-bezier(0, 0, 0.2, 1) infinite' }} />
                    ) : (
                      <Mic style={{ width: '14px', height: '14px', color: '#e8b45a' }} />
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 800, fontFamily: 'var(--font-display)', letterSpacing: '0.01em', color: '#fff' }}>
                      Голосовая Благодарность
                    </div>
                    <div style={{ fontSize: '10px', color: isListening ? '#f43f5e' : 'var(--cyan2)', fontFamily: 'var(--font-mono)' }}>
                      {isListening ? '● ИДЕТ ЗАПИСЬ РЕЧИ' : 'ПАУЗА ЗАПИСИ'}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    stopVoiceRecognition();
                    setIsVoiceActive(false);
                  }}
                  className="iconbtn"
                  style={{ width: '26px', height: '26px', fontSize: '12px', color: 'var(--mut)' }}
                  title="Закрыть голосовую панель"
                >
                  ✕
                </button>
              </div>

              {/* Category Quick Selector */}
              <div>
                <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--mut)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Категория записи:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
                  {(['gratitude', 'synchronicity', 'manifestation', 'sign'] as GratitudeType[]).map(t => {
                    const cfg = TYPE_CONFIG[t];
                    const isSel = voiceType === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setVoiceType(t)}
                        style={{
                          padding: '4px 6px',
                          borderRadius: '6px',
                          border: `1px solid ${isSel ? cfg.color : 'rgba(255,255,255,0.08)'}`,
                          background: isSel ? `${cfg.color}25` : 'rgba(255,255,255,0.03)',
                          color: isSel ? '#fff' : 'var(--txt-dim)',
                          fontSize: '10px',
                          fontWeight: isSel ? 700 : 500,
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '2px',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <span style={{ fontSize: '12px' }}>{cfg.icon}</span>
                        <span style={{ fontSize: '9px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>
                          {cfg.label.slice(0, 6)}..
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Soundwave Animation while listening */}
              {isListening && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', height: '24px', margin: '2px 0' }}>
                  {[12, 22, 16, 26, 18, 14, 24, 15].map((h, i) => (
                    <div
                      key={i}
                      style={{
                        width: '3px',
                        height: `${h}px`,
                        borderRadius: '2px',
                        background: TYPE_CONFIG[voiceType].color,
                        animation: `qgWaveBounce ${0.4 + (i % 4) * 0.15}s ease-in-out infinite alternate`
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Recognized Speech Text Display */}
              <div 
                style={{
                  background: 'rgba(0, 0, 0, 0.45)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  minHeight: '74px',
                  maxHeight: '130px',
                  overflowY: 'auto',
                  fontSize: '12.5px',
                  lineHeight: '1.6',
                  color: voiceTranscript || voiceInterim ? '#fff' : 'var(--mut)',
                  fontStyle: voiceTranscript || voiceInterim ? 'normal' : 'italic'
                }}
              >
                {voiceTranscript ? (
                  <span>
                    {voiceTranscript}
                    {voiceInterim && <span style={{ color: 'var(--cyan)', opacity: 0.85 }}> {voiceInterim}</span>}
                  </span>
                ) : voiceInterim ? (
                  <span style={{ color: 'var(--cyan)' }}>{voiceInterim}</span>
                ) : (
                  <span>
                    {isListening 
                      ? 'Говорите... «Благодарю за сегодняшний синхронный день, ясность ума и новые возможности...»'
                      : voiceStatus || 'Нажмите микрофон для записи или наберите текст'}
                  </span>
                )}
              </div>

              {/* Status Notice if Web Speech API is missing */}
              {!hasSpeechApi && (
                <div style={{ fontSize: '11px', color: 'var(--gold2)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertCircle style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                  <span>Браузер ограничил речь. Введите текст прямо здесь:</span>
                </div>
              )}

              {/* Manual Input Fallback */}
              {!hasSpeechApi && (
                <textarea
                  rows={2}
                  value={voiceTranscript}
                  onChange={(e) => setVoiceTranscript(e.target.value)}
                  placeholder="Введите благодарность текстом..."
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    background: '#0d1a2c',
                    border: '1px solid var(--line2)',
                    borderRadius: '6px',
                    padding: '8px',
                    color: 'var(--txt)',
                    fontSize: '12px'
                  }}
                />
              )}

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={toggleVoiceRecognition}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '10px',
                    border: isListening ? '1px solid rgba(244, 63, 94, 0.4)' : '1px solid rgba(255,255,255,0.12)',
                    background: isListening ? 'rgba(244, 63, 94, 0.15)' : 'rgba(255,255,255,0.06)',
                    color: isListening ? '#f43f5e' : '#fff',
                    fontSize: '11.5px',
                    fontFamily: 'var(--font-mono)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                  title={isListening ? 'Приостановить прослушивание' : 'Возобновить прослушивание'}
                >
                  {isListening ? <MicOff style={{ width: '13px', height: '13px' }} /> : <Mic style={{ width: '13px', height: '13px' }} />}
                  <span>{isListening ? 'Пауза' : 'Слушать'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleVoiceCommit}
                  style={{
                    flex: 1,
                    padding: '9px 14px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #e8b45a, #5cd6e8)',
                    color: '#080e1c',
                    fontSize: '12px',
                    fontWeight: 800,
                    fontFamily: 'var(--font-mono)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 15px rgba(232, 180, 90, 0.35)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <Sparkles style={{ width: '13px', height: '13px' }} />
                  <span>Зафиксировать (+25 ◈)</span>
                </button>

                <button
                  type="button"
                  onClick={handleTransferToForm}
                  style={{
                    padding: '8px 10px',
                    borderRadius: '10px',
                    border: '1px solid rgba(255,255,255,0.12)',
                    background: 'rgba(255,255,255,0.06)',
                    color: 'var(--txt-dim)',
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono)',
                    cursor: 'pointer'
                  }}
                  title="Перенести в форму редактора"
                >
                  В форму
                </button>
              </div>

            </div>
          )}

          {/* MAIN FLOATING ACTION BUTTON (FAB) */}
          <button
            type="button"
            onClick={() => {
              if (isVoiceActive) {
                if (isListening) stopVoiceRecognition();
                else startVoiceRecognition();
              } else {
                startVoiceRecognition();
              }
            }}
            className="qg-voice-fab-btn"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 20px',
              borderRadius: '9999px',
              border: isListening ? '2px solid #f43f5e' : '2px solid rgba(255, 255, 255, 0.85)',
              background: isListening 
                ? 'linear-gradient(135deg, #f43f5e, #e11d48)' 
                : 'linear-gradient(135deg, #e8b45a, #f6d590 40%, #5cd6e8)',
              color: '#080e1c',
              boxShadow: isListening 
                ? '0 0 35px rgba(244, 63, 94, 0.7), 0 8px 24px rgba(0,0,0,0.5)' 
                : '0 0 30px rgba(232, 180, 90, 0.55), 0 8px 24px rgba(0,0,0,0.5)',
              cursor: 'pointer',
              transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              fontWeight: 800,
              fontSize: '13px',
              fontFamily: 'var(--font-mono)',
              letterSpacing: '0.02em',
              position: 'relative',
              overflow: 'visible'
            }}
            title="Быстрая голосовая запись благодарности (1-Tap Voice-to-Text)"
            aria-label="Голосовая запись благодарности"
          >
            {/* Animated Pulsing Soundwave Ring */}
            {isListening && (
              <span
                style={{
                  position: 'absolute',
                  inset: '-6px',
                  borderRadius: '9999px',
                  border: '2px solid #f43f5e',
                  animation: 'ping 1.4s cubic-bezier(0, 0, 0.2, 1) infinite',
                  pointerEvents: 'none'
                }}
              />
            )}

            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'rgba(8, 14, 28, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              {isListening ? (
                <MicOff style={{ width: '16px', height: '16px', color: '#fff' }} />
              ) : (
                <Mic style={{ width: '16px', height: '16px', color: '#080e1c' }} />
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left' }}>
              <span style={{ lineHeight: '1.1', color: isListening ? '#fff' : '#080e1c' }}>
                {isListening ? 'Слушаю вас...' : '1-Tap Голос'}
              </span>
              <span style={{ fontSize: '9.5px', opacity: 0.82, color: isListening ? '#fecdd3' : '#080e1c', fontWeight: 600 }}>
                {isListening ? 'Нажмите для паузы' : 'Голос в Текст +25 ◈'}
              </span>
            </div>
          </button>
        </div>

      </div>
    </section>
  );
};
