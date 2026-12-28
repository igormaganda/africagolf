import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  Check,
  Clock,
  Globe,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import { COACHES } from '../../data/africgolfData';
import { ClubEntry, CoachEntry } from '../../types';
import { SmartImage } from '../ui/SmartImage';
import { useLanguage } from '../../i18n';

interface CoachesViewProps {
  clubs: ClubEntry[];
  onOpenClub: (club: ClubEntry) => void;
}

interface CoachRequestRecord {
  id: string;
  coachId: string;
  coachName: string;
  studentName: string;
  contact: string;
  format: string;
  slot: string;
  goal: string;
  createdAt: string;
}

const STORAGE_COACH_REQS = 'africgolf_coach_requests_v1';

const REGIONS = [
  'Toutes',
  'Afrique de l’Ouest',
  'Afrique du Nord',
  'Afrique de l’Est',
  'Océan Indien',
  'Afrique Australe',
] as const;

const SPECIALTIES = [
  'Toutes',
  'Débutants',
  'Petit jeu',
  'Stratégie',
  'Stages diaspora',
  'Long jeu & Fitting',
] as const;

const FORMATS = [
  'Tous',
  'Individuel',
  'Collectif',
  'Parcours accompagné',
  'Stage 2–3 j',
] as const;

const LANGUAGES = ['Toutes', 'FR', 'EN', 'Arabe', 'Wolof'] as const;

type CoachSort = 'recommended' | 'experience' | 'priceAsc' | 'students';

export function CoachesView({ clubs, onOpenClub }: CoachesViewProps) {
  const { lang } = useLanguage();
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<string>('Toutes');
  const [specialty, setSpecialty] = useState<string>('Toutes');
  const [format, setFormat] = useState<string>('Tous');
  const [language, setLanguage] = useState<string>('Toutes');
  const [maxPrice, setMaxPrice] = useState<'all' | '45' | '52'>('all');
  const [sortBy, setSortBy] = useState<CoachSort>('recommended');

  const [selectedCoach, setSelectedCoach] = useState<CoachEntry | null>(null);
  const [requests, setRequests] = useState<CoachRequestRecord[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_COACH_REQS);
      return raw ? (JSON.parse(raw) as CoachRequestRecord[]) : [];
    } catch {
      return [];
    }
  });

  // Form state inside modal
  const [studentName, setStudentName] = useState('');
  const [contact, setContact] = useState('');
  const [reqFormat, setReqFormat] = useState('Individuel');
  const [reqSlot, setReqSlot] = useState('Samedi matin');
  const [reqGoal, setReqGoal] = useState('');
  const [formError, setFormError] = useState('');
  const [justSubmittedId, setJustSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_COACH_REQS, JSON.stringify(requests));
    } catch {
      // Ignore quota errors
    }
  }, [requests]);

  const filteredCoaches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = COACHES.filter((coach) => {
      if (region !== 'Toutes' && coach.region !== region) return false;
      if (specialty !== 'Toutes' && !(coach.specialtyTags || []).includes(specialty as never)) {
        return false;
      }
      if (format !== 'Tous' && !(coach.formats || []).includes(format as never)) return false;
      if (language !== 'Toutes' && !coach.languages.toLowerCase().includes(language.toLowerCase())) {
        return false;
      }
      if (maxPrice !== 'all' && (coach.priceEurApprox || 999) > Number(maxPrice)) return false;
      if (!q) return true;
      return (
        coach.name.toLowerCase().includes(q) ||
        coach.city.toLowerCase().includes(q) ||
        coach.country.toLowerCase().includes(q) ||
        coach.club.toLowerCase().includes(q) ||
        coach.specialty.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'experience') return (b.experienceYears || 0) - (a.experienceYears || 0);
      if (sortBy === 'priceAsc') return (a.priceEurApprox || 999) - (b.priceEurApprox || 999);
      if (sortBy === 'students') return b.studentCount - a.studentCount;
      return Number(b.verified) - Number(a.verified) || (b.experienceYears || 0) - (a.experienceYears || 0);
    });
  }, [query, region, specialty, format, language, maxPrice, sortBy]);

  const activeFilterCount =
    (query.trim() ? 1 : 0) +
    (region !== 'Toutes' ? 1 : 0) +
    (specialty !== 'Toutes' ? 1 : 0) +
    (format !== 'Tous' ? 1 : 0) +
    (language !== 'Toutes' ? 1 : 0) +
    (maxPrice !== 'all' ? 1 : 0);

  const resetFilters = () => {
    setQuery('');
    setRegion('Toutes');
    setSpecialty('Toutes');
    setFormat('Tous');
    setLanguage('Toutes');
    setMaxPrice('all');
    setSortBy('recommended');
  };

  const openCoachModal = (coach: CoachEntry) => {
    setSelectedCoach(coach);
    setReqFormat(coach.formats?.[0] || 'Individuel');
    setFormError('');
    setJustSubmittedId(null);
  };

  const handleSubmitRequest = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedCoach) return;
    if (!studentName.trim() || !contact.trim()) {
      setFormError(
        lang === 'en'
          ? 'Please enter your name and phone or email.'
          : 'Veuillez indiquer votre nom et votre WhatsApp ou e-mail.'
      );
      return;
    }
    setFormError('');
    const newReq: CoachRequestRecord = {
      id: `cr-${Date.now()}`,
      coachId: selectedCoach.id,
      coachName: selectedCoach.name,
      studentName: studentName.trim(),
      contact: contact.trim(),
      format: reqFormat,
      slot: reqSlot,
      goal: reqGoal.trim(),
      createdAt: new Date().toLocaleDateString('fr-FR'),
    };
    setRequests((prev) => [newReq, ...prev]);
    setJustSubmittedId(selectedCoach.id);
    setStudentName('');
    setContact('');
    setReqGoal('');
  };

  const linkedClubForSelected = selectedCoach?.clubId
    ? clubs.find((c) => c.id === selectedCoach.clubId)
    : undefined;

  return (
    <div className="bg-[#E7EEE6] pb-24 md:pb-20">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Hero Les coachs */}
        <section className="rounded-[28px] bg-gradient-to-br from-[#092817] via-[#12472C] to-[#165335] text-white p-6 sm:p-9 mb-6 shadow-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold text-[#F5C5A3] uppercase tracking-wider mb-2">
                {lang === 'en' ? 'Verified Teaching Pros' : 'Enseignants & pros certifiés'}
              </p>
              <h1 className="text-3xl sm:text-[42px] font-extrabold leading-[1.08]">
                {lang === 'en'
                  ? 'Find the right golf coach for your game'
                  : 'Les coachs pour progresser à votre rythme'}
              </h1>
              <p className="text-sm sm:text-base text-[#E7F1EA] leading-relaxed mt-3">
                {lang === 'en'
                  ? 'Filter by region, specialty, format, language or session rate. Send a lesson or 2–3 day clinic request directly.'
                  : 'Filtrez par région, spécialité, format de cours, langue parlée ou tarif indicatif et envoyez une demande de créneau en quelques secondes.'}
              </p>
            </div>

            <div className="rounded-2xl bg-white/12 border border-white/20 px-5 py-4 shrink-0">
              <p className="text-2xl sm:text-3xl font-extrabold tabular-nums leading-none">
                {COACHES.length}
              </p>
              <p className="text-xs font-semibold text-[#DCEBE1] mt-1">
                {lang === 'en' ? 'verified pros · 6 countries' : 'coachs vérifiés · 6 pays'}
              </p>
              {requests.length > 0 && (
                <p className="text-[11px] font-bold text-[#F5C5A3] mt-2">
                  {requests.length}{' '}
                  {lang === 'en'
                    ? requests.length > 1
                      ? 'requests saved'
                      : 'request saved'
                    : requests.length > 1
                    ? 'demandes envoyées'
                    : 'demande envoyée'}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Barre de filtres multi-critères */}
        <section className="bento-card rounded-3xl p-4 sm:p-6 mb-6 space-y-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <label htmlFor="coaches-search" className="sr-only">
                {lang === 'en' ? 'Search a coach' : 'Rechercher un coach'}
              </label>
              <Search
                className="h-4 w-4 text-[#37473E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="coaches-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === 'en'
                    ? 'Coach name, club, city, specialty...'
                    : 'Nom du coach, club, ville ou spécialité...'
                }
                className="w-full min-h-[44px] pl-11 pr-4 rounded-full bg-[#F4F7F3] border border-[#B8C7BC] text-sm text-[#0F1F16] placeholder:text-[#4B5B51]"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                aria-label={lang === 'en' ? 'Region' : 'Région'}
                className="min-h-[44px] px-3.5 rounded-full bg-[#F4F7F3] border border-[#B8C7BC] text-xs sm:text-sm font-semibold text-[#092817] cursor-pointer"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r === 'Toutes' ? (lang === 'en' ? 'All regions' : 'Toutes régions') : r}
                  </option>
                ))}
              </select>

              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                aria-label={lang === 'en' ? 'Format' : 'Format'}
                className="min-h-[44px] px-3.5 rounded-full bg-[#F4F7F3] border border-[#B8C7BC] text-xs sm:text-sm font-semibold text-[#092817] cursor-pointer"
              >
                {FORMATS.map((f) => (
                  <option key={f} value={f}>
                    {f === 'Tous' ? (lang === 'en' ? 'All formats' : 'Tous formats') : f}
                  </option>
                ))}
              </select>

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label={lang === 'en' ? 'Language' : 'Langue'}
                className="min-h-[44px] px-3.5 rounded-full bg-[#F4F7F3] border border-[#B8C7BC] text-xs sm:text-sm font-semibold text-[#092817] cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l === 'Toutes' ? (lang === 'en' ? 'All languages' : 'Toutes langues') : l}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as CoachSort)}
                aria-label={lang === 'en' ? 'Sort' : 'Trier'}
                className="min-h-[44px] px-3.5 rounded-full bg-[#F4F7F3] border border-[#B8C7BC] text-xs sm:text-sm font-semibold text-[#092817] cursor-pointer"
              >
                <option value="recommended">{lang === 'en' ? 'Recommended' : 'Recommandés'}</option>
                <option value="experience">{lang === 'en' ? 'Experience' : 'Expérience'}</option>
                <option value="priceAsc">{lang === 'en' ? 'Lowest rate' : 'Tarif croissant'}</option>
                <option value="students">{lang === 'en' ? 'Most active' : 'Élèves suivis'}</option>
              </select>
            </div>
          </div>

          {/* Pills spécialité + budget */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="-mx-2 px-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#092817] shrink-0 mr-1">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#165335]" aria-hidden="true" />
              </span>
              {SPECIALTIES.map((sp) => {
                const active = specialty === sp;
                return (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setSpecialty(sp)}
                    className={`min-h-[34px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#092817] border-[#092817] text-white'
                        : 'bg-white border-[#B8C7BC] text-[#092817] hover:bg-[#DCEBE1]'
                    }`}
                  >
                    {sp === 'Toutes' ? (lang === 'en' ? 'All specialties' : 'Toutes spécialités') : sp}
                  </button>
                );
              })}

              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value as 'all' | '45' | '52')}
                aria-label={lang === 'en' ? 'Max price' : 'Budget max'}
                className="min-h-[34px] px-3 rounded-full bg-white border border-[#B8C7BC] text-xs font-bold text-[#092817] shrink-0 cursor-pointer"
              >
                <option value="all">{lang === 'en' ? 'Any rate' : 'Tous tarifs'}</option>
                <option value="45">≤ 45 € / h</option>
                <option value="52">≤ 52 € / h</option>
              </select>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[34px] px-3 rounded-full text-xs font-bold text-[#923107] hover:bg-[#F9E3DE] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Reset' : 'Réinitialiser'}</span>
                </button>
              )}
            </div>

            <p className="text-xs font-bold text-[#37473E] tabular-nums shrink-0">
              {filteredCoaches.length}{' '}
              {lang === 'en'
                ? filteredCoaches.length > 1
                  ? 'coaches'
                  : 'coach'
                : filteredCoaches.length > 1
                ? 'coachs'
                : 'coach'}
            </p>
          </div>
        </section>

        {/* Grille coachs */}
        {filteredCoaches.length === 0 ? (
          <div className="bento-card rounded-3xl p-12 text-center">
            <p className="text-lg font-extrabold text-[#092817]">
              {lang === 'en'
                ? 'No coaches match your selected filters.'
                : 'Aucun coach ne correspond à vos filtres actuels.'}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 min-h-[42px] px-5 rounded-full bg-[#092817] text-white text-sm font-bold cursor-pointer"
            >
              {lang === 'en' ? 'Reset filters' : 'Réinitialiser les filtres'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCoaches.map((coach) => {
              const hasSent = requests.some((r) => r.coachId === coach.id);
              return (
                <article
                  key={coach.id}
                  className="bento-card rounded-3xl overflow-hidden flex flex-col h-full hover:border-[#165335] transition-colors"
                >
                  <div className="relative h-40">
                    <SmartImage
                      src={coach.image}
                      alt={coach.club}
                      containerClassName="h-full w-full"
                      fallbackTitle={coach.club}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#092817]/80 via-[#092817]/20 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-12 w-12 rounded-2xl bg-white text-[#092817] font-extrabold text-sm flex items-center justify-center shrink-0 shadow-md">
                          {coach.name
                            .split(' ')
                            .map((p) => p[0])
                            .join('')}
                        </div>
                        <div className="min-w-0">
                          <h2 className="text-lg font-extrabold leading-tight truncate">
                            {coach.name}
                          </h2>
                          <p className="text-xs text-[#E7F1EA] flex items-center gap-1 truncate">
                            <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>
                              {coach.city}, {coach.country}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                    {coach.verified && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#092817] text-white text-[11px] font-bold inline-flex items-center gap-1">
                        <ShieldCheck className="h-3 w-3 text-[#7FD0A2]" aria-hidden="true" />
                        <span>{lang === 'en' ? 'Verified' : 'Vérifié'}</span>
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs font-bold text-[#165335]">{coach.certification}</p>
                    <p className="text-xs font-semibold text-[#37473E] mt-0.5">{coach.club}</p>

                    <p className="text-sm text-[#0F1F16] leading-relaxed mt-3 line-clamp-3">
                      {coach.bio}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(coach.specialtyTags || []).map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-full bg-[#F4F7F3] border border-[#C6D3C9] text-[11px] font-bold text-[#092817]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <dl className="mt-4 pt-3 border-t border-[#D4E0D7] space-y-1.5 text-xs">
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#37473E] inline-flex items-center gap-1">
                          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                          {lang === 'en' ? 'Languages' : 'Langues'}
                        </dt>
                        <dd className="font-bold text-[#092817]">{coach.languages}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#37473E] inline-flex items-center gap-1">
                          <Award className="h-3.5 w-3.5" aria-hidden="true" />
                          {lang === 'en' ? 'Experience' : 'Expérience'}
                        </dt>
                        <dd className="font-bold text-[#092817] tabular-nums">
                          {coach.experienceYears || 10} ans · {coach.studentCount} élèves
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#37473E] inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {lang === 'en' ? 'Rate' : 'Tarif'}
                        </dt>
                        <dd className="font-extrabold text-[#6A3F03] tabular-nums">
                          {coach.sessionRate}
                        </dd>
                      </div>
                    </dl>

                    <button
                      type="button"
                      onClick={() => openCoachModal(coach)}
                      className={`mt-5 w-full min-h-[44px] rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                        hasSent
                          ? 'bg-[#DCEBE1] text-[#092817] border border-[#165335]'
                          : 'bg-[#B33F0B] hover:bg-[#923107] text-white'
                      }`}
                    >
                      {hasSent ? (
                        <>
                          <Check className="h-4 w-4 text-[#165335]" aria-hidden="true" />
                          <span>
                            {lang === 'en' ? 'View profile / New request' : 'Profil & nouvelle demande'}
                          </span>
                        </>
                      ) : (
                        <span>{lang === 'en' ? 'Profile & book slot' : 'Voir le profil & réserver'}</span>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Modale profil détaillé coach & demande de créneau */}
      {selectedCoach && (
        <div
          className="fixed inset-0 z-50 bg-[#092817]/65 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedCoach(null)}
        >
          <div
            className="w-full sm:max-w-xl max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#BCCAC0]">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-14 w-14 rounded-2xl bg-[#092817] text-white font-extrabold text-base flex items-center justify-center shrink-0">
                  {selectedCoach.name
                    .split(' ')
                    .map((p) => p[0])
                    .join('')}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#165335]">{selectedCoach.certification}</p>
                  <h2 className="text-xl font-extrabold text-[#092817] leading-tight">
                    {selectedCoach.name}
                  </h2>
                  <p className="text-xs text-[#37473E] truncate">
                    {selectedCoach.club} · {selectedCoach.city}, {selectedCoach.country}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCoach(null)}
                aria-label="Fermer"
                className="min-h-[40px] min-w-[40px] rounded-full hover:bg-[#E7EEE6] flex items-center justify-center text-[#092817] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <p className="text-sm text-[#2F3E35] leading-relaxed">{selectedCoach.bio}</p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-xl bg-[#F4F7F3] border border-[#C6D3C9] p-3">
                  <p className="text-[#37473E] inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#165335]" aria-hidden="true" />
                    {lang === 'en' ? 'Availability' : 'Horaires'}
                  </p>
                  <p className="font-bold text-[#092817] mt-1">
                    {selectedCoach.availabilityLabel || 'Sur rendez-vous'}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F4F7F3] border border-[#C6D3C9] p-3">
                  <p className="text-[#37473E] inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-[#165335]" aria-hidden="true" />
                    {lang === 'en' ? 'Active players' : 'Élèves suivis'}
                  </p>
                  <p className="font-bold text-[#092817] mt-1 tabular-nums">
                    {selectedCoach.studentCount} golfeurs
                  </p>
                </div>
                <div className="rounded-xl bg-[#F4F7F3] border border-[#C6D3C9] p-3 col-span-2 sm:col-span-1">
                  <p className="text-[#37473E]">{lang === 'en' ? 'Indicative rate' : 'Tarif'}</p>
                  <p className="font-extrabold text-[#6A3F03] mt-1 tabular-nums">
                    {selectedCoach.sessionRate}
                  </p>
                </div>
              </div>

              {linkedClubForSelected && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCoach(null);
                    onOpenClub(linkedClubForSelected);
                  }}
                  className="text-xs font-extrabold text-[#165335] hover:text-[#092817] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>
                    {lang === 'en' ? 'View host club:' : 'Voir le club hôte :'} {linkedClubForSelected.name}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}

              {justSubmittedId === selectedCoach.id ? (
                <div className="rounded-2xl bg-[#DCEBE1] border border-[#165335] p-5 flex items-start gap-3">
                  <Check className="h-5 w-5 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-extrabold text-[#092817]">
                      {lang === 'en' ? 'Lesson request saved!' : 'Demande de créneau enregistrée !'}
                    </p>
                    <p className="text-xs text-[#2F3E35] mt-1">
                      {lang === 'en'
                        ? 'Your request is saved locally in this preview. Confirm directly with the coach or club desk.'
                        : 'Votre demande est enregistrée localement (aperçu). Le créneau sera confirmé directement par le coach.'}
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitRequest} className="pt-3 border-t border-[#D4E0D7] space-y-3" noValidate>
                  <h3 className="text-sm font-extrabold text-[#092817]">
                    {lang === 'en' ? 'Request a lesson slot' : 'Demander un créneau'}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder={lang === 'en' ? 'Full name *' : 'Prénom et nom *'}
                      className="min-h-[42px] px-3.5 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-sm text-[#0F1F16] placeholder:text-[#4B5B51]"
                    />
                    <input
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder={lang === 'en' ? 'WhatsApp or email *' : 'WhatsApp ou e-mail *'}
                      className="min-h-[42px] px-3.5 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-sm text-[#0F1F16] placeholder:text-[#4B5B51]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={reqFormat}
                      onChange={(e) => setReqFormat(e.target.value)}
                      className="min-h-[42px] px-3.5 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-sm font-semibold text-[#092817]"
                    >
                      {(selectedCoach.formats || ['Individuel', 'Collectif']).map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={reqSlot}
                      onChange={(e) => setReqSlot(e.target.value)}
                      placeholder={lang === 'en' ? 'Preferred slot' : 'Créneau souhaité'}
                      className="min-h-[42px] px-3.5 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-sm text-[#0F1F16]"
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={reqGoal}
                    onChange={(e) => setReqGoal(e.target.value)}
                    placeholder={
                      lang === 'en'
                        ? 'Your level and main goal (optional)...'
                        : 'Votre niveau et objectif (ex. régularité fer 7, approches...)'
                    }
                    className="w-full p-3.5 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-sm text-[#0F1F16] placeholder:text-[#4B5B51]"
                  />

                  {formError && (
                    <p className="text-xs font-bold text-[#992D1E]" role="alert">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full min-h-[46px] rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-bold cursor-pointer transition-colors"
                  >
                    {lang === 'en' ? 'Send request (preview)' : 'Envoyer la demande (aperçu)'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
