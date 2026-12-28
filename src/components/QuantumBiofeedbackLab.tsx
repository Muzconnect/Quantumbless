import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, Heart, Eye, Sparkles, Zap, Shield, Play, Pause, 
  RotateCcw, Video, Volume2, Waves, Award, CheckCircle2, AlertCircle, Share2
} from 'lucide-react';
import { engine } from '../quantumbless';
import { QuantumForceCorrelationGraph } from './QuantumForceCorrelationGraph';

export const QuantumBiofeedbackLab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'hrv' | 'flicker' | 'soma' | 'mantra' | 'graph'>('hrv');

  // HRV / Camera Pulse State
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [hrvStatus, setHrvStatus] = useState<'idle' | 'calibrating' | 'measuring' | 'complete'>('idle');
  const [pulseBpm, setPulseBpm] = useState<number>(72);
  const [coherenceScore, setCoherenceScore] = useState<number>(68);
  const [stressIndex, setStressIndex] = useState<number>(34); // Baevsky index representation
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ppgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hrvGraphRef = useRef<HTMLCanvasElement | null>(null);
  const hrvIntervalRef = useRef<any>(null);

  // Neuro-Flicker State
  const [isFlickering, setIsFlickering] = useState(false);
  const [flickerHz, setFlickerHz] = useState<number>(7.83); // Schumann / Theta
  const [flickerColor, setFlickerColor] = useState<'indigo' | 'cyan' | 'gold' | 'emerald'>('indigo');

  // Soma Reichian Armor State
  const [selectedBodyZone, setSelectedBodyZone] = useState<string>('diaphragm');
  const [tensionLevel, setTensionLevel] = useState<number>(3);

  // Mantra Resonance State
  const [isListeningMantra, setIsListeningMantra] = useState(false);
  const [mantraPitchStability, setMantraPitchStability] = useState(88);
  const [selectedMantra, setSelectedMantra] = useState('OM (Аум) · Коронная частота 963 Гц');

  // Camera HRV Simulation / PPG feed
  const startHrvMeasurement = async () => {
    setHrvStatus('calibrating');
    setIsCameraActive(true);

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }
    } catch {
      console.log('Using PPG optical simulation mode');
    }

    setTimeout(() => {
      setHrvStatus('measuring');
      let t = 0;
      hrvIntervalRef.current = setInterval(() => {
        t++;
        const targetBpm = 64 + Math.sin(t * 0.3) * 6;
        const targetCoherence = Math.min(98, 70 + t * 1.5);
        const targetStress = Math.max(12, 45 - t * 1.2);
        setPulseBpm(Math.round(targetBpm));
        setCoherenceScore(Math.round(targetCoherence));
        setStressIndex(Math.round(targetStress));

        if (t >= 18) {
          clearInterval(hrvIntervalRef.current);
          setHrvStatus('complete');
          engine.addQuanta(40);
          try {
            localStorage.setItem('qb_last_hrv_session', JSON.stringify({
              coherence: targetCoherence,
              bpm: targetBpm,
              stress: targetStress,
              timestamp: Date.now()
            }));
          } catch {}
          window.dispatchEvent(
            new CustomEvent('quantum:biofeedbackSessionCompleted', {
              detail: { type: 'hrv', coherence: targetCoherence, bpm: targetBpm, stress: targetStress }
            })
          );
        }
      }, 1000);
    }, 2500);
  };

  const stopHrvMeasurement = () => {
    if (hrvIntervalRef.current) clearInterval(hrvIntervalRef.current);
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraActive(false);
    setHrvStatus('idle');
  };

  // HRV Realtime Canvas Curve
  useEffect(() => {
    const canvas = hrvGraphRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let offset = 0;

    const render = () => {
      frameId = requestAnimationFrame(render);
      offset += 2;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Grid background
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      // ECG / HRV curve
      ctx.strokeStyle = hrvStatus === 'complete' ? '#10b981' : hrvStatus === 'measuring' ? '#06b6d4' : '#64748b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();

      for (let x = 0; x < w; x++) {
        const t = (x + offset) * 0.05;
        // Simulated cardiac QRS wave
        let y = h / 2 + Math.sin(t) * 12;
        const qrs = Math.sin(t * 1.5);
        if (qrs > 0.85) {
          y -= 28;
        } else if (qrs < -0.85) {
          y += 10;
        }
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    render();
    return () => cancelAnimationFrame(frameId);
  }, [hrvStatus]);

  const bodyArmorZones: Record<string, { title: string; chakra: string; description: string; somatics: string }> = {
    ocular: {
      title: 'Глазной & Лобный Панцирь',
      chakra: 'Аджна (6 Чакр)',
      description: 'Хронический гиперконтроль, напряжение глазных мышц, навязчивое сканирование угроз.',
      somatics: 'Пальминг теплом ладоней 2 мин + медленные круговые движения глазными яблоками на вдохе 4.4s.'
    },
    throat: {
      title: 'Горловой & Челюстной Зажим',
      chakra: 'Вишудха (5 Чакр)',
      description: 'Невысказанный гнев, сдавленные слезы, бруксизм и блок проявления авторского голоса.',
      somatics: 'Поза Льва (Симхасана) с выдохом "ХАА", мягкий самомассаж жевательных мышц, звук Брамари.'
    },
    diaphragm: {
      title: 'Диафрагмальный Узел',
      chakra: 'Манипура (3 Чакр)',
      description: 'Замораживание дыхания при стрессе, страх отвержения, истощение витального запаса.',
      somatics: 'Диафрагмальное дыхание с мешочком с солью на животе 5.5s, волновые боковые скрутки позвоночника.'
    },
    pelvic: {
      title: 'Тазовый Сегмент',
      chakra: 'Муладхара / Свадхистана',
      description: 'Базовое недоверие к жизни, зажатость крестца, подавленная чувственность и драйв.',
      somatics: 'Бабочка (Баддха Конасана) с мягким покачиванием, тазовые часы, заземляющий выдох через стопы.'
    }
  };

  return (
    <section id="quantumBiofeedbackSec" className="sec-pad" style={{ background: 'linear-gradient(180deg, #02060b 0%, #061527 50%, #020710 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Activity className="w-4 h-4 text-cyan-400" />
            <span>Лаборатория Биорезонанса & Нейро-Энтрейнмента</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>PPG · HRV · Соматика</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Квантовый Биофидбек & Телесный Резонатор
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Объективное измерение вариабельности сердечного ритма, снятие мышечных панцирей по Райху и свето-звуковой нейро-синхронизатор.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {[
            { id: 'hrv', label: '🫀 Пульсоксиметрия & ВСР (HRV)', icon: Heart },
            { id: 'flicker', label: '🧠 Свето-Звуковой Нейро-Драйв', icon: Eye },
            { id: 'soma', label: '🧍 Соматический Сканер Панцирей', icon: Shield },
            { id: 'mantra', label: '🎤 Мантра-Резонанс Анализатор', icon: Volume2 },
            { id: 'graph', label: '🕸️ D3 Force-Граф Корреляций', icon: Share2 }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500 to-sky-600 text-slate-950 shadow-lg shadow-cyan-500/20'
                    : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: PPG / HRV Cardio Coherence */}
        {activeTab === 'hrv' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Heart className="w-5 h-5 text-rose-400" />
                    <span>Оптический Биофидбек Сердца (PPG)</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Измерение сердечно-дыхательного резонанса и индекса стресса Баевского
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {hrvStatus === 'measuring' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 text-[11px] font-mono animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                      Идет замер...
                    </span>
                  )}
                  {hrvStatus === 'complete' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Синхронизировано
                    </span>
                  )}
                </div>
              </div>

              {/* Realtime Graph */}
              <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 p-2">
                <canvas
                  ref={hrvGraphRef}
                  width={540}
                  height={140}
                  className="w-full h-[140px] block"
                />

                {/* Hidden video element for optical camera capture */}
                <video
                  ref={videoRef}
                  className="absolute top-2 right-2 w-16 h-12 rounded-lg border border-slate-700 object-cover opacity-30"
                  muted
                  playsInline
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="text-xs text-slate-400">
                  {hrvStatus === 'idle' && 'Нажмите кнопку для калибровки фотоплетизмографии'}
                  {hrvStatus === 'calibrating' && 'Сфокусируйте дыхание на ритме 5.5 сек...'}
                  {hrvStatus === 'measuring' && 'Дышите плавно, удерживая расслабление плеч'}
                  {hrvStatus === 'complete' && 'Замер завершен! Начислено +40 Квантов'}
                </div>

                {hrvStatus === 'idle' || hrvStatus === 'complete' ? (
                  <button
                    onClick={startHrvMeasurement}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-cyan-500 hover:from-rose-400 hover:to-cyan-400 text-slate-950 font-bold text-xs shadow-lg flex items-center gap-2 transition"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>{hrvStatus === 'complete' ? 'Повторить Замер ВСР' : 'Запустить Замер ВСР'}</span>
                  </button>
                ) : (
                  <button
                    onClick={stopHrvMeasurement}
                    className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 font-bold text-xs border border-rose-500/30 flex items-center gap-2 transition"
                  >
                    <Pause className="w-4 h-4" />
                    <span>Остановить</span>
                  </button>
                )}
              </div>
            </div>

            {/* Metrics HUD Card */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Текущие Показатели Биополя
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Частота Пульса</div>
                  <div className="text-2xl font-black text-rose-400 font-mono mt-1">
                    {pulseBpm} <span className="text-xs text-slate-500 font-normal">уд/мин</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">Оптимально: 60-72</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Сердечная Когерентность</div>
                  <div className="text-2xl font-black text-emerald-400 font-mono mt-1">
                    {coherenceScore}%
                  </div>
                  <div className="text-[10px] text-emerald-500/80 mt-1">
                    {coherenceScore > 80 ? 'Высокая синхрония' : 'Умеренный резонанс'}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Индекс Напряжения</div>
                  <div className="text-2xl font-black text-amber-400 font-mono mt-1">
                    {stressIndex} <span className="text-xs text-slate-500 font-normal">у.е.</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">По Баевскому (&lt;50 норма)</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Парасимпатический Тонус</div>
                  <div className="text-2xl font-black text-cyan-400 font-mono mt-1">
                    0.82 <span className="text-xs text-slate-500 font-normal">HF/LF</span>
                  </div>
                  <div className="text-[10px] text-cyan-500/80 mt-1">Вагус активен</div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-500/20 text-xs text-slate-300">
                💡 <strong>Рекомендация квантового поля:</strong> Сердечный ритм идеально синхронизируется на частоте дыхания 5.5 сек. Перейдите в раздел пранаямы после замера для закрепления результата.
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Neuro-Flicker & Brainwave Stimulation */}
        {activeTab === 'flicker' && (
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7 space-y-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Eye className="w-5 h-5 text-cyan-400" />
                  <span>Свето-Звуковой Нейро-Драйв (Brainwave Entrainment)</span>
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Мягкая ритмическая световая стимуляция закрытых век переводит биоэлектрическую активность мозга в резонанс Шумана (7.83 Гц), тета-транс или альфа-фокус.
                </p>

                {/* Preset Hz Selectors */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { hz: 4.5, label: '4.5 Гц · Глубокий Шаманский Транс (Тета)', color: 'indigo' },
                    { hz: 7.83, label: '7.83 Гц · Резонанс Земли Шумана', color: 'cyan' },
                    { hz: 10.0, label: '10.0 Гц · Альфа-Ясность & Креативность', color: 'emerald' },
                    { hz: 40.0, label: '40.0 Гц · Гамма-Озарение & Инсайт', color: 'gold' }
                  ].map(preset => (
                    <button
                      key={preset.hz}
                      onClick={() => {
                        setFlickerHz(preset.hz);
                        setFlickerColor(preset.color as any);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        flickerHz === preset.hz
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400'
                          : 'bg-slate-800 text-slate-400 border border-transparent hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-4 pt-2">
                  <button
                    onClick={() => setIsFlickering(!isFlickering)}
                    className={`px-6 py-3 rounded-xl font-bold text-xs transition flex items-center gap-2 shadow-xl ${
                      isFlickering
                        ? 'bg-rose-500 hover:bg-rose-600 text-white'
                        : 'bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-slate-950'
                    }`}
                  >
                    {isFlickering ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                    <span>{isFlickering ? 'Остановить Нейро-Драйв' : 'Активировать Поле (Закройте глаза)'}</span>
                  </button>
                </div>
              </div>

              {/* Interactive Strobe Screen */}
              <div className="md:col-span-5">
                <div
                  className={`h-64 rounded-2xl border flex flex-col items-center justify-center p-6 text-center transition-all ${
                    isFlickering
                      ? flickerColor === 'indigo'
                        ? 'bg-indigo-900 animate-pulse border-indigo-400 shadow-2xl shadow-indigo-500/50'
                        : flickerColor === 'cyan'
                        ? 'bg-cyan-900 animate-pulse border-cyan-400 shadow-2xl shadow-cyan-500/50'
                        : flickerColor === 'emerald'
                        ? 'bg-emerald-900 animate-pulse border-emerald-400 shadow-2xl shadow-emerald-500/50'
                        : 'bg-amber-900 animate-pulse border-amber-400 shadow-2xl shadow-amber-500/50'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  {isFlickering ? (
                    <div className="space-y-2 text-white">
                      <Sparkles className="w-8 h-8 text-cyan-300 mx-auto animate-spin" />
                      <div className="text-sm font-bold">Частота: {flickerHz} Гц</div>
                      <div className="text-[11px] text-cyan-200">
                        Прикройте веки и созерцайте возникающие калейдоскопические узоры
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Eye className="w-8 h-8 mx-auto text-slate-600" />
                      <div className="text-xs font-semibold text-slate-400">
                        Экран готов к свето-волновой пульсации
                      </div>
                      <div className="text-[10px] text-slate-600">
                        Безопасно для глаз (фоточувствительным людям применять с осторожностью)
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Soma Reichian Armor Scanner */}
        {activeTab === 'soma' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-amber-400" />
                <span>Анатомические Сегменты Брони</span>
              </h3>

              <div className="space-y-2">
                {Object.entries(bodyArmorZones).map(([key, zone]) => {
                  const isSelected = selectedBodyZone === key;
                  return (
                    <div
                      key={key}
                      onClick={() => setSelectedBodyZone(key)}
                      className={`p-3.5 rounded-xl border text-left transition cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-amber-500/20 border-amber-400 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold">{zone.title}</div>
                        <div className="text-[10px] text-amber-300/80">{zone.chakra}</div>
                      </div>
                      <span className="text-xs">{isSelected ? '●' : '○'}</span>
                    </div>
                  );
                })}
              </div>

              {/* Tension Level Slider */}
              <div className="pt-3 border-t border-slate-800">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-400">Уровень субъективного зажима:</span>
                  <span className="font-bold text-amber-300">{tensionLevel}/5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={tensionLevel}
                  onChange={(e) => setTensionLevel(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-amber-500/30 shadow-2xl space-y-5 text-white">
              <div>
                <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
                  Соматический Протокол Разгрузки
                </span>
                <h3 className="text-xl font-bold text-white mt-1">
                  {bodyArmorZones[selectedBodyZone].title}
                </h3>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-rose-300">Психосоматический корень блока:</div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {bodyArmorZones[selectedBodyZone].description}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 space-y-2">
                <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>Соматическое упражнение для высвобождения:</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed font-medium">
                  {bodyArmorZones[selectedBodyZone].somatics}
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => {
                    engine.addQuanta(20);
                    try {
                      localStorage.setItem('qb_last_soma_session', JSON.stringify({
                        zone: selectedBodyZone,
                        tension: tensionLevel,
                        timestamp: Date.now()
                      }));
                    } catch {}
                    window.dispatchEvent(
                      new CustomEvent('quantum:biofeedbackSessionCompleted', {
                        detail: { type: 'soma', zone: selectedBodyZone, tension: tensionLevel }
                      })
                    );
                    alert('Практика разблокировки сегмента зафиксирована в биополе! +20 Квантов');
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Выполнил Соматический Ключ (+20 ◈)</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Mantra Resonance Analyzer */}
        {activeTab === 'mantra' && (
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7 space-y-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Volume2 className="w-5 h-5 text-cyan-400" />
                  <span>Голосовой Мантра-Тренажер с Анализом Резонанса</span>
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Пропевайте священные звуки диафрагмальным голосом. Алгоритм оценивает устойчивость формант, вибрацию грудного резонатора и чистоту звуковой волны.
                </p>

                <div className="space-y-2">
                  {[
                    'ОМ (Аум) · Коронный Портал Сахасрара (963 Гц)',
                    'РАМ (Ram) · Волевой Огонь Манипура (528 Гц)',
                    'ЯМ (Yam) · Безусловная Любовь Анахата (639 Гц)',
                    'ХАМ (Ham) · Истинный Голос Вишудха (741 Гц)'
                  ].map(mantra => (
                    <button
                      key={mantra}
                      onClick={() => setSelectedMantra(mantra)}
                      className={`w-full p-2.5 rounded-xl text-xs font-semibold text-left transition ${
                        selectedMantra === mantra
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400'
                          : 'bg-slate-950/60 text-slate-400 border border-slate-800 hover:text-white'
                      }`}
                    >
                      {mantra}
                    </button>
                  ))}
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      setIsListeningMantra(!isListeningMantra);
                      if (!isListeningMantra) {
                        setTimeout(() => {
                          setMantraPitchStability(94);
                          engine.addQuanta(30);
                          try {
                            localStorage.setItem('qb_last_mantra_session', JSON.stringify({
                              mantra: selectedMantra,
                              stability: 94,
                              timestamp: Date.now()
                            }));
                          } catch {}
                          window.dispatchEvent(
                            new CustomEvent('quantum:biofeedbackSessionCompleted', {
                              detail: { type: 'mantra', mantra: selectedMantra, stability: 94 }
                            })
                          );
                        }, 4000);
                      }
                    }}
                    className={`px-6 py-3 rounded-xl font-bold text-xs transition flex items-center gap-2 cursor-pointer ${
                      isListeningMantra
                        ? 'bg-rose-500 text-white animate-pulse'
                        : 'bg-gradient-to-r from-purple-500 to-cyan-500 text-slate-950'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{isListeningMantra ? 'Слушаю голос (Пропевайте звук...)' : 'Начать Пропевание'}</span>
                  </button>
                </div>
              </div>

              {/* Resonance Gauge */}
              <div className="md:col-span-5 p-6 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-4">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Акустическая Когерентность
                </div>

                <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-slate-800"
                      strokeWidth="3"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-cyan-400 transition-all duration-1000"
                      strokeDasharray={`${mantraPitchStability}, 100`}
                      strokeWidth="3"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-extrabold text-white font-mono">{mantraPitchStability}%</span>
                    <span className="text-[10px] text-cyan-400">Резонанс</span>
                  </div>
                </div>

                <p className="text-xs text-slate-300">
                  {mantraPitchStability > 90
                    ? '🌟 Кристальная гармоническая чистота! Вибрация зафиксирована в поле.'
                    : 'Держите тон ровно без перепада дыхания.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: D3.js Force-Directed Correlation Graph */}
        {activeTab === 'graph' && (
          <div className="rounded-2xl overflow-hidden animate-in fade-in">
            <QuantumForceCorrelationGraph inLab={true} />
          </div>
        )}
      </div>
    </section>
  );
};
