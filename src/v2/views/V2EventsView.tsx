import { useMemo, useState } from 'react';
import { Bookmark, CalendarPlus, Check, MapPin, RotateCcw, Search, Trophy } from 'lucide-react';
import { TournamentEntry } from '../../types';
import { SmartImage } from '../../components/ui/SmartImage';
import { exportTournamentToIcs } from '../../utils/icsExport';
import { useLanguage } from '../../i18n';

interface V2EventsViewProps {
  events: TournamentEntry[];
  registeredEventIds: string[];
  savedEventIds: string[];
  onToggleSaveEvent: (id: string) => void;
  onRegisterEvent: (id: string) => void;
  onOpenEvent: (event: TournamentEntry) => void;
}

export function V2EventsView({
  events,
  registeredEventIds,
  savedEventIds,
  onToggleSaveEvent,
  onRegisterEvent,
  onOpenEvent,
}: V2EventsViewProps) {
  const { lang } = useLanguage();
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('Toutes');
  const [month, setMonth] = useState('Tous');
  const [category, setCategory] = useState('Toutes');
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [onlyOfficial, setOnlyOfficial] = useState(false);

  const regions = [
    'Toutes',
    'Afrique de l’Ouest',
    'Afrique du Nord',
    'Afrique de l’Est',
    'Océan Indien',
    'Afrique Australe',
  ];
  const months = useMemo(() => ['Tous', ...Array.from(new Set(events.map((e) => e.month)))], [events]);
  const categories = useMemo(
    () => ['Toutes', ...Array.from(new Set(events.map((e) => e.category)))],
    [events]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((e) => {
      if (region !== 'Toutes' && e.region !== region) return false;
      if (month !== 'Tous' && e.month !== month) return false;
      if (category !== 'Toutes' && e.category !== category) return false;
      if (priceFilter === 'free' && !e.isFree) return false;
      if (priceFilter === 'paid' && e.isFree) return false;
      if (onlyOfficial && !e.officialBadge) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q) ||
        e.club.toLowerCase().includes(q) ||
        e.country.toLowerCase().includes(q)
      );
    });
  }, [events, query, region, month, category, priceFilter, onlyOfficial]);

  const reset = () => {
    setQuery('');
    setRegion('Toutes');
    setMonth('Tous');
    setCategory('Toutes');
    setPriceFilter('all');
    setOnlyOfficial(false);
  };

  const featuredEvent = filtered[0] || events[0];

  return (
    <div className="bg-white pb-24 md:pb-20">
      <div className="mx-auto max-w-[980px] px-4 sm:px-6 pt-6 sm:pt-10 space-y-8">
        {/* Bandeau photo d'ouverture L'Agenda */}
        {featuredEvent && (
          <section className="relative overflow-hidden rounded-[26px] min-h-[260px] sm:min-h-[300px] flex items-end bg-[#092817]">
            <SmartImage
              src={featuredEvent.image}
              alt={featuredEvent.name}
              containerClassName="absolute inset-0 w-full h-full"
              className="w-full h-full object-cover"
              loading="eager"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#092817]/95 via-[#092817]/60 to-[#092817]/20"
              aria-hidden="true"
            />
            <div className="relative z-10 p-6 sm:p-10 flex flex-col md:flex-row md:items-end justify-between gap-5 w-full">
              <div className="max-w-xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F08A5B]">
                  {lang === 'en' ? 'Continental Calendar' : 'Calendrier du continent'}
                </p>
                <h1 className="text-[32px] sm:text-[42px] font-extrabold text-white leading-tight mt-1">
                  {lang === 'en' ? 'Calendar' : "L'agenda"}
                </h1>
                <p className="text-[13.5px] text-[#DCE6DF] mt-1.5">
                  {lang === 'en'
                    ? 'Tournaments, Pro-Ams and clinics across Africa. Each registration earns +50 XP.'
                    : 'Tournois, Pro-Am, étapes féminines et initiations. Chaque inscription rapporte +50 XP.'}
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-4 py-2 text-[12px] font-semibold text-white shrink-0">
                <Trophy className="h-4 w-4 text-[#F08A5B]" aria-hidden="true" />
                <span>
                  {registeredEventIds.length} {lang === 'en' ? 'registered' : 'inscrit(s)'}
                </span>
              </div>
            </div>
          </section>
        )}

        {/* Filtres */}
        <section className="rounded-2xl bg-[#F2F6F3] border border-[#DCE5DD] p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            <div className="relative">
              <Search className="h-4 w-4 text-[#55665C] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ville, club, tournoi..."
                className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-white border border-[#DCE5DD] text-[13px]"
              />
            </div>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white border border-[#DCE5DD] text-[12.5px] font-semibold cursor-pointer"
            >
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r === 'Toutes' ? 'Toutes régions' : r}
                </option>
              ))}
            </select>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white border border-[#DCE5DD] text-[12.5px] font-semibold cursor-pointer"
            >
              {months.map((m) => (
                <option key={m} value={m}>
                  {m === 'Tous' ? 'Tous les mois' : m}
                </option>
              ))}
            </select>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white border border-[#DCE5DD] text-[12.5px] font-semibold cursor-pointer"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === 'Toutes' ? 'Toutes catégories' : c}
                </option>
              ))}
            </select>
            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value as 'all' | 'free' | 'paid')}
              className="min-h-[40px] px-3 rounded-xl bg-white border border-[#DCE5DD] text-[12.5px] font-semibold cursor-pointer"
            >
              <option value="all">Tous tarifs</option>
              <option value="free">Gratuit</option>
              <option value="paid">Payant</option>
            </select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-[12px]">
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer text-[#092817]">
                <input
                  type="checkbox"
                  checked={onlyOfficial}
                  onChange={(e) => setOnlyOfficial(e.target.checked)}
                />
                <span>Officiels uniquement</span>
              </label>
              <button
                type="button"
                onClick={reset}
                className="text-[#B33F0B] hover:underline inline-flex items-center gap-1 font-semibold cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Réinitialiser</span>
              </button>
            </div>
            <span className="v2-mono text-[#55665C]">{filtered.length} rendez-vous</span>
          </div>
        </section>

        {/* Grille cartes photo façon Runweek */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-[#F2F6F3] border border-[#DCE5DD] p-10 text-center text-sm text-[#37473E]">
            Aucun événement ne correspond à ce filtre.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((ev) => {
              const isReg = registeredEventIds.includes(ev.id);
              const isSaved = savedEventIds.includes(ev.id);
              return (
                <article
                  key={ev.id}
                  className="group rounded-[22px] bg-white border border-[#DCE5DD] overflow-hidden flex flex-col shadow-[0_2px_10px_-4px_rgba(9,40,23,0.06)]"
                >
                  <div className="relative aspect-[16/10] bg-[#E7EFE9] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onOpenEvent(ev)}
                      className="block w-full h-full cursor-pointer"
                    >
                      <SmartImage
                        src={ev.image}
                        alt={ev.name}
                        containerClassName="w-full h-full"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </button>
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#092817]/75 via-transparent to-transparent"
                      aria-hidden="true"
                    />
                    <span className="absolute top-3 left-3 bg-[#092817] text-white text-[10.5px] font-bold px-2.5 py-1 rounded-full">
                      {ev.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleSaveEvent(ev.id)}
                      aria-label={isSaved ? 'Retirer' : 'Garder'}
                      className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/95 hover:bg-white flex items-center justify-center shadow-sm cursor-pointer"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          isSaved ? 'fill-[#B33F0B] text-[#B33F0B]' : 'text-[#092817]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <span className="pointer-events-none absolute right-3 bottom-2.5 text-[11px] font-semibold text-white">
                      {ev.country}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-baseline gap-2.5">
                        <span className="v2-mono text-[28px] font-extrabold text-[#B33F0B] leading-none">
                          {ev.dayNum}
                        </span>
                        <span className="text-[12px] font-medium text-[#55665C]">{ev.month}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenEvent(ev)}
                        className="text-left mt-2 cursor-pointer"
                      >
                        <h2 className="text-[17px] font-extrabold text-[#092817] group-hover:text-[#165335] leading-snug">
                          {ev.name}
                        </h2>
                      </button>
                      <p className="text-[12px] text-[#55665C] mt-1.5 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#B33F0B] shrink-0" aria-hidden="true" />
                        <span className="truncate">{ev.city} · {ev.club}</span>
                      </p>
                      <p className="text-[12px] text-[#37473E] mt-1.5">
                        {ev.format} · {ev.spotsLeft} places · <strong className="v2-mono">{ev.priceLabel}</strong>
                      </p>
                    </div>

                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => onOpenEvent(ev)}
                        className="w-full min-h-[36px] px-4 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-[12px] font-semibold cursor-pointer transition-colors"
                      >
                        {lang === 'en' ? 'Event details →' : 'Voir le détail →'}
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onRegisterEvent(ev.id)}
                          className={`flex-1 min-h-[36px] px-3 rounded-full text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                            isReg
                              ? 'bg-[#E5EFE8] text-[#165335] border border-[#165335]'
                              : 'bg-[#B33F0B] hover:bg-[#923107] text-white'
                          }`}
                        >
                          {isReg && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                          <span>
                            {isReg
                              ? lang === 'en' ? 'Registered' : 'Inscrit'
                              : lang === 'en' ? 'RSVP (+50 XP)' : "S'inscrire (+50 XP)"}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => exportTournamentToIcs(ev)}
                          title={lang === 'en' ? 'Add to calendar (.ics)' : 'Ajouter à mon agenda (.ics)'}
                          aria-label={lang === 'en' ? 'Export .ics calendar' : 'Exporter .ics'}
                          className="h-9 w-9 shrink-0 rounded-full border border-[#DCE5DD] bg-[#F2F6F3] hover:border-[#092817] text-[#092817] flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
