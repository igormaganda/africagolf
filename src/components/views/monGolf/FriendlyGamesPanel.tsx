import { useMemo, useState } from 'react';
import { Minus, Plus, RotateCcw, Trophy, Users } from 'lucide-react';
import { useLanguage } from '../../../i18n';

type GameMode = 'matchplay' | '420' | 'viper' | 'cup';

interface CupMatch {
  id: string;
  format: 'Quatre balles' | 'Foursomes' | 'Simples';
  winner: 'A' | 'B' | 'tie';
}

export function FriendlyGamesPanel() {
  const { lang, t } = useLanguage();
  const [mode, setMode] = useState<GameMode>('matchplay');

  // Match Play state (trou par trou)
  const [mpA, setMpA] = useState('Lamine');
  const [mpB, setMpB] = useState('Kouadio');
  const [mpHoles, setMpHoles] = useState<('A' | 'B' | 'tie' | null)[]>(
    Array.from({ length: 9 }, () => null)
  );

  // 4-2-0 state
  const [players420, setPlayers420] = useState([
    { name: 'Lamine', score: 4 },
    { name: 'Kouadio', score: 5 },
    { name: 'Chantal', score: 4 },
    { name: 'Salif', score: 6 },
  ]);
  const [totals420, setTotals420] = useState([0, 0, 0, 0]);
  const [holesPlayed420, setHolesPlayed420] = useState(0);

  // Vipère state
  const [viperPlayers, setViperPlayers] = useState(['Lamine', 'Chantal', 'Salif', 'Moussa']);
  const [viperHolder, setViperHolder] = useState<string>('Lamine');
  const [viperCount, setViperCount] = useState<Record<string, number>>({
    Lamine: 1,
    Chantal: 0,
    Salif: 0,
    Moussa: 0,
  });

  // Trophée des Amis state
  const [teamAName, setTeamAName] = useState(lang === 'en' ? 'Lagoon Team' : 'Équipe Lagune');
  const [teamBName, setTeamBName] = useState(lang === 'en' ? 'Savanna Team' : 'Équipe Savane');
  const [cupMatches, setCupMatches] = useState<CupMatch[]>([
    { id: 'm1', format: 'Quatre balles', winner: 'A' },
    { id: 'm2', format: 'Foursomes', winner: 'B' },
    { id: 'm3', format: 'Simples', winner: 'tie' },
  ]);
  const [newFormat, setNewFormat] = useState<CupMatch['format']>('Simples');

  const mpResult = useMemo(() => {
    let diff = 0;
    let played = 0;
    mpHoles.forEach((h) => {
      if (h === 'A') {
        diff++;
        played++;
      } else if (h === 'B') {
        diff--;
        played++;
      } else if (h === 'tie') {
        played++;
      }
    });
    if (played === 0) return lang === 'en' ? 'Not started' : 'Non commencé';
    if (diff === 0) return lang === 'en' ? 'All Square (AS)' : 'Égalité (AS)';
    return diff > 0 ? `${mpA} ${diff} UP` : `${mpB} ${Math.abs(diff)} UP`;
  }, [mpHoles, mpA, mpB, lang]);

  const compute420HolePoints = (scores: number[]) => {
    const uniqueSorted = Array.from(new Set(scores)).sort((a, b) => a - b);
    const min1 = uniqueSorted[0];
    const min2 = uniqueSorted[1];
    const countMin1 = scores.filter((s) => s === min1).length;
    const countMin2 = min2 !== undefined ? scores.filter((s) => s === min2).length : 0;

    return scores.map((s) => {
      if (s === min1) {
        if (countMin1 === 1) return 4;
        return 1; // égalité en tête
      }
      if (countMin1 === 1 && s === min2) {
        return countMin2 === 1 ? 2 : 1;
      }
      return 0;
    });
  };

  const holePointsPreview = compute420HolePoints(players420.map((p) => p.score));

  const cupScore = useMemo(() => {
    let a = 0;
    let b = 0;
    cupMatches.forEach((m) => {
      if (m.winner === 'A') a += 1;
      else if (m.winner === 'B') b += 1;
      else {
        a += 0.5;
        b += 0.5;
      }
    });
    return { a, b, total: cupMatches.length, target: (cupMatches.length / 2 + 0.5).toFixed(1) };
  }, [cupMatches]);

  return (
    <div className="space-y-6">
      <div className="bento-card rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#092817] flex items-center gap-2">
              <Users className="h-5 w-5 text-[#165335]" aria-hidden="true" />
              <span>{t.myGolf.friendsTitle}</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#37473E] mt-1">{t.myGolf.friendsNote}</p>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {(
            [
              { id: 'matchplay', label: t.myGolf.modeMatchPlay },
              { id: '420', label: t.myGolf.mode420 },
              { id: 'viper', label: t.myGolf.modeViper },
              { id: 'cup', label: t.myGolf.modeCup },
            ] as { id: GameMode; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`min-h-[40px] px-4 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                mode === item.id
                  ? 'bg-[#092817] text-white'
                  : 'bg-[#E7EEE6] border border-[#B8C7BC] text-[#092817] hover:bg-[#DCEBE1]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Match Play */}
      {mode === 'matchplay' && (
        <div className="bento-card rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#BCCAC0]">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={mpA}
                onChange={(e) => setMpA(e.target.value)}
                aria-label="Joueur A"
                className="w-32 min-h-[38px] px-3 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-sm font-bold text-[#092817]"
              />
              <span className="text-xs font-extrabold text-[#37473E]">VS</span>
              <input
                type="text"
                value={mpB}
                onChange={(e) => setMpB(e.target.value)}
                aria-label="Joueur B"
                className="w-32 min-h-[38px] px-3 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-sm font-bold text-[#092817]"
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="px-4 py-1.5 rounded-full bg-[#DCEBE1] border border-[#9BB9A5] text-sm font-extrabold text-[#092817] tabular-nums">
                {mpResult}
              </span>
              <button
                type="button"
                onClick={() => setMpHoles(Array.from({ length: 9 }, () => null))}
                className="min-h-[36px] px-3 rounded-full bg-[#E7EEE6] border border-[#B8C7BC] text-xs font-bold text-[#092817] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {mpHoles.map((res, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#F4F7F3] border border-[#B8C7BC] p-3 flex items-center justify-between gap-2"
              >
                <span className="text-xs font-extrabold text-[#092817] tabular-nums">
                  {lang === 'en' ? `H${idx + 1}` : `T${idx + 1}`}
                </span>
                <div className="flex items-center gap-1">
                  {(['A', 'tie', 'B'] as const).map((choice) => {
                    const active = res === choice;
                    const label =
                      choice === 'A'
                        ? mpA.slice(0, 3)
                        : choice === 'B'
                        ? mpB.slice(0, 3)
                        : '=';
                    return (
                      <button
                        key={choice}
                        type="button"
                        onClick={() =>
                          setMpHoles((prev) =>
                            prev.map((h, i) => (i === idx ? (h === choice ? null : choice) : h))
                          )
                        }
                        className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                          active
                            ? choice === 'A'
                              ? 'bg-[#165335] text-white'
                              : choice === 'B'
                              ? 'bg-[#B33F0B] text-white'
                              : 'bg-[#092817] text-white'
                            : 'bg-white border border-[#B8C7BC] text-[#092817]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4-2-0 */}
      {mode === '420' && (
        <div className="bento-card rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-[#092817]">4-2-0</h3>
              <p className="text-xs text-[#37473E]">
                {lang === 'en'
                  ? '4 pts lone 1st, 2 pts lone 2nd, 0 others · ties award 1 pt each.'
                  : '4 pts au 1er seul, 2 pts au 2e seul, 0 aux autres · égalité : 1 pt chacun.'}
              </p>
            </div>
            <span className="text-xs font-extrabold text-[#165335] bg-[#DCEBE1] px-3 py-1 rounded-full tabular-nums">
              {holesPlayed420} {lang === 'en' ? 'holes logged' : 'trous validés'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {players420.map((p, idx) => (
              <div key={idx} className="rounded-2xl bg-[#F4F7F3] border border-[#B8C7BC] p-4 space-y-3">
                <input
                  type="text"
                  value={p.name}
                  onChange={(e) =>
                    setPlayers420((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item))
                    )
                  }
                  className="w-full bg-transparent text-sm font-extrabold text-[#092817]"
                />
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setPlayers420((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, score: Math.max(1, item.score - 1) } : item
                        )
                      )
                    }
                    className="min-h-[38px] min-w-[38px] rounded-xl bg-white border border-[#B8C7BC] flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="text-2xl font-extrabold text-[#092817] tabular-nums">{p.score}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setPlayers420((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, score: Math.min(12, item.score + 1) } : item
                        )
                      )
                    }
                    className="min-h-[38px] min-w-[38px] rounded-xl bg-white border border-[#B8C7BC] flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-[#BCCAC0] tabular-nums">
                  <span className="font-bold text-[#165335]">+{holePointsPreview[idx]} pt</span>
                  <span className="font-extrabold text-[#092817]">
                    Total : {totals420[idx]} pts
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setTotals420((prev) => prev.map((v, i) => v + holePointsPreview[i]));
                setHolesPlayed420((h) => h + 1);
              }}
              className="min-h-[44px] px-6 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-sm font-bold cursor-pointer"
            >
              {lang === 'en' ? 'Add hole points' : 'Valider ce trou'}
            </button>
            <button
              type="button"
              onClick={() => {
                setTotals420([0, 0, 0, 0]);
                setHolesPlayed420(0);
              }}
              className="min-h-[44px] px-5 rounded-full bg-white border border-[#B8C7BC] text-[#092817] text-sm font-bold cursor-pointer"
            >
              {lang === 'en' ? 'Reset' : 'Réinitialiser'}
            </button>
          </div>
        </div>
      )}

      {/* Vipère */}
      {mode === 'viper' && (
        <div className="bento-card rounded-3xl p-6 space-y-5">
          <div>
            <h3 className="text-lg font-extrabold text-[#092817]">{t.myGolf.modeViper}</h3>
            <p className="text-xs text-[#37473E] mt-1">
              {lang === 'en'
                ? 'Tap a player whenever they 3-putt to hand over the Viper. The last holder loses.'
                : 'Touchez un joueur dès qu’il fait 3 putts pour lui passer la vipère. Le dernier détenteur perd le défi.'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {viperPlayers.map((name, idx) => {
              const hasViper = viperHolder === name;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setViperHolder(name);
                    setViperCount((prev) => ({ ...prev, [name]: (prev[name] || 0) + 1 }));
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    hasViper
                      ? 'bg-[#F9E3DE] border-[#992D1E] ring-1 ring-[#992D1E]'
                      : 'bg-[#F4F7F3] border-[#B8C7BC] hover:bg-[#DCEBE1]'
                  }`}
                >
                  <p className="text-sm font-extrabold text-[#092817]">{name}</p>
                  <p
                    className={`text-xs font-bold mt-1 ${
                      hasViper ? 'text-[#992D1E]' : 'text-[#37473E]'
                    }`}
                  >
                    {hasViper
                      ? lang === 'en'
                        ? 'Holds the Viper'
                        : 'Tient la vipère'
                      : lang === 'en'
                      ? 'Tap for 3-putt'
                      : '3 putts → passer'}
                  </p>
                  <p className="text-[11px] font-semibold text-[#37473E] mt-2 tabular-nums">
                    {viperCount[name] || 0}×
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Trophée des Amis */}
      {mode === 'cup' && (
        <div className="bento-card rounded-3xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#BCCAC0]">
            <div>
              <h3 className="text-lg font-extrabold text-[#092817] flex items-center gap-2">
                <Trophy className="h-5 w-5 text-[#B33F0B]" aria-hidden="true" />
                <span>{t.myGolf.modeCup}</span>
              </h3>
              <p className="text-xs text-[#37473E] mt-1">
                {lang === 'en'
                  ? `1 pt per win, ½ pt per tie · Target to win: ${cupScore.target} pts`
                  : `1 pt par victoire, ½ pt par nul · Seuil de victoire : ${cupScore.target} pts`}
              </p>
            </div>

            <div className="flex items-center gap-4 tabular-nums">
              <div className="text-center">
                <p className="text-[11px] font-bold text-[#165335]">{teamAName}</p>
                <p className="text-3xl font-extrabold text-[#092817]">{cupScore.a}</p>
              </div>
              <span className="text-sm font-bold text-[#37473E]">—</span>
              <div className="text-center">
                <p className="text-[11px] font-bold text-[#B33F0B]">{teamBName}</p>
                <p className="text-3xl font-extrabold text-[#092817]">{cupScore.b}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={teamAName}
              onChange={(e) => setTeamAName(e.target.value)}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-sm font-bold text-[#092817]"
            />
            <input
              type="text"
              value={teamBName}
              onChange={(e) => setTeamBName(e.target.value)}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-sm font-bold text-[#092817]"
            />
          </div>

          <div className="space-y-2.5">
            {cupMatches.map((m, idx) => (
              <div
                key={m.id}
                className="rounded-2xl bg-[#F4F7F3] border border-[#B8C7BC] p-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <span className="text-xs font-extrabold text-[#092817]">
                  Match {idx + 1} · {m.format}
                </span>
                <div className="flex items-center gap-1.5">
                  {(['A', 'tie', 'B'] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() =>
                        setCupMatches((prev) =>
                          prev.map((item) => (item.id === m.id ? { ...item, winner: w } : item))
                        )
                      }
                      className={`min-h-[34px] px-3 rounded-full text-xs font-bold cursor-pointer ${
                        m.winner === w
                          ? w === 'A'
                            ? 'bg-[#165335] text-white'
                            : w === 'B'
                            ? 'bg-[#B33F0B] text-white'
                            : 'bg-[#092817] text-white'
                          : 'bg-white border border-[#B8C7BC] text-[#092817]'
                      }`}
                    >
                      {w === 'A' ? teamAName : w === 'B' ? teamBName : lang === 'en' ? 'Halved (½)' : 'Nul (½)'}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <select
              value={newFormat}
              onChange={(e) => setNewFormat(e.target.value as CupMatch['format'])}
              className="min-h-[40px] px-3 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-xs font-bold text-[#092817]"
            >
              <option value="Quatre balles">Quatre balles</option>
              <option value="Foursomes">Foursomes</option>
              <option value="Simples">Simples</option>
            </select>
            <button
              type="button"
              onClick={() =>
                setCupMatches((prev) => [
                  ...prev,
                  { id: `m-${Date.now()}`, format: newFormat, winner: 'tie' },
                ])
              }
              className="min-h-[40px] px-4 rounded-full bg-[#092817] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'Add match' : 'Ajouter un match'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
