import React, { useState, useEffect } from 'react';
import { 
  GitBranch, Lock, Unlock, Sparkles, Zap, Award, 
  ShieldCheck, Star, Radio, Compass, Disc, Check
} from 'lucide-react';
import { engine } from '../quantumbless';

export interface SkillNode {
  id: string;
  branch: 'acoustic' | 'field' | 'somatic' | 'architect';
  title: string;
  categoryName: string;
  costQuanta: number;
  levelRequired: number;
  description: string;
  perkText: string;
  icon: string;
  isUnlocked: boolean;
  parentId?: string;
}

const DEFAULT_SKILLS: SkillNode[] = [
  // Acoustic Alchemy Branch
  {
    id: 'skill_ac_1',
    branch: 'acoustic',
    title: 'Сакральный Строй 432 Гц',
    categoryName: 'Акустика',
    costQuanta: 20,
    levelRequired: 1,
    description: 'Активация вердиевского природного строя во всех генераторах Hemi-Sync.',
    perkText: '+10% к глубине клеточного покоя',
    icon: '🎵',
    isUnlocked: true
  },
  {
    id: 'skill_ac_2',
    branch: 'acoustic',
    title: '8D Пространственная Орбита',
    categoryName: 'Акустика',
    costQuanta: 50,
    levelRequired: 2,
    description: 'Вращение бинауральной несущей по окружности головы оператора.',
    perkText: 'Разблокировка 8D Panner в плеере',
    icon: '🧭',
    isUnlocked: false,
    parentId: 'skill_ac_1'
  },
  {
    id: 'skill_ac_3',
    branch: 'acoustic',
    title: 'Ангельский Обертон 1111 Гц',
    categoryName: 'Акустика',
    costQuanta: 120,
    levelRequired: 4,
    description: 'Редкая трансцендентная частота светового кода 1111 Гц.',
    perkText: 'Сверх-быстрый вход в Gamma 40 Гц',
    icon: '✨',
    isUnlocked: false,
    parentId: 'skill_ac_2'
  },

  // Field Master Branch
  {
    id: 'skill_fl_1',
    branch: 'field',
    title: 'Тороидальное Поле Частиц',
    categoryName: 'Геометрия Поля',
    costQuanta: 30,
    levelRequired: 1,
    description: 'Синхронизация квантовых частиц в самоподдерживающийся тороид энергии.',
    perkText: '+15% к когерентности сингулярности',
    icon: '🌀',
    isUnlocked: true
  },
  {
    id: 'skill_fl_2',
    branch: 'field',
    title: 'Куб Метатрона & Мер-Ка-Ба',
    categoryName: 'Геометрия Поля',
    costQuanta: 80,
    levelRequired: 3,
    description: 'Сакральная матрица тринадцати сфер творения в CoherenceFieldVisualizer.',
    perkText: 'Новая геометрия в 3D визуализаторе',
    icon: '✡️',
    isUnlocked: false,
    parentId: 'skill_fl_1'
  },

  // Somatic Resonator Branch
  {
    id: 'skill_sm_1',
    branch: 'somatic',
    title: 'Резонансное Дыхание 0.1 Гц',
    categoryName: 'Соматика',
    costQuanta: 25,
    levelRequired: 1,
    description: 'Дыхательный ритм 6 циклов/мин для синхронизации барорефлекса с сердцем.',
    perkText: 'Устранение физиологического стресса',
    icon: '🫁',
    isUnlocked: true
  },
  {
    id: 'skill_sm_2',
    branch: 'somatic',
    title: 'Оптический PPG Сканер Пульса',
    categoryName: 'Соматика',
    costQuanta: 70,
    levelRequired: 2,
    description: 'Считывание сердечного ритма оператора через камеру ноутбука.',
    perkText: 'Био-обратная связь с фоновым светом',
    icon: '💓',
    isUnlocked: false,
    parentId: 'skill_sm_1'
  },

  // Quantum Architect Branch
  {
    id: 'skill_ar_1',
    branch: 'architect',
    title: 'Студийный Lossless Экспорт',
    categoryName: 'Архитектура',
    costQuanta: 60,
    levelRequired: 2,
    description: 'Генерация автономных мастер-файлов WAV для медитаций без интернета.',
    perkText: 'Скачивание персональных WAV сессий',
    icon: '💾',
    isUnlocked: false
  },
  {
    id: 'skill_ar_2',
    branch: 'architect',
    title: 'Ноосферный Синхронный Маяк',
    categoryName: 'Архитектура',
    costQuanta: 150,
    levelRequired: 5,
    description: 'Трансляция индивидуального фокуса намерения в глобальную сеть операторов.',
    perkText: 'Утроенная сила манифестации',
    icon: '📡',
    isUnlocked: false,
    parentId: 'skill_ar_1'
  }
];

const STORAGE_KEY = 'qb_quantum_skills_state_v1';

export const QuantumSkillTree: React.FC = () => {
  const [skills, setSkills] = useState<SkillNode[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_SKILLS;
  });

  const [quantaBalance, setQuantaBalance] = useState<number>(() => engine.state.quanta || 120);
  const [operatorLevel, setOperatorLevel] = useState<number>(() => engine.state.level || 2);
  const [activeBranch, setActiveBranch] = useState<string>('all');

  // Sync Quanta balance
  useEffect(() => {
    const handleUpdate = () => {
      setQuantaBalance(engine.state.quanta);
      setOperatorLevel(engine.state.level);
    };
    window.addEventListener('quantum:stateChanged', handleUpdate);
    return () => window.removeEventListener('quantum:stateChanged', handleUpdate);
  }, []);

  const persistSkills = (updated: SkillNode[]) => {
    setSkills(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  const unlockSkill = (skill: SkillNode) => {
    if (skill.isUnlocked) return;

    if (quantaBalance < skill.costQuanta) {
      engine.toast(`⚠️ Недостаточно квантов (нужно ${skill.costQuanta} ◈, у вас ${quantaBalance} ◈)`);
      return;
    }

    if (operatorLevel < skill.levelRequired) {
      engine.toast(`⚠️ Требуется уровень оператора ${skill.levelRequired} (у вас ${operatorLevel})`);
      return;
    }

    // Check parent
    if (skill.parentId) {
      const parent = skills.find(s => s.id === skill.parentId);
      if (parent && !parent.isUnlocked) {
        engine.toast(`⚠️ Сначала разблокируйте предшествующий навык: «${parent.title}»`);
        return;
      }
    }

    // Deduct quanta
    engine.addQuanta(-skill.costQuanta);
    const updated = skills.map(s => s.id === skill.id ? { ...s, isUnlocked: true } : s);
    persistSkills(updated);

    engine.triggerQuantumFlash();
    engine.playTone(852, 0.4, 'sine');
    setTimeout(() => engine.playTone(1111, 0.5, 'sine'), 180);
    engine.toast(`🎉 <b>Навык Разблокирован!</b> «${skill.title}» активирован в квантовом матриксе`);
  };

  const filteredSkills = skills.filter(s => activeBranch === 'all' || s.branch === activeBranch);

  return (
    <section id="skillTreeSection" className="relative px-3 sm:px-6 py-6 max-w-7xl mx-auto text-slate-100">
      <div className="rounded-2xl sm:rounded-3xl bg-slate-950/90 border border-slate-800 backdrop-blur-xl shadow-2xl p-4 sm:p-7 space-y-6 overflow-hidden">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold uppercase">
                <GitBranch className="w-3.5 h-3.5 text-amber-400" />
                <span>Quantum Consciousness Skill Matrix</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-950 border border-cyan-500/40 text-cyan-300">
                ЭВОЛЮЦИЯ ОПЕРАТОРА
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Интерактивное Древо Квантовых Навыков & Гармоник
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
              Разблокируйте сакральные гармоники, расширенную геометрию поля и студийные возможности за накопленные кванты блага (◈).
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs flex items-center gap-2">
              <span className="text-slate-400">Баланс:</span>
              <strong className="text-amber-300 font-bold">{quantaBalance} ◈</strong>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs flex items-center gap-2">
              <span className="text-slate-400">Ранг:</span>
              <strong className="text-cyan-300 font-bold">Lvl {operatorLevel}</strong>
            </div>
          </div>
        </div>

        {/* Branch Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'Все Ветви' },
            { id: 'acoustic', label: 'Акустическая Алхимия 🎵' },
            { id: 'field', label: 'Геометрия Поля 🌀' },
            { id: 'somatic', label: 'Соматика & Биометрия 🫁' },
            { id: 'architect', label: 'Квантовый Архитектор 💾' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveBranch(tab.id)}
              className={`px-3 py-1.5 rounded-xl font-mono text-xs transition cursor-pointer ${
                activeBranch === tab.id
                  ? 'bg-amber-500/20 border border-amber-400 text-amber-300 font-bold shadow-sm'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Skill Nodes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSkills.map(skill => (
            <div
              key={skill.id}
              className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-3 relative overflow-hidden ${
                skill.isUnlocked
                  ? 'bg-slate-900/90 border-emerald-500/40 shadow-lg shadow-emerald-950/30'
                  : 'bg-slate-950/70 border-slate-800/80 opacity-90'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{skill.icon}</span>
                    <div>
                      <h4 className="text-sm font-bold text-white">{skill.title}</h4>
                      <span className="text-[10px] font-mono text-slate-400 uppercase">{skill.categoryName}</span>
                    </div>
                  </div>
                  {skill.isUnlocked ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-mono text-[10px] font-bold flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      <span>АКТИВЕН</span>
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 font-mono text-[10px] flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      <span>{skill.costQuanta} ◈</span>
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mt-1">
                  {skill.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
                <span className="text-amber-300 text-[11px] font-semibold">{skill.perkText}</span>
                {!skill.isUnlocked && (
                  <button
                    onClick={() => unlockSkill(skill)}
                    className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold font-mono text-xs transition cursor-pointer shadow-sm"
                  >
                    Активировать
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
export default QuantumSkillTree;
