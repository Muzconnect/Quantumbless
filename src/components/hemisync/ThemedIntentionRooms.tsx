import React from 'react';
import { motion } from 'motion/react';
import { Heart, Globe, Sparkles, Dna, Users, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { engine } from '../../quantumbless';

interface ThemedRoom {
  id: string;
  title: string;
  categoryRu: string;
  icon: string;
  carrierHz: number;
  beatHz: number;
  participants: number;
  intentionText: string;
  gradient: string;
  accentColor: string;
}

const THEMED_ROOMS: ThemedRoom[] = [
  {
    id: 'room_earth_healing',
    title: 'Исцеление Земли & Водных Структур',
    categoryRu: 'Планетарная Экология',
    icon: '🌍',
    carrierHz: 432,
    beatHz: 7.83, // Schumann
    participants: 1240,
    intentionText: 'Направление квантовой благодарности водным артериям планеты, очищение гидросферы и гармонизация теллурических решеток.',
    gradient: 'from-emerald-950/60 to-cyan-950/60',
    accentColor: '#34d399'
  },
  {
    id: 'room_dna_regeneration',
    title: 'Клеточная Регенерация ДНК & Долголетие',
    categoryRu: 'Био-Омоложение',
    icon: '🧬',
    carrierHz: 528,
    beatHz: 2.0, // Delta
    participants: 980,
    intentionText: 'Восстановление теломер, устранение окислительного клеточного стресса, гармонизация фасциального каркаса.',
    gradient: 'from-sky-950/60 to-indigo-950/60',
    accentColor: '#38bdf8'
  },
  {
    id: 'room_creative_epiphany',
    title: 'Квантовый Прорыв & Творческое Озарение',
    categoryRu: 'Сверхсознание',
    icon: '⚡',
    carrierHz: 639,
    beatHz: 40.0, // Gamma
    participants: 840,
    intentionText: 'Активация нестандартного квантового мышления, выход за пределы ментальных тупиков, манифестация прорывных идей.',
    gradient: 'from-purple-950/60 to-pink-950/60',
    accentColor: '#c084fc'
  },
  {
    id: 'room_ancestral_harmony',
    title: 'Гармония Рода & Семейное Исцеление',
    categoryRu: 'Трансгенерация',
    icon: '🌳',
    carrierHz: 285,
    beatHz: 4.8, // Theta
    participants: 760,
    intentionText: 'Растворение травм поколений, передача благословения потомкам, признание и почтение предков.',
    gradient: 'from-amber-950/60 to-orange-950/60',
    accentColor: '#f59e0b'
  }
];

interface ThemedIntentionRoomsProps {
  onSelectRoom: (carrierHz: number, beatHz: number, title: string, intention: string) => void;
}

export const ThemedIntentionRooms: React.FC<ThemedIntentionRoomsProps> = ({ onSelectRoom }) => {
  return (
    <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-2">
          <Heart className="w-3.5 h-3.5 text-rose-400" />
          <span>Тематические Палаты Резонанса</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-black text-white">
          Постоянные Комнаты Фокусного Намерения
        </h3>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Специализированные резонансные пространства, где каждый оператор объединяет сознание ради конкретной глобальной или личной цели.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {THEMED_ROOMS.map(room => (
          <div
            key={room.id}
            className={`p-6 rounded-3xl bg-gradient-to-br ${room.gradient} border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between space-y-4`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-3xl">{room.icon}</span>
                <span className="px-2.5 py-1 rounded-full bg-slate-950/80 border border-slate-800 text-[10px] font-mono text-slate-400 uppercase">
                  {room.categoryRu}
                </span>
              </div>

              <h4 className="text-base font-extrabold text-white mt-3">
                {room.title}
              </h4>

              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                {room.intentionText}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between">
              <div className="text-[11px] font-mono text-slate-400">
                <div className="text-white font-bold">{room.carrierHz} Гц / {room.beatHz} Гц</div>
                <div className="flex items-center gap-1 mt-0.5">
                  <Users className="w-3 h-3 text-cyan-400" />
                  <span>{room.participants} в потоке</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  engine.addQuanta(20, `Вход в комнату намерения: ${room.title}`);
                  onSelectRoom(room.carrierHz, room.beatHz, room.title, room.intentionText);
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-850 text-white border border-slate-700 text-xs font-bold transition flex items-center gap-1.5"
              >
                <span>Войти в Круг</span>
                <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
