import { FormEvent, useMemo, useState } from 'react';
import { CalendarPlus, Check, Download, Flame, Lock, Plus, Printer, Trash2, Trophy } from 'lucide-react';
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
import { V2SocialTab } from '../components/V2SocialTab';
import { exportSessionToIcs } from '../../utils/icsExport';
import { useLanguage } from '../../i18n';

interface V2CarnetViewProps {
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

type CarnetTab = 'semaine' | 'notes' | 'social' | 'carte' | 'sac' | 'bilan' | 'defis';

export function V2CarnetView({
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
      dateLabel: new Date().toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', {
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

  return (
    <div className="bg-[#FFFFFF] pb-24 md:pb-20">
      <div className="mx-auto max-w-[980px] px-4 sm:px-6 pt-6 sm:pt-10">
        {/* En-tête du Carnet */}
        <section className="pb-6 border-b border-[#092817] flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="v2-mono text-xs uppercase tracking-wider text-[#165335] font-semibold">
              {lang === 'en' ? 'Agenda A5 & Pocket Notes A6' : 'Agenda A5 & Bloc-notes A6'}
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#092817] mt-1">
              {lang === 'en' ? 'My Logbook' : 'Mon carnet'}
            </h1>
            <p className="text-sm text-[#37473E] mt-2 max-w-xl">
              {lang === 'en'
                ? 'Plan weekly golf sessions, capture quick post-round notes, track scores and review your 90-day progress. Unofficial local index.'
                : 'Structurez votre semaine avant de jouer, notez vos sensations à chaud après chaque sortie et suivez votre régularité. Index estimé non officiel.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <select
              value={activePersonaId}
              onChange={(e) => onSelectPersona(e.target.value as PersonaId)}
              aria-label="Profil joueur"
              className="min-h-[38px] px-3 rounded-md bg-white border border-[#DCE5DD] text-xs font-semibold text-[#092817] cursor-pointer"
            >
              {Object.values(profiles).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.estimatedIndex.toFixed(1)})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                const payload = {
                  exportedAt: new Date().toISOString(),
                  profile,
                  weeklySessions,
                  fieldNotes,
                };
                const blob = new Blob([JSON.stringify(payload, null, 2)], {
                  type: 'application/json',
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `africgolf-mon-carnet-${profile.id}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.setTimeout(() => URL.revokeObjectURL(url), 1000);
                onNotify?.(lang === 'en' ? 'Backup exported (JSON)' : 'Sauvegarde JSON exportée');
              }}
              className="min-h-[38px] px-3.5 rounded-md bg-white border border-[#DCE5DD] hover:border-[#092817] text-xs font-semibold text-[#092817] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'Backup' : 'Sauvegarder'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[38px] px-3.5 rounded-md bg-white border border-[#DCE5DD] hover:border-[#092817] text-xs font-semibold text-[#092817] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'Print log' : 'Imprimer'}</span>
            </button>
          </div>
        </section>

        {/* Onglets underline sobres */}
        <div
          className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar border-b border-[#DCE5DD] mb-8 no-print"
          role="tablist"
        >
          {(
            [
              ['semaine', lang === 'en' ? 'Weekly A5' : 'Agenda A5 (Semaine)'],
              ['notes', lang === 'en' ? 'Pocket Notes A6' : 'Bloc-notes A6'],
              ['social', lang === 'en' ? 'Matches & Friends' : 'Parties & Amis'],
              ['defis', lang === 'en' ? 'Challenges & Badges' : 'Défis & Badges'],
              ['carte', lang === 'en' ? 'Scorecard' : 'Carte de score'],
              ['sac', lang === 'en' ? 'Bag & Carry' : 'Sac & Repères'],
              ['bilan', lang === 'en' ? '90-Day Review' : 'Bilan 90 j'],
            ] as [CarnetTab, string][]
          ).map(([id, label]) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id)}
                className={`relative py-3.5 text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active ? 'text-[#092817] font-bold' : 'text-[#37473E] hover:text-[#092817]'
                }`}
              >
                {label}
                <span
                  className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[#165335] transition-opacity ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* ONGLET 1 : AGENDA A5 (Planifier la semaine) */}
        {tab === 'semaine' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-6">
              {/* Résumé semaine */}
              <div className="grid grid-cols-3 gap-4 border-b border-[#DCE5DD] pb-5">
                <div>
                  <p className="v2-mono text-[11px] uppercase text-[#55665C]">
                    {lang === 'en' ? 'Completed' : 'Séances faites'}
                  </p>
                  <p className="v2-mono text-2xl sm:text-3xl font-bold text-[#092817] mt-1">
                    {doneCount}/{weeklySessions.length}
                  </p>
                </div>
                <div>
                  <p className="v2-mono text-[11px] uppercase text-[#55665C]">
                    {lang === 'en' ? 'Planned time' : 'Volume prévu'}
                  </p>
                  <p className="v2-mono text-2xl sm:text-3xl font-bold text-[#092817] mt-1">
                    {(totalMinutes / 60).toFixed(1)} h
                  </p>
                </div>
                <div>
                  <p className="v2-mono text-[11px] uppercase text-[#55665C]">
                    {lang === 'en' ? 'Consistency' : 'Régularité'}
                  </p>
                  <p className="v2-mono text-2xl sm:text-3xl font-bold text-[#165335] mt-1">
                    {progressPct} %
                  </p>
                </div>
              </div>

              {/* Barre 7 jours */}
              <div className="grid grid-cols-7 gap-1.5">
                {DAYS_ORDER.map((d) => {
                  const count = weeklySessions.filter((s) => s.day === d.code).length;
                  const active = selectedDay === d.code;
                  return (
                    <button
                      key={d.code}
                      type="button"
                      onClick={() => setSelectedDay(d.code)}
                      className={`py-3 px-1 rounded border text-center cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#092817] border-[#092817] text-white'
                          : 'bg-white border-[#DCE5DD] text-[#092817] hover:border-[#092817]'
                      }`}
                    >
                      <span className="block v2-mono text-[10px] opacity-80">{d.code}</span>
                      <span className="block v2-mono text-base font-bold">{d.shortNum}</span>
                      <span className="block v2-mono text-[10px] mt-0.5 opacity-75">
                        {count > 0 ? `${count}×` : '—'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Liste des séances du jour */}
              <div className="v2-paper-grid border border-[#DCE5DD] p-5 sm:p-6 space-y-3">
                <h2 className="text-xl font-bold text-[#092817] pb-2 border-b border-[#DCE5DD]">
                  {DAYS_ORDER.find((d) => d.code === selectedDay)?.[lang === 'en' ? 'labelEn' : 'labelFr']}{' '}
                  · {lang === 'en' ? 'Planned sessions' : 'Programme du jour'}
                </h2>
                {daySessions.length === 0 ? (
                  <p className="text-sm text-[#37473E] py-6">
                    {lang === 'en'
                      ? 'No session scheduled yet. Use the form on the right to plan your day.'
                      : 'Aucune séance prévue ce jour. Ajoutez un créneau via le bloc de droite.'}
                  </p>
                ) : (
                  daySessions.map((s) => (
                    <div
                      key={s.id}
                      className="bg-white border border-[#DCE5DD] p-4 flex items-start gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleSessionDone(s.id)}
                        className={`h-5 w-5 rounded-[4px] border shrink-0 mt-0.5 flex items-center justify-center cursor-pointer ${
                          s.done
                            ? 'bg-[#165335] border-[#165335] text-white'
                            : 'border-[#092817] bg-white'
                        }`}
                        aria-label="Basculer statut"
                      >
                        {s.done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className="v2-mono text-[11px] text-[#55665C]">
                          {s.type} · {s.durationMin} min · {s.location}
                        </p>
                        <p
                          className={`text-base font-bold mt-0.5 ${
                            s.done ? 'line-through text-[#55665C]' : 'text-[#092817]'
                          }`}
                        >
                          {s.title}
                        </p>
                        <p className="text-xs text-[#37473E] mt-1">{s.focus}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            exportSessionToIcs(s);
                            onNotify?.(
                              lang === 'en'
                                ? '+10 XP · Exported to calendar'
                                : '+10 XP · Séance exportée (.ics)'
                            );
                          }}
                          title={lang === 'en' ? 'Export to calendar (.ics)' : 'Exporter (.ics)'}
                          aria-label={lang === 'en' ? 'Export .ics' : 'Exporter séance .ics'}
                          className="p-2 text-[#165335] hover:bg-[#F2F6F3] rounded-md cursor-pointer"
                        >
                          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSession(s.id)}
                          aria-label="Supprimer"
                          className="p-2 text-[#55665C] hover:text-[#092817] cursor-pointer"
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
              className="lg:col-span-4 bg-white border border-[#092817] p-5 sm:p-6 space-y-3.5 no-print"
            >
              <h3 className="text-lg font-extrabold text-[#092817]">
                {lang === 'en' ? 'Add a session' : 'Planifier une séance'} ({selectedDay})
              </h3>
              <select
                value={sessionType}
                onChange={(e) => setSessionType(e.target.value as SessionType)}
                className="w-full min-h-[42px] px-3 border border-[#DCE5DD] rounded-md bg-[#FFFFFF] text-sm font-medium"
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
                placeholder={lang === 'en' ? 'Title (e.g. Wedge distance check)*' : 'Intitulé (ex. Dosage wedges 50 m)*'}
                className="w-full min-h-[42px] px-3 border border-[#DCE5DD] rounded-md text-sm"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  min={10}
                  max={360}
                  value={sessionDuration}
                  onChange={(e) => setSessionDuration(Number(e.target.value))}
                  placeholder="Min"
                  className="min-h-[42px] px-3 border border-[#DCE5DD] rounded-md text-sm v2-mono"
                />
                <input
                  type="text"
                  value={sessionLocation}
                  onChange={(e) => setSessionLocation(e.target.value)}
                  placeholder={lang === 'en' ? 'Location' : 'Club / lieu'}
                  className="min-h-[42px] px-3 border border-[#DCE5DD] rounded-md text-sm"
                />
              </div>
              <textarea
                rows={2}
                value={sessionFocus}
                onChange={(e) => setSessionFocus(e.target.value)}
                placeholder={lang === 'en' ? 'Main focus or cue...' : 'Objectif clé ou consigne...'}
                className="w-full p-3 border border-[#DCE5DD] rounded-md text-sm"
              />
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-md bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{lang === 'en' ? 'Add to week' : 'Ajouter à ma semaine'}</span>
              </button>
            </form>
          </div>
        )}

        {/* ONGLET 2 : BLOC-NOTES A6 (Garder une trace à chaud) */}
        {tab === 'notes' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DCE5DD]">
                <h2 className="text-xl font-bold text-[#092817]">
                  {lang === 'en' ? 'Field Notes Archive' : 'Traces & sensations (A6)'}
                </h2>
                <select
                  value={noteFilter}
                  onChange={(e) => setNoteFilter(e.target.value as 'Tous' | SessionType)}
                  className="min-h-[36px] px-3 border border-[#DCE5DD] rounded-md bg-white text-xs font-semibold cursor-pointer"
                >
                  <option value="Tous">{lang === 'en' ? 'All types' : 'Tous les types'}</option>
                  {SESSION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-4">
                {filteredNotes.map((note) => (
                  <article
                    key={note.id}
                    className="v2-paper-grid border border-[#DCE5DD] p-5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="v2-mono text-xs text-[#55665C]">
                        {note.dateLabel} · {note.type} · {note.location} · Ressenti {note.feeling}/5
                      </p>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(note.id)}
                        aria-label="Supprimer note"
                        className="text-[#55665C] hover:text-[#092817] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <h3 className="text-lg font-bold text-[#092817]">{note.headline}</h3>
                    <p className="text-sm text-[#37473E] leading-relaxed">{note.content}</p>
                    {note.coachTip && (
                      <p className="text-xs font-semibold text-[#165335] pt-2 border-t border-[#DCE5DD]">
                        Repère à retenir : {note.coachTip}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>

            {/* Formulaire nouvelle note A6 */}
            <form
              onSubmit={handleSubmitNote}
              className="lg:col-span-5 bg-white border border-[#092817] p-5 sm:p-6 space-y-3.5 no-print"
            >
              <p className="v2-mono text-[11px] uppercase tracking-wider text-[#165335] font-semibold">
                Format poche A6
              </p>
              <h3 className="text-xl font-extrabold text-[#092817]">
                {lang === 'en' ? 'Capture a quick note' : 'Noter à chaud'}
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={noteType}
                  onChange={(e) => setNoteType(e.target.value as SessionType)}
                  className="min-h-[42px] px-3 border border-[#DCE5DD] rounded-md bg-[#FFFFFF] text-xs font-semibold"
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
                  placeholder={lang === 'en' ? 'Course / range' : 'Parcours / practice'}
                  className="min-h-[42px] px-3 border border-[#DCE5DD] rounded-md text-xs"
                />
              </div>
              <input
                type="text"
                value={noteHeadline}
                onChange={(e) => setNoteHeadline(e.target.value)}
                placeholder={lang === 'en' ? 'Headline takeaway*' : 'Titre court de la séance*'}
                className="w-full min-h-[42px] px-3 border border-[#DCE5DD] rounded-md text-sm"
              />
              <div>
                <p className="text-xs font-semibold text-[#37473E] mb-1.5">
                  {lang === 'en' ? 'Feeling (1 to 5)' : 'Sensation du jour (1 à 5)'}
                </p>
                <div className="flex gap-1.5">
                  {([1, 2, 3, 4, 5] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setNoteFeeling(n)}
                      className={`h-9 flex-1 rounded border v2-mono text-xs font-bold cursor-pointer ${
                        noteFeeling === n
                          ? 'bg-[#092817] border-[#092817] text-white'
                          : 'bg-[#FFFFFF] border-[#DCE5DD] text-[#092817]'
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
                placeholder={lang === 'en' ? 'What worked, what drifted?*' : 'Ce qui a bien marché, un coup clé, une sensation...*'}
                className="w-full p-3 border border-[#DCE5DD] rounded-md text-sm"
              />
              <input
                type="text"
                value={noteCoachTip}
                onChange={(e) => setNoteCoachTip(e.target.value)}
                placeholder={lang === 'en' ? 'Tip to remember (optional)' : 'Conseil / repère à garder (optionnel)'}
                className="w-full min-h-[40px] px-3 border border-[#DCE5DD] rounded-md text-xs"
              />
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-md bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                {lang === 'en' ? 'Save note' : 'Enregistrer dans mon carnet'}
              </button>
            </form>
          </div>
        )}

        {/* ONGLET SOCIAL : PARTIES ENTRE AMIS & PARTENAIRES */}
        {tab === 'social' && <V2SocialTab onActionXp={onNotify} />}

        {/* ONGLET 3 : CARTE DE SCORE */}
        {tab === 'carte' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 border-b border-[#DCE5DD] pb-5">
              <div>
                <p className="v2-mono text-[11px] uppercase text-[#55665C]">Score brut</p>
                <p className="v2-mono text-3xl font-bold text-[#092817] mt-1">
                  {scoreTotals.strokes}{' '}
                  <span className="text-sm text-[#37473E]">
                    ({scoreTotals.diff >= 0 ? `+${scoreTotals.diff}` : scoreTotals.diff})
                  </span>
                </p>
              </div>
              <div>
                <p className="v2-mono text-[11px] uppercase text-[#55665C]">Stableford</p>
                <p className="v2-mono text-3xl font-bold text-[#165335] mt-1">
                  {scoreTotals.stableford}
                </p>
              </div>
              <div>
                <p className="v2-mono text-[11px] uppercase text-[#55665C]">Putts</p>
                <p className="v2-mono text-3xl font-bold text-[#092817] mt-1">{scoreTotals.putts}</p>
              </div>
              <div>
                <p className="v2-mono text-[11px] uppercase text-[#55665C]">Fairways</p>
                <p className="v2-mono text-3xl font-bold text-[#092817] mt-1">
                  {scoreTotals.firPct}%
                </p>
              </div>
              <div>
                <p className="v2-mono text-[11px] uppercase text-[#55665C]">GIR</p>
                <p className="v2-mono text-3xl font-bold text-[#092817] mt-1">
                  {scoreTotals.girPct}%
                </p>
              </div>
            </div>

            <div className="overflow-x-auto border border-[#DCE5DD] bg-white">
              <table className="w-full text-sm border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-[#092817] v2-mono text-xs uppercase text-[#55665C] text-left">
                    <th className="py-3 px-4">Trou</th>
                    <th className="py-3 px-4">Par</th>
                    <th className="py-3 px-4">Coups</th>
                    <th className="py-3 px-4">Écart</th>
                    <th className="py-3 px-4">Putts</th>
                    <th className="py-3 px-4">Stableford</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE5DD] v2-mono">
                  {profile.scorecard.map((h) => {
                    const diff = h.strokes - h.par;
                    const pts = Math.max(0, 2 + (h.par - h.strokes));
                    return (
                      <tr key={h.hole} className="hover:bg-[#FFFFFF]">
                        <td className="py-2.5 px-4 font-bold text-[#092817]">{h.hole}</td>
                        <td className="py-2.5 px-4 text-[#37473E]">{h.par}</td>
                        <td className="py-2.5 px-4">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => updateHole(h.hole, -1)}
                              className="h-7 w-7 border border-[#DCE5DD] hover:border-[#092817] rounded text-xs font-bold cursor-pointer"
                            >
                              −
                            </button>
                            <span className="w-6 text-center font-bold">{h.strokes}</span>
                            <button
                              type="button"
                              onClick={() => updateHole(h.hole, 1)}
                              className="h-7 w-7 border border-[#DCE5DD] hover:border-[#092817] rounded text-xs font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td
                          className={`py-2.5 px-4 font-semibold ${
                            diff < 0 ? 'text-[#165335]' : diff === 0 ? 'text-[#092817]' : 'text-[#37473E]'
                          }`}
                        >
                          {diff === 0 ? 'E' : diff > 0 ? `+${diff}` : diff}
                        </td>
                        <td className="py-2.5 px-4 text-[#37473E]">{h.putts}</td>
                        <td className="py-2.5 px-4 font-semibold">{pts} pt{pts > 1 ? 's' : ''}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ONGLET 4 : SAC & ÉTALONNAGE */}
        {tab === 'sac' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-white border border-[#DCE5DD] overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[480px]">
                <thead>
                  <tr className="border-b border-[#092817] v2-mono text-xs uppercase text-[#55665C] text-left">
                    <th className="py-3 px-4">Club</th>
                    <th className="py-3 px-4">Carry</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Repère terrain</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE5DD]">
                  {profile.distances.map((c) => (
                    <tr key={c.id} className="hover:bg-[#FFFFFF]">
                      <td className="py-3 px-4 font-bold text-[#092817]">{c.club}</td>
                      <td className="py-3 px-4 v2-mono font-bold text-[#165335]">{c.carry} m</td>
                      <td className="py-3 px-4 v2-mono text-[#37473E]">{c.total} m</td>
                      <td className="py-3 px-4 text-xs text-[#37473E]">{c.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <aside className="lg:col-span-4 v2-paper-grid border border-[#092817] p-5 space-y-4">
              <h3 className="text-lg font-extrabold text-[#092817]">
                {lang === 'en' ? 'Club Distance Helper' : 'Assistant choix de club'}
              </h3>
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={competitionMode}
                  onChange={(e) => setCompetitionMode(e.target.checked)}
                />
                <span>{lang === 'en' ? 'Competition mode (disable suggestions)' : 'Mode compétition (désactive les conseils)'}</span>
              </label>
              <input
                type="number"
                disabled={competitionMode}
                value={targetDist}
                onChange={(e) => setTargetDist(e.target.value)}
                placeholder={lang === 'en' ? 'Target distance (m)' : 'Distance cible (ex. 135 m)'}
                className="w-full min-h-[42px] px-3 bg-white border border-[#DCE5DD] rounded-md text-sm v2-mono disabled:opacity-50"
              />
              {clubMatch && !competitionMode && (
                <div className="bg-white border border-[#165335] p-4">
                  <p className="v2-mono text-[11px] uppercase text-[#165335] font-semibold">
                    Repère conseillé
                  </p>
                  <p className="text-xl font-extrabold text-[#092817] mt-1">{clubMatch.club}</p>
                  <p className="v2-mono text-xs text-[#37473E] mt-0.5">
                    Carry {clubMatch.carry} m · Total {clubMatch.total} m
                  </p>
                </div>
              )}
            </aside>
          </div>
        )}

        {/* ONGLET 5 : BILAN 90 JOURS */}
        {tab === 'bilan' && (
          <div className="v2-paper-grid border border-[#092817] p-6 sm:p-8 space-y-6">
            <div>
              <p className="v2-mono text-xs uppercase tracking-wider text-[#165335] font-semibold">
                {lang === 'en' ? '90-Day Summary' : 'Bilan des 90 derniers jours'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#092817] mt-1">
                {profile.fullName} — {profile.city}
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-b border-[#DCE5DD] py-6">
              <div>
                <p className="v2-mono text-[11px] uppercase text-[#55665C]">Index estimé</p>
                <p className="v2-mono text-3xl font-bold text-[#165335] mt-1">
                  {profile.estimatedIndex.toFixed(1)}
                </p>
                <p className="text-xs text-[#37473E] mt-0.5">{profile.indexTrend}</p>
              </div>
              <div>
                <p className="v2-mono text-[11px] uppercase text-[#55665C]">Parties (90 j)</p>
                <p className="v2-mono text-3xl font-bold text-[#092817] mt-1">
                  {profile.roundsLast90}
                </p>
              </div>
              <div>
                <p className="v2-mono text-[11px] uppercase text-[#55665C]">Fairways / GIR</p>
                <p className="v2-mono text-3xl font-bold text-[#092817] mt-1">
                  {profile.fairwayRate}% / {profile.girRate}%
                </p>
              </div>
              <div>
                <p className="v2-mono text-[11px] uppercase text-[#55665C]">Putts / partie</p>
                <p className="v2-mono text-3xl font-bold text-[#092817] mt-1">
                  {profile.puttsPerRound}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#37473E] leading-relaxed max-w-2xl">
              {profile.reportHighlight}
            </p>
            <p className="text-xs v2-mono text-[#55665C]">
              {lang === 'en'
                ? 'Note: estimated index is computed locally from recorded cards and is not an official federation handicap.'
                : 'Rappel : cet index estimé est calculé localement sur vos cartes et n’a pas valeur d’index fédéral officiel.'}
            </p>
          </div>
        )}

        {/* ONGLET 6 : DÉFIS, BADGES & CLASSEMENT */}
        {tab === 'defis' && (
          <div className="space-y-8">
            {/* Carte niveau / XP */}
            <div className="rounded-[24px] bg-[#092817] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F08A5B]">
                  {lang === 'en' ? 'Your player progression' : 'Ta progression AfricGolf'}
                </p>
                <h2 className="text-[28px] sm:text-[34px] font-extrabold mt-1">
                  {lang === 'en' ? `Level ${gamification.level.level}` : `Niveau ${gamification.level.level}`} ·{' '}
                  {lang === 'en' ? gamification.level.nameEn : gamification.level.nameFr}
                </h2>
                <p className="text-[13.5px] text-[#C8D8CE] mt-1">
                  <strong className="text-white v2-mono">{gamification.totalXp} XP</strong> ·{' '}
                  {gamification.unlockedBadgeIds.length}/{BADGE_DEFS.length}{' '}
                  {lang === 'en' ? 'badges unlocked' : 'badges débloqués'}
                </p>
              </div>
              <div className="w-full md:w-72 space-y-2">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="inline-flex items-center gap-1.5 text-[#F08A5B] font-bold">
                    <Flame className="h-4 w-4" aria-hidden="true" />
                    <span>{gamification.streakDays} {lang === 'en' ? 'day streak' : 'jours de série'}</span>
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

            {/* 6 Défis hebdomadaires */}
            <section>
              <h3 className="text-[20px] font-extrabold text-[#092817] mb-4">
                {lang === 'en' ? 'Weekly challenges' : 'Défis de la semaine'}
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
                          {lang === 'en' ? ch.categoryEn : ch.categoryFr} · +{ch.xp} XP
                        </p>
                        <h4 className="text-[15.5px] font-extrabold text-[#092817] mt-1">
                          {lang === 'en' ? ch.titleEn : ch.titleFr}
                        </h4>
                        <p className="text-[12.5px] text-[#37473E] mt-1 leading-relaxed">
                          {lang === 'en' ? ch.descEn : ch.descFr}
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
                        <span>{done ? (lang === 'en' ? 'Done' : 'Validé') : (lang === 'en' ? 'Claim' : 'Valider')}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 8 Badges */}
            <section>
              <h3 className="text-[20px] font-extrabold text-[#092817] mb-4">
                {lang === 'en' ? 'Badges collection' : 'Collection de badges'}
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
                        {lang === 'en' ? b.titleEn : b.titleFr}
                      </p>
                      <p className="text-[11px] text-[#55665C] mt-1">
                        {lang === 'en' ? b.thresholdLabelEn : b.thresholdLabelFr}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Mini-classement amical (démo locale) */}
            <section className="rounded-2xl border border-[#DCE5DD] bg-white overflow-hidden">
              <div className="px-5 py-4 border-b border-[#DCE5DD] flex items-center justify-between gap-2 bg-[#F2F6F3]">
                <h3 className="text-[16px] font-extrabold text-[#092817]">
                  {lang === 'en' ? 'Friendly leaderboard' : 'Classement amical du mois'}
                </h3>
                <span className="text-[11px] font-semibold text-[#55665C]">
                  {lang === 'en' ? 'Community demo' : 'Démo communautaire'}
                </span>
              </div>
              <div className="divide-y divide-[#E6ECE7]">
                {[
                  ...DEMO_LEADERBOARD.map((r) => ({ ...r, isYou: false })),
                  {
                    id: 'you',
                    name: `${profile.firstName} (Toi)`,
                    club: profile.city,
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
      </div>
    </div>
  );
}
