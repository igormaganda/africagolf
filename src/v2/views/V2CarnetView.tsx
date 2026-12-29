import { FormEvent, useMemo, useState } from 'react';
import {
  CalendarPlus,
  Check,
  Download,
  Flame,
  Lock,
  LogOut,
  MapPin,
  Plus,
  Printer,
  Trash2,
  Trophy,
} from 'lucide-react';
import { PersonaId, PersonaProfile } from '../../types';
import {
  DAYS_ORDER,
  DayCode,
  FieldNote,
  SESSION_TYPES,
  SessionType,
  WeeklySession,
} from '../types';
import {
  BADGE_DEFS,
  DEMO_LEADERBOARD,
  GamificationSnapshot,
  WEEKLY_CHALLENGES,
} from '../gamification';
import { PlayerSession } from '../auth/localSession';
import { V2SocialTab } from '../components/V2SocialTab';
import { exportSessionToIcs } from '../../utils/icsExport';
import { useLanguage } from '../../i18n';

interface V2CarnetViewProps {
  session: PlayerSession;
  onSignOut: () => void;
  profiles: Record<PersonaId, PersonaProfile>;
  activePersonaId: PersonaId;
  onSelectPersona: (id: PersonaId) => void;
  onUpdateProfile: (profile: PersonaProfile) => void;
  weeklySessions: WeeklySession[];
  onAddSession: (session: Omit<WeeklySession, 'id'>) => void;
  onToggleSessionDone: (id: string) => void;
  onDeleteSession: (id: string) => void;
  fieldNotes: FieldNote[];
  onAddNote: (note: Omit<FieldNote, 'id'>) => void;
  onDeleteNote: (id: string) => void;
  gamification: GamificationSnapshot;
  onToggleChallenge: (challengeId: string) => void;
  onNotify?: (msg: string) => void;
}

type CarnetTab = 'semaine' | 'notes' | 'social' | 'defis' | 'carte' | 'sac' | 'bilan';

const CARD_SURFACE =
  'rounded-[22px] bg-white border border-[#DCE5DD] shadow-[0_2px_10px_-4px_rgba(9,40,23,0.06)]';
const SOFT_SURFACE = 'rounded-[22px] bg-[#F2F6F3] border border-[#DCE5DD]';
const INPUT_CLASS =
  'w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-[#DCE5DD] text-sm text-[#092817]';

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export function V2CarnetView({
  session,
  onSignOut,
  profiles,
  activePersonaId,
  onSelectPersona,
  onUpdateProfile,
  weeklySessions,
  onAddSession,
  onToggleSessionDone,
  onDeleteSession,
  fieldNotes,
  onAddNote,
  onDeleteNote,
  gamification,
  onToggleChallenge,
  onNotify,
}: V2CarnetViewProps) {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const profile = profiles[activePersonaId];

  const [tab, setTab] = useState<CarnetTab>('semaine');
  const [selectedDay, setSelectedDay] = useState<DayCode>('JEU');

  // Formulaire ajout séance A5
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionType, setSessionType] = useState<SessionType>('Practice');
  const [sessionDuration, setSessionDuration] = useState(45);
  const [sessionLocation, setSessionLocation] = useState('');
  const [sessionFocus, setSessionFocus] = useState('');

  // Formulaire bloc-notes A6
  const [noteHeadline, setNoteHeadline] = useState('');
  const [noteType, setNoteType] = useState<SessionType>('Parcours 18 trous');
  const [noteLocation, setNoteLocation] = useState('');
  const [noteFeeling, setNoteFeeling] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [noteContent, setNoteContent] = useState('');
  const [noteCoachTip, setNoteCoachTip] = useState('');
  const [noteFilter, setNoteFilter] = useState<'Tous' | SessionType>('Tous');

  // Assistant choix de club
  const [targetDist, setTargetDist] = useState('');
  const [competitionMode, setCompetitionMode] = useState(false);

  const daySessions = weeklySessions.filter((s) => s.day === selectedDay);
  const doneCount = weeklySessions.filter((s) => s.done).length;
  const totalMinutes = weeklySessions.reduce((acc, s) => acc + s.durationMin, 0);
  const progressPct = weeklySessions.length
    ? Math.round((doneCount / weeklySessions.length) * 100)
    : 0;

  const filteredNotes = useMemo(
    () => (noteFilter === 'Tous' ? fieldNotes : fieldNotes.filter((n) => n.type === noteFilter)),
    [fieldNotes, noteFilter]
  );

  // Calculs carte de score
  const scoreTotals = useMemo(() => {
    const par = profile.scorecard.reduce((a, h) => a + h.par, 0);
    const strokes = profile.scorecard.reduce((a, h) => a + h.strokes, 0);
    const putts = profile.scorecard.reduce((a, h) => a + h.putts, 0);
    const fir = profile.scorecard.filter((h) => h.par >= 4 && h.fairwayHit).length;
    const firTotal = profile.scorecard.filter((h) => h.par >= 4).length || 1;
    const gir = profile.scorecard.filter((h) => h.gir).length;
    const stableford = profile.scorecard.reduce(
      (a, h) => a + Math.max(0, 2 + (h.par - h.strokes)),
      0
    );
    return {
      par,
      strokes,
      diff: strokes - par,
      putts,
      firPct: Math.round((fir / firTotal) * 100),
      girPct: Math.round((gir / (profile.scorecard.length || 1)) * 100),
      stableford,
    };
  }, [profile.scorecard]);

  const clubMatch = useMemo(() => {
    const val = Number(targetDist);
    if (!val || val < 20 || val > 300 || competitionMode) return null;
    const sorted = [...profile.distances].sort(
      (a, b) => Math.abs(a.carry - val) - Math.abs(b.carry - val)
    );
    return sorted[0] || null;
  }, [targetDist, profile.distances, competitionMode]);

  const handleSubmitSession = (e: FormEvent) => {
    e.preventDefault();
    if (!sessionTitle.trim()) return;
    onAddSession({
      day: selectedDay,
      type: sessionType,
      title: sessionTitle.trim(),
      durationMin: Math.max(10, Number(sessionDuration) || 30),
      location: sessionLocation.trim() || 'Club local',
      focus: sessionFocus.trim() || 'Travail régulier & sensations',
      done: false,
    });
    setSessionTitle('');
    setSessionLocation('');
    setSessionFocus('');
  };

  const handleSubmitNote = (e: FormEvent) => {
    e.preventDefault();
    if (!noteHeadline.trim() || !noteContent.trim()) return;
    onAddNote({
      dateLabel: new Date().toLocaleDateString(isEn ? 'en-GB' : 'fr-FR', {
        day: '2-digit',
        month: 'short',
      }),
      type: noteType,
      location: noteLocation.trim() || 'Parcours',
      feeling: noteFeeling,
      headline: noteHeadline.trim(),
      content: noteContent.trim(),
      coachTip: noteCoachTip.trim() || undefined,
    });
    setNoteHeadline('');
    setNoteLocation('');
    setNoteContent('');
    setNoteCoachTip('');
  };

  const updateHole = (holeNum: number, delta: number) => {
    const updated = profile.scorecard.map((h) =>
      h.hole === holeNum ? { ...h, strokes: Math.max(1, Math.min(12, h.strokes + delta)) } : h
    );
    onUpdateProfile({ ...profile, scorecard: updated });
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      account: { name: session.name, email: session.email, city: session.city },
      profile,
      weeklySessions,
      fieldNotes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `africagolf-mon-carnet-${profile.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify?.(isEn ? 'Backup exported (JSON)' : 'Sauvegarde JSON exportée');
  };

  const tabs: [CarnetTab, string][] = [
    ['semaine', isEn ? 'Weekly A5' : 'Agenda A5'],
    ['notes', isEn ? 'Pocket Notes A6' : 'Bloc-notes A6'],
    ['social', isEn ? 'Matches & Friends' : 'Parties & Amis'],
    ['defis', isEn ? 'Challenges & Badges' : 'Défis & Badges'],
    ['carte', isEn ? 'Scorecard' : 'Carte de score'],
    ['sac', isEn ? 'Bag & Carry' : 'Sac & Repères'],
    ['bilan', isEn ? '90-Day Review' : 'Bilan 90 j'],
  ];

  const displayName = session.isDemo ? profile.fullName : session.name;
  const displayCity = session.isDemo ? profile.city : session.city;

  return (
    <div className="bg-white pb-24 md:pb-20">
      <div className="mx-auto max-w-[980px] px-4 sm:px-6 pt-6 sm:pt-10 space-y-6">
        {/* Bandeau Espace Joueur connecté */}
        <section className="rounded-[26px] bg-[#092817] text-white p-6 sm:p-8 space-y-6 shadow-[0_8px_28px_-10px_rgba(9,40,23,0.35)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-[#165335] border-2 border-[#6EC294]/50 flex items-center justify-center text-lg sm:text-xl font-extrabold text-white shrink-0">
                {getInitials(displayName)}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F08A5B]">
                  {isEn ? 'Player Space · Signed in' : 'Espace joueur · Connecté'}
                </p>
                <h1 className="text-[26px] sm:text-[34px] font-extrabold leading-tight truncate">
                  {displayName}
                </h1>
                <p className="text-[12.5px] text-[#C8D8CE] flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#F08A5B]" aria-hidden="true" />
                    {displayCity}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="v2-mono text-white font-semibold">
                    {isEn ? 'Est. index' : 'Index estimé'} {profile.estimatedIndex.toFixed(1)}
                  </span>
                  {session.isDemo && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#F08A5B] font-semibold">
                        {isEn ? 'Demo profile' : 'Profil démo'}
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 no-print shrink-0">
              <select
                value={activePersonaId}
                onChange={(e) => onSelectPersona(e.target.value as PersonaId)}
                aria-label="Profil joueur"
                className="min-h-[36px] px-3 rounded-full bg-white/10 border border-white/20 text-[12px] font-semibold text-white cursor-pointer"
              >
                {Object.values(profiles).map((p) => (
                  <option key={p.id} value={p.id} className="text-[#092817]">
                    {p.fullName} ({p.estimatedIndex.toFixed(1)})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleExportBackup}
                title={isEn ? 'Export JSON backup' : 'Exporter une sauvegarde JSON'}
                className="min-h-[36px] px-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-[12px] font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{isEn ? 'Backup' : 'Sauvegarder'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                title={isEn ? 'Print logbook' : 'Imprimer Mon carnet'}
                className="min-h-[36px] px-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-[12px] font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{isEn ? 'Print' : 'Imprimer'}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[36px] px-3.5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-[12px] font-bold text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEn ? 'Sign out' : 'Déconnexion'}</span>
              </button>
            </div>
          </div>

          {/* Barre de progression joueur + 4 repères rapides */}
          <div className="pt-5 border-t border-white/12 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-5 space-y-2">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-bold text-white">
                  {isEn ? `Level ${gamification.level.level}` : `Niveau ${gamification.level.level}`} ·{' '}
                  {isEn ? gamification.level.nameEn : gamification.level.nameFr}
                </span>
                <span className="inline-flex items-center gap-1 text-[#F08A5B] font-bold">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  {gamification.streakDays} j
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#B33F0B] transition-all duration-300"
                  style={{ width: `${gamification.progressPct}%` }}
                />
              </div>
              <p className="text-[11px] v2-mono text-[#C8D8CE]">
                {gamification.totalXp} / {gamification.level.nextXp} XP ·{' '}
                {gamification.unlockedBadgeIds.length}/{BADGE_DEFS.length}{' '}
                {isEn ? 'badges' : 'badges'}
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                {
                  label: isEn ? 'This week' : 'Séances',
                  value: `${doneCount}/${weeklySessions.length}`,
                },
                { label: isEn ? 'Notes A6' : 'Notes A6', value: fieldNotes.length },
                { label: isEn ? 'Rounds (90d)' : 'Parties 90 j', value: profile.roundsLast90 },
                { label: isEn ? 'Putts / rd' : 'Putts / partie', value: profile.puttsPerRound },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-white/8 border border-white/12 px-3.5 py-2.5"
                >
                  <p className="text-[10.5px] uppercase tracking-wider text-[#C8D8CE]">
                    {stat.label}
                  </p>
                  <p className="v2-mono text-lg font-extrabold text-white mt-0.5">{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Barre d'onglets pilule unifiée (façon V2) */}
        <nav
          aria-label="Sections de Mon carnet"
          className="rounded-2xl bg-[#F2F6F3] border border-[#DCE5DD] p-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar no-print"
          role="tablist"
        >
          {tabs.map(([id, label]) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id)}
                className={`min-h-[38px] px-4 rounded-xl text-[12.5px] whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  active
                    ? 'bg-[#092817] text-white font-bold shadow-sm'
                    : 'text-[#37473E] hover:text-[#092817] hover:bg-white/70 font-semibold'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {/* ONGLET 1 : AGENDA A5 (Design V2 harmonisé) */}
        {tab === 'semaine' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-5">
              {/* Résumé semaine */}
              <div className="grid grid-cols-3 gap-3.5">
                {[
                  {
                    label: isEn ? 'Completed' : 'Séances faites',
                    value: `${doneCount}/${weeklySessions.length}`,
                    accent: false,
                  },
                  {
                    label: isEn ? 'Planned time' : 'Volume prévu',
                    value: `${(totalMinutes / 60).toFixed(1)} h`,
                    accent: false,
                  },
                  {
                    label: isEn ? 'Consistency' : 'Régularité',
                    value: `${progressPct} %`,
                    accent: true,
                  },
                ].map((kpi) => (
                  <div key={kpi.label} className={`${SOFT_SURFACE} p-4 sm:p-5`}>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#55665C]">
                      {kpi.label}
                    </p>
                    <p
                      className={`v2-mono text-2xl sm:text-3xl font-extrabold mt-1 ${
                        kpi.accent ? 'text-[#165335]' : 'text-[#092817]'
                      }`}
                    >
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Sélecteur 7 jours arrondi */}
              <div className="grid grid-cols-7 gap-2">
                {DAYS_ORDER.map((d) => {
                  const count = weeklySessions.filter((s) => s.day === d.code).length;
                  const active = selectedDay === d.code;
                  return (
                    <button
                      key={d.code}
                      type="button"
                      onClick={() => setSelectedDay(d.code)}
                      className={`py-3 px-1 rounded-2xl border text-center cursor-pointer transition-all ${
                        active
                          ? 'bg-[#092817] border-[#092817] text-white shadow-sm'
                          : 'bg-[#F2F6F3] border-[#DCE5DD] text-[#092817] hover:border-[#092817]'
                      }`}
                    >
                      <span className="block v2-mono text-[10px] opacity-80">{d.code}</span>
                      <span className="block v2-mono text-base font-extrabold">{d.shortNum}</span>
                      <span
                        className={`block v2-mono text-[10px] mt-0.5 font-bold ${
                          active ? 'text-[#F08A5B]' : 'text-[#165335]'
                        }`}
                      >
                        {count > 0 ? `${count}×` : '·'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Séances du jour */}
              <div className={`${CARD_SURFACE} p-5 sm:p-6 space-y-3.5`}>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6ECE7]">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B33F0B]">
                      {isEn ? 'Weekly A5 Planner' : 'Agenda A5'}
                    </p>
                    <h2 className="text-[20px] font-extrabold text-[#092817] mt-0.5">
                      {DAYS_ORDER.find((d) => d.code === selectedDay)?.[
                        isEn ? 'labelEn' : 'labelFr'
                      ]}{' '}
                      · {isEn ? 'Planned sessions' : 'Programme du jour'}
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#F2F6F3] border border-[#DCE5DD] px-3 py-1 text-[11px] font-bold text-[#092817] v2-mono">
                    {daySessions.length} {isEn ? 'item(s)' : 'séance(s)'}
                  </span>
                </div>

                {daySessions.length === 0 ? (
                  <div className="rounded-2xl bg-[#F2F6F3] border border-[#DCE5DD] p-6 text-center text-sm text-[#37473E]">
                    {isEn
                      ? 'No session scheduled yet. Add one with the planner card.'
                      : 'Aucune séance prévue ce jour. Ajoutez un créneau via la carte de droite.'}
                  </div>
                ) : (
                  daySessions.map((s) => (
                    <div
                      key={s.id}
                      className={`rounded-2xl border p-4 flex items-start gap-3 transition-colors ${
                        s.done
                          ? 'bg-[#E5EFE8] border-[#C6D9CC]'
                          : 'bg-[#F2F6F3] border-[#DCE5DD] hover:border-[#092817]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleSessionDone(s.id)}
                        className={`h-6 w-6 rounded-full border shrink-0 mt-0.5 flex items-center justify-center cursor-pointer transition-colors ${
                          s.done
                            ? 'bg-[#165335] border-[#165335] text-white'
                            : 'border-[#092817] bg-white'
                        }`}
                        aria-label="Basculer statut"
                      >
                        {s.done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#165335]">
                          {s.type} · {s.durationMin} min · {s.location}
                        </p>
                        <p
                          className={`text-[15.5px] font-extrabold mt-0.5 ${
                            s.done ? 'line-through text-[#55665C]' : 'text-[#092817]'
                          }`}
                        >
                          {s.title}
                        </p>
                        <p className="text-[12.5px] text-[#37473E] mt-1">{s.focus}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            exportSessionToIcs(s);
                            onNotify?.(
                              isEn
                                ? '+10 XP · Exported to calendar'
                                : '+10 XP · Séance exportée (.ics)'
                            );
                          }}
                          title={isEn ? 'Export (.ics)' : 'Exporter (.ics)'}
                          aria-label={isEn ? 'Export .ics' : 'Exporter séance .ics'}
                          className="h-8 w-8 rounded-full bg-white border border-[#DCE5DD] hover:border-[#092817] text-[#165335] flex items-center justify-center cursor-pointer"
                        >
                          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSession(s.id)}
                          aria-label="Supprimer"
                          className="h-8 w-8 rounded-full bg-white border border-[#DCE5DD] hover:border-[#992D1E] text-[#55665C] hover:text-[#992D1E] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Formulaire ajout séance */}
            <form
              onSubmit={handleSubmitSession}
              className={`lg:col-span-4 ${SOFT_SURFACE} p-5 sm:p-6 space-y-3.5 no-print`}
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B33F0B]">
                  {selectedDay}
                </p>
                <h3 className="text-[19px] font-extrabold text-[#092817] mt-0.5">
                  {isEn ? 'Plan a session' : 'Planifier une séance'}
                </h3>
              </div>
              <select
                value={sessionType}
                onChange={(e) => setSessionType(e.target.value as SessionType)}
                className={`${INPUT_CLASS} font-semibold cursor-pointer`}
              >
                {SESSION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                placeholder={
                  isEn ? 'Title (e.g. Wedge distance check)*' : 'Intitulé (ex. Dosage wedges 50 m)*'
                }
                className={INPUT_CLASS}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  min={10}
                  max={360}
                  value={sessionDuration}
                  onChange={(e) => setSessionDuration(Number(e.target.value))}
                  placeholder="Min"
                  className={`${INPUT_CLASS} v2-mono`}
                />
                <input
                  type="text"
                  value={sessionLocation}
                  onChange={(e) => setSessionLocation(e.target.value)}
                  placeholder={isEn ? 'Location' : 'Club / lieu'}
                  className={INPUT_CLASS}
                />
              </div>
              <textarea
                rows={2}
                value={sessionFocus}
                onChange={(e) => setSessionFocus(e.target.value)}
                placeholder={isEn ? 'Main focus or cue...' : 'Objectif clé ou consigne...'}
                className="w-full p-3.5 rounded-xl bg-white border border-[#DCE5DD] text-sm"
              />
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-sm"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{isEn ? 'Add to week' : 'Ajouter à ma semaine'}</span>
              </button>
            </form>
          </div>
        )}

        {/* ONGLET 2 : BLOC-NOTES A6 (Design V2 harmonisé) */}
        {tab === 'notes' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className={`${SOFT_SURFACE} p-4 flex flex-wrap items-center justify-between gap-3`}>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#165335]">
                    {isEn ? 'Field Notes Archive' : 'Format poche A6'}
                  </p>
                  <h2 className="text-[19px] font-extrabold text-[#092817]">
                    {isEn ? 'Recent feelings & cues' : 'Traces & sensations à chaud'}
                  </h2>
                </div>
                <select
                  value={noteFilter}
                  onChange={(e) => setNoteFilter(e.target.value as 'Tous' | SessionType)}
                  className="min-h-[38px] px-3.5 rounded-full border border-[#DCE5DD] bg-white text-xs font-semibold cursor-pointer"
                >
                  <option value="Tous">{isEn ? 'All types' : 'Tous les types'}</option>
                  {SESSION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-4">
                {filteredNotes.map((note) => (
                  <article key={note.id} className={`${CARD_SURFACE} p-5 sm:p-6 space-y-3`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#E5EFE8] text-[#165335] text-[11px] font-bold px-2.5 py-0.5">
                          {note.type}
                        </span>
                        <span className="rounded-full bg-[#F2F6F3] border border-[#DCE5DD] text-[#092817] text-[11px] font-bold px-2.5 py-0.5 v2-mono">
                          {note.feeling}/5
                        </span>
                        <span className="text-[11.5px] text-[#55665C]">
                          {note.dateLabel} · {note.location}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(note.id)}
                        aria-label="Supprimer note"
                        className="h-8 w-8 rounded-full bg-[#F2F6F3] hover:bg-[#F9E3DE] text-[#55665C] hover:text-[#992D1E] flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <h3 className="text-[18px] font-extrabold text-[#092817] leading-snug">
                      {note.headline}
                    </h3>
                    <p className="text-[13.5px] text-[#37473E] leading-relaxed">{note.content}</p>
                    {note.coachTip && (
                      <div className="rounded-2xl bg-[#F2F6F3] border border-[#DCE5DD] px-4 py-2.5 text-[12.5px] font-semibold text-[#165335]">
                        {isEn ? 'Key takeaway:' : 'Repère à retenir :'} {note.coachTip}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>

            {/* Formulaire nouvelle note A6 */}
            <form
              onSubmit={handleSubmitNote}
              className={`lg:col-span-5 ${SOFT_SURFACE} p-5 sm:p-6 space-y-3.5 no-print`}
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B33F0B]">
                  {isEn ? 'Quick capture (+30 XP)' : 'Note rapide (+30 XP)'}
                </p>
                <h3 className="text-[19px] font-extrabold text-[#092817] mt-0.5">
                  {isEn ? 'Save a pocket note' : 'Noter à chaud'}
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={noteType}
                  onChange={(e) => setNoteType(e.target.value as SessionType)}
                  className={`${INPUT_CLASS} text-xs font-semibold cursor-pointer`}
                >
                  {SESSION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={noteLocation}
                  onChange={(e) => setNoteLocation(e.target.value)}
                  placeholder={isEn ? 'Course / range' : 'Parcours / practice'}
                  className={`${INPUT_CLASS} text-xs`}
                />
              </div>
              <input
                type="text"
                value={noteHeadline}
                onChange={(e) => setNoteHeadline(e.target.value)}
                placeholder={isEn ? 'Headline takeaway*' : 'Titre court de la séance*'}
                className={INPUT_CLASS}
              />
              <div>
                <p className="text-[12px] font-bold text-[#37473E] mb-1.5">
                  {isEn ? 'Feeling (1 to 5)' : 'Sensation du jour (1 à 5)'}
                </p>
                <div className="flex gap-1.5">
                  {([1, 2, 3, 4, 5] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setNoteFeeling(n)}
                      className={`h-9 flex-1 rounded-full border v2-mono text-xs font-extrabold cursor-pointer transition-colors ${
                        noteFeeling === n
                          ? 'bg-[#092817] border-[#092817] text-white'
                          : 'bg-white border-[#DCE5DD] text-[#092817] hover:border-[#092817]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={3}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder={
                  isEn
                    ? 'What worked, what drifted?*'
                    : 'Ce qui a bien marché, un coup clé, une sensation...*'
                }
                className="w-full p-3.5 rounded-xl bg-white border border-[#DCE5DD] text-sm"
              />
              <input
                type="text"
                value={noteCoachTip}
                onChange={(e) => setNoteCoachTip(e.target.value)}
                placeholder={
                  isEn ? 'Tip to remember (optional)' : 'Conseil / repère à garder (optionnel)'
                }
                className={`${INPUT_CLASS} text-xs`}
              />
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-bold cursor-pointer transition-colors shadow-sm"
              >
                {isEn ? 'Save note (+30 XP)' : 'Enregistrer dans Mon carnet'}
              </button>
            </form>
          </div>
        )}

        {/* ONGLET 3 : PARTIES & AMIS */}
        {tab === 'social' && <V2SocialTab onActionXp={onNotify} />}

        {/* ONGLET 4 : DÉFIS, BADGES & CLASSEMENT */}
        {tab === 'defis' && (
          <div className="space-y-8">
            <div className="rounded-[24px] bg-[#092817] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F08A5B]">
                  {isEn ? 'Your player progression' : 'Ta progression AfricaGolf'}
                </p>
                <h2 className="text-[28px] sm:text-[34px] font-extrabold mt-1">
                  {isEn ? `Level ${gamification.level.level}` : `Niveau ${gamification.level.level}`} ·{' '}
                  {isEn ? gamification.level.nameEn : gamification.level.nameFr}
                </h2>
                <p className="text-[13.5px] text-[#C8D8CE] mt-1">
                  <strong className="text-white v2-mono">{gamification.totalXp} XP</strong> ·{' '}
                  {gamification.unlockedBadgeIds.length}/{BADGE_DEFS.length}{' '}
                  {isEn ? 'badges unlocked' : 'badges débloqués'}
                </p>
              </div>
              <div className="w-full md:w-72 space-y-2">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="inline-flex items-center gap-1.5 text-[#F08A5B] font-bold">
                    <Flame className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {gamification.streakDays} {isEn ? 'day streak' : 'jours de série'}
                    </span>
                  </span>
                  <span className="v2-mono text-[#C8D8CE]">
                    {gamification.totalXp} / {gamification.level.nextXp} XP
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#B33F0B] transition-all duration-300"
                    style={{ width: `${gamification.progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            <section>
              <h3 className="text-[20px] font-extrabold text-[#092817] mb-4">
                {isEn ? 'Weekly challenges' : 'Défis de la semaine'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {WEEKLY_CHALLENGES.map((ch) => {
                  const done = gamification.completedChallengeIds.includes(ch.id);
                  return (
                    <div
                      key={ch.id}
                      className={`rounded-2xl border p-5 flex items-start justify-between gap-4 transition-colors ${
                        done
                          ? 'bg-[#E5EFE8] border-[#165335]'
                          : 'bg-white border-[#DCE5DD] hover:border-[#092817]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#B33F0B]">
                          {isEn ? ch.categoryEn : ch.categoryFr} · +{ch.xp} XP
                        </p>
                        <h4 className="text-[15.5px] font-extrabold text-[#092817] mt-1">
                          {isEn ? ch.titleEn : ch.titleFr}
                        </h4>
                        <p className="text-[12.5px] text-[#37473E] mt-1 leading-relaxed">
                          {isEn ? ch.descEn : ch.descFr}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleChallenge(ch.id)}
                        className={`shrink-0 min-h-[34px] px-3.5 rounded-full text-[11.5px] font-semibold cursor-pointer inline-flex items-center gap-1 transition-colors ${
                          done
                            ? 'bg-[#165335] text-white'
                            : 'bg-[#B33F0B] hover:bg-[#923107] text-white'
                        }`}
                      >
                        {done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        <span>
                          {done ? (isEn ? 'Done' : 'Validé') : isEn ? 'Claim' : 'Valider'}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            <section>
              <h3 className="text-[20px] font-extrabold text-[#092817] mb-4">
                {isEn ? 'Badges collection' : 'Collection de badges'}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {BADGE_DEFS.map((b) => {
                  const unlocked = gamification.unlockedBadgeIds.includes(b.id);
                  return (
                    <div
                      key={b.id}
                      className={`rounded-2xl border p-4 text-center ${
                        unlocked
                          ? 'bg-white border-[#165335]'
                          : 'bg-[#F2F6F3] border-[#DCE5DD] opacity-75'
                      }`}
                    >
                      <span
                        className={`mx-auto h-10 w-10 rounded-full flex items-center justify-center mb-2.5 ${
                          unlocked
                            ? 'bg-[#B33F0B] text-white'
                            : 'bg-white border border-[#DCE5DD] text-[#55665C]'
                        }`}
                      >
                        {unlocked ? (
                          <Trophy className="h-4.5 w-4.5" aria-hidden="true" />
                        ) : (
                          <Lock className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                      <p className="text-[13px] font-extrabold text-[#092817]">
                        {isEn ? b.titleEn : b.titleFr}
                      </p>
                      <p className="text-[11px] text-[#55665C] mt-1">
                        {isEn ? b.thresholdLabelEn : b.thresholdLabelFr}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className={`${CARD_SURFACE} overflow-hidden`}>
              <div className="px-5 py-4 border-b border-[#DCE5DD] flex items-center justify-between gap-2 bg-[#F2F6F3]">
                <h3 className="text-[16px] font-extrabold text-[#092817]">
                  {isEn ? 'Friendly leaderboard' : 'Classement amical du mois'}
                </h3>
                <span className="text-[11px] font-semibold text-[#55665C]">
                  {isEn ? 'Community demo' : 'Démo communautaire'}
                </span>
              </div>
              <div className="divide-y divide-[#E6ECE7]">
                {[
                  ...DEMO_LEADERBOARD.map((r) => ({ ...r, isYou: false })),
                  {
                    id: 'you',
                    name: `${displayName} (Toi)`,
                    club: displayCity,
                    xp: gamification.totalXp,
                    isYou: true,
                  },
                ]
                  .sort((a, b) => b.xp - a.xp)
                  .map((row, idx) => (
                    <div
                      key={row.id}
                      className={`px-5 py-3.5 flex items-center justify-between gap-3 ${
                        row.isYou ? 'bg-[#E5EFE8]' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="v2-mono text-[13px] font-extrabold text-[#B33F0B] w-6">
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-bold text-[#092817] truncate">
                            {row.name}
                          </p>
                          <p className="text-[11.5px] text-[#55665C] truncate">{row.club}</p>
                        </div>
                      </div>
                      <span className="v2-mono text-[13px] font-extrabold text-[#092817]">
                        {row.xp} XP
                      </span>
                    </div>
                  ))}
              </div>
            </section>
          </div>
        )}

        {/* ONGLET 5 : CARTE DE SCORE (Design V2 harmonisé) */}
        {tab === 'carte' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
              {[
                {
                  label: isEn ? 'Gross' : 'Score brut',
                  value: `${scoreTotals.strokes}`,
                  sub: scoreTotals.diff >= 0 ? `+${scoreTotals.diff}` : `${scoreTotals.diff}`,
                  green: false,
                },
                { label: 'Stableford', value: `${scoreTotals.stableford}`, sub: 'pts', green: true },
                { label: 'Putts', value: `${scoreTotals.putts}`, sub: '', green: false },
                { label: 'Fairways', value: `${scoreTotals.firPct}%`, sub: '', green: false },
                { label: 'GIR', value: `${scoreTotals.girPct}%`, sub: '', green: false },
              ].map((stat) => (
                <div key={stat.label} className={`${SOFT_SURFACE} p-4`}>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#55665C]">
                    {stat.label}
                  </p>
                  <p
                    className={`v2-mono text-2xl sm:text-3xl font-extrabold mt-1 ${
                      stat.green ? 'text-[#165335]' : 'text-[#092817]'
                    }`}
                  >
                    {stat.value}{' '}
                    {stat.sub && <span className="text-xs font-bold text-[#55665C]">{stat.sub}</span>}
                  </p>
                </div>
              ))}
            </div>

            <div className={`${CARD_SURFACE} overflow-hidden`}>
              <div className="px-5 py-4 bg-[#F2F6F3] border-b border-[#DCE5DD] flex items-center justify-between">
                <h2 className="text-[16px] font-extrabold text-[#092817]">
                  {isEn ? 'Interactive Scorecard' : 'Carte de score interactive'}
                </h2>
                <span className="text-[11px] font-semibold text-[#55665C]">
                  {profile.scorecard.length} {isEn ? 'holes' : 'trous'} · Par {scoreTotals.par}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-[#DCE5DD] text-[11px] font-bold uppercase tracking-wider text-[#55665C] text-left bg-white">
                      <th className="py-3 px-5">{isEn ? 'Hole' : 'Trou'}</th>
                      <th className="py-3 px-4">Par</th>
                      <th className="py-3 px-4">{isEn ? 'Strokes' : 'Coups'}</th>
                      <th className="py-3 px-4">{isEn ? 'To par' : 'Écart'}</th>
                      <th className="py-3 px-4">Putts</th>
                      <th className="py-3 px-5">Stableford</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6ECE7] v2-mono">
                    {profile.scorecard.map((h) => {
                      const diff = h.strokes - h.par;
                      const pts = Math.max(0, 2 + (h.par - h.strokes));
                      return (
                        <tr key={h.hole} className="hover:bg-[#F2F6F3]/60 transition-colors">
                          <td className="py-3 px-5 font-extrabold text-[#092817]">{h.hole}</td>
                          <td className="py-3 px-4 text-[#55665C]">{h.par}</td>
                          <td className="py-3 px-4">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => updateHole(h.hole, -1)}
                                className="h-7 w-7 rounded-full border border-[#DCE5DD] bg-white hover:border-[#092817] text-xs font-extrabold cursor-pointer"
                              >
                                −
                              </button>
                              <span className="w-6 text-center font-extrabold text-[#092817]">
                                {h.strokes}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateHole(h.hole, 1)}
                                className="h-7 w-7 rounded-full border border-[#DCE5DD] bg-white hover:border-[#092817] text-xs font-extrabold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td
                            className={`py-3 px-4 font-bold ${
                              diff < 0
                                ? 'text-[#165335]'
                                : diff === 0
                                ? 'text-[#092817]'
                                : 'text-[#B33F0B]'
                            }`}
                          >
                            {diff === 0 ? 'E' : diff > 0 ? `+${diff}` : diff}
                          </td>
                          <td className="py-3 px-4 text-[#37473E]">{h.putts}</td>
                          <td className="py-3 px-5 font-bold text-[#092817]">
                            {pts} pt{pts > 1 ? 's' : ''}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ONGLET 6 : SAC & REPÈRES (Design V2 harmonisé) */}
        {tab === 'sac' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className={`lg:col-span-8 ${CARD_SURFACE} overflow-hidden`}>
              <div className="px-5 py-4 bg-[#F2F6F3] border-b border-[#DCE5DD]">
                <h2 className="text-[16px] font-extrabold text-[#092817]">
                  {isEn ? 'Bag & Carry Distances' : 'Étalonnage du sac'}
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse min-w-[480px]">
                  <thead>
                    <tr className="border-b border-[#DCE5DD] text-[11px] font-bold uppercase tracking-wider text-[#55665C] text-left">
                      <th className="py-3 px-5">Club</th>
                      <th className="py-3 px-4">Carry</th>
                      <th className="py-3 px-4">Total</th>
                      <th className="py-3 px-5">{isEn ? 'Course cue' : 'Repère terrain'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6ECE7]">
                    {profile.distances.map((c) => (
                      <tr key={c.id} className="hover:bg-[#F2F6F3]/60 transition-colors">
                        <td className="py-3.5 px-5 font-extrabold text-[#092817]">{c.club}</td>
                        <td className="py-3.5 px-4 v2-mono font-extrabold text-[#165335]">
                          {c.carry} m
                        </td>
                        <td className="py-3.5 px-4 v2-mono text-[#37473E]">{c.total} m</td>
                        <td className="py-3.5 px-5 text-xs text-[#37473E]">{c.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <aside className={`lg:col-span-4 ${SOFT_SURFACE} p-5 sm:p-6 space-y-4`}>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#165335]">
                  {isEn ? 'Caddie assistant' : 'Aide parcours'}
                </p>
                <h3 className="text-[19px] font-extrabold text-[#092817] mt-0.5">
                  {isEn ? 'Club Distance Helper' : 'Assistant choix de club'}
                </h3>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#092817] cursor-pointer">
                <input
                  type="checkbox"
                  checked={competitionMode}
                  onChange={(e) => setCompetitionMode(e.target.checked)}
                />
                <span>
                  {isEn
                    ? 'Competition mode (disable suggestions)'
                    : 'Mode compétition (désactive les conseils)'}
                </span>
              </label>
              <input
                type="number"
                disabled={competitionMode}
                value={targetDist}
                onChange={(e) => setTargetDist(e.target.value)}
                placeholder={isEn ? 'Target distance (m)' : 'Distance cible (ex. 135 m)'}
                className={`${INPUT_CLASS} v2-mono disabled:opacity-50`}
              />
              {clubMatch && !competitionMode && (
                <div className="rounded-2xl bg-white border border-[#165335] p-4 shadow-sm">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#165335]">
                    {isEn ? 'Suggested club' : 'Repère conseillé'}
                  </p>
                  <p className="text-[22px] font-extrabold text-[#092817] mt-1">{clubMatch.club}</p>
                  <p className="v2-mono text-xs text-[#37473E] mt-0.5">
                    Carry {clubMatch.carry} m · Total {clubMatch.total} m
                  </p>
                </div>
              )}
            </aside>
          </div>
        )}

        {/* ONGLET 7 : BILAN 90 JOURS (Design V2 harmonisé) */}
        {tab === 'bilan' && (
          <div className="space-y-6">
            <section className={`${CARD_SURFACE} p-6 sm:p-8 space-y-6`}>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6ECE7]">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B33F0B]">
                    {isEn ? '90-Day Summary' : 'Bilan des 90 derniers jours'}
                  </p>
                  <h2 className="text-[28px] sm:text-[34px] font-extrabold text-[#092817] mt-1">
                    {displayName} — {displayCity}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5EFE8] border border-[#C6D9CC] px-3.5 py-1.5 text-xs font-bold text-[#165335]">
                  {isEn ? 'Target index:' : 'Objectif index :'} {profile.targetIndex.toFixed(1)}
                </span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                {[
                  {
                    label: isEn ? 'Est. index' : 'Index estimé',
                    value: profile.estimatedIndex.toFixed(1),
                    sub: profile.indexTrend,
                    accent: true,
                  },
                  {
                    label: isEn ? 'Rounds (90d)' : 'Parties (90 j)',
                    value: `${profile.roundsLast90}`,
                    sub: isEn ? 'logged cards' : 'cartes suivies',
                    accent: false,
                  },
                  {
                    label: 'Fairways / GIR',
                    value: `${profile.fairwayRate}%`,
                    sub: `GIR ${profile.girRate}%`,
                    accent: false,
                  },
                  {
                    label: isEn ? 'Putts / round' : 'Putts / partie',
                    value: `${profile.puttsPerRound}`,
                    sub: `${profile.avgDeltaVsPar >= 0 ? '+' : ''}${profile.avgDeltaVsPar} vs par`,
                    accent: false,
                  },
                ].map((tile) => (
                  <div key={tile.label} className={`${SOFT_SURFACE} p-4 sm:p-5`}>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#55665C]">
                      {tile.label}
                    </p>
                    <p
                      className={`v2-mono text-3xl font-extrabold mt-1 ${
                        tile.accent ? 'text-[#165335]' : 'text-[#092817]'
                      }`}
                    >
                      {tile.value}
                    </p>
                    <p className="text-[11.5px] text-[#55665C] mt-1">{tile.sub}</p>
                  </div>
                ))}
              </div>

              {/* Barres visuelles de constance */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                {[
                  {
                    label: isEn ? 'Fairways hit' : 'Fairways touchés',
                    pct: profile.fairwayRate,
                    color: 'bg-[#165335]',
                  },
                  {
                    label: isEn ? 'Greens in regulation' : 'Greens en régulation (GIR)',
                    pct: profile.girRate,
                    color: 'bg-[#092817]',
                  },
                  {
                    label: isEn ? 'Weekly routine' : 'Régularité semaine',
                    pct: progressPct,
                    color: 'bg-[#B33F0B]',
                  },
                ].map((bar) => (
                  <div key={bar.label} className="rounded-2xl bg-[#F2F6F3] border border-[#DCE5DD] p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-[#092817]">
                      <span>{bar.label}</span>
                      <span className="v2-mono">{bar.pct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white border border-[#DCE5DD] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${bar.color} transition-all duration-300`}
                        style={{ width: `${Math.min(100, Math.max(0, bar.pct))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-[#E5EFE8] border border-[#C6D9CC] p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#165335] mb-1">
                  {isEn ? 'Coach takeaway' : 'Analyse & cap à suivre'}
                </p>
                <p className="text-[14px] text-[#092817] leading-relaxed">
                  {profile.reportHighlight}
                </p>
              </div>

              <p className="text-[12px] text-[#55665C]">
                {isEn
                  ? 'Note: estimated index is computed locally from recorded cards and is not an official federation handicap.'
                  : 'Rappel : cet index estimé est calculé localement sur vos cartes et n’a pas valeur d’index fédéral officiel.'}
              </p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
