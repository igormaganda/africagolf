import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Calendar,
  Check,
  Flag,
  Mail,
  MapPin,
  Plus,
  Users,
} from 'lucide-react';
import {
  ARTICLES,
  ESCAPADES,
  RUBRIQUES,
} from '../../data/africgolfData';
import { AppView, Article, ClubEntry, Rubrique, TournamentEntry } from '../../types';
import { SmartImage } from '../ui/SmartImage';

interface MediaHomeViewProps {
  clubs: ClubEntry[];
  events: TournamentEntry[];
  onOpenArticle: (article: Article) => void;
  onOpenClub: (club: ClubEntry) => void;
  onNavigate: (view: AppView) => void;
  savedArticleIds: string[];
  onToggleSaveArticle: (id: string) => void;
  premiumPreview: boolean;
}

export function MediaHomeView({
  clubs,
  events,
  onOpenArticle,
  onOpenClub,
  onNavigate,
  savedArticleIds,
  onToggleSaveArticle,
  premiumPreview,
}: MediaHomeViewProps) {
  const [selectedRubrique, setSelectedRubrique] = useState<Rubrique>('Toutes');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const leadArticle = ARTICLES[0];
  const secondaryArticles = ARTICLES.slice(1);
  const filteredArticles =
    selectedRubrique === 'Toutes'
      ? secondaryArticles
      : ARTICLES.filter((article) => article.rubrique === selectedRubrique);

  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !trimmed.includes('@') || !trimmed.includes('.')) {
      setNewsletterError('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    setNewsletterError('');
    setNewsletterDone(true);
  };

  return (
    <div className="bg-[#E7EEE6]">
      {/* 1. Hero lumineux */}
      <section className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-6">
        <div className="rounded-[28px] bg-gradient-to-b from-[#D4E7E0] via-[#E9F2EE] to-[#F7F9F5] border border-[#B0C6BA] overflow-hidden">
          <div className="px-6 sm:px-10 lg:px-14 pt-10 sm:pt-12 pb-8 text-center">
            <p className="text-xs font-semibold text-[#165335] mb-3">
              Le média-portail du golf africain
            </p>
            <h1 className="text-[32px] sm:text-[48px] lg:text-[56px] font-extrabold text-[#092817] leading-[1.06] tracking-tight max-w-4xl mx-auto">
              Chaque fairway africain a une histoire à jouer
            </h1>
            <p className="text-sm sm:text-base text-[#2F3E35] leading-relaxed mt-4 max-w-xl mx-auto">
              Récits de terrain, parcours en photos et vidéos, agenda des tournois et vitrine
              dédiée aux clubs du continent.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onOpenArticle(leadArticle)}
                className="min-h-[46px] px-6 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>Lire le grand format</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('evenements')}
                className="min-h-[46px] px-5 rounded-full bg-white hover:bg-[#DCEBE1] text-[#092817] border border-[#B0C6BA] text-sm font-semibold transition-colors cursor-pointer"
              >
                Voir les événements
              </button>
            </div>
          </div>

          <div className="px-4 sm:px-8 lg:px-12 pb-6 sm:pb-10">
            <div className="relative rounded-2xl overflow-hidden border border-white/60 shadow-lg">
              <SmartImage
                src={leadArticle.image}
                alt={leadArticle.imageAlt}
                loading="eager"
                containerClassName="aspect-[16/8] sm:aspect-[16/6.4] w-full"
                className="h-full w-full object-cover object-center"
                fallbackTitle={leadArticle.title}
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#092817]/65 via-transparent to-transparent"
                aria-hidden="true"
              />

              <div className="hidden md:flex flex-col justify-between absolute left-5 bottom-5 w-60 rounded-2xl bg-[#092817]/92 backdrop-blur-md text-white p-4 border border-white/15">
                <span className="text-[11px] font-medium text-[#E7F1EA]">Dynamique continent</span>
                <p className="text-3xl font-extrabold tabular-nums mt-1.5 leading-none">+9,8 %</p>
                <p className="text-[11px] text-[#E7F1EA] mt-1.5 leading-snug">
                  Tourisme golfique MO/Afrique (970 M$ en 2026)
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenClub(clubs[0])}
                className="hidden md:flex items-center gap-3.5 text-left absolute right-5 bottom-5 rounded-2xl bg-white/95 backdrop-blur-md p-3.5 pr-4 border border-[#BCCAC0] shadow-md hover:bg-white transition-colors max-w-[290px] cursor-pointer"
              >
                <div className="w-16 h-14 rounded-xl overflow-hidden shrink-0">
                  <SmartImage
                    src={clubs[0].image}
                    alt={clubs[0].imageAlt}
                    containerClassName="w-full h-full"
                    fallbackTitle={clubs[0].name}
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#165335]">Club à la une</p>
                  <p className="text-sm font-bold text-[#092817] truncate">{clubs[0].name}</p>
                  <p className="text-xs text-[#37473E] tabular-nums">
                    {clubs[0].city} · {clubs[0].specs.holes} trous
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* 2. Orientation rapide des 2 cibles principales (Golfeurs vs Propriétaires de golf) */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bento-card rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="h-11 w-11 rounded-2xl bg-[#DCEBE1] text-[#165335] flex items-center justify-center shrink-0">
                <Flag className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-[#165335]">Vous êtes golfeur</p>
                <p className="text-sm font-bold text-[#092817] mt-0.5">
                  Trouvez un parcours, inscrivez-vous à un tournoi et suivez votre jeu
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('mon-golf')}
              className="min-h-[42px] px-4 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mon carnet →
            </button>
          </div>

          <div className="bento-card rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#FFF5ED] to-white border-[#F3D8C6]">
            <div className="flex items-start gap-3.5">
              <span className="h-11 w-11 rounded-2xl bg-[#B33F0B] text-white flex items-center justify-center shrink-0">
                <Plus className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-[#B33F0B]">Vous gérez un golf</p>
                <p className="text-sm font-bold text-[#092817] mt-0.5">
                  Ajoutez photos/vidéos, services réservables et publi-rédactionnels
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('ajouter-golf')}
              className="min-h-[42px] px-4 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ajouter mon golf →
            </button>
          </div>
        </div>
      </section>

      {/* 3. Journal éditorial (incluant publi-rédactionnels transparents) + Agenda & Newsletter */}
      <section className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
              <div>
                <p className="text-xs font-semibold text-[#165335] mb-1">Le journal</p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#092817]">
                  Récits de terrain & contenus partenaires
                </h2>
              </div>
              <p className="text-xs text-[#37473E]">
                {filteredArticles.length} {filteredArticles.length > 1 ? 'articles' : 'article'}
              </p>
            </div>

            <div
              className="flex items-center gap-1.5 overflow-x-auto pb-4 no-scrollbar"
              role="tablist"
              aria-label="Filtrer par rubrique"
            >
              {RUBRIQUES.map((rubrique) => {
                const active = selectedRubrique === rubrique;
                return (
                  <button
                    key={rubrique}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedRubrique(rubrique)}
                    className={`min-h-[38px] px-4 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#092817] text-white'
                        : 'bg-white border border-[#BCCAC0] text-[#0F1F16] hover:bg-[#DCEBE1]'
                    }`}
                  >
                    {rubrique}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {filteredArticles.map((article) => {
                const saved = savedArticleIds.includes(article.id);
                return (
                  <article
                    key={article.id}
                    className="bento-card rounded-2xl overflow-hidden flex flex-col h-full group"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenArticle(article)}
                      className="text-left cursor-pointer"
                    >
                      <SmartImage
                        src={article.image}
                        alt={article.imageAlt}
                        containerClassName="aspect-[4/3] w-full"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        fallbackTitle={article.title}
                      />
                    </button>

                    <div className="p-5 flex flex-col flex-1 justify-between">
                      <div>
                        <p className="text-xs text-[#37473E] flex flex-wrap items-center gap-1.5 mb-2">
                          <span
                            className={`font-semibold ${
                              article.isSponsored ? 'text-[#6A3F03]' : 'text-[#165335]'
                            }`}
                          >
                            {article.isSponsored ? 'Contenu partenaire' : article.rubrique}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{article.readTime}</span>
                        </p>
                        <h3 className="text-base sm:text-lg font-bold text-[#092817] leading-snug">
                          <button
                            type="button"
                            onClick={() => onOpenArticle(article)}
                            className="text-left hover:text-[#165335] transition-colors cursor-pointer"
                          >
                            {article.title}
                          </button>
                        </h3>
                        <p className="text-xs sm:text-sm text-[#37473E] leading-relaxed mt-2 line-clamp-2">
                          {article.subtitle}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#BCCAC0] flex items-center justify-between gap-2">
                        <span className="text-xs text-[#37473E] truncate">
                          {article.isSponsored ? article.partnerName : article.author}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleSaveArticle(article.id)}
                          aria-label={saved ? 'Retirer des favoris' : 'Enregistrer'}
                          className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full text-[#37473E] hover:bg-[#DCEBE1] hover:text-[#092817] transition-colors cursor-pointer shrink-0"
                        >
                          <Bookmark
                            className="h-4 w-4"
                            fill={saved ? '#092817' : 'none'}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="bento-card rounded-3xl p-6">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#BCCAC0]">
                <h2 className="text-lg font-extrabold text-[#092817] flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#165335]" aria-hidden="true" />
                  <span>Prochains événements</span>
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('evenements')}
                  className="text-xs font-semibold text-[#165335] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Tout voir
                </button>
              </div>
              <ul className="divide-y divide-[#BCCAC0]">
                {events.slice(0, 4).map((t) => (
                  <li key={t.id} className="py-3.5">
                    <p className="text-xs font-semibold text-[#B33F0B] tabular-nums">
                      {t.dateLabel} · {t.category}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('evenements')}
                      className="text-sm font-bold text-[#092817] mt-0.5 leading-snug text-left hover:text-[#165335] cursor-pointer"
                    >
                      {t.name}
                    </button>
                    <p className="text-xs text-[#37473E] mt-1 flex items-center gap-1">
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{t.club}, {t.city}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bento-card rounded-3xl p-6 bg-gradient-to-br from-[#F2F7F4] to-white">
              <div className="flex items-center gap-2 text-[#165335] text-xs font-semibold mb-2">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>La lettre du jeudi</span>
              </div>
              <h3 className="text-lg font-extrabold text-[#092817] leading-snug">
                Recevez l’essentiel du golf africain
              </h3>
              <p className="text-xs sm:text-sm text-[#37473E] leading-relaxed mt-1.5">
                Un récit de terrain, une fiche club et les dates du week-end.
              </p>

              {newsletterDone ? (
                <div className="mt-4 p-3.5 rounded-2xl bg-[#DCEBE1] flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-xs text-[#092817] leading-relaxed">
                    Merci ! <strong>{newsletterEmail}</strong> est inscrit.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="mt-4 space-y-2.5" noValidate>
                  <label htmlFor="home-newsletter-email" className="sr-only">
                    Votre adresse e-mail
                  </label>
                  <input
                    id="home-newsletter-email"
                    type="email"
                    inputMode="email"
                    placeholder="prenom@exemple.com"
                    value={newsletterEmail}
                    onChange={(e) => {
                      setNewsletterEmail(e.target.value);
                      if (newsletterError) setNewsletterError('');
                    }}
                    className={`w-full min-h-[44px] px-4 rounded-full bg-white text-sm text-[#0F1F16] border ${
                      newsletterError ? 'border-[#992D1E]' : 'border-[#B0C6BA]'
                    }`}
                  />
                  {newsletterError && (
                    <p className="text-xs text-[#992D1E] pl-2" role="alert">
                      {newsletterError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="w-full min-h-[44px] rounded-full bg-[#092817] hover:bg-[#165335] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    S’inscrire gratuitement
                  </button>
                </form>
              )}
            </div>

            {!premiumPreview && (
              <div className="bento-card rounded-2xl p-5">
                <p className="text-[11px] font-medium text-[#37473E] mb-1">Partenaire</p>
                <p className="text-sm font-bold text-[#092817]">
                  Publiez votre publi-rédactionnel
                </p>
                <p className="text-xs text-[#37473E] leading-relaxed mt-1">
                  Présentez votre club, votre tournoi ou vos séjours dans un format reportage
                  clairement identifié.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('abonnement')}
                  className="mt-2 text-xs font-semibold text-[#B33F0B] hover:underline cursor-pointer"
                >
                  Voir les offres clubs →
                </button>
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* 4. Sélection Clubs & Escapades */}
      <section className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-2 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold text-[#165335] mb-1">Parcours & voyages</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#092817]">
              Fiches vérifiées & prochaines escapades
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('annuaire')}
            className="text-sm font-semibold text-[#165335] hover:text-[#092817] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <span>Tout l’annuaire</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {clubs.slice(0, 2).map((club) => (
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
                  <p className="text-xs text-[#37473E]">
                    {club.city}, {club.country} ·{' '}
                    <span className="text-[#165335] font-semibold">Vérifié</span>
                  </p>
                  <h3 className="text-lg font-extrabold text-[#092817] mt-1">{club.name}</h3>
                  <p className="text-xs sm:text-sm text-[#37473E] mt-1.5 leading-relaxed">
                    {club.tagline}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#BCCAC0] flex items-center justify-between text-xs tabular-nums">
                  <span className="font-medium text-[#0F1F16]">
                    {club.specs.holes} trous · Par {club.specs.par}
                  </span>
                  <span className="font-bold text-[#6A3F03]">{club.specs.greenFeeVisitor}</span>
                </div>
              </div>
            </article>
          ))}

          <article className="bento-card rounded-3xl overflow-hidden flex flex-col h-full bg-[#092817] text-white border-transparent">
            <SmartImage
              src={ESCAPADES[1].image}
              alt={ESCAPADES[1].imageAlt}
              containerClassName="aspect-[4/3] w-full"
              fallbackTitle={ESCAPADES[1].title}
            />
            <div className="p-5 flex flex-col flex-1 justify-between bg-[#092817]">
              <div>
                <p className="text-xs text-[#DCEBE1]/80 flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Escapade · {ESCAPADES[1].country}</span>
                </p>
                <h3 className="text-lg font-extrabold text-white mt-1">{ESCAPADES[1].title}</h3>
                <p className="text-xs sm:text-sm text-[#E7F1EA] mt-1.5">
                  {ESCAPADES[1].priceFrom}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('escapades')}
                className="mt-4 min-h-[42px] px-4 rounded-full bg-white text-[#092817] hover:bg-[#DCEBE1] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer self-start"
              >
                <span>Voir les escapades</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
