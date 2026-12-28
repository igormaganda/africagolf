import { useMemo, useState } from 'react';
import { Bookmark, Search } from 'lucide-react';
import { ARTICLES } from '../../data/africgolfData';
import { AppView, Article, Rubrique } from '../../types';
import { SmartImage } from '../../components/ui/SmartImage';
import { useLanguage } from '../../i18n';

interface V2NewsViewProps {
  onOpenArticle: (article: Article) => void;
  savedArticleIds: string[];
  onToggleSaveArticle: (id: string) => void;
  onNavigate: (view: AppView) => void;
  premiumPreview: boolean;
}

const RUBRIQUES: Rubrique[] = [
  'Toutes',
  'Parcours',
  'Joueurs & Voix',
  'Technique',
  'Patrimoine',
  'Tournois',
  'Voyage',
  'Partenaire',
];

export function V2NewsView({
  onOpenArticle,
  savedArticleIds,
  onToggleSaveArticle,
  onNavigate,
  premiumPreview,
}: V2NewsViewProps) {
  const { lang } = useLanguage();
  const [rubrique, setRubrique] = useState<Rubrique>('Toutes');
  const [query, setQuery] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARTICLES.filter((a) => {
      if (rubrique !== 'Toutes' && a.rubrique !== rubrique) return false;
      if (onlySaved && !savedArticleIds.includes(a.id)) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q)
      );
    });
  }, [rubrique, query, onlySaved, savedArticleIds]);

  const lead = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="bg-[#FFFFFF] pb-24 md:pb-20">
      <div className="mx-auto max-w-[980px] px-4 sm:px-6 pt-6 sm:pt-10">
        {/* Masthead */}
        <section className="pb-6 border-b border-[#092817] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="v2-mono text-xs uppercase tracking-wider text-[#165335] font-semibold">
              {lang === 'en' ? 'Journal & Field Dispatches' : 'Journal & reportages de terrain'}
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#092817] mt-1">
              {lang === 'en' ? 'News' : "L'Actualité"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="h-4 w-4 text-[#55665C] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'en' ? 'Search stories...' : 'Rechercher un récit...'}
                className="w-full min-h-[40px] pl-9 pr-3 bg-white border border-[#DCE5DD] rounded-md text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => setOnlySaved((v) => !v)}
              className={`min-h-[40px] px-3.5 rounded-md border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                onlySaved
                  ? 'bg-[#092817] border-[#092817] text-white'
                  : 'bg-white border-[#DCE5DD] text-[#092817]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'Saved' : 'Favoris'} ({savedArticleIds.length})</span>
            </button>
          </div>
        </section>

        {/* Catégories underline */}
        <div className="flex items-center gap-5 overflow-x-auto no-scrollbar border-b border-[#DCE5DD] mb-8">
          {RUBRIQUES.map((r) => {
            const active = rubrique === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRubrique(r)}
                className={`relative py-3 text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active ? 'text-[#092817] font-bold' : 'text-[#37473E] hover:text-[#092817]'
                }`}
              >
                {r}
                <span
                  className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[#165335] transition-opacity ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Emplacement partenaire horizontal discret (masqué en Premium) */}
        {!premiumPreview && (
          <div className="mb-8 border border-[#DCE5DD] bg-[#F2F6F3] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <p className="text-[#37473E]">
              <span className="v2-mono uppercase text-[#55665C] mr-2">Encart partenaire</span>
              {lang === 'en'
                ? 'Feature your club, tournament or golf brand in our weekly edition.'
                : 'Présentez votre club, tournoi ou marque dans le bandeau hebdomadaire.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('abonnement')}
              className="font-bold text-[#165335] hover:underline whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              {lang === 'en' ? 'Media kit →' : 'Offres médias →'}
            </button>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="py-16 text-center border border-[#DCE5DD] bg-white">
            <p className="text-base font-bold text-[#092817]">
              {lang === 'en' ? 'No stories match your filter.' : 'Aucun article ne correspond à votre recherche.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-10">
              {/* Article à la une */}
              {lead && (
                <article className="pb-8 border-b border-[#DCE5DD] group">
                  <button
                    type="button"
                    onClick={() => onOpenArticle(lead)}
                    className="block w-full text-left bg-[#F2F6F3] overflow-hidden cursor-pointer"
                  >
                    <SmartImage
                      src={lead.image}
                      alt={lead.imageAlt}
                      containerClassName="aspect-[16/9] w-full"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      loading="eager"
                    />
                  </button>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-xs text-[#55665C] v2-mono">
                      {lead.rubrique} · {lead.location} · {lead.publishedAt} · {lead.readTime}
                    </p>
                    <button
                      type="button"
                      onClick={() => onToggleSaveArticle(lead.id)}
                      aria-label="Sauvegarder"
                      className="text-xs font-semibold text-[#37473E] hover:text-[#165335] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 ${savedArticleIds.includes(lead.id) ? 'fill-[#165335] text-[#165335]' : ''}`}
                      />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenArticle(lead)}
                    className="text-left mt-2 cursor-pointer"
                  >
                    <h2 className="text-2xl sm:text-4xl font-extrabold text-[#092817] group-hover:text-[#165335] leading-tight transition-colors">
                      {lead.title}
                    </h2>
                  </button>
                  <p className="text-base text-[#37473E] mt-3 leading-relaxed max-w-2xl">
                    {lead.subtitle}
                  </p>
                </article>
              )}

              {/* Liste chronologique hairline */}
              <div className="divide-y divide-[#DCE5DD]">
                {rest.map((art) => {
                  const saved = savedArticleIds.includes(art.id);
                  return (
                    <article
                      key={art.id}
                      className="py-6 flex flex-col sm:flex-row gap-5 group"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenArticle(art)}
                        className="sm:w-52 shrink-0 overflow-hidden bg-[#F2F6F3] cursor-pointer"
                      >
                        <SmartImage
                          src={art.image}
                          alt={art.imageAlt}
                          containerClassName="aspect-[4/3] w-full"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </button>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs text-[#55665C] v2-mono">
                              {art.rubrique} · {art.location} · {art.readTime}
                            </p>
                            <button
                              type="button"
                              onClick={() => onToggleSaveArticle(art.id)}
                              aria-label="Sauvegarder"
                              className="cursor-pointer text-[#37473E] hover:text-[#165335]"
                            >
                              <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-[#165335] text-[#165335]' : ''}`} />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenArticle(art)}
                            className="text-left mt-1 cursor-pointer"
                          >
                            <h3 className="text-xl font-bold text-[#092817] group-hover:text-[#165335] leading-snug transition-colors">
                              {art.title}
                            </h3>
                          </button>
                          <p className="text-sm text-[#37473E] mt-1.5 line-clamp-2">{art.subtitle}</p>
                        </div>
                        <p className="text-xs text-[#55665C] mt-3">
                          {art.author} · {art.publishedAt}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Colonne éditoriale latérale */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="v2-paper-grid border border-[#092817] p-5 space-y-4">
                <p className="v2-mono text-[11px] uppercase tracking-wider text-[#165335] font-semibold">
                  {lang === 'en' ? 'Index — Most Read' : 'Index — Les plus lus'}
                </p>
                <ol className="divide-y divide-[#DCE5DD]">
                  {ARTICLES.slice(0, 4).map((a, idx) => (
                    <li key={a.id} className="py-3">
                      <button
                        type="button"
                        onClick={() => onOpenArticle(a)}
                        className="text-left flex items-start gap-3 group cursor-pointer"
                      >
                        <span className="v2-mono text-xs text-[#55665C] mt-0.5">0{idx + 1}.</span>
                        <span className="text-sm font-bold text-[#092817] group-hover:text-[#165335] leading-snug">
                          {a.title}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>

              {!premiumPreview && (
                <div className="border border-[#DCE5DD] bg-white p-5 space-y-2">
                  <p className="v2-mono text-[10px] uppercase tracking-wider text-[#55665C]">
                    Publi-rédactionnel · 300×250
                  </p>
                  <h3 className="text-lg font-extrabold text-[#092817]">
                    {lang === 'en' ? 'Put your club in front of travelling golfers' : 'Faites rayonner votre parcours auprès de la diaspora'}
                  </h3>
                  <p className="text-xs text-[#37473E] leading-relaxed">
                    {lang === 'en'
                      ? 'Dedicated stories, directory spotlight and event announcements.'
                      : 'Récit dédié, fiche enrichie photos/vidéos et mise en avant dans l’agenda.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('ajouter-golf')}
                    className="mt-2 min-h-[38px] px-4 rounded-md bg-[#092817] text-white text-xs font-semibold cursor-pointer"
                  >
                    {lang === 'en' ? 'List my club' : 'Référencer mon club'}
                  </button>
                </div>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
