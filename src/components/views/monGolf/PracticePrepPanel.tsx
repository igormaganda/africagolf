import { FormEvent, useState } from 'react';
import { Check, ClipboardCheck, RotateCcw, Target, Trash2 } from 'lucide-react';
import { useLanguage } from '../../../i18n';

interface PuttingEntry {
  id: string;
  drill: string;
  attempts: number;
  made: number;
  date: string;
}

const DEFAULT_LOGS: PuttingEntry[] = [
  { id: 'p1', drill: '1,5 m — Ligne droite', attempts: 12, made: 10, date: '22 déc.' },
  { id: 'p2', drill: '8 m — Zone de dosage', attempts: 10, made: 8, date: '19 déc.' },
];

const PREP_ITEMS_FR = [
  'Mobilité épaules & hanches (5 min)',
  '10 balles rythmées au fer 7',
  'Dosage 6 m & 12 m au putting green',
  'Bouteille d’eau + électrolytes prêts (chaleur)',
  'Lecture de la direction du vent au départ du 1',
  'Relève-pitch, marque-balle et tees dans la poche',
];

const PREP_ITEMS_EN = [
  'Shoulder & hip mobility (5 min)',
  '10 smooth rhythm swings with 7-iron',
  'Speed control at 6 m & 12 m on putting green',
  'Water bottle + electrolytes ready (heat)',
  'Check wind direction on the 1st tee',
  'Pitch repair tool, ball marker & tees in pocket',
];

export function PracticePrepPanel() {
  const { lang, t } = useLanguage();
  const [drill, setDrill] = useState('1,5 m — Ligne droite');
  const [attempts, setAttempts] = useState('10');
  const [made, setMade] = useState('7');
  const [logs, setLogs] = useState<PuttingEntry[]>(DEFAULT_LOGS);

  const prepItems = lang === 'en' ? PREP_ITEMS_EN : PREP_ITEMS_FR;
  const [checked, setChecked] = useState<number[]>([0, 3]);

  const progressPct = Math.round((checked.length / prepItems.length) * 100);

  const handleAddLog = (e: FormEvent) => {
    e.preventDefault();
    const a = Math.max(1, parseInt(attempts, 10) || 10);
    const m = Math.min(a, Math.max(0, parseInt(made, 10) || 0));
    setLogs((prev) => [
      {
        id: `putt-${Date.now()}`,
        drill,
        attempts: a,
        made: m,
        date: lang === 'en' ? 'Today' : 'Aujourd’hui',
      },
      ...prev,
    ]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Journal Putting */}
      <section className="lg:col-span-7 bento-card rounded-3xl p-6 space-y-5">
        <div>
          <h2 className="text-xl font-extrabold text-[#092817] flex items-center gap-2">
            <Target className="h-5 w-5 text-[#165335]" aria-hidden="true" />
            <span>{t.myGolf.puttingLogTitle}</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#37473E] mt-1">
            {lang === 'en'
              ? 'Record each drill with attempts and made putts to monitor progress.'
              : 'Conservez la distance, le nombre de tentatives et de réussites pour comparer vos séances.'}
          </p>
        </div>

        <form onSubmit={handleAddLog} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-5">
            <label htmlFor="putt-drill" className="block text-xs font-bold text-[#092817] mb-1">
              {t.myGolf.puttingDrill}
            </label>
            <select
              id="putt-drill"
              value={drill}
              onChange={(e) => setDrill(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-xs font-bold text-[#092817]"
            >
              <option value="1,5 m — Ligne droite">1,5 m — Ligne droite</option>
              <option value="3 m — Cercle autour du trou">3 m — Cercle autour du trou</option>
              <option value="8 m — Zone de dosage">8 m — Zone de dosage</option>
              <option value="15 m — Lag putting (2 putts)">15 m — Lag putting</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="putt-att" className="block text-xs font-bold text-[#092817] mb-1">
              {t.myGolf.attempts}
            </label>
            <input
              id="putt-att"
              type="text"
              inputMode="numeric"
              value={attempts}
              onChange={(e) => setAttempts(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-sm font-bold text-[#092817] tabular-nums"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="putt-made" className="block text-xs font-bold text-[#092817] mb-1">
              {t.myGolf.made}
            </label>
            <input
              id="putt-made"
              type="text"
              inputMode="numeric"
              value={made}
              onChange={(e) => setMade(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-sm font-bold text-[#092817] tabular-nums"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              className="w-full min-h-[42px] rounded-full bg-[#092817] hover:bg-[#165335] text-white text-xs font-bold cursor-pointer"
            >
              {t.myGolf.logSession}
            </button>
          </div>
        </form>

        <div className="space-y-2.5 pt-2">
          {logs.map((entry) => {
            const pct = Math.round((entry.made / Math.max(1, entry.attempts)) * 100);
            return (
              <div
                key={entry.id}
                className="rounded-2xl bg-[#F4F7F3] border border-[#B8C7BC] p-3.5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-extrabold text-[#092817]">{entry.drill}</p>
                  <p className="text-xs text-[#37473E] tabular-nums">
                    {entry.date} · {entry.made}/{entry.attempts} ({pct}%)
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold tabular-nums ${
                      pct >= 75
                        ? 'bg-[#DCEBE1] text-[#165335]'
                        : 'bg-[#FFF5ED] text-[#B33F0B]'
                    }`}
                  >
                    {pct} %
                  </span>
                  <button
                    type="button"
                    aria-label="Supprimer la séance"
                    onClick={() => setLogs((prev) => prev.filter((item) => item.id !== entry.id))}
                    className="min-h-[34px] min-w-[34px] rounded-full hover:bg-[#F9E3DE] text-[#37473E] hover:text-[#992D1E] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Check-list avant-partie */}
      <aside className="lg:col-span-5 bento-card rounded-3xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#092817] flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-[#B33F0B]" aria-hidden="true" />
              <span>{t.myGolf.prepChecklistTitle}</span>
            </h2>
            <p className="text-xs font-bold text-[#165335] mt-1 tabular-nums">
              {progressPct}% {lang === 'en' ? 'ready to tee off' : 'prêt pour le départ'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setChecked([])}
            aria-label="Reset checklist"
            className="min-h-[36px] min-w-[36px] rounded-full bg-[#E7EEE6] border border-[#B8C7BC] flex items-center justify-center text-[#092817] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="h-2.5 rounded-full bg-[#DCEBE1] overflow-hidden border border-[#B8C7BC]">
          <div
            className="h-full bg-[#165335] rounded-full transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <ul className="space-y-2.5">
          {prepItems.map((label, idx) => {
            const isChecked = checked.includes(idx);
            return (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() =>
                    setChecked((prev) =>
                      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
                    )
                  }
                  className={`w-full text-left p-3 rounded-2xl border flex items-center gap-3 transition-colors cursor-pointer ${
                    isChecked
                      ? 'bg-[#DCEBE1] border-[#9BB9A5] text-[#092817]'
                      : 'bg-[#F4F7F3] border-[#B8C7BC] text-[#0F1F16] hover:bg-[#E7EEE6]'
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-md flex items-center justify-center shrink-0 border ${
                      isChecked
                        ? 'bg-[#165335] border-[#165335] text-white'
                        : 'bg-white border-[#B8C7BC]'
                    }`}
                  >
                    {isChecked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  </span>
                  <span className={`text-xs sm:text-sm font-semibold ${isChecked ? 'line-through opacity-80' : ''}`}>
                    {label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}
