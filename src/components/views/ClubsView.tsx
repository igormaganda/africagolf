import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Image as ImageIcon,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { AppView, ClubEntry } from '../../types';
import { SmartImage } from '../ui/SmartImage';
import { useLanguage } from '../../i18n';

interface ClubsViewProps {
  clubs: ClubEntry[];
  onOpenClub: (club: ClubEntry) => void;
  onNavigate: (view: AppView) => void;
}

const REGIONS = [
  'Toutes',
  'Afrique de l’Ouest',
  'Afrique du Nord',
  'Afrique de l’Est',
  'Océan Indien',
  'Afrique Australe',
] as const;

type ClubSort = 'featured' | 'name' | 'holes' | 'length';

export function ClubsView({ clubs, onOpenClub, onNavigate }: ClubsViewProps) {
  const { lang } = useLanguage();
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<string>('Toutes');
  const [country, setCountry] = useState<string>('Tous');
  const [holesFilter, setHolesFilter] = useState<'all' | '18' | '9'>('all');
  const [onlyServices, setOnlyServices] = useState(false);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [sortBy, setSortBy] = useState<ClubSort>('featured');

  const clubOnly = useMemo(() => clubs.filter((c) => c.type === 'Club'), [clubs]);

  const countries = useMemo(() => {
    const pool = region === 'Toutes' ? clubOnly : clubOnly.filter((c) => c.region === region);
    return Array.from(new Set(pool.map((c) => c.country))).sort((a, b) => a.localeCompare(b));
  }, [clubOnly, region]);

  const filteredClubs = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = clubOnly.filter((club) => {
      if (region !== 'Toutes' && club.region !== region) return false;
      if (country !== 'Tous' && club.country !== country) return false;
      if (holesFilter === '18' && club.specs.holes < 18) return false;
      if (holesFilter === '9' && club.specs.holes !== 9) return false;
      if (onlyServices && (!club.services || club.services.length === 0)) return false;
      if (onlyVerified && !club.verified) return false;
      if (!q) return true;
      return (
        club.name.toLowerCase().includes(q) ||
        club.city.toLowerCase().includes(q) ||
        club.country.toLowerCase().includes(q) ||
        club.region.toLowerCase().includes(q) ||
        club.specs.architect.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'holes') return b.specs.holes - a.specs.holes;
      if (sortBy === 'length') return b.specs.lengthMeters - a.specs.lengthMeters;
      return Number(Boolean(b.premium || b.isNewSubmission)) - Number(Boolean(a.premium || a.isNewSubmission));
    });
  }, [clubOnly, query, region, country, holesFilter, onlyServices, onlyVerified, sortBy]);

  const activeFilterCount =
    (query.trim() ? 1 : 0) +
    (region !== 'Toutes' ? 1 : 0) +
    (country !== 'Tous' ? 1 : 0) +
    (holesFilter !== 'all' ? 1 : 0) +
    (onlyServices ? 1 : 0) +
    (onlyVerified ? 1 : 0);

  const resetFilters = () => {
    setQuery('');
    setRegion('Toutes');
    setCountry('Tous');
    setHolesFilter('all');
    setOnlyServices(false);
    setOnlyVerified(false);
    setSortBy('featured');
  };

  return (
    <div className="bg-[#E7EEE6] pb-24 md:pb-20">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Hero Les clubs */}
        <section className="rounded-[28px] bg-gradient-to-br from-[#092817] via-[#12472C] to-[#165335] text-white p-6 sm:p-9 mb-6 shadow-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold text-[#F5C5A3] uppercase tracking-wider mb-2">
                {lang === 'en' ? 'Courses & Golf Clubs' : 'Parcours & clubs du continent'}
              </p>
              <h1 className="text-3xl sm:text-[42px] font-extrabold leading-[1.08]">
                {lang === 'en'
                  ? 'Explore Africa’s golf clubs'
                  : 'Les clubs & parcours à découvrir'}
              </h1>
              <p className="text-sm sm:text-base text-[#E7F1EA] leading-relaxed mt-3">
                {lang === 'en'
                  ? 'Compare 9- and 18-hole layouts, green fees, course specs, galleries and bookable club services across every region.'
                  : 'Filtrez par région, pays, nombre de trous ou services réservables. Consultez les fiches complètes avec photos, vidéos, tarifs et trous signature.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('ajouter-golf')}
              className="min-h-[46px] px-5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0 self-start lg:self-auto"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{lang === 'en' ? 'List my club' : 'Référencer mon club'}</span>
            </button>
          </div>
        </section>

        {/* Barre de filtres multi-critères */}
        <section className="bento-card rounded-3xl p-4 sm:p-6 mb-6 space-y-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <label htmlFor="clubs-search" className="sr-only">
                {lang === 'en' ? 'Search a club' : 'Rechercher un club'}
              </label>
              <Search
                className="h-4 w-4 text-[#37473E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="clubs-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === 'en'
                    ? 'Club name, city, country or architect...'
                    : 'Nom du club, ville, pays ou architecte...'
                }
                className="w-full min-h-[44px] pl-11 pr-4 rounded-full bg-[#F4F7F3] border border-[#B8C7BC] text-sm text-[#0F1F16] placeholder:text-[#4B5B51]"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <select
                value={region}
                onChange={(e) => {
                  setRegion(e.target.value);
                  setCountry('Tous');
                }}
                aria-label={lang === 'en' ? 'Filter by region' : 'Filtrer par région'}
                className="min-h-[44px] px-3.5 rounded-full bg-[#F4F7F3] border border-[#B8C7BC] text-xs sm:text-sm font-semibold text-[#092817] cursor-pointer"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r === 'Toutes' ? (lang === 'en' ? 'All regions' : 'Toutes régions') : r}
                  </option>
                ))}
              </select>

              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                aria-label={lang === 'en' ? 'Filter by country' : 'Filtrer par pays'}
                className="min-h-[44px] px-3.5 rounded-full bg-[#F4F7F3] border border-[#B8C7BC] text-xs sm:text-sm font-semibold text-[#092817] cursor-pointer"
              >
                <option value="Tous">{lang === 'en' ? 'All countries' : 'Tous pays'}</option>
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={holesFilter}
                onChange={(e) => setHolesFilter(e.target.value as 'all' | '18' | '9')}
                aria-label={lang === 'en' ? 'Number of holes' : 'Nombre de trous'}
                className="min-h-[44px] px-3.5 rounded-full bg-[#F4F7F3] border border-[#B8C7BC] text-xs sm:text-sm font-semibold text-[#092817] cursor-pointer"
              >
                <option value="all">{lang === 'en' ? 'All layouts' : 'Tous parcours'}</option>
                <option value="18">{lang === 'en' ? '18+ holes' : '18 trous et +'}</option>
                <option value="9">{lang === 'en' ? '9 holes' : '9 trous'}</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as ClubSort)}
                aria-label={lang === 'en' ? 'Sort clubs' : 'Trier les clubs'}
                className="min-h-[44px] px-3.5 rounded-full bg-[#F4F7F3] border border-[#B8C7BC] text-xs sm:text-sm font-semibold text-[#092817] cursor-pointer"
              >
                <option value="featured">{lang === 'en' ? 'Featured' : 'Mis en avant'}</option>
                <option value="name">{lang === 'en' ? 'Name A–Z' : 'Nom A–Z'}</option>
                <option value="holes">{lang === 'en' ? 'Most holes' : 'Nombre de trous'}</option>
                <option value="length">{lang === 'en' ? 'Longest course' : 'Longueur'}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#092817] mr-1">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#165335]" aria-hidden="true" />
                {lang === 'en' ? 'Quick filters:' : 'Filtres rapides :'}
              </span>

              <button
                type="button"
                onClick={() => setOnlyServices((v) => !v)}
                className={`min-h-[34px] px-3.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  onlyServices
                    ? 'bg-[#092817] border-[#092817] text-white'
                    : 'bg-white border-[#B8C7BC] text-[#092817] hover:bg-[#DCEBE1]'
                }`}
              >
                {onlyServices
                  ? lang === 'en'
                    ? '✓ Bookable services'
                    : '✓ Services réservables'
                  : lang === 'en'
                  ? 'Bookable services'
                  : 'Services réservables'}
              </button>

              <button
                type="button"
                onClick={() => setOnlyVerified((v) => !v)}
                className={`min-h-[34px] px-3.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  onlyVerified
                    ? 'bg-[#092817] border-[#092817] text-white'
                    : 'bg-white border-[#B8C7BC] text-[#092817] hover:bg-[#DCEBE1]'
                }`}
              >
                {onlyVerified
                  ? lang === 'en'
                    ? '✓ Verified clubs'
                    : '✓ Clubs vérifiés'
                  : lang === 'en'
                  ? 'Verified only'
                  : 'Vérifiés uniquement'}
              </button>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[34px] px-3 rounded-full text-xs font-bold text-[#923107] hover:bg-[#F9E3DE] inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Reset' : 'Réinitialiser'}</span>
                </button>
              )}
            </div>

            <p className="text-xs font-bold text-[#37473E] tabular-nums">
              {filteredClubs.length}{' '}
              {lang === 'en'
                ? filteredClubs.length > 1
                  ? 'clubs found'
                  : 'club found'
                : filteredClubs.length > 1
                ? 'clubs trouvés'
                : 'club trouvé'}
            </p>
          </div>
        </section>

        {/* Grille des clubs */}
        {filteredClubs.length === 0 ? (
          <div className="bento-card rounded-3xl p-12 text-center">
            <p className="text-lg font-extrabold text-[#092817]">
              {lang === 'en'
                ? 'No golf clubs match your filters.'
                : 'Aucun club ne correspond à vos critères.'}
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
            {filteredClubs.map((club) => {
              const mediaCount = club.gallery?.length || 1;
              const serviceCount = club.services?.length || 0;
              return (
                <article
                  key={club.id}
                  className="bento-card rounded-3xl overflow-hidden flex flex-col h-full group hover:border-[#165335] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onOpenClub(club)}
                    className="relative block text-left w-full cursor-pointer"
                  >
                    <SmartImage
                      src={club.image}
                      alt={club.imageAlt}
                      containerClassName="aspect-[4/3] w-full"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      fallbackTitle={club.name}
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#092817]/90 text-white text-[11px] font-bold">
                      {club.region}
                    </span>
                    {club.premium && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#B33F0B] text-white text-[11px] font-bold">
                        {lang === 'en' ? 'Partner' : 'Partenaire'}
                      </span>
                    )}
                  </button>

                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs font-semibold text-[#37473E] flex flex-wrap items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#165335] shrink-0" aria-hidden="true" />
                      <span>
                        {club.city}, {club.country}
                      </span>
                      {club.verified && (
                        <span className="inline-flex items-center gap-0.5 text-[#165335] font-bold">
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          {lang === 'en' ? 'Verified' : 'Vérifié'}
                        </span>
                      )}
                    </p>

                    <h2 className="text-lg font-extrabold text-[#092817] mt-1.5 leading-snug">
                      <button
                        type="button"
                        onClick={() => onOpenClub(club)}
                        className="text-left hover:text-[#165335] transition-colors cursor-pointer"
                      >
                        {club.name}
                      </button>
                    </h2>

                    <p className="text-xs sm:text-sm text-[#37473E] leading-relaxed mt-2 line-clamp-2">
                      {club.tagline}
                    </p>

                    <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl bg-[#F4F7F3] border border-[#D4E0D7] py-2 px-1">
                        <p className="text-[10px] font-bold uppercase text-[#37473E]">
                          {lang === 'en' ? 'Holes' : 'Trous'}
                        </p>
                        <p className="text-sm font-extrabold text-[#092817] tabular-nums">
                          {club.specs.holes}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F4F7F3] border border-[#D4E0D7] py-2 px-1">
                        <p className="text-[10px] font-bold uppercase text-[#37473E]">Par</p>
                        <p className="text-sm font-extrabold text-[#092817] tabular-nums">
                          {club.specs.par}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F4F7F3] border border-[#D4E0D7] py-2 px-1">
                        <p className="text-[10px] font-bold uppercase text-[#37473E]">
                          {lang === 'en' ? 'Length' : 'Long.'}
                        </p>
                        <p className="text-sm font-extrabold text-[#092817] tabular-nums">
                          {club.specs.lengthMeters > 0 ? `${club.specs.lengthMeters} m` : '—'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 text-[11px] font-semibold text-[#37473E] flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <ImageIcon className="h-3.5 w-3.5 text-[#165335]" aria-hidden="true" />
                        {mediaCount} média{mediaCount > 1 ? 's' : ''}
                      </span>
                      {serviceCount > 0 && (
                        <span className="text-[#165335] font-bold">
                          · {serviceCount} service{serviceCount > 1 ? 's' : ''} réservable{serviceCount > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>

                    <div className="mt-auto pt-4 border-t border-[#D4E0D7] flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#6A3F03] truncate">
                        {club.specs.greenFeeVisitor}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenClub(club)}
                        className="min-h-[38px] px-4 rounded-full bg-[#092817] hover:bg-[#165335] text-white font-bold whitespace-nowrap cursor-pointer transition-colors"
                      >
                        {lang === 'en' ? 'View club' : 'Voir la fiche'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Passerelle vers Les coachs & Ajouter un club */}
        <section className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-3xl bg-white border border-[#BCCAC0] p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#165335] flex items-center gap-1.5">
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>{lang === 'en' ? 'Need coaching?' : 'Envie de progresser ?'}</span>
              </p>
              <h2 className="text-xl font-extrabold text-[#092817] mt-1">
                {lang === 'en'
                  ? 'Find a verified PGA coach at these clubs'
                  : 'Découvrez les coachs certifiés de nos clubs'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('coachs')}
              className="min-h-[42px] px-5 rounded-full bg-[#E7EEE6] hover:bg-[#DCEBE1] text-[#092817] text-sm font-bold inline-flex items-center gap-2 self-start cursor-pointer"
            >
              <span>{lang === 'en' ? 'Browse coaches' : 'Voir les coachs'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="rounded-3xl bg-[#092817] text-white p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#F5C5A3]">
                {lang === 'en' ? 'Club owners' : 'Directeurs & propriétaires'}
              </p>
              <h2 className="text-xl font-extrabold mt-1">
                {lang === 'en'
                  ? 'Publish your course with photos, videos & bookings'
                  : 'Mettez votre parcours en avant auprès de nos golfeurs'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('ajouter-golf')}
              className="min-h-[42px] px-5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-bold inline-flex items-center gap-2 self-start cursor-pointer"
            >
              <span>{lang === 'en' ? 'Add my golf club' : 'Ajouter mon golf'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
