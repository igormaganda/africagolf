import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Image as ImageIcon,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { COACHES, INITIAL_CITY_LINKS } from '../../data/africgolfData';
import { AppView, ClubEntry, TournamentEntry } from '../../types';
import { SmartImage } from '../ui/SmartImage';

type DirectoryTab = 'clubs' | 'coachs' | 'tournois' | 'boutiques' | 'espace-pro';

interface DirectoryViewProps {
  clubs: ClubEntry[];
  events: TournamentEntry[];
  onOpenClub: (club: ClubEntry) => void;
  onNavigate: (view: AppView) => void;
}

const BOOKINGS_OPS = [
  {
    id: 'bk-1',
    dayLabel: 'Ven',
    dayNum: '29',
    time: '07:30 – 11:30',
    location: 'Départ 1 · Ivoire Golf Club',
    title: 'Partie matinale des habitués',
    confirmed: true,
    note: '6/8 joueurs confirmés',
    initials: ['LK', 'KY', 'NB'],
    extraCount: '+3',
  },
  {
    id: 'bk-2',
    dayLabel: 'Sam',
    dayNum: '30',
    time: '08:30 – 10:00',
    location: 'Practice · Golf de Dakar',
    title: 'Salif Ndiaye · Coaching débutant',
    confirmed: false,
    note: 'Souhaite travailler les approches roulées',
    initials: ['SN', 'MD'],
    extraCount: '',
  },
  {
    id: 'bk-3',
    dayLabel: 'Dim',
    dayNum: '31',
    time: '09:30 – 11:00',
    location: 'Parcours Rouge · Dar Es Salam',
    title: 'Chantal Mbarga · Stage diaspora',
    confirmed: false,
    note: 'Préparation séjour 3 jours à Rabat',
    initials: ['CM', 'YB'],
    extraCount: '',
  },
];

export function DirectoryView({
  clubs,
  events,
  onOpenClub,
  onNavigate,
}: DirectoryViewProps) {
  const [activeTab, setActiveTab] = useState<DirectoryTab>('clubs');
  const [query, setQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('Toutes');
  const [selectedCity, setSelectedCity] = useState('Toutes');
  const [onlyWithServices, setOnlyWithServices] = useState(false);
  const [bookedCoachId, setBookedCoachId] = useState<string | null>(null);
  const [acceptedBookingIds, setAcceptedBookingIds] = useState<string[]>([]);

  const regions = useMemo(
    () => [
      'Toutes',
      'Afrique de l’Ouest',
      'Afrique du Nord',
      'Afrique de l’Est',
      'Océan Indien',
      'Afrique Australe',
    ],
    []
  );

  const filteredClubs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clubs.filter((club) => {
      if (activeTab === 'boutiques' && club.type !== 'Boutique') return false;
      if (activeTab === 'clubs' && club.type !== 'Club') return false;
      if (selectedRegion !== 'Toutes' && club.region !== selectedRegion) return false;
      if (selectedCity !== 'Toutes' && club.city !== selectedCity) return false;
      if (onlyWithServices && (!club.services || club.services.length === 0)) return false;
      if (!q) return true;
      return (
        club.name.toLowerCase().includes(q) ||
        club.city.toLowerCase().includes(q) ||
        club.country.toLowerCase().includes(q) ||
        club.region.toLowerCase().includes(q)
      );
    });
  }, [clubs, activeTab, query, selectedRegion, selectedCity, onlyWithServices]);

  const filteredCoaches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COACHES.filter((coach) => {
      if (selectedRegion !== 'Toutes' && coach.region !== selectedRegion) return false;
      if (selectedCity !== 'Toutes' && coach.city !== selectedCity) return false;
      if (!q) return true;
      return (
        coach.name.toLowerCase().includes(q) ||
        coach.city.toLowerCase().includes(q) ||
        coach.country.toLowerCase().includes(q) ||
        coach.specialty.toLowerCase().includes(q)
      );
    });
  }, [query, selectedRegion, selectedCity]);

  const handleAcceptBooking = (id: string) => {
    setAcceptedBookingIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="bg-[#E7EEE6] pb-16">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Bandeau recherche + CTA propriétaire */}
        <section className="rounded-[28px] bg-gradient-to-br from-[#D4E7E0] via-[#E9F2EE] to-white border border-[#B0C6BA] p-6 sm:p-10 mb-7">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div>
              <p className="text-xs font-semibold text-[#165335] mb-2">
                Annuaire enrichi · Photos, vidéos & services réservables
              </p>
              <h1 className="text-3xl sm:text-[40px] font-extrabold text-[#092817] leading-[1.1] max-w-2xl">
                Parcours, coachs vérifiés et réservations directes
              </h1>
              <p className="text-sm sm:text-base text-[#2F3E35] mt-2.5 max-w-xl leading-relaxed">
                Explorez les parcours en images et réservez voiturettes, caddies ou cours en deux
                clics.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('ajouter-golf')}
              className="min-h-[46px] px-5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 self-start cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Ajouter mon golf</span>
            </button>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3 max-w-3xl">
            <div className="relative flex-1">
              <label htmlFor="directory-search" className="sr-only">
                Rechercher un club, une ville, un pays ou un coach
              </label>
              <Search
                className="h-4 w-4 text-[#37473E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="directory-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher une ville, un club, un pays..."
                className="w-full min-h-[48px] pl-11 pr-4 rounded-full bg-white text-[#0F1F16] placeholder:text-[#4B5B51] text-sm border border-[#B0C6BA] shadow-xs"
              />
            </div>

            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              aria-label="Filtrer par région"
              className="min-h-[46px] px-4 rounded-full bg-white text-[#092817] text-xs font-bold border border-[#B0C6BA] cursor-pointer"
            >
              {regions.map((reg) => (
                <option key={reg} value={reg}>
                  {reg === 'Toutes' ? 'Toutes régions' : reg}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setOnlyWithServices((prev) => !prev)}
              className={`min-h-[46px] px-4 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                onlyWithServices
                  ? 'bg-[#092817] text-white border-[#092817]'
                  : 'bg-white text-[#0F1F16] border-[#B0C6BA] hover:bg-[#DCEBE1]'
              }`}
            >
              {onlyWithServices ? '✓ Avec services réservables' : 'Services réservables'}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCity('Toutes');
                setSelectedRegion('Toutes');
              }}
              className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                selectedCity === 'Toutes' && selectedRegion === 'Toutes'
                  ? 'bg-[#092817] text-white'
                  : 'bg-white border border-[#B0C6BA] text-[#0F1F16] hover:bg-[#DCEBE1]'
              }`}
            >
              Toutes
            </button>
            {INITIAL_CITY_LINKS.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setSelectedCity(city)}
                className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCity === city
                    ? 'bg-[#092817] text-white'
                    : 'bg-white border border-[#B0C6BA] text-[#0F1F16] hover:bg-[#DCEBE1]'
                }`}
              >
                Golf {city}
              </button>
            ))}
          </div>

          {/* Accès directs aux pages spécialisées */}
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {[
              { view: 'clubs' as AppView, title: 'Les clubs', sub: `${clubs.filter((c) => c.type === 'Club').length} parcours` },
              { view: 'coachs' as AppView, title: 'Les coachs', sub: `${COACHES.length} pros vérifiés` },
              { view: 'evenements' as AppView, title: "L'agenda", sub: `${events.length} rendez-vous` },
              { view: 'escapades' as AppView, title: 'Escapades', sub: 'Séjours & voyages' },
            ].map((card) => (
              <button
                key={card.view}
                type="button"
                onClick={() => onNavigate(card.view)}
                className="rounded-2xl bg-white/95 hover:bg-[#092817] hover:text-white border border-[#B0C6BA] px-4 py-3 text-left transition-colors cursor-pointer group"
              >
                <p className="text-sm font-extrabold text-[#092817] group-hover:text-white">
                  {card.title} →
                </p>
                <p className="text-[11px] font-semibold text-[#37473E] group-hover:text-[#DCEBE1] mt-0.5">
                  {card.sub}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* Onglets pill */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-6 no-scrollbar"
          role="tablist"
          aria-label="Catégories de l’annuaire"
        >
          {(
            [
              { id: 'clubs', label: `Clubs & Parcours (${clubs.filter((c) => c.type === 'Club').length})` },
              { id: 'coachs', label: 'Coachs vérifiés' },
              { id: 'tournois', label: 'Tournois & agenda' },
              { id: 'boutiques', label: 'Boutiques' },
              { id: 'espace-pro', label: 'Réservations & Coachs' },
            ] as { id: DirectoryTab; label: string }[]
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] px-5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#092817] text-white shadow-xs'
                    : 'bg-white border border-[#BCCAC0] text-[#0F1F16] hover:bg-[#DCEBE1]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Clubs & Boutiques */}
        {(activeTab === 'clubs' || activeTab === 'boutiques') && (
          <section className="space-y-8">
            {filteredClubs.length === 0 ? (
              <div className="bento-card rounded-3xl p-12 text-center">
                <p className="text-lg font-bold text-[#092817]">
                  Aucun résultat pour « {query || selectedCity} ».
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSelectedCity('Toutes');
                    setOnlyWithServices(false);
                  }}
                  className="mt-4 min-h-[42px] px-5 rounded-full bg-[#092817] text-white text-sm font-semibold cursor-pointer"
                >
                  Réinitialiser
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
                      className="bento-card rounded-3xl overflow-hidden flex flex-col h-full group"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenClub(club)}
                        className="text-left cursor-pointer"
                      >
                        <SmartImage
                          src={club.image}
                          alt={club.imageAlt}
                          containerClassName="aspect-[4/3] w-full"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          fallbackTitle={club.name}
                        />
                      </button>

                      <div className="p-5 flex flex-col flex-1 justify-between">
                        <div>
                          <p className="text-xs text-[#37473E] flex flex-wrap items-center gap-x-1.5">
                            <span>{club.city}, {club.country}</span>
                            {club.verified && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#165335] font-semibold">Vérifié</span>
                              </>
                            )}
                            {club.isNewSubmission && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#B33F0B] font-semibold">Nouveau</span>
                              </>
                            )}
                          </p>
                          <h2 className="text-lg font-extrabold text-[#092817] mt-1 leading-snug">
                            <button
                              type="button"
                              onClick={() => onOpenClub(club)}
                              className="text-left hover:text-[#165335] transition-colors cursor-pointer"
                            >
                              {club.name}
                            </button>
                          </h2>
                          <p className="text-xs sm:text-sm text-[#37473E] leading-relaxed mt-2">
                            {club.tagline}
                          </p>
                          <p className="mt-2.5 text-[11px] text-[#37473E] flex items-center gap-2">
                            <span className="inline-flex items-center gap-1">
                              <ImageIcon className="h-3 w-3" aria-hidden="true" />
                              {mediaCount} média{mediaCount > 1 ? 's' : ''}
                            </span>
                            {serviceCount > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#165335] font-medium">
                                  {serviceCount} service{serviceCount > 1 ? 's' : ''} réservable{serviceCount > 1 ? 's' : ''}
                                </span>
                              </>
                            )}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-[#BCCAC0] flex items-center justify-between gap-2 text-xs tabular-nums">
                          <span className="text-[#0F1F16] font-medium">
                            {club.specs.holes > 0
                              ? `${club.specs.holes} trous · Par ${club.specs.par}`
                              : 'Atelier & équipement'}
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenClub(club)}
                            className="font-bold text-[#165335] hover:underline whitespace-nowrap cursor-pointer"
                          >
                            Voir & réserver →
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Bannière monétisation discrète propriétaire de golf */}
            <div className="rounded-3xl bg-[#092817] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <p className="text-xs text-[#DCEBE1]/80 mb-1">Propriétaires & directeurs de golf</p>
                <h2 className="text-xl sm:text-2xl font-extrabold">
                  Votre parcours mérite une vitrine photos, vidéos & réservations
                </h2>
                <p className="text-xs sm:text-sm text-[#E7F1EA] mt-1.5 max-w-xl">
                  Fiche gratuite ou offres Partenaire avec services réservables et articles
                  publi-rédactionnels dédiés.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('ajouter-golf')}
                className="min-h-[46px] px-6 rounded-full bg-white text-[#092817] hover:bg-[#DCEBE1] text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Inscrire mon golf</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        {/* Coachs */}
        {activeTab === 'coachs' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {filteredCoaches.map((coach) => {
              const isBooked = bookedCoachId === coach.id;
              return (
                <article
                  key={coach.id}
                  className="bento-card rounded-3xl p-6 flex flex-col h-full justify-between"
                >
                  <div>
                    <div className="flex items-start gap-3.5 mb-4">
                      <div className="h-12 w-12 rounded-2xl bg-[#092817] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                        {coach.name
                          .split(' ')
                          .map((p) => p[0])
                          .join('')}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#165335] flex items-center gap-1">
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{coach.certification}</span>
                        </p>
                        <h2 className="text-lg font-extrabold text-[#092817]">{coach.name}</h2>
                        <p className="text-xs text-[#37473E]">{coach.club}</p>
                      </div>
                    </div>
                    <p className="text-sm text-[#0F1F16] leading-relaxed">{coach.bio}</p>
                    <dl className="mt-4 pt-3 border-t border-[#BCCAC0] space-y-1.5 text-xs">
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#37473E]">Spécialité</dt>
                        <dd className="font-semibold text-[#092817] text-right">{coach.specialty}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#37473E]">Tarif</dt>
                        <dd className="font-bold text-[#6A3F03] tabular-nums">{coach.sessionRate}</dd>
                      </div>
                    </dl>
                  </div>

                  <button
                    type="button"
                    onClick={() => setBookedCoachId(coach.id)}
                    className={`mt-5 w-full min-h-[44px] rounded-full text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                      isBooked
                        ? 'bg-[#DCEBE1] text-[#092817]'
                        : 'bg-[#092817] hover:bg-[#165335] text-white'
                    }`}
                  >
                    {isBooked ? (
                      <>
                        <Check className="h-4 w-4 text-[#165335]" aria-hidden="true" />
                        <span>Demande envoyée</span>
                      </>
                    ) : (
                      <span>Demander un créneau</span>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        )}

        {/* Tournois (lien vers page dédiée Événements) */}
        {activeTab === 'tournois' && (
          <div className="space-y-4">
            <div className="bento-card rounded-3xl overflow-hidden divide-y divide-[#BCCAC0]">
              {events.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#B33F0B] flex items-center gap-1.5 tabular-nums">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.dateLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.category}</span>
                    </p>
                    <h2 className="text-lg font-extrabold text-[#092817] mt-1">{t.name}</h2>
                    <p className="text-xs sm:text-sm text-[#37473E] mt-0.5">
                      {t.club}, {t.city} ({t.country}) · {t.priceLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('evenements')}
                    className="min-h-[40px] px-4 rounded-full bg-[#092817] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Voir & s’inscrire
                  </button>
                </div>
              ))}
            </div>
            <div className="text-center">
              <button
                type="button"
                onClick={() => onNavigate('evenements')}
                className="min-h-[44px] px-6 rounded-full bg-white border border-[#BCCAC0] text-sm font-semibold text-[#092817] hover:bg-[#DCEBE1] cursor-pointer"
              >
                Ouvrir la page Événements complète →
              </button>
            </div>
          </div>
        )}

        {/* Back-office Golf Pro : Réservations & demandes */}
        {activeTab === 'espace-pro' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-3.5">
              <div className="mb-2">
                <h2 className="text-2xl font-extrabold text-[#092817]">
                  Réservations & demandes de cours
                </h2>
                <p className="text-xs sm:text-sm text-[#37473E]">
                  Gérez les demandes reçues depuis votre fiche club et vos annonces.
                </p>
              </div>

              {BOOKINGS_OPS.map((item) => {
                const isAccepted = item.confirmed || acceptedBookingIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className={`bento-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 ${
                      !isAccepted ? 'ring-1 ring-[#B33F0B]/25' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4 sm:w-52 shrink-0">
                      <div className="w-12 text-center shrink-0">
                        <p className={`text-[11px] font-bold uppercase ${!isAccepted ? 'text-[#B33F0B]' : 'text-[#37473E]'}`}>
                          {item.dayLabel}
                        </p>
                        <p className="text-2xl font-extrabold text-[#092817] leading-none tabular-nums">
                          {item.dayNum}
                        </p>
                      </div>
                      <div className="space-y-1 text-xs text-[#37473E] min-w-0">
                        <p className="flex items-center gap-1.5 font-medium text-[#0F1F16] tabular-nums">
                          <Clock className="h-3.5 w-3.5 text-[#165335] shrink-0" aria-hidden="true" />
                          <span className="truncate">{item.time}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{item.location}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="flex items-center -space-x-2 shrink-0">
                        {item.initials.map((ini, i) => (
                          <span
                            key={ini + i}
                            className={`h-9 w-9 rounded-full border-2 border-white flex items-center justify-center text-[11px] font-bold ${
                              i === 0 ? 'bg-[#092817] text-white' : 'bg-[#DCEBE1] text-[#092817]'
                            }`}
                          >
                            {ini}
                          </span>
                        ))}
                        {item.extraCount && (
                          <span className="h-9 w-9 rounded-full border-2 border-white bg-[#E7EEE6] text-[#092817] flex items-center justify-center text-[11px] font-bold">
                            {item.extraCount}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#092817] truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#37473E] truncate">
                          {item.note} ·{' '}
                          <span className={isAccepted ? 'text-[#165335] font-semibold' : 'text-[#B33F0B] font-semibold'}>
                            {isAccepted ? 'Confirmé' : 'En attente'}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 sm:ml-auto">
                      {isAccepted ? (
                        <span className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-full bg-[#DCEBE1] text-[#165335] text-xs font-semibold">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Validé</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAcceptBooking(item.id)}
                          className="w-full sm:w-auto min-h-[42px] px-5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                        >
                          Accepter
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className="lg:col-span-4 bento-card rounded-3xl p-6 space-y-4">
              <h3 className="text-lg font-extrabold text-[#092817]">Outils propriétaires</h3>
              <p className="text-xs text-[#37473E] leading-relaxed">
                Enrichissez votre visibilité auprès des golfeurs locaux et de la diaspora.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('ajouter-golf')}
                className="w-full min-h-[44px] rounded-full bg-[#092817] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Ajouter un golf / médias
              </button>
              <button
                type="button"
                onClick={() => onNavigate('evenements')}
                className="w-full min-h-[44px] rounded-full bg-[#E7EEE6] text-[#092817] text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Publier un événement
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
