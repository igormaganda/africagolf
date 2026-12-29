import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  Check,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import { IMAGES } from '../../data/africgolfData';
import { ClubEntry, TournamentEntry } from '../../types';
import { SmartImage } from '../ui/SmartImage';
import { useLanguage } from '../../i18n';

interface EventsViewProps {
  events: TournamentEntry[];
  registeredEventIds: string[];
  savedEventIds: string[];
  onToggleSaveEvent: (eventId: string) => void;
  onRegisterEvent: (eventId: string) => void;
  onPublishEvent: (event: TournamentEntry) => void;
  clubs: ClubEntry[];
  onOpenClub: (club: ClubEntry) => void;
  onOpenEvent: (event: TournamentEntry) => void;
}

const CATEGORIES: ('Tous' | TournamentEntry['category'])[] = [
  'Tous',
  'Amateur',
  'Pro & Amateur',
  'Dames',
  'Jeunes',
  'Initiation',
  'Stage',
];

const PRICE_OPTIONS = [
  { id: 'all', label: 'Tous les tarifs' },
  { id: 'free', label: 'Gratuit uniquement' },
  { id: 'under100', label: 'Moins de 100 €' },
  { id: 'over100', label: '100 € et plus' },
] as const;

const LEVEL_OPTIONS = [
  'Tous',
  'Tous niveaux',
  'Débutant',
  'Licenciés',
  'Index ≤ 24',
  'Index ≤ 15',
] as const;

type SortKey = 'date' | 'spots' | 'price';

function inferIsFree(event: TournamentEntry): boolean {
  if (typeof event.isFree === 'boolean') return event.isFree;
  return event.priceLabel.toLowerCase().includes('gratuit');
}

function inferApproxEur(event: TournamentEntry): number {
  if (typeof event.priceEurApprox === 'number') return event.priceEurApprox;
  if (inferIsFree(event)) return 0;
  const num = parseInt(event.priceLabel.replace(/[^\d]/g, ''), 10) || 0;
  if (event.priceLabel.toLowerCase().includes('fcfa')) {
    return Math.round(num / 655);
  }
  return num;
}

export function EventsView({
  events,
  registeredEventIds,
  savedEventIds,
  onToggleSaveEvent,
  onRegisterEvent,
  onPublishEvent,
  clubs,
  onOpenClub,
  onOpenEvent,
}: EventsViewProps) {
  const { t } = useLanguage();
  const [category, setCategory] = useState<'Tous' | TournamentEntry['category']>('Tous');
  const [query, setQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('Tous');
  const [selectedRegion, setSelectedRegion] = useState('Toutes');
  const [selectedMonth, setSelectedMonth] = useState('Tous');
  const [selectedLevel, setSelectedLevel] = useState('Tous');
  const [priceFilter, setPriceFilter] = useState<(typeof PRICE_OPTIONS)[number]['id']>('all');
  const [sortBy, setSortBy] = useState<SortKey>('date');
  const [onlyLowSpots, setOnlyLowSpots] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  const [onlyOfficial, setOnlyOfficial] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(true);

  const [selectedEvent, setSelectedEvent] = useState<TournamentEntry | null>(null);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPlayers, setRegPlayers] = useState('1');
  const [regError, setRegError] = useState('');

  // Tiroir "Publier un événement" (monétisation clubs/organisateurs)
  const [publishOpen, setPublishOpen] = useState(false);
  const [pubName, setPubName] = useState('');
  const [pubClub, setPubClub] = useState('');
  const [pubCity, setPubCity] = useState('');
  const [pubCountry, setPubCountry] = useState('');
  const [pubDate, setPubDate] = useState('');
  const [pubFormat, setPubFormat] = useState('Scramble / 18 trous');
  const [pubCategory, setPubCategory] = useState<TournamentEntry['category']>('Amateur');
  const [pubLevel, setPubLevel] = useState<NonNullable<TournamentEntry['level']>>('Tous niveaux');
  const [pubPrice, setPubPrice] = useState('');
  const [pubSpots, setPubSpots] = useState('40');
  const [pubDesc, setPubDesc] = useState('');
  const [pubBoost, setPubBoost] = useState<'gratuit' | 'une'>('une');
  const [pubError, setPubError] = useState('');
  const [pubSuccess, setPubSuccess] = useState('');

  const featuredEvent = events.find((e) => e.featured) || events[0];

  const countries = useMemo(
    () => ['Tous', ...Array.from(new Set(events.map((e) => e.country))).sort()],
    [events]
  );

  const regions = useMemo(
    () =>
      [
        'Toutes',
        ...Array.from(new Set(events.map((e) => e.region).filter(Boolean) as string[])).sort(),
      ],
    [events]
  );

  const months = useMemo(
    () => ['Tous', ...Array.from(new Set(events.map((e) => e.month)))],
    [events]
  );

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (category !== 'Tous') count++;
    if (query.trim()) count++;
    if (selectedCountry !== 'Tous') count++;
    if (selectedRegion !== 'Toutes') count++;
    if (selectedMonth !== 'Tous') count++;
    if (selectedLevel !== 'Tous') count++;
    if (priceFilter !== 'all') count++;
    if (onlyLowSpots) count++;
    if (onlySaved) count++;
    if (onlyOfficial) count++;
    return count;
  }, [
    category,
    query,
    selectedCountry,
    selectedRegion,
    selectedMonth,
    selectedLevel,
    priceFilter,
    onlyLowSpots,
    onlySaved,
    onlyOfficial,
  ]);

  const resetAllFilters = () => {
    setCategory('Tous');
    setQuery('');
    setSelectedCountry('Tous');
    setSelectedRegion('Toutes');
    setSelectedMonth('Tous');
    setSelectedLevel('Tous');
    setPriceFilter('all');
    setSortBy('date');
    setOnlyLowSpots(false);
    setOnlySaved(false);
    setOnlyOfficial(false);
  };

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = events.filter((e) => {
      if (category !== 'Tous' && e.category !== category) return false;
      if (selectedCountry !== 'Tous' && e.country !== selectedCountry) return false;
      if (selectedRegion !== 'Toutes' && e.region !== selectedRegion) return false;
      if (selectedMonth !== 'Tous' && e.month !== selectedMonth) return false;
      if (selectedLevel !== 'Tous' && (e.level || 'Tous niveaux') !== selectedLevel) return false;
      if (onlyLowSpots && e.spotsLeft > 10) return false;
      if (onlySaved && !savedEventIds.includes(e.id)) return false;
      if (onlyOfficial && !e.officialBadge) return false;

      if (priceFilter === 'free' && !inferIsFree(e)) return false;
      if (priceFilter === 'under100' && inferApproxEur(e) >= 100) return false;
      if (priceFilter === 'over100' && inferApproxEur(e) < 100) return false;

      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q) ||
        e.country.toLowerCase().includes(q) ||
        e.club.toLowerCase().includes(q) ||
        e.format.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'spots') {
      return [...list].sort((a, b) => a.spotsLeft - b.spotsLeft);
    }
    if (sortBy === 'price') {
      return [...list].sort((a, b) => inferApproxEur(a) - inferApproxEur(b));
    }
    return list;
  }, [
    events,
    category,
    query,
    selectedCountry,
    selectedRegion,
    selectedMonth,
    selectedLevel,
    priceFilter,
    onlyLowSpots,
    onlySaved,
    onlyOfficial,
    savedEventIds,
    sortBy,
  ]);

  const handleConfirmRegistration = (e: FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.includes('@')) {
      setRegError('Veuillez renseigner votre nom et une adresse e-mail valide.');
      return;
    }
    if (selectedEvent) {
      onRegisterEvent(selectedEvent.id);
    }
    setRegError('');
  };

  const handlePublishSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!pubName.trim() || !pubClub.trim() || !pubCity.trim() || !pubDate.trim()) {
      setPubError('Veuillez remplir le nom de l’événement, le club, la ville et la date.');
      return;
    }
    const dayMatch = pubDate.match(/\d{1,2}/);
    const priceText = pubPrice.trim() || 'Gratuit';
    const created: TournamentEntry = {
      id: `evt-${Date.now()}`,
      name: pubName.trim(),
      dayLabel: 'Sam',
      dayNum: dayMatch ? dayMatch[0].padStart(2, '0') : '15',
      dateLabel: pubDate.trim(),
      month: 'À venir',
      city: pubCity.trim(),
      country: pubCountry.trim() || 'Afrique',
      region: 'Afrique de l’Ouest',
      club: pubClub.trim(),
      format: pubFormat.trim() || '18 trous',
      category: pubCategory,
      level: pubLevel,
      priceLabel: priceText,
      isFree: priceText.toLowerCase().includes('gratuit'),
      spotsLeft: Math.max(1, parseInt(pubSpots, 10) || 40),
      totalSpots: Math.max(1, parseInt(pubSpots, 10) || 40),
      image: IMAGES.moroccoClub,
      description:
        pubDesc.trim() ||
        'Événement publié par le club via l’espace organisateur AfricaGolf.',
      officialBadge: true,
      sponsored: pubBoost === 'une',
      openRegistration: true,
    };
    onPublishEvent(created);
    setPubSuccess(created.name);
    setPubError('');
    setPubName('');
    setPubClub('');
    setPubCity('');
    setPubCountry('');
    setPubDate('');
    setPubPrice('');
    setPubDesc('');
  };

  return (
    <div className="bg-[#E7EEE6] pb-16">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Hero Événement vedette */}
        <section className="rounded-[28px] bg-gradient-to-br from-[#D4E7E0] via-[#E9F2EE] to-white border border-[#B0C6BA] p-6 sm:p-9 mb-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-extrabold text-[#165335] uppercase tracking-wider mb-2">
                {t.events.eyebrow}
              </p>
              <h1 className="text-3xl sm:text-[42px] font-extrabold text-[#092817] leading-[1.08]">
                {t.events.heroTitle}
              </h1>
              <p className="text-sm sm:text-base text-[#2F3E35] leading-relaxed mt-3 max-w-xl">
                {t.events.heroSubtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPubSuccess('');
                    setPubError('');
                    setPublishOpen(true);
                  }}
                  className="min-h-[46px] px-6 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{t.events.publishBtn}</span>
                </button>
                <span className="text-xs font-semibold text-[#2F3E35]">
                  {t.events.publishNote}
                </span>
              </div>
            </div>

            {featuredEvent && (
              <div className="lg:col-span-5 bento-card rounded-3xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => onOpenEvent(featuredEvent)}
                  className="block w-full text-left cursor-pointer group"
                >
                  <SmartImage
                    src={featuredEvent.image}
                    alt={featuredEvent.name}
                    containerClassName="aspect-[16/9] w-full"
                    fallbackTitle={featuredEvent.name}
                  />
                </button>
                <div className="p-5">
                  <p className="text-[11px] font-extrabold text-[#B33F0B] tabular-nums">
                    À la une · {featuredEvent.dateLabel}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenEvent(featuredEvent)}
                    className="text-left cursor-pointer"
                  >
                    <h2 className="text-lg font-extrabold text-[#092817] hover:text-[#165335] transition-colors mt-1 leading-snug">
                      {featuredEvent.name}
                    </h2>
                  </button>
                  <p className="text-xs font-medium text-[#37473E] mt-1">
                    {featuredEvent.club}, {featuredEvent.city} · {featuredEvent.priceLabel}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenEvent(featuredEvent)}
                      className="min-h-[42px] rounded-full bg-white border border-[#B8C7BC] hover:bg-[#DCEBE1] text-[#092817] text-xs font-bold transition-colors cursor-pointer"
                    >
                      Voir le programme
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedEvent(featuredEvent);
                        setRegError('');
                      }}
                      className="min-h-[42px] rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      {registeredEventIds.includes(featuredEvent.id)
                        ? 'Inscrit ✓'
                        : 'S’inscrire'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Panneau de recherche & filtres multicritères */}
        <section className="bento-card rounded-3xl p-4 sm:p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#BCCAC0]">
            <div
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
              role="tablist"
              aria-label="Filtrer par catégorie d’événement"
            >
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(cat)}
                    className={`min-h-[40px] px-4 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#092817] text-white'
                        : 'bg-[#E7EEE6] border border-[#B8C7BC] text-[#092817] hover:bg-[#DCEBE1]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="relative flex-1 lg:w-64">
                <label htmlFor="events-search" className="sr-only">
                  Rechercher un événement
                </label>
                <Search
                  className="h-4 w-4 text-[#37473E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="events-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ville, club, format..."
                  className="w-full min-h-[42px] pl-10 pr-4 rounded-full bg-[#F4F7F3] text-sm font-medium border border-[#B8C7BC] text-[#0F1F16] placeholder:text-[#4B5B51]"
                />
              </div>

              <button
                type="button"
                onClick={() => setAdvancedOpen((prev) => !prev)}
                aria-expanded={advancedOpen}
                className={`min-h-[42px] px-3.5 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                  advancedOpen
                    ? 'bg-[#DCEBE1] border-[#165335] text-[#092817]'
                    : 'bg-white border-[#B8C7BC] text-[#092817] hover:bg-[#E7EEE6]'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Filtres</span>
                {activeFiltersCount > 0 && (
                  <span className="h-5 min-w-[20px] px-1.5 rounded-full bg-[#092817] text-white text-[11px] flex items-center justify-center tabular-nums">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Critères avancés */}
          {advancedOpen && (
            <div className="pt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div>
                  <label htmlFor="flt-region" className="block text-[11px] font-extrabold text-[#2F3E35] uppercase tracking-wider mb-1">
                    Région
                  </label>
                  <select
                    id="flt-region"
                    value={selectedRegion}
                    onChange={(e) => setSelectedRegion(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-xs font-bold text-[#092817]"
                  >
                    {regions.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="flt-country" className="block text-[11px] font-extrabold text-[#2F3E35] uppercase tracking-wider mb-1">
                    Pays
                  </label>
                  <select
                    id="flt-country"
                    value={selectedCountry}
                    onChange={(e) => setSelectedCountry(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-xs font-bold text-[#092817]"
                  >
                    {countries.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="flt-month" className="block text-[11px] font-extrabold text-[#2F3E35] uppercase tracking-wider mb-1">
                    Mois
                  </label>
                  <select
                    id="flt-month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-xs font-bold text-[#092817]"
                  >
                    {months.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="flt-level" className="block text-[11px] font-extrabold text-[#2F3E35] uppercase tracking-wider mb-1">
                    Niveau
                  </label>
                  <select
                    id="flt-level"
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-xs font-bold text-[#092817]"
                  >
                    {LEVEL_OPTIONS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="flt-price" className="block text-[11px] font-extrabold text-[#2F3E35] uppercase tracking-wider mb-1">
                    Tarif
                  </label>
                  <select
                    id="flt-price"
                    value={priceFilter}
                    onChange={(e) =>
                      setPriceFilter(e.target.value as (typeof PRICE_OPTIONS)[number]['id'])
                    }
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-xs font-bold text-[#092817]"
                  >
                    {PRICE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Filtres rapides + tri + compteur */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#D3DDD5]">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOnlyLowSpots((p) => !p)}
                    aria-pressed={onlyLowSpots}
                    className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                      onlyLowSpots
                        ? 'bg-[#B33F0B] border-[#B33F0B] text-white'
                        : 'bg-white border-[#B8C7BC] text-[#092817] hover:bg-[#E7EEE6]'
                    }`}
                  >
                    Dernières places (≤ 10)
                  </button>

                  <button
                    type="button"
                    onClick={() => setOnlyOfficial((p) => !p)}
                    aria-pressed={onlyOfficial}
                    className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                      onlyOfficial
                        ? 'bg-[#165335] border-[#165335] text-white'
                        : 'bg-white border-[#B8C7BC] text-[#092817] hover:bg-[#E7EEE6]'
                    }`}
                  >
                    Événements officiels
                  </button>

                  <button
                    type="button"
                    onClick={() => setOnlySaved((p) => !p)}
                    aria-pressed={onlySaved}
                    className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      onlySaved
                        ? 'bg-[#092817] border-[#092817] text-white'
                        : 'bg-white border-[#B8C7BC] text-[#092817] hover:bg-[#E7EEE6]'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sauvegardés ({savedEventIds.length})</span>
                  </button>

                  {activeFiltersCount > 0 && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="min-h-[36px] px-3 rounded-full text-xs font-bold text-[#992D1E] hover:bg-[#F9E3DE] inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Réinitialiser</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <span className="font-bold text-[#37473E] tabular-nums">
                    {filteredEvents.length} résultat{filteredEvents.length > 1 ? 's' : ''}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="flt-sort" className="font-semibold text-[#37473E]">
                      Trier :
                    </label>
                    <select
                      id="flt-sort"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortKey)}
                      className="min-h-[34px] px-2.5 rounded-lg bg-[#F4F7F3] border border-[#B8C7BC] text-xs font-bold text-[#092817]"
                    >
                      <option value="date">Prochaine date</option>
                      <option value="spots">Places les plus rares</option>
                      <option value="price">Tarif croissant</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Liste des événements style Golf Pro */}
        {filteredEvents.length === 0 ? (
          <div className="bento-card rounded-3xl p-12 text-center">
            <p className="text-lg font-extrabold text-[#092817]">
              Aucun événement ne correspond à vos filtres.
            </p>
            <p className="text-sm text-[#37473E] mt-1">
              Essayez d’élargir le mois, le pays ou le niveau sélectionné.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-5 min-h-[44px] px-6 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-sm font-bold cursor-pointer"
            >
              Réinitialiser tous les filtres
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEvents.map((evt) => {
              const isRegistered = registeredEventIds.includes(evt.id);
              const isSaved = savedEventIds.includes(evt.id);
              const linkedClub = clubs.find((c) => c.id === evt.clubId);
              const lowSpots = evt.spotsLeft <= 10;
              return (
                <article
                  key={evt.id}
                  className={`bento-card rounded-3xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center gap-5 transition-colors hover:border-[#165335] ${
                    evt.sponsored ? 'ring-1 ring-[#B33F0B]/35' : ''
                  }`}
                >
                  {/* Bloc date + miniature */}
                  <button
                    type="button"
                    onClick={() => onOpenEvent(evt)}
                    className="flex items-center gap-4 lg:w-72 shrink-0 text-left cursor-pointer"
                  >
                    <div className="w-14 h-16 rounded-2xl bg-[#E7EEE6] border border-[#B8C7BC] flex flex-col items-center justify-center shrink-0">
                      <span className="text-[11px] font-extrabold text-[#B33F0B] uppercase">
                        {evt.dayLabel}
                      </span>
                      <span className="text-2xl font-extrabold text-[#092817] leading-none tabular-nums">
                        {evt.dayNum}
                      </span>
                    </div>

                    <div className="w-24 h-16 rounded-xl overflow-hidden shrink-0 hidden sm:block border border-[#B8C7BC]">
                      <SmartImage
                        src={evt.image}
                        alt={evt.name}
                        containerClassName="w-full h-full"
                        fallbackTitle={evt.city}
                      />
                    </div>

                    <div className="sm:hidden min-w-0">
                      <p className="text-xs font-extrabold text-[#165335]">{evt.category}</p>
                      <p className="text-sm font-extrabold text-[#092817] leading-snug">
                        {evt.name}
                      </p>
                    </div>
                  </button>

                  {/* Contenu principal */}
                  <div className="flex-1 min-w-0">
                    <div className="hidden sm:flex flex-wrap items-center gap-2 text-xs text-[#37473E] mb-1">
                      <span className="font-extrabold text-[#165335]">{evt.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold tabular-nums">{evt.dateLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium">{evt.format}</span>
                      {evt.level && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#092817]">{evt.level}</span>
                        </>
                      )}
                      {evt.sponsored && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B33F0B] font-extrabold">Sponsorisé</span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenEvent(evt)}
                      className="text-left cursor-pointer group"
                    >
                      <h3 className="hidden sm:block text-lg font-extrabold text-[#092817] group-hover:text-[#165335] transition-colors leading-snug">
                        {evt.name}
                      </h3>
                    </button>

                    <p className="text-xs sm:text-sm text-[#37473E] leading-relaxed mt-1">
                      {evt.description}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                      {linkedClub ? (
                        <button
                          type="button"
                          onClick={() => onOpenClub(linkedClub)}
                          className="inline-flex items-center gap-1 font-bold text-[#165335] hover:underline cursor-pointer"
                        >
                          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {evt.club}, {evt.city}
                          </span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#37473E]">
                          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {evt.club}, {evt.city}
                          </span>
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 font-bold tabular-nums ${
                          lowSpots ? 'text-[#B33F0B]' : 'text-[#37473E]'
                        }`}
                      >
                        <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{evt.spotsLeft} places restantes</span>
                      </span>
                    </div>
                  </div>

                  {/* Prix & Actions */}
                  <div className="flex sm:flex-row lg:flex-col items-center lg:items-end justify-between gap-2 shrink-0 lg:w-48">
                    <div className="flex items-center gap-2">
                      <p className="text-base font-extrabold text-[#092817] tabular-nums">
                        {evt.priceLabel}
                      </p>
                      <button
                        type="button"
                        onClick={() => onToggleSaveEvent(evt.id)}
                        aria-label={
                          isSaved ? 'Retirer des sauvegardés' : 'Sauvegarder cet événement'
                        }
                        className={`min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full border transition-colors cursor-pointer ${
                          isSaved
                            ? 'bg-[#092817] border-[#092817] text-white'
                            : 'bg-white border-[#B8C7BC] text-[#092817] hover:bg-[#DCEBE1]'
                        }`}
                      >
                        <Bookmark
                          className="h-3.5 w-3.5"
                          fill={isSaved ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenEvent(evt)}
                        className="min-h-[40px] px-3.5 rounded-full bg-[#E7EEE6] border border-[#B8C7BC] hover:bg-[#DCEBE1] text-[#092817] text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                      >
                        <span>Détails</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      {isRegistered ? (
                        <span className="inline-flex items-center gap-1 px-3.5 min-h-[40px] rounded-full bg-[#DCEBE1] border border-[#9BB9A5] text-[#165335] text-xs font-bold whitespace-nowrap">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Inscrit</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEvent(evt);
                            setRegError('');
                          }}
                          className="min-h-[40px] px-4 rounded-full bg-[#092817] hover:bg-[#B33F0B] text-white text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          S’inscrire
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Tiroir Inscription rapide à un événement */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 bg-[#092817]/65 backdrop-blur-[2px] flex items-end sm:items-center justify-end"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="w-full sm:max-w-md sm:h-full max-h-[92vh] overflow-y-auto bg-white p-6 sm:p-8 shadow-2xl rounded-t-3xl sm:rounded-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#BCCAC0]">
              <div>
                <p className="text-xs font-bold text-[#165335] flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{selectedEvent.dateLabel}</span>
                </p>
                <h2 className="text-xl font-extrabold text-[#092817] mt-1 leading-snug">
                  {selectedEvent.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                aria-label="Fermer"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#092817] hover:bg-[#E7EEE6] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {registeredEventIds.includes(selectedEvent.id) ? (
              <div className="mt-8 space-y-4">
                <div className="p-5 rounded-2xl bg-[#DCEBE1] border border-[#9BB9A5] flex items-start gap-3">
                  <Check className="h-5 w-5 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-extrabold text-[#092817]">
                      Inscription transmise au club.
                    </p>
                    <p className="text-xs text-[#2F3E35] leading-relaxed mt-1">
                      Votre place est pré-réservée auprès de <strong>{selectedEvent.club}</strong>.
                      Le règlement ({selectedEvent.priceLabel}) s’effectue directement selon les
                      modalités envoyées par e-mail.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="w-full min-h-[44px] rounded-full bg-[#092817] text-white text-sm font-bold cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            ) : (
              <form onSubmit={handleConfirmRegistration} className="mt-6 space-y-4" noValidate>
                <p className="text-xs text-[#37473E]">
                  {selectedEvent.club}, {selectedEvent.city} · Tarif :{' '}
                  <strong className="text-[#092817]">{selectedEvent.priceLabel}</strong>
                </p>

                <div>
                  <label htmlFor="evt-reg-name" className="block text-xs font-bold text-[#092817] mb-1">
                    Prénom et nom
                  </label>
                  <input
                    id="evt-reg-name"
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Lamine Koné"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#F4F7F3] text-sm text-[#0F1F16] placeholder:text-[#4B5B51] border border-[#BCCAC0]"
                  />
                </div>

                <div>
                  <label htmlFor="evt-reg-email" className="block text-xs font-bold text-[#092817] mb-1">
                    E-mail
                  </label>
                  <input
                    id="evt-reg-email"
                    type="email"
                    inputMode="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="lamine@exemple.com"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#F4F7F3] text-sm text-[#0F1F16] placeholder:text-[#4B5B51] border border-[#BCCAC0]"
                  />
                </div>

                <div>
                  <label htmlFor="evt-reg-players" className="block text-xs font-bold text-[#092817] mb-1">
                    Nombre de participants
                  </label>
                  <input
                    id="evt-reg-players"
                    type="text"
                    inputMode="numeric"
                    value={regPlayers}
                    onChange={(e) => setRegPlayers(e.target.value)}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#F4F7F3] text-sm text-[#0F1F16] tabular-nums border border-[#BCCAC0]"
                  />
                </div>

                {regError && (
                  <p className="text-xs font-bold text-[#992D1E]" role="alert">
                    {regError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  Confirmer ma pré-inscription
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Tiroir Publier un événement (B2B) */}
      {publishOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#092817]/65 backdrop-blur-[2px] flex items-end sm:items-center justify-end"
          role="dialog"
          aria-modal="true"
          onClick={() => setPublishOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg sm:h-full max-h-[92vh] overflow-y-auto bg-white p-6 sm:p-8 shadow-2xl rounded-t-3xl sm:rounded-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#BCCAC0]">
              <div>
                <p className="text-xs font-extrabold text-[#B33F0B]">Clubs & Organisateurs</p>
                <h2 className="text-2xl font-extrabold text-[#092817] mt-0.5">
                  Publier un événement
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPublishOpen(false)}
                aria-label="Fermer"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#092817] hover:bg-[#E7EEE6] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {pubSuccess ? (
              <div className="mt-8 space-y-4">
                <div className="p-5 rounded-2xl bg-[#DCEBE1] border border-[#9BB9A5] flex items-start gap-3">
                  <Check className="h-5 w-5 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-extrabold text-[#092817]">
                      Événement publié dans l’agenda !
                    </p>
                    <p className="text-xs text-[#2F3E35] leading-relaxed mt-1">
                      « <strong>{pubSuccess}</strong> » est désormais visible par les golfeurs
                      dans la page Événements.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPublishOpen(false)}
                  className="w-full min-h-[44px] rounded-full bg-[#092817] text-white text-sm font-bold cursor-pointer"
                >
                  Voir l’agenda
                </button>
              </div>
            ) : (
              <form onSubmit={handlePublishSubmit} className="mt-5 space-y-4" noValidate>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPubBoost('gratuit')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      pubBoost === 'gratuit'
                        ? 'border-[#092817] bg-[#DCEBE1]'
                        : 'border-[#BCCAC0] bg-[#F4F7F3]'
                    }`}
                  >
                    <p className="text-xs font-extrabold text-[#092817]">Annonce standard</p>
                    <p className="text-lg font-extrabold text-[#092817] mt-0.5">0 €</p>
                    <p className="text-[11px] font-medium text-[#37473E] mt-0.5">
                      Listé dans l’agenda
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPubBoost('une')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      pubBoost === 'une'
                        ? 'border-[#B33F0B] bg-[#FFF5ED]'
                        : 'border-[#BCCAC0] bg-[#F4F7F3]'
                    }`}
                  >
                    <p className="text-xs font-extrabold text-[#B33F0B]">Événement à la une</p>
                    <p className="text-lg font-extrabold text-[#092817] mt-0.5">49 €</p>
                    <p className="text-[11px] font-medium text-[#37473E] mt-0.5">
                      32 000 FCFA · Mise en avant
                    </p>
                  </button>
                </div>

                <div>
                  <label htmlFor="pub-name" className="block text-xs font-bold text-[#092817] mb-1">
                    Nom de l’événement
                  </label>
                  <input
                    id="pub-name"
                    type="text"
                    value={pubName}
                    onChange={(e) => setPubName(e.target.value)}
                    placeholder="Open de Printemps de Cocody"
                    className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F4F7F3] text-sm text-[#0F1F16] placeholder:text-[#4B5B51] border border-[#BCCAC0]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="pub-club" className="block text-xs font-bold text-[#092817] mb-1">
                      Club / Lieu
                    </label>
                    <input
                      id="pub-club"
                      type="text"
                      value={pubClub}
                      onChange={(e) => setPubClub(e.target.value)}
                      placeholder="Ivoire Golf Club"
                      className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F4F7F3] text-sm text-[#0F1F16] placeholder:text-[#4B5B51] border border-[#BCCAC0]"
                    />
                  </div>
                  <div>
                    <label htmlFor="pub-date" className="block text-xs font-bold text-[#092817] mb-1">
                      Date
                    </label>
                    <input
                      id="pub-date"
                      type="text"
                      value={pubDate}
                      onChange={(e) => setPubDate(e.target.value)}
                      placeholder="18 avr. 2027"
                      className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F4F7F3] text-sm text-[#0F1F16] placeholder:text-[#4B5B51] border border-[#BCCAC0]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="pub-city" className="block text-xs font-bold text-[#092817] mb-1">
                      Ville
                    </label>
                    <input
                      id="pub-city"
                      type="text"
                      value={pubCity}
                      onChange={(e) => setPubCity(e.target.value)}
                      placeholder="Abidjan"
                      className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F4F7F3] text-sm text-[#0F1F16] placeholder:text-[#4B5B51] border border-[#BCCAC0]"
                    />
                  </div>
                  <div>
                    <label htmlFor="pub-country" className="block text-xs font-bold text-[#092817] mb-1">
                      Pays
                    </label>
                    <input
                      id="pub-country"
                      type="text"
                      value={pubCountry}
                      onChange={(e) => setPubCountry(e.target.value)}
                      placeholder="Côte d’Ivoire"
                      className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F4F7F3] text-sm text-[#0F1F16] placeholder:text-[#4B5B51] border border-[#BCCAC0]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label htmlFor="pub-cat" className="block text-xs font-bold text-[#092817] mb-1">
                      Catégorie
                    </label>
                    <select
                      id="pub-cat"
                      value={pubCategory}
                      onChange={(e) => setPubCategory(e.target.value as TournamentEntry['category'])}
                      className="w-full min-h-[42px] px-2.5 rounded-xl bg-[#F4F7F3] text-xs font-bold text-[#092817] border border-[#BCCAC0]"
                    >
                      {CATEGORIES.filter((c) => c !== 'Tous').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="pub-level" className="block text-xs font-bold text-[#092817] mb-1">
                      Niveau
                    </label>
                    <select
                      id="pub-level"
                      value={pubLevel}
                      onChange={(e) =>
                        setPubLevel(e.target.value as NonNullable<TournamentEntry['level']>)
                      }
                      className="w-full min-h-[42px] px-2.5 rounded-xl bg-[#F4F7F3] text-xs font-bold text-[#092817] border border-[#BCCAC0]"
                    >
                      {LEVEL_OPTIONS.filter((l) => l !== 'Tous').map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="pub-price" className="block text-xs font-bold text-[#092817] mb-1">
                      Tarif
                    </label>
                    <input
                      id="pub-price"
                      type="text"
                      value={pubPrice}
                      onChange={(e) => setPubPrice(e.target.value)}
                      placeholder="30 000 FCFA"
                      className="w-full min-h-[42px] px-3 rounded-xl bg-[#F4F7F3] text-xs font-medium text-[#0F1F16] placeholder:text-[#4B5B51] border border-[#BCCAC0]"
                    />
                  </div>
                  <div>
                    <label htmlFor="pub-spots" className="block text-xs font-bold text-[#092817] mb-1">
                      Places
                    </label>
                    <input
                      id="pub-spots"
                      type="text"
                      inputMode="numeric"
                      value={pubSpots}
                      onChange={(e) => setPubSpots(e.target.value)}
                      className="w-full min-h-[42px] px-3 rounded-xl bg-[#F4F7F3] text-xs font-bold text-[#0F1F16] tabular-nums border border-[#BCCAC0]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="pub-format" className="block text-xs font-bold text-[#092817] mb-1">
                    Format
                  </label>
                  <input
                    id="pub-format"
                    type="text"
                    value={pubFormat}
                    onChange={(e) => setPubFormat(e.target.value)}
                    className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F4F7F3] text-sm font-medium text-[#0F1F16] border border-[#BCCAC0]"
                  />
                </div>

                <div>
                  <label htmlFor="pub-desc" className="block text-xs font-bold text-[#092817] mb-1">
                    Présentation courte
                  </label>
                  <textarea
                    id="pub-desc"
                    rows={3}
                    value={pubDesc}
                    onChange={(e) => setPubDesc(e.target.value)}
                    placeholder="Ambiance, récompenses, repas inclus..."
                    className="w-full p-3 rounded-xl bg-[#F4F7F3] text-sm text-[#0F1F16] placeholder:text-[#4B5B51] border border-[#BCCAC0]"
                  />
                </div>

                {pubError && (
                  <p className="text-xs font-bold text-[#992D1E]" role="alert">
                    {pubError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-full bg-[#092817] hover:bg-[#165335] text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  {pubBoost === 'une'
                    ? 'Publier à la une (aperçu)'
                    : 'Publier gratuitement'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
