import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GitBranch, Sparkles, Lock, CheckCircle2, Shield, 
  Zap, Trophy, Flame, Heart, Eye, Crown, Compass
} from 'lucide-react';
import { engine } from '../quantumbless';

interface TreeNode {
  id: string;
  name: string;
  sephirotName: string;
  branch: 'clarity' | 'autonomy' | 'vitality' | 'intuition' | 'manifestation';
  level: number;
  quantaCost: number;
  isUnlocked: boolean;
  bonusText: string;
  description: string;
  icon: string;
}

const INITIAL_TREE_NODES: TreeNode[] = [
  // Root / Manifestation (Malkuth)
  {
    id: 'node_malkuth',
    name: 'Материальное Воплощение & Заземление',
    sephirotName: 'Малкут · Царство Формы',
    branch: 'manifestation',
    level: 1,
    quantaCost: 50,
    isUnlocked: true,
    bonusText: '+15% к квантам за утренние практики',
    description: 'Устойчивость в физическом теле, реализация намерений в твердые материальные результаты.',
    icon: '🌍'
  },
  // Vitality / Foundation (Yesod)
  {
    id: 'node_yesod',
    name: 'Энергетический Фундамент & Сновидения',
    sephirotName: 'Йесод · Основание Поля',
    branch: 'vitality',
    level: 2,
    quantaCost: 80,
    isUnlocked: true,
    bonusText: '+20% глубина осознанности снов',
    description: 'Очищение подсознательных резервуаров праны, управление астральной витальностью.',
    icon: '🌙'
  },
  // Autonomy / Power & Victory (Netzach / Hod)
  {
    id: 'node_hod',
    name: 'Ментальная Архитектура & Структура',
    sephirotName: 'Ход · Квантовое Великолепие',
    branch: 'clarity',
    level: 3,
    quantaCost: 120,
    isUnlocked: false,
    bonusText: 'Разблокировка продвинутого оракула И Цзин',
    description: 'Абсолютная ясность мыслей, освобождение от когнитивных искажений и ментального мусора.',
    icon: '⚡'
  },
  {
    id: 'node_netzach',
    name: 'Эмоциональный Суверенитет & Драйв',
    sephirotName: 'Нецах · Вечная Победа',
    branch: 'autonomy',
    level: 3,
    quantaCost: 120,
    isUnlocked: false,
    bonusText: '+10% к стрессоустойчивости биополя',
    description: 'Преобразование эмоциональных бурь в неиссякаемый источник творческого энтузиазма.',
    icon: '🔥'
  },
  // Heart Harmony (Tiphereth)
  {
    id: 'node_tiphereth',
    name: 'Сердечный Центр Красоты & Гармонии',
    sephirotName: 'Тиферет · Солнечный Престол',
    branch: 'vitality',
    level: 4,
    quantaCost: 200,
    isUnlocked: false,
    bonusText: 'Аура Когерентности 528 Гц в профиле',
    description: 'Точка идеального баланса между милосердием и строгостью, источник безусловной любви.',
    icon: '☀️'
  },
  // Intuition & Wisdom (Chokmah / Binah)
  {
    id: 'node_binah',
    name: 'Великая Матрица Понимания',
    sephirotName: 'Бина · Океан Сакральной Формы',
    branch: 'intuition',
    level: 5,
    quantaCost: 300,
    isUnlocked: false,
    bonusText: 'Доступ к глубинным соматическим ключам',
    description: 'Глубинное понимание причинно-следственных связей кармы и законов Вселенной.',
    icon: '👁️'
  },
  {
    id: 'node_chokmah',
    name: 'Первичная Искра Мудрости',
    sephirotName: 'Хокма · Квантовый Импульс',
    branch: 'intuition',
    level: 5,
    quantaCost: 300,
    isUnlocked: false,
    bonusText: '+50 Квантов в подарок каждый понедельник',
    description: 'Прямой контакт с космическим банком озарений и интуитивных прорывов.',
    icon: '✨'
  },
  // Crown (Kether)
  {
    id: 'node_kether',
    name: 'Корона Единства & Божественный Источник',
    sephirotName: 'Кетер · Венец Абсолюта',
    branch: 'clarity',
    level: 6,
    quantaCost: 500,
    isUnlocked: false,
    bonusText: 'Титул «Мастер Квантовой Короны»',
    description: 'Слияние индивидуального сознания с Бесконечным Светом (Эйн Соф). Полное освобождение.',
    icon: '👑'
  }
];

export const QuantumTreeOfLife: React.FC = () => {
  const [nodes, setNodes] = useState<TreeNode[]>(() => {
    try {
      const saved = localStorage.getItem('qb_tree_of_life_nodes');
      if (saved) return JSON.parse(saved);
    } catch { /* ignore */ }
    return INITIAL_TREE_NODES;
  });

  const [selectedNodeId, setSelectedNodeId] = useState<string>('node_tiphereth');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const selectedNode = nodes.find(n => n.id === selectedNodeId) || nodes[0];
  const unlockedCount = nodes.filter(n => n.isUnlocked).length;
  const totalPower = nodes.filter(n => n.isUnlocked).reduce((sum, n) => sum + n.quantaCost, 0);

  const handleUnlockNode = (node: TreeNode) => {
    if (node.isUnlocked) return;
    
    // Check if user has quanta or add simulation
    const state = engine.getState();
    const currentQuanta = state.quantaBalance || 150;

    if (currentQuanta < node.quantaCost) {
      setFeedbackMsg(`Для активации требуется ${node.quantaCost} Квантов (текущий баланс: ${currentQuanta} ◈). Завершите дыхательные практики для пополнения.`);
      return;
    }

    setNodes(prev => {
      const updated = prev.map(n => n.id === node.id ? { ...n, isUnlocked: true } : n);
      try {
        localStorage.setItem('qb_tree_of_life_nodes', JSON.stringify(updated));
      } catch { /* ignore */ }
      return updated;
    });

    setFeedbackMsg(`🎉 Узел «${node.name}» успешно активирован в вашем поле! Применен бонус: ${node.bonusText}`);
  };

  return (
    <section id="quantumTreeOfLifeSec" className="sec-pad" style={{ background: 'linear-gradient(180deg, #030814 0%, #091a2e 50%, #02060c 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <GitBranch className="w-4 h-4 text-amber-400" />
            <span>Древо Жизни & Матрица Эволюции</span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
            <span>Сефирот · Чакровый Рост</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Квантовое Древо Навыков & Сефирот
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Прокачивайте энергетические центры за накопленные Кванты. Каждый открытый узел дарует постоянный пассивный буст для сознания и практики.
          </p>
        </div>

        {/* Global Tree Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
            <div className="text-[11px] text-slate-400">Открыто Узлов Древа</div>
            <div className="text-2xl font-black text-amber-400 font-mono mt-1">
              {unlockedCount} / {nodes.length}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
            <div className="text-[11px] text-slate-400">Инвестировано Квантов</div>
            <div className="text-2xl font-black text-cyan-400 font-mono mt-1">
              {totalPower} ◈
            </div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
            <div className="text-[11px] text-slate-400">Уровень Мастерства</div>
            <div className="text-2xl font-black text-emerald-400 font-mono mt-1">
              {unlockedCount >= 6 ? 'Адепт Кетер' : unlockedCount >= 3 ? 'Мастер Тиферет' : 'Неофит Малкут'}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
            <div className="text-[11px] text-slate-400">Пассивные Бусты</div>
            <div className="text-2xl font-black text-purple-400 font-mono mt-1">
              +{unlockedCount * 10}%
            </div>
          </div>
        </div>

        {/* Tree Map & Node Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Visual Node Grid */}
          <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-amber-500/30 shadow-2xl space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Сакральная Геометрия Сефирот
              </span>
              <span className="text-xs text-amber-400">
                Кликните для выбора узла
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {nodes.map(node => {
                const isSelected = node.id === selectedNodeId;
                return (
                  <div
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-400 text-white shadow-lg shadow-amber-500/10'
                        : node.isUnlocked
                        ? 'bg-slate-950/70 border-emerald-500/30 text-slate-200 hover:bg-slate-900/50'
                        : 'bg-slate-950/40 border-slate-800 text-slate-500 hover:bg-slate-900/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{node.icon}</span>
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>{node.name}</span>
                          {node.isUnlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                        </div>
                        <div className="text-[10px] text-amber-300/80">
                          {node.sephirotName}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        node.isUnlocked
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {node.isUnlocked ? 'АКТИВЕН' : `${node.quantaCost} ◈`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Node Inspector Card */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/60 border border-amber-500/30 shadow-2xl space-y-5 text-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
                  Инспектор Узла · Уровень {selectedNode.level}
                </span>
                <h3 className="text-lg font-bold text-white mt-1 flex items-center gap-2">
                  <span>{selectedNode.icon}</span>
                  <span>{selectedNode.name}</span>
                </h3>
              </div>

              {selectedNode.isUnlocked ? (
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Интегрировано
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-400 text-xs font-semibold flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" />
                  Заблокировано
                </span>
              )}
            </div>

            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="text-xs font-bold text-amber-300 mb-1">
                  {selectedNode.sephirotName}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedNode.description}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
                <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>Постоянный Пассивный Эффект:</span>
                </div>
                <p className="text-xs text-slate-200 font-semibold">
                  {selectedNode.bonusText}
                </p>
              </div>
            </div>

            {feedbackMsg && (
              <div className="p-3 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-xs text-cyan-200 leading-normal">
                {feedbackMsg}
              </div>
            )}

            <div className="pt-2">
              {!selectedNode.isUnlocked ? (
                <button
                  onClick={() => handleUnlockNode(selectedNode)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-bold text-xs shadow-lg flex items-center justify-center gap-2 transition"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>Активировать Узел ({selectedNode.quantaCost} ◈)</span>
                </button>
              ) : (
                <div className="text-center text-xs text-emerald-400 font-semibold py-2">
                  ✓ Узел сияет в вашем биополе в полном резонансе
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
