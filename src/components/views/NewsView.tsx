import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  Mail,
  Megaphone,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { ARTICLES, RUBRIQUES } from '../../data/africgolfData';
import { AppView, Article, Rubrique } from '../../types';
import { SmartImage } from '../ui/SmartImage';
import { useLanguage } from '../../i18n';

interface NewsViewProps {
  onOpenArticle: (article: Article) => void;
  savedArticleIds: string[];
  onToggleSaveArticle: (articleId: string) => void;
  onNavigate: (view: AppView) => void;
  premiumPreview: boolean;
}

export function NewsView({
  onOpenArticle,
  savedArticleIds,
  onToggleSaveArticle,
  onNavigate,
  premiumPreview,
}: NewsViewProps) {
  const { lang } = useLanguage();
  const [rubrique, setRubrique] = useState<Rubrique>('Toutes');
  const [query, setQuery] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSent, setNewsletterSent] = useState(false);

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARTICLES.filter((art) => {
      if (rubrique !== 'Toutes' && art.rubrique !== rubrique) return false;
      if (onlySaved && !savedArticleIds.includes(art.id)) return false;
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.subtitle.toLowerCase().includes(q) ||
        art.location.toLowerCase().includes(q) ||
        art.author.toLowerCase().includes(q)
      );
    });
  }, [rubrique, query, onlySaved, savedArticleIds]);

  const leadArticle = filteredArticles[0];
  const restArticles = filteredArticles.slice(1);
  const mostRead = ARTICLES.slice(0, 4);

  const handleNewsletter = (e: FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.includes('@')) return;
    setNewsletterSent(true);
    setNewsletterEmail('');
  };

  return (
    <div className="bg-[#E7EEE6] pb-20">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* En-tête Actualités */}
        <section className="rounded-[28px] bg-gradient-to-br from-[#D4E7E0] via-[#E9F2EE] to-white border border-[#B0C6BA] p-6 sm:p-8 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold text-[#165335] uppercase tracking-wider mb-1.5">
                {lang === 'en' ? 'AfricaGolf Newsroom' : 'Rédaction AfricaGolf'}
              </p>
              <h1 className="text-3xl sm:text-[40px] font-extrabold text-[#092817] leading-[1.08]">
                {lang === 'en'
                  ? 'News, field stories & partner features'
                  : 'Actualités, reportages & dossiers terrain'}
              </h1>
              <p className="text-sm sm:text-base text-[#2F3E35] mt-2 leading-relaxed">
                {lang === 'en'
                  ? 'Browse every editorial story by category, save reads for later and spot clearly labeled partner features.'
                  : 'Parcourez l’ensemble des articles par rubrique, gardez vos lectures en favoris et retrouvez nos contenus partenaires identifiés.'}
              </p>
            </div>

            <div className="relative lg:w-72 shrink-0">
              <label htmlFor="news-search" className="sr-only">
                Rechercher un article
              </label>
              <Search
                className="h-4 w-4 text-[#37473E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="news-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === 'en' ? 'Search title, city, author...' : 'Titre, ville, auteur...'
                }
                className="w-full min-h-[44px] pl-10 pr-4 rounded-full bg-white text-sm font-medium border border-[#B8C7BC] text-[#0F1F16] placeholder:text-[#4B5B51]"
              />
            </div>
          </div>

          {/* Barre de catégories */}
          <div className="mt-5 pt-5 border-t border-[#BCCAC0] flex flex-wrap items-center justify-between gap-3">
            <div
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
              role="tablist"
              aria-label="Filtrer par rubrique"
            >
              {RUBRIQUES.map((cat) => {
                const active = rubrique === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setRubrique(cat)}
                    className={`min-h-[38px] px-4 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#092817] text-white'
                        : 'bg-white border border-[#B8C7BC] text-[#092817] hover:bg-[#DCEBE1]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setOnlySaved((p) => !p)}
              aria-pressed={onlySaved}
              className={`min-h-[38px] px-4 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                onlySaved
                  ? 'bg-[#B33F0B] border-[#B33F0B] text-white'
                  : 'bg-white border-[#B8C7BC] text-[#092817] hover:bg-[#DCEBE1]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {lang === 'en' ? 'Saved' : 'Favoris'} ({savedArticleIds.length})
              </span>
            </button>
          </div>
        </section>

        {/* FORMAT PUB 1 : Leaderboard horizontal (970×90 / 728×90) — masqué en mode sans pub */}
        {!premiumPreview && (
          <aside
            aria-label="Espace publicitaire bannière haute"
            className="mb-7 rounded-2xl bg-white border border-dashed border-[#8EA395] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start sm:items-center gap-3">
              <span className="h-10 w-10 rounded-xl bg-[#FFF5ED] border border-[#E5B89A] text-[#B33F0B] flex items-center justify-center shrink-0">
                <Megaphone className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-extrabold text-[#B33F0B] uppercase tracking-wider">
                  {lang === 'en' ? 'Ad slot · Leaderboard 970×90' : 'Publicité · Bannière Leaderboard 970×90'}
                </p>
                <p className="text-sm font-bold text-[#092817]">
                  {lang === 'en'
                    ? 'Showcase your club, tournament or golf brand in front of engaged African golfers.'
                    : 'Mettez en avant votre club, tournoi ou marque auprès des golfeurs africains et de la diaspora.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('abonnement')}
              className="min-h-[40px] px-4 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-xs font-bold whitespace-nowrap cursor-pointer shrink-0"
            >
              {lang === 'en' ? 'Book this slot' : 'Réserver cet espace'}
            </button>
          </aside>
        )}

        {/* Grille principale : flux éditorial (8 cols) + colonne latérale pub & services (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Colonne éditoriale */}
          <div className="lg:col-span-8 space-y-6">
            {filteredArticles.length === 0 ? (
              <div className="bento-card rounded-3xl p-12 text-center">
                <p className="text-lg font-extrabold text-[#092817]">
                  {lang === 'en'
                    ? 'No stories match this filter.'
                    : 'Aucun article ne correspond à ce filtre.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setRubrique('Toutes');
                    setQuery('');
                    setOnlySaved(false);
                  }}
                  className="mt-4 min-h-[42px] px-5 rounded-full bg-[#092817] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Reset filters' : 'Réinitialiser les filtres'}</span>
                </button>
              </div>
            ) : (
              <>
                {/* Article vedette */}
                {leadArticle && (
                  <article className="bento-card rounded-3xl overflow-hidden group">
                    <button
                      type="button"
                      onClick={() => onOpenArticle(leadArticle)}
                      className="block w-full text-left cursor-pointer"
                    >
                      <SmartImage
                        src={leadArticle.image}
                        alt={leadArticle.imageAlt}
                        containerClassName="aspect-[16/9] w-full"
                        fallbackTitle={leadArticle.location}
                      />
                    </button>
                    <div className="p-6 sm:p-7">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <p className="text-xs font-bold flex items-center gap-2">
                          <span
                            className={
                              leadArticle.isSponsored ? 'text-[#B33F0B]' : 'text-[#165335]'
                            }
                          >
                            {leadArticle.isSponsored
                              ? lang === 'en'
                                ? 'Partner content'
                                : 'Contenu partenaire'
                              : leadArticle.rubrique}
                          </span>
                          <span className="text-[#37473E]" aria-hidden="true">·</span>
                          <span className="text-[#37473E]">{leadArticle.location}</span>
                          <span className="text-[#37473E]" aria-hidden="true">·</span>
                          <span className="text-[#37473E]">{leadArticle.readTime}</span>
                        </p>

                        <button
                          type="button"
                          onClick={() => onToggleSaveArticle(leadArticle.id)}
                          aria-label={savedArticleIds.includes(leadArticle.id) ? 'Retirer' : 'Enregistrer'}
                          className="min-h-[34px] min-w-[34px] rounded-full hover:bg-[#DCEBE1] text-[#092817] flex items-center justify-center cursor-pointer"
                        >
                          <Bookmark
                            className="h-4 w-4"
                            fill={savedArticleIds.includes(leadArticle.id) ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenArticle(leadArticle)}
                        className="text-left cursor-pointer"
                      >
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#092817] group-hover:text-[#165335] transition-colors leading-[1.15]">
                          {leadArticle.title}
                        </h2>
                      </button>
                      <p className="text-sm text-[#2F3E35] leading-relaxed mt-3">
                        {leadArticle.subtitle}
                      </p>

                      <div className="mt-5 pt-4 border-t border-[#BCCAC0] flex items-center justify-between text-xs font-bold">
                        <span className="text-[#37473E]">
                          {leadArticle.author} · {leadArticle.publishedAt}
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenArticle(leadArticle)}
                          className="text-[#B33F0B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>{lang === 'en' ? 'Read story' : 'Lire l’article'}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                )}

                {/* Grille des articles suivants */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {restArticles.slice(0, 2).map((art) => {
                    const isSaved = savedArticleIds.includes(art.id);
                    return (
                      <article
                        key={art.id}
                        className="bento-card rounded-3xl overflow-hidden flex flex-col group"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenArticle(art)}
                          className="block w-full cursor-pointer"
                        >
                          <SmartImage
                            src={art.image}
                            alt={art.imageAlt}
                            containerClassName="aspect-[16/10] w-full"
                            fallbackTitle={art.location}
                          />
                        </button>
                        <div className="p-5 flex-1 flex flex-col">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold mb-1.5">
                            <span className={art.isSponsored ? 'text-[#B33F0B]' : 'text-[#165335]'}>
                              {art.isSponsored
                                ? lang === 'en'
                                  ? 'Partner content'
                                  : 'Contenu partenaire'
                                : art.rubrique}
                            </span>
                            <button
                              type="button"
                              onClick={() => onToggleSaveArticle(art.id)}
                              aria-label="Enregistrer"
                              className="text-[#092817] hover:text-[#165335] cursor-pointer"
                            >
                              <Bookmark
                                className="h-3.5 w-3.5"
                                fill={isSaved ? 'currentColor' : 'none'}
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenArticle(art)}
                            className="text-left cursor-pointer"
                          >
                            <h3 className="text-base font-extrabold text-[#092817] group-hover:text-[#165335] leading-snug">
                              {art.title}
                            </h3>
                          </button>
                          <p className="text-xs text-[#37473E] leading-relaxed mt-2 line-clamp-2">
                            {art.subtitle}
                          </p>
                          <p className="mt-auto pt-4 text-[11px] font-semibold text-[#37473E]">
                            {art.location} · {art.readTime}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* FORMAT PUB 2 : Bannière native intégrée (In-feed) — masquée en mode sans pub */}
                {!premiumPreview && (
                  <aside
                    aria-label="Format natif partenaire"
                    className="rounded-3xl bg-[#092817] text-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
                  >
                    <div>
                      <p className="text-[11px] font-extrabold text-[#F2B78F] uppercase tracking-wider inline-flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {lang === 'en'
                            ? 'Native In-Feed · Sponsored Story'
                            : 'Format Natif In-Feed · Publi-rédactionnel'}
                        </span>
                      </p>
                      <h3 className="text-xl font-extrabold mt-1.5 leading-snug">
                        {lang === 'en'
                          ? 'Tell the story of your golf course with our editorial team.'
                          : 'Racontez l’histoire de votre parcours avec notre rédaction.'}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#E7F1EA] mt-1">
                        {lang === 'en'
                          ? 'Long-form feature + directory link + newsletter spotlight.'
                          : 'Reportage long format, renvoi direct vers votre fiche annuaire et relais newsletter.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('ajouter-golf')}
                      className="min-h-[44px] px-5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer shrink-0"
                    >
                      {lang === 'en' ? 'Publish a feature' : 'Lancer un publi-rédactionnel'}
                    </button>
                  </aside>
                )}

                {/* Suite de la grille */}
                {restArticles.length > 2 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {restArticles.slice(2).map((art) => {
                      const isSaved = savedArticleIds.includes(art.id);
                      return (
                        <article
                          key={art.id}
                          className="bento-card rounded-3xl overflow-hidden flex flex-col group"
                        >
                          <button
                            type="button"
                            onClick={() => onOpenArticle(art)}
                            className="block w-full cursor-pointer"
                          >
                            <SmartImage
                              src={art.image}
                              alt={art.imageAlt}
                              containerClassName="aspect-[16/10] w-full"
                              fallbackTitle={art.location}
                            />
                          </button>
                          <div className="p-5 flex-1 flex flex-col">
                            <div className="flex items-center justify-between gap-2 text-[11px] font-bold mb-1.5">
                              <span
                                className={art.isSponsored ? 'text-[#B33F0B]' : 'text-[#165335]'}
                              >
                                {art.isSponsored
                                  ? lang === 'en'
                                    ? 'Partner content'
                                    : 'Contenu partenaire'
                                  : art.rubrique}
                              </span>
                              <button
                                type="button"
                                onClick={() => onToggleSaveArticle(art.id)}
                                aria-label="Enregistrer"
                                className="text-[#092817] hover:text-[#165335] cursor-pointer"
                              >
                                <Bookmark
                                  className="h-3.5 w-3.5"
                                  fill={isSaved ? 'currentColor' : 'none'}
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => onOpenArticle(art)}
                              className="text-left cursor-pointer"
                            >
                              <h3 className="text-base font-extrabold text-[#092817] group-hover:text-[#165335] leading-snug">
                                {art.title}
                              </h3>
                            </button>
                            <p className="text-xs text-[#37473E] leading-relaxed mt-2 line-clamp-2">
                              {art.subtitle}
                            </p>
                            <p className="mt-auto pt-4 text-[11px] font-semibold text-[#37473E]">
                              {art.location} · {art.readTime}
                            </p>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Colonne latérale : Formats pub 300×250 & 300×600 + Newsletter + Populaires */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            {/* FORMAT PUB 3 : Pavé MPU 300×250 */}
            {!premiumPreview && (
              <div className="bento-card rounded-3xl p-5 border-dashed border-[#8EA395] text-center flex flex-col items-center justify-center min-h-[220px]">
                <span className="text-[11px] font-extrabold text-[#B33F0B] uppercase tracking-wider">
                  {lang === 'en' ? 'Ad · Rectangle 300×250' : 'Publicité · Pavé 300×250'}
                </span>
                <p className="text-base font-extrabold text-[#092817] mt-2 leading-snug">
                  {lang === 'en'
                    ? 'Promote an open tournament or golf getaway'
                    : 'Annoncez un tournoi ou un séjour golfique'}
                </p>
                <p className="text-xs text-[#37473E] mt-1.5 max-w-[230px]">
                  {lang === 'en'
                    ? 'High-visibility desktop & mobile slot inside News.'
                    : 'Visibilité constante desktop & mobile au cœur des Actualités.'}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('abonnement')}
                  className="mt-4 min-h-[38px] px-4 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-xs font-bold cursor-pointer"
                >
                  {lang === 'en' ? 'View ad formats' : 'Voir les formats pub'}
                </button>
              </div>
            )}

            {/* Newsletter */}
            <div className="bento-card rounded-3xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#165335]">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  Newsletter
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-[#092817] leading-snug">
                {lang === 'en'
                  ? 'Weekly African golf briefing'
                  : 'L’essentiel du golf africain chaque semaine'}
              </h3>
              {newsletterSent ? (
                <p className="text-xs font-bold text-[#165335] flex items-center gap-1.5">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Subscribed!' : 'Inscription enregistrée !'}</span>
                </p>
              ) : (
                <form onSubmit={handleNewsletter} className="space-y-2.5">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="prenom@exemple.com"
                    className="w-full min-h-[42px] px-4 rounded-full bg-[#F4F7F3] border border-[#B8C7BC] text-sm text-[#0F1F16] placeholder:text-[#4B5B51]"
                  />
                  <button
                    type="submit"
                    className="w-full min-h-[42px] rounded-full bg-[#092817] hover:bg-[#165335] text-white text-xs font-bold cursor-pointer"
                  >
                    {lang === 'en' ? 'Subscribe' : 'S’inscrire'}
                  </button>
                </form>
              )}
            </div>

            {/* Articles les plus lus */}
            <div className="bento-card rounded-3xl p-6">
              <h3 className="text-sm font-extrabold text-[#092817] uppercase tracking-wider mb-4">
                {lang === 'en' ? 'Most read' : 'Les plus lus'}
              </h3>
              <ol className="space-y-3.5">
                {mostRead.map((art, i) => (
                  <li key={art.id} className="flex items-start gap-3">
                    <span className="text-lg font-extrabold text-[#B33F0B] tabular-nums leading-none mt-0.5">
                      {i + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenArticle(art)}
                      className="text-left text-xs font-bold text-[#092817] hover:text-[#165335] leading-snug cursor-pointer"
                    >
                      {art.title}
                      <span className="block text-[11px] font-medium text-[#37473E] mt-0.5">
                        {art.location}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            {/* FORMAT PUB 4 : Demi-page 300×600 (compacté visuellement) */}
            {!premiumPreview && (
              <div className="rounded-3xl bg-gradient-to-b from-[#DCEBE1] to-white border border-dashed border-[#8EA395] p-6 text-center min-h-[300px] flex flex-col items-center justify-center">
                <span className="text-[11px] font-extrabold text-[#165335] uppercase tracking-wider">
                  {lang === 'en' ? 'Ad · Half-Page 300×600' : 'Publicité · Demi-page 300×600'}
                </span>
                <p className="text-lg font-extrabold text-[#092817] mt-3 leading-snug">
                  {lang === 'en'
                    ? 'Partner kit for resorts, banks & equipment brands'
                    : 'Kit média pour resorts, banques & équipementiers'}
                </p>
                <p className="text-xs text-[#2F3E35] mt-2 leading-relaxed">
                  {lang === 'en'
                    ? 'Targeted placement by country or region, always labeled transparently and removed for Premium readers.'
                    : 'Diffusion ciblée par pays ou région, toujours identifiée avec transparence et masquée pour les abonnés Premium.'}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('abonnement')}
                  className="mt-5 min-h-[42px] px-5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-xs font-bold cursor-pointer"
                >
                  {lang === 'en' ? 'Download media rates' : 'Consulter les tarifs B2B'}
                </button>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
