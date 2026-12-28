import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Heart,
  List,
  Map as MapIcon,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { COACHES } from '../../data/africgolfData';
import { getCoachPhoto } from '../../data/coachPhotos';
import { resolveListingCoords } from '../../data/geoCoords';
import { AppView, ClubEntry, TournamentEntry } from '../../types';
import { SmartImage } from '../../components/ui/SmartImage';
import { DirectoryMap, DirectoryMapItem } from '../../components/directory/DirectoryMap';
import { useLanguage } from '../../i18n';

interface V2DirectoryViewProps {
  clubs: ClubEntry[];
  events: TournamentEntry[];
  onOpenClub: (club: ClubEntry) => void;
  onNavigate: (view: AppView) => void;
}

type KindFilter = 'Tous' | 'Club' | 'Coach' | 'Boutique';
type SortOption = 'featured' | 'name' | 'holes';

interface UnifiedListing {
  id: string;
  name: string;
  kind: 'Club' | 'Coach' | 'Boutique';
  city: string;
  country: string;
  region: string;
  priceLabel: string;
  specBadge: string;
  pinLabel: string;
  subtitle: string;
  image: string;
  verified: boolean;
  hasBookableServices: boolean;
  holes: number;
  lat: number;
  lng: number;
  actionLabel: string;
  onOpen: () => void;
}

const REGIONS = [
  'Toutes',
  'Afrique de l’Ouest',
  'Afrique du Nord',
  'Afrique de l’Est',
  'Océan Indien',
  'Afrique Australe',
];

const STORAGE_FAVS = 'africgolf_fav_listings_v1';

export function V2DirectoryView({
  clubs,
  events,
  onOpenClub,
  onNavigate,
}: V2DirectoryViewProps) {
  const { lang } = useLanguage();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<KindFilter>('Tous');
  const [region, setRegion] = useState('Toutes');
  const [onlyServices, setOnlyServices] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<'list' | 'map'>('list');

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_FAVS);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_FAVS, JSON.stringify(favorites));
    } catch {
      // Ignore quota errors
    }
  }, [favorites]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allListings = useMemo<UnifiedListing[]>(() => {
    const clubItems: UnifiedListing[] = clubs.map((c) => {
      const coords = resolveListingCoords(c.id, c.city, c.region);
      const isShop = c.type === 'Boutique';
      const servicePreview = (c.services || []).slice(0, 2).map((s) => s.name).join(' · ');
      return {
        id: `club-${c.id}`,
        name: c.name,
        kind: isShop ? 'Boutique' : 'Club',
        city: c.city,
        country: c.country,
        region: c.region,
        priceLabel: isShop
          ? lang === 'en' ? 'Shop & Fitting' : 'Fitting & Atelier'
          : c.specs.greenFeeVisitor,
        specBadge: isShop
          ? lang === 'en' ? 'Pro Shop' : 'Boutique'
          : `${c.specs.holes} ${lang === 'en' ? 'holes' : 'trous'}`,
        pinLabel: isShop ? 'Shop' : `${c.specs.holes}T`,
        subtitle: servicePreview || (isShop ? 'Fitting, atelier & équipements' : `Par ${c.specs.par} · Slope ${c.specs.slope}`),
        image: c.image,
        verified: c.verified,
        hasBookableServices: Boolean(c.services && c.services.length > 0),
        holes: c.specs.holes,
        lat: coords.lat,
        lng: coords.lng,
        actionLabel: lang === 'en' ? 'View listing' : 'Voir la fiche',
        onOpen: () => onOpenClub(c),
      };
    });

    const coachItems: UnifiedListing[] = COACHES.map((co) => {
      const regionVal = co.region || 'Afrique de l’Ouest';
      const coords = resolveListingCoords(co.id, co.city, regionVal);
      return {
        id: `coach-${co.id}`,
        name: co.name,
        kind: 'Coach',
        city: co.city,
        country: co.country,
        region: regionVal,
        priceLabel: co.sessionRate || (co.priceEurApprox ? `≈ ${co.priceEurApprox} € / h` : 'Sur demande'),
        specBadge: lang === 'en' ? 'Certified Pro' : 'Coach certifié',
        pinLabel: 'Coach',
        subtitle: `${co.club} · ${co.specialty}`,
        image: getCoachPhoto(co.id),
        verified: true,
        hasBookableServices: true,
        holes: 0,
        lat: coords.lat,
        lng: coords.lng,
        actionLabel: lang === 'en' ? 'Book / Contact' : 'Voir le coach',
        onOpen: () => onNavigate('coachs'),
      };
    });

    return [...clubItems, ...coachItems];
  }, [clubs, lang, onOpenClub, onNavigate]);

  const counts = useMemo(
    () => ({
      Tous: allListings.length,
      Club: allListings.filter((i) => i.kind === 'Club').length,
      Coach: allListings.filter((i) => i.kind === 'Coach').length,
      Boutique: allListings.filter((i) => i.kind === 'Boutique').length,
    }),
    [allListings]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allListings.filter((item) => {
      if (kind !== 'Tous' && item.kind !== kind) return false;
      if (region !== 'Toutes' && item.region !== region) return false;
      if (onlyServices && !item.hasBookableServices) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === 'holes') {
      return [...list].sort((a, b) => b.holes - a.holes || a.name.localeCompare(b.name));
    }
    return list;
  }, [allListings, kind, region, onlyServices, query, sortBy]);

  const mapItems = useMemo<DirectoryMapItem[]>(
    () =>
      filtered.map((item) => ({
        id: item.id,
        name: item.name,
        kind: item.kind,
        pinLabel: item.pinLabel,
        city: item.city,
        country: item.country,
        region: item.region,
        priceLabel: item.priceLabel,
        image: item.image,
        lat: item.lat,
        lng: item.lng,
        actionLabel: item.actionLabel,
        onOpen: item.onOpen,
      })),
    [filtered]
  );

  const handleMapSelect = (id: string | null) => {
    setActiveId(id);
    if (id) {
      if (window.innerWidth < 1024) {
        setMobilePane('map');
      } else if (cardRefs.current[id]) {
        cardRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  };

  const resetFilters = () => {
    setQuery('');
    setKind('Tous');
    setRegion('Toutes');
    setOnlyServices(false);
    setSortBy('featured');
    setActiveId(null);
  };

  const hasActiveFilters = query !== '' || kind !== 'Tous' || region !== 'Toutes' || onlyServices;

  return (
    <div className="w-full bg-white text-[#092817]">
      {/* Layout plein écran split-screen façon Listeo : Liste photos + Filtres | Carte interactive sticky */}
      <div className="w-full lg:grid lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-start">
        {/* COLONNE GAUCHE : En-tête accueillant + Filtres + Grille photo */}
        <section
          className={`px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-12 ${
            mobilePane === 'map' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* En-tête chaleureux */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6ECE7]">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B33F0B]">
                {lang === 'en' ? 'Africa Golf Directory' : 'Annuaire interactif · Afrique'}
              </p>
              <h1 className="text-[28px] sm:text-[34px] font-extrabold text-[#092817] leading-tight mt-1">
                {lang === 'en'
                  ? 'Find a course, coach or pro shop'
                  : 'Trouve ton prochain parcours'}
              </h1>
              <p className="text-[13.5px] text-[#37473E] mt-1.5">
                <span className="font-bold text-[#092817] tabular-nums">{filtered.length}</span>{' '}
                {lang === 'en'
                  ? 'listings with photos, bookable services & live map.'
                  : 'adresses avec photos, services réservables et carte interactive.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('evenements')}
                className="min-h-[34px] px-3.5 rounded-full border border-[#DCE5DD] hover:border-[#092817] bg-white text-[12px] font-semibold text-[#092817] cursor-pointer transition-colors"
              >
                {lang === 'en' ? `${events.length} Events` : `L'agenda (${events.length})`}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('ajouter-golf')}
                className="min-h-[34px] px-3.5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-[12px] font-semibold cursor-pointer transition-colors"
              >
                {lang === 'en' ? '+ Add listing' : '+ Référencer un club'}
              </button>
            </div>
          </div>

          {/* Barre de filtres façon Listeo */}
          <div className="mt-5 rounded-2xl bg-[#F2F6F3] border border-[#DCE5DD] p-4 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="relative sm:col-span-6">
                <Search
                  className="h-4 w-4 text-[#55665C] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    lang === 'en'
                      ? 'Club, city, country or service...'
                      : 'Rechercher un golf, une ville, un pays...'
                  }
                  className="w-full min-h-[42px] pl-10 pr-3 rounded-xl bg-white border border-[#DCE5DD] focus:border-[#165335] text-[13px] text-[#092817]"
                />
              </div>

              <div className="sm:col-span-3">
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  aria-label={lang === 'en' ? 'Region' : 'Région'}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-[#DCE5DD] text-[12.5px] font-semibold text-[#092817] cursor-pointer"
                >
                  {REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r === 'Toutes' ? (lang === 'en' ? 'All regions' : 'Toutes régions') : r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label={lang === 'en' ? 'Sort by' : 'Trier par'}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-[#DCE5DD] text-[12.5px] font-semibold text-[#092817] cursor-pointer"
                >
                  <option value="featured">{lang === 'en' ? 'Recommended' : 'Recommandés'}</option>
                  <option value="name">{lang === 'en' ? 'Name A–Z' : 'Nom A–Z'}</option>
                  <option value="holes">{lang === 'en' ? 'Most holes' : 'Nb. de trous'}</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ['Tous', lang === 'en' ? 'All' : 'Tous', counts.Tous],
                    ['Club', lang === 'en' ? 'Clubs' : 'Clubs', counts.Club],
                    ['Coach', lang === 'en' ? 'Coaches' : 'Coachs', counts.Coach],
                    ['Boutique', lang === 'en' ? 'Shops' : 'Boutiques', counts.Boutique],
                  ] as [KindFilter, string, number][]
                ).map(([value, label, count]) => {
                  const selected = kind === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setKind(value)}
                      className={`min-h-[34px] px-3.5 rounded-full text-[12px] font-semibold border cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                        selected
                          ? 'bg-[#092817] border-[#092817] text-white'
                          : 'bg-white border-[#DCE5DD] text-[#092817] hover:border-[#092817]'
                      }`}
                    >
                      <span>{label}</span>
                      <span className={`tabular-nums text-[11px] ${selected ? 'text-[#B9D3C2]' : 'text-[#55665C]'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOnlyServices((prev) => !prev)}
                  className={`min-h-[34px] px-3 rounded-full text-[12px] font-semibold border cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                    onlyServices
                      ? 'bg-[#165335] border-[#165335] text-white'
                      : 'bg-white border-[#DCE5DD] text-[#37473E] hover:border-[#092817]'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Bookable services' : 'Services réservables'}</span>
                </button>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="min-h-[34px] px-2.5 rounded-full text-[12px] font-semibold text-[#B33F0B] hover:bg-white inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lang === 'en' ? 'Reset' : 'Réinitialiser'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Grille 2 colonnes de cartes photo accueillantes façon Listeo */}
          {filtered.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-[#DCE5DD] bg-[#F2F6F3] p-10 text-center">
              <p className="text-[15px] font-bold text-[#092817]">
                {lang === 'en'
                  ? 'No listings match these filters.'
                  : 'Aucune adresse ne correspond à vos filtres.'}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 min-h-[38px] px-5 rounded-full bg-[#B33F0B] text-white text-[12.5px] font-semibold cursor-pointer"
              >
                {lang === 'en' ? 'Reset filters' : 'Afficher tout l’annuaire'}
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filtered.map((item) => {
                const isSelected = activeId === item.id;
                const isHovered = hoveredId === item.id;
                const isFav = favorites.includes(item.id);
                return (
                  <article
                    key={item.id}
                    ref={(el) => {
                      cardRefs.current[item.id] = el;
                    }}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className={`group rounded-[20px] bg-white border overflow-hidden flex flex-col transition-all duration-150 ${
                      isSelected || isHovered
                        ? 'border-[#B33F0B] shadow-md'
                        : 'border-[#DCE5DD] shadow-[0_2px_10px_-4px_rgba(9,40,23,0.07)]'
                    }`}
                  >
                    {/* Photo plein bord + badges discrets */}
                    <div className="relative aspect-[16/10] bg-[#E7EFE9] overflow-hidden">
                      <button
                        type="button"
                        onClick={item.onOpen}
                        className="block w-full h-full cursor-pointer"
                        aria-label={item.name}
                      >
                        <SmartImage
                          src={item.image}
                          alt={item.name}
                          containerClassName="w-full h-full"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </button>
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#092817]/75 via-transparent to-[#092817]/15"
                        aria-hidden="true"
                      />

                      {/* Haut gauche : catégorie */}
                      <span
                        className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10.5px] font-bold text-white ${
                          item.kind === 'Coach'
                            ? 'bg-[#165335]'
                            : item.kind === 'Boutique'
                            ? 'bg-[#37473E]'
                            : 'bg-[#092817]'
                        }`}
                      >
                        {item.kind}
                      </span>

                      {/* Haut droite : favori */}
                      <button
                        type="button"
                        onClick={() => toggleFavorite(item.id)}
                        aria-label={isFav ? 'Retirer des favoris' : 'Enregistrer'}
                        className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/95 hover:bg-white flex items-center justify-center shadow-sm cursor-pointer transition-transform active:scale-95"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            isFav ? 'fill-[#B33F0B] text-[#B33F0B]' : 'text-[#092817]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {/* Bas gauche : tarif / green-fee */}
                      <span className="pointer-events-none absolute bottom-3 left-3 bg-white/95 text-[#092817] text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                        {item.priceLabel}
                      </span>

                      {/* Bas droite : repère trous / certifié */}
                      <span className="pointer-events-none absolute bottom-3 right-3 text-[11px] font-semibold text-white">
                        {item.specBadge}
                      </span>
                    </div>

                    {/* Corps de la fiche */}
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-medium text-[#55665C] flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-[#B33F0B] shrink-0" aria-hidden="true" />
                          <span className="truncate">
                            {item.city}, {item.country} · {item.region}
                          </span>
                        </p>
                        <button
                          type="button"
                          onClick={item.onOpen}
                          className="text-left mt-1 cursor-pointer flex items-start gap-1.5"
                        >
                          <h2 className="text-[16.5px] font-extrabold text-[#092817] group-hover:text-[#165335] leading-snug">
                            {item.name}
                          </h2>
                          {item.verified && (
                            <BadgeCheck
                              className="h-4 w-4 text-[#165335] shrink-0 mt-1"
                              aria-label="Vérifié"
                            />
                          )}
                        </button>
                        <p className="text-[12.5px] text-[#37473E] mt-1 line-clamp-2 leading-relaxed">
                          {item.subtitle}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#E6ECE7] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleMapSelect(item.id)}
                          className="text-[12px] font-semibold text-[#165335] hover:underline underline-offset-4 cursor-pointer"
                        >
                          {lang === 'en' ? 'Locate on map' : 'Voir sur la carte'}
                        </button>
                        <button
                          type="button"
                          onClick={item.onOpen}
                          className="min-h-[32px] px-3.5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-[11.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap"
                        >
                          {item.actionLabel} →
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* COLONNE DROITE : Carte interactive OpenStreetMap plein cadre sticky */}
        <aside
          className={`lg:sticky lg:top-[72px] lg:h-[calc(100vh-72px)] w-full border-l border-[#E6ECE7] ${
            mobilePane === 'list' ? 'hidden lg:block' : 'block h-[calc(100vh-140px)]'
          }`}
        >
          <DirectoryMap
            items={mapItems}
            activeId={activeId}
            hoveredId={hoveredId}
            onSelect={handleMapSelect}
            onHover={setHoveredId}
            lang={lang}
          />
        </aside>
      </div>

      {/* Bouton flottant mobile Liste / Carte façon Listeo */}
      <button
        type="button"
        onClick={() => setMobilePane((p) => (p === 'list' ? 'map' : 'list'))}
        className="lg:hidden fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[480] inline-flex items-center gap-2 min-h-[42px] px-5 rounded-full bg-[#092817] text-white text-[13px] font-semibold shadow-lg cursor-pointer"
      >
        {mobilePane === 'list' ? (
          <>
            <MapIcon className="h-4 w-4 text-[#F08A5B]" aria-hidden="true" />
            <span>{lang === 'en' ? 'Show map' : 'Voir la carte'}</span>
          </>
        ) : (
          <>
            <List className="h-4 w-4 text-[#F08A5B]" aria-hidden="true" />
            <span>{lang === 'en' ? 'Show list' : 'Voir la liste'}</span>
          </>
        )}
      </button>
    </div>
  );
}
