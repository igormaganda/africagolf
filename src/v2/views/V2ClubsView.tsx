import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { AppView, ClubEntry } from '../../types';
import { SmartImage } from '../../components/ui/SmartImage';
import { useLanguage } from '../../i18n';

interface V2ClubsViewProps {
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
];

export function V2ClubsView({ clubs, onOpenClub, onNavigate }: V2ClubsViewProps) {
  const { lang } = useLanguage();
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('Toutes');
  const [country, setCountry] = useState('Tous');
  const [holes, setHoles] = useState<'all' | '18' | '9'>('all');
  const [onlyServices, setOnlyServices] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'name' | 'holes' | 'length'>('featured');

  const clubOnly = useMemo(() => clubs.filter((c) => c.type === 'Club'), [clubs]);
  const countries = useMemo(() => {
    const pool = region === 'Toutes' ? clubOnly : clubOnly.filter((c) => c.region === region);
    return Array.from(new Set(pool.map((c) => c.country))).sort((a, b) => a.localeCompare(b));
  }, [clubOnly, region]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = clubOnly.filter((c) => {
      if (region !== 'Toutes' && c.region !== region) return false;
      if (country !== 'Tous' && c.country !== country) return false;
      if (holes === '18' && c.specs.holes < 18) return false;
      if (holes === '9' && c.specs.holes !== 9) return false;
      if (onlyServices && (!c.services || c.services.length === 0)) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.specs.architect.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'holes') return b.specs.holes - a.specs.holes;
      if (sortBy === 'length') return b.specs.lengthMeters - a.specs.lengthMeters;
      return Number(Boolean(b.premium)) - Number(Boolean(a.premium));
    });
  }, [clubOnly, query, region, country, holes, onlyServices, sortBy]);

  const reset = () => {
    setQuery('');
    setRegion('Toutes');
    setCountry('Tous');
    setHoles('all');
    setOnlyServices(false);
    setSortBy('featured');
  };

  return (
    <div className="bg-[#FFFFFF] pb-24 md:pb-20">
      <div className="mx-auto max-w-[980px] px-4 sm:px-6 pt-6 sm:pt-10">
        <section className="pb-6 border-b border-[#092817] flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="v2-mono text-xs uppercase tracking-wider text-[#165335] font-semibold">
              {lang === 'en' ? 'Course Atlas' : 'Atlas technique des parcours'}
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#092817] mt-1">
              {lang === 'en' ? 'Clubs' : 'Les clubs'}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('ajouter-golf')}
            className="min-h-[40px] px-4 rounded-md bg-[#B33F0B] hover:bg-[#923107] text-white text-xs font-semibold cursor-pointer self-start md:self-auto"
          >
            {lang === 'en' ? '+ Add my club' : '+ Référencer mon club'}
          </button>
        </section>

        {/* Barre filtres */}
        <section className="py-5 border-b border-[#DCE5DD] space-y-3 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="relative md:col-span-4">
              <Search className="h-4 w-4 text-[#55665C] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'en' ? 'Club, city, country...' : 'Club, ville, pays, architecte...'}
                className="w-full min-h-[40px] pl-9 pr-3 rounded-md bg-white border border-[#DCE5DD] text-sm"
              />
            </div>
            <select
              value={region}
              onChange={(e) => {
                setRegion(e.target.value);
                setCountry('Tous');
              }}
              className="md:col-span-2 min-h-[40px] px-3 rounded-md bg-white border border-[#DCE5DD] text-xs font-semibold cursor-pointer"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r === 'Toutes' ? 'Toutes régions' : r}
                </option>
              ))}
            </select>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="md:col-span-2 min-h-[40px] px-3 rounded-md bg-white border border-[#DCE5DD] text-xs font-semibold cursor-pointer"
            >
              <option value="Tous">Tous pays</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={holes}
              onChange={(e) => setHoles(e.target.value as 'all' | '18' | '9')}
              className="md:col-span-2 min-h-[40px] px-3 rounded-md bg-white border border-[#DCE5DD] text-xs font-semibold cursor-pointer"
            >
              <option value="all">Tous parcours</option>
              <option value="18">18 trous et +</option>
              <option value="9">9 trous</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'name' | 'holes' | 'length')}
              className="md:col-span-2 min-h-[40px] px-3 rounded-md bg-white border border-[#DCE5DD] text-xs font-semibold cursor-pointer"
            >
              <option value="featured">Mis en avant</option>
              <option value="name">Nom A–Z</option>
              <option value="holes">Nombre de trous</option>
              <option value="length">Longueur</option>
            </select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyServices}
                  onChange={(e) => setOnlyServices(e.target.checked)}
                />
                <span>Services réservables uniquement</span>
              </label>
              <button
                type="button"
                onClick={reset}
                className="text-[#37473E] hover:text-[#092817] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Réinitialiser</span>
              </button>
            </div>
            <span className="v2-mono text-[#55665C]">{filtered.length} parcours</span>
          </div>
        </section>

        {/* Fiches techniques 2 colonnes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((club) => (
            <article
              key={club.id}
              className="bg-white border border-[#DCE5DD] hover:border-[#092817] transition-colors flex flex-col sm:flex-row group"
            >
              <button
                type="button"
                onClick={() => onOpenClub(club)}
                className="sm:w-52 shrink-0 bg-[#F2F6F3] overflow-hidden cursor-pointer"
              >
                <SmartImage
                  src={club.image}
                  alt={club.imageAlt}
                  containerClassName="aspect-[4/3] sm:h-full w-full"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </button>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="v2-mono text-[11px] text-[#55665C]">
                    {club.region} · {club.city}, {club.country}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenClub(club)}
                    className="text-left mt-1 cursor-pointer"
                  >
                    <h2 className="text-xl font-bold text-[#092817] group-hover:text-[#165335] transition-colors">
                      {club.name}
                    </h2>
                  </button>
                  <p className="text-xs text-[#37473E] mt-1.5 line-clamp-2">{club.tagline}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#DCE5DD] flex items-end justify-between gap-2">
                  <div className="v2-mono text-xs space-y-0.5">
                    <p className="font-bold text-[#092817]">
                      {club.specs.holes}T · PAR {club.specs.par}
                      {club.specs.lengthMeters > 0 ? ` · ${club.specs.lengthMeters} m` : ''}
                    </p>
                    <p className="text-[#37473E]">{club.specs.greenFeeVisitor}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenClub(club)}
                    className="text-xs font-bold text-[#165335] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                  >
                    Fiche →
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
