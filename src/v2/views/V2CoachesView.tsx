import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Award, Check, MapPin, Search, X } from 'lucide-react';
import { COACHES } from '../../data/africgolfData';
import { getCoachPhoto } from '../../data/coachPhotos';
import { ClubEntry, CoachEntry } from '../../types';
import { SmartImage } from '../../components/ui/SmartImage';
import { VerifiedReviewsSection } from '../../components/reviews/VerifiedReviewsSection';
import { useLanguage } from '../../i18n';

interface V2CoachesViewProps {
  clubs: ClubEntry[];
  onOpenClub: (club: ClubEntry) => void;
  onCoachRequestSent?: () => void;
}

const REGIONS = [
  'Toutes',
  'Afrique de l’Ouest',
  'Afrique du Nord',
  'Afrique de l’Est',
  'Océan Indien',
  'Afrique Australe',
];
const SPECIALTIES = [
  'Toutes',
  'Débutants',
  'Petit jeu',
  'Stratégie',
  'Stages diaspora',
  'Long jeu & Fitting',
];
const FORMATS = ['Tous', 'Individuel', 'Collectif', 'Parcours accompagné', 'Stage 2–3 j'];

export function V2CoachesView({ clubs, onOpenClub, onCoachRequestSent }: V2CoachesViewProps) {
  const { lang } = useLanguage();
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('Toutes');
  const [specialty, setSpecialty] = useState('Toutes');
  const [format, setFormat] = useState('Tous');
  const [selected, setSelected] = useState<CoachEntry | null>(null);
  const [studentName, setStudentName] = useState('');
  const [contact, setContact] = useState('');
  const [slot, setSlot] = useState('Samedi matin');
  const [sentIds, setSentIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('africgolf_coach_requests_v1');
      if (!raw) return [];
      return (JSON.parse(raw) as { coachId: string }[]).map((r) => r.coachId);
    } catch {
      return [];
    }
  });
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    setConfirmed(false);
  }, [selected?.id]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COACHES.filter((c) => {
      if (region !== 'Toutes' && c.region !== region) return false;
      if (specialty !== 'Toutes' && !(c.specialtyTags || []).includes(specialty as never)) return false;
      if (format !== 'Tous' && !(c.formats || []).includes(format as never)) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.club.toLowerCase().includes(q) ||
        c.specialty.toLowerCase().includes(q)
      );
    });
  }, [query, region, specialty, format]);

  const handleBook = (e: FormEvent) => {
    e.preventDefault();
    if (!selected || !studentName.trim() || !contact.trim()) return;
    try {
      const raw = window.localStorage.getItem('africgolf_coach_requests_v1');
      const prev = raw ? (JSON.parse(raw) as unknown[]) : [];
      window.localStorage.setItem(
        'africgolf_coach_requests_v1',
        JSON.stringify([
          {
            id: `cr-${Date.now()}`,
            coachId: selected.id,
            coachName: selected.name,
            studentName: studentName.trim(),
            contact: contact.trim(),
            slot,
            createdAt: new Date().toLocaleDateString('fr-FR'),
          },
          ...prev,
        ])
      );
    } catch {
      // Ignore quota errors
    }
    setSentIds((p) => (p.includes(selected.id) ? p : [...p, selected.id]));
    onCoachRequestSent?.();
    setConfirmed(true);
    setStudentName('');
    setContact('');
  };

  const hostClub = selected?.clubId ? clubs.find((c) => c.id === selected.clubId) : undefined;

  return (
    <div className="bg-white pb-24 md:pb-20">
      <div className="mx-auto max-w-[980px] px-4 sm:px-6 pt-6 sm:pt-10">
        <section className="pb-6 border-b border-[#DCE5DD] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B33F0B]">
              {lang === 'en' ? 'Teaching Directory' : 'Cahier des enseignants'}
            </p>
            <h1 className="text-[32px] sm:text-[42px] font-extrabold text-[#092817] leading-tight mt-1">
              {lang === 'en' ? 'Coaches' : 'Les coachs'}
            </h1>
            <p className="text-[14px] text-[#37473E] mt-2 max-w-xl">
              {lang === 'en'
                ? 'Filter certified pros by region, specialty and format, then request a slot (+60 XP & Suivi pro badge).'
                : 'Sélectionne un pro certifié selon ta région, ton objectif ou ta langue et envoie une demande de créneau (+60 XP & badge Suivi pro).'}
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F6F3] border border-[#DCE5DD] px-3.5 py-2 text-[12px] font-semibold text-[#092817] shrink-0">
            <Award className="h-3.5 w-3.5 text-[#B33F0B]" aria-hidden="true" />
            <span>{filtered.length} {lang === 'en' ? 'pros available' : 'coachs certifiés'}</span>
          </div>
        </section>

        {/* Filtres façon Runweek */}
        <section className="my-6 rounded-2xl bg-[#F2F6F3] border border-[#DCE5DD] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="relative">
            <Search className="h-4 w-4 text-[#55665C] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'en' ? 'Name, club, specialty...' : 'Nom, club, spécialité...'}
              className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-white border border-[#DCE5DD] text-[13px]"
            />
          </div>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="min-h-[40px] px-3 rounded-xl bg-white border border-[#DCE5DD] text-[12.5px] font-semibold cursor-pointer"
          >
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r === 'Toutes' ? 'Toutes régions' : r}
              </option>
            ))}
          </select>
          <select
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            className="min-h-[40px] px-3 rounded-xl bg-white border border-[#DCE5DD] text-[12.5px] font-semibold cursor-pointer"
          >
            {SPECIALTIES.map((s) => (
              <option key={s} value={s}>
                {s === 'Toutes' ? 'Toutes spécialités' : s}
              </option>
            ))}
          </select>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="min-h-[40px] px-3 rounded-xl bg-white border border-[#DCE5DD] text-[12.5px] font-semibold cursor-pointer"
          >
            {FORMATS.map((f) => (
              <option key={f} value={f}>
                {f === 'Tous' ? 'Tous formats' : f}
              </option>
            ))}
          </select>
        </section>

        {/* Grille coachs avec vrais portraits éditoriaux */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((coach) => {
            const done = sentIds.includes(coach.id);
            const photo = getCoachPhoto(coach.id);
            return (
              <article
                key={coach.id}
                className="group rounded-[22px] bg-white border border-[#DCE5DD] hover:border-[#092817] overflow-hidden flex flex-col shadow-[0_2px_10px_-4px_rgba(9,40,23,0.06)] transition-colors"
              >
                <div className="relative aspect-[4/3] bg-[#E7EFE9] overflow-hidden">
                  <SmartImage
                    src={photo}
                    alt={`${coach.name}, coach de golf à ${coach.city}`}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#092817]/75 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute left-3.5 bottom-3 text-[10.5px] font-bold uppercase tracking-wider text-white">
                    {coach.certification}
                  </span>
                  <span className="absolute right-3 top-3 rounded-full bg-white/95 text-[#092817] text-[10.5px] font-bold px-2.5 py-1 shadow-sm">
                    {coach.country}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-medium text-[#55665C] flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#B33F0B] shrink-0" aria-hidden="true" />
                      <span className="truncate">{coach.city} · {coach.club}</span>
                    </p>
                    <h2 className="text-[20px] font-extrabold text-[#092817] mt-1">{coach.name}</h2>
                    <p className="text-[12.5px] text-[#37473E] leading-relaxed mt-2 line-clamp-3">
                      {coach.bio}
                    </p>
                    <dl className="mt-4 pt-3 border-t border-[#E6ECE7] space-y-1.5 text-[12px]">
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#55665C]">Spécialité</dt>
                        <dd className="font-semibold text-[#092817] text-right">{coach.specialty}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#55665C]">Langues</dt>
                        <dd className="v2-mono text-[#092817]">{coach.languages}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#55665C]">Tarif indicatif</dt>
                        <dd className="v2-mono font-bold text-[#092817]">{coach.sessionRate}</dd>
                      </div>
                    </dl>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelected(coach)}
                    className={`w-full min-h-[40px] px-4 rounded-full text-[12.5px] font-semibold cursor-pointer transition-colors inline-flex items-center justify-center gap-1.5 ${
                      done
                        ? 'bg-[#E5EFE8] text-[#165335] border border-[#165335]'
                        : 'bg-[#B33F0B] hover:bg-[#923107] text-white'
                    }`}
                  >
                    {done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>
                      {done
                        ? lang === 'en' ? 'Request saved' : 'Demande enregistrée'
                        : lang === 'en' ? 'Book a session (+60 XP)' : 'Réserver un créneau (+60 XP)'}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Modale réservation avec photo */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-[#DCE5DD] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-44 bg-[#092817]">
              <SmartImage
                src={getCoachPhoto(selected.id)}
                alt={selected.name}
                containerClassName="w-full h-full"
                className="w-full h-full object-cover object-top"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#092817]/90 via-[#092817]/35 to-transparent"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="absolute top-3.5 right-3.5 h-8 w-8 rounded-full bg-white/95 flex items-center justify-center cursor-pointer text-[#092817]"
                aria-label="Fermer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="absolute left-5 bottom-4 right-5 text-white">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#F08A5B]">
                  {selected.certification}
                </p>
                <h2 className="text-[22px] font-extrabold">{selected.name}</h2>
                <p className="text-[12.5px] text-[#DCE6DF]">
                  {selected.club} · {selected.city}, {selected.country}
                </p>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {hostClub && (
                <button
                  type="button"
                  onClick={() => {
                    setSelected(null);
                    onOpenClub(hostClub);
                  }}
                  className="text-[12.5px] font-semibold text-[#165335] hover:underline cursor-pointer"
                >
                  {lang === 'en'
                    ? `View host club (${hostClub.name}) →`
                    : `Voir le club hôte (${hostClub.name}) →`}
                </button>
              )}

              {confirmed ? (
                <div className="p-4 rounded-2xl bg-[#E5EFE8] border border-[#165335] text-[13.5px] font-semibold text-[#092817]">
                  {lang === 'en'
                    ? 'Request saved locally (+60 XP). The coach will confirm the slot directly.'
                    : 'Demande enregistrée localement (+60 XP). Le coach confirmera le créneau directement.'}
                </div>
              ) : (
                <form onSubmit={handleBook} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Prénom et nom*"
                    className="w-full min-h-[42px] px-3.5 bg-white border border-[#DCE5DD] rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="WhatsApp ou e-mail*"
                    className="w-full min-h-[42px] px-3.5 bg-white border border-[#DCE5DD] rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    value={slot}
                    onChange={(e) => setSlot(e.target.value)}
                    placeholder="Créneau souhaité"
                    className="w-full min-h-[42px] px-3.5 bg-white border border-[#DCE5DD] rounded-xl text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full min-h-[44px] rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-semibold cursor-pointer transition-colors"
                  >
                    {lang === 'en' ? 'Send request (+60 XP)' : 'Envoyer la demande (+60 XP)'}
                  </button>
                </form>
              )}

              <div className="pt-2">
                <VerifiedReviewsSection targetId={selected.id} targetName={selected.name} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
