import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  Flame,
  MapPin,
  Minus,
  Pause,
  Play,
  Plus,
  Trophy,
} from 'lucide-react';
import { ARTICLES, COACHES, IMAGES } from '../../data/africgolfData';
import { getCoachPhoto } from '../../data/coachPhotos';
import { SHOP_PRODUCTS } from '../../data/shopData';
import { AppView, Article, ClubEntry, PersonaProfile, TournamentEntry } from '../../types';
import { WeeklySession } from '../types';
import { BADGE_DEFS, GamificationSnapshot, WEEKLY_CHALLENGES } from '../gamification';
import { SmartImage } from '../../components/ui/SmartImage';
import { useLanguage } from '../../i18n';

interface V2HomeViewProps {
  clubs: ClubEntry[];
  events: TournamentEntry[];
  profile: PersonaProfile;
  weeklySessions: WeeklySession[];
  onToggleSessionDone: (id: string) => void;
  onOpenArticle: (article: Article) => void;
  onOpenClub: (club: ClubEntry) => void;
  onOpenEvent: (event: TournamentEntry) => void;
  onNavigate: (view: AppView) => void;
  gamification: GamificationSnapshot;
  onToggleChallenge: (challengeId: string) => void;
}

const FAQ_ITEMS_FR = [
  {
    q: 'Le carnet Mon carnet est-il numérique ou imprimable ?',
    a: 'Il fonctionne directement dans votre navigateur (Agenda A5 hebdomadaire, Bloc-notes A6, carte de score, distances) et peut être imprimé proprement en format papier depuis le bouton « Imprimer ».',
  },
  {
    q: 'Quelles régions africaines sont couvertes par l’annuaire ?',
    a: 'AfricaGolf référence des parcours, académies, coachs et tournois en Afrique de l’Ouest, du Nord, Centrale, de l’Est, Australe et dans l’océan Indien.',
  },
  {
    q: 'La plateforme convient-elle si je débute au golf ?',
    a: 'Oui : vous pouvez filtrer les clubs avec practice et stages d’initiation, contacter un coach certifié ou suivre des séances simples dès la première semaine.',
  },
  {
    q: 'Comment inscrire mon club ou mon événement ?',
    a: 'Utilisez le bouton « Ajouter un golf » en haut à droite pour proposer une fiche club, enrichir les photos, services à réserver et coordonnées officielles.',
  },
  {
    q: 'Les paiements de La boutique sont-ils réels ?',
    a: 'La boutique est actuellement en mode aperçu de démonstration : aucun montant réel n’est débité. Les parcours prévus incluent CinetPay, Wave, Orange Money, MTN MoMo, M-Pesa, Stripe et PayPal.',
  },
  {
    q: 'L’index calculé dans Mon carnet est-il officiel ?',
    a: 'Non. L’index estimé affiché dans le carnet est un repère local pédagogique enregistré sur votre appareil et ne remplace pas votre index fédéral.',
  },
  {
    q: 'Mes notes et cartes restent-elles confidentielles ?',
    a: 'Toutes vos séances, notes A6, cartes de score et préférences sont conservées localement dans votre navigateur.',
  },
];

const FAQ_ITEMS_EN = [
  {
    q: 'Is Mon carnet digital or printable?',
    a: 'It runs right inside your browser (A5 weekly planner, A6 pocket notes, scorecard, club distances) and prints cleanly from the Print button.',
  },
  {
    q: 'Which African regions are covered?',
    a: 'AfricaGolf lists courses, academies, certified coaches and tournaments across West, North, Central, East, Southern Africa and the Indian Ocean.',
  },
  {
    q: 'Is it suitable for beginners?',
    a: 'Yes: you can filter driving ranges, introductory clinics, certified coaches and simple weekly sessions.',
  },
  {
    q: 'How do I list a golf club or event?',
    a: 'Click “Add a club” in the top-right corner to submit a course listing with photos, bookable services and official contact links.',
  },
  {
    q: 'Are shop payments live?',
    a: 'The shop runs in demo preview mode: no real charge is processed. Planned gateways include CinetPay, Wave, Orange Money, MTN MoMo, M-Pesa, Stripe and PayPal.',
  },
  {
    q: 'Is the estimated index official?',
    a: 'No. The estimated index inside your logbook is a local training reference and does not replace an official federation handicap.',
  },
  {
    q: 'Are my notes kept private?',
    a: 'All weekly plans, A6 notes, scorecards and preferences stay locally in your browser.',
  },
];

/** Radar SVG discret adapté aux couleurs AfricaGolf */
function GolfRadarChart({ lang }: { lang: 'fr' | 'en' }) {
  const axes = lang === 'en'
    ? ['Driving', 'Irons', 'Short game', 'Putting', 'Course IQ', 'Fitness']
    : ['Driver', 'Fers', 'Petit jeu', 'Putting', 'Stratégie', 'Régularité'];
  const values = [0.76, 0.68, 0.58, 0.82, 0.64, 0.72];
  const cx = 130;
  const cy = 112;
  const maxR = 76;

  const point = (idx: number, ratio: number) => {
    const angle = (Math.PI * 2 * idx) / axes.length - Math.PI / 2;
    return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
  };

  const gridRings = [0.33, 0.66, 1];
  const dataPath = values
    .map((v, i) => point(i, v).join(','))
    .join(' ');

  return (
    <div className="bg-white rounded-[20px] border border-[#DCE5DD] shadow-sm p-5 text-center">
      <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#092817]">
        {lang === 'en' ? 'My Golf Footprint' : 'Mon empreinte golfique'}
      </p>
      <svg viewBox="0 0 260 224" className="w-full max-w-[260px] mx-auto mt-1" aria-hidden="true">
        {gridRings.map((ring) => (
          <polygon
            key={ring}
            points={axes.map((_, i) => point(i, ring).join(',')).join(' ')}
            fill="none"
            stroke="#DCE5DD"
            strokeWidth="1"
          />
        ))}
        {axes.map((_, i) => {
          const [x, y] = point(i, 1);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke="#E6ECE7"
              strokeWidth="1"
            />
          );
        })}
        <polygon
          points={dataPath}
          fill="#165335"
          fillOpacity="0.18"
          stroke="#165335"
          strokeWidth="2"
        />
        {values.map((v, i) => {
          const [x, y] = point(i, v);
          return <circle key={i} cx={x} cy={y} r="3.5" fill="#B33F0B" />;
        })}
        {axes.map((label, i) => {
          const [x, y] = point(i, 1.24);
          return (
            <text
              key={label}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#37473E"
              fontSize="10"
              fontWeight="600"
            >
              {label}
            </text>
          );
        })}
      </svg>
      <p className="text-[11px] font-bold text-[#092817] mt-1">
        {lang === 'en'
          ? '6 families · 24 benchmarks · Local tracking'
          : '6 familles · 24 repères · Suivi local'}
      </p>
      <p className="text-[10px] text-[#55665C] mt-0.5">
        {lang === 'en'
          ? 'Educational simulation, non-certified'
          : 'Simulation pédagogique, non certifiée'}
      </p>
    </div>
  );
}

export function V2HomeView({
  clubs,
  events,
  profile,
  onOpenArticle,
  onOpenClub,
  onOpenEvent,
  onNavigate,
  gamification,
  onToggleChallenge,
}: V2HomeViewProps) {
  const { lang } = useLanguage();
  const [selectedMonth, setSelectedMonth] = useState('Tous');
  const [selectedCategory, setSelectedCategory] = useState('Toutes');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const featuredClub = clubs.find((c) => c.id === 'royal-golf-dar-es-salam') || clubs[0];
  const featuredCoach = COACHES.find((c) => c.id === 'nadia-kamau') || COACHES[0];
  const featuredArticle = ARTICLES[0];
  const featuredEvent = events[0];

  const heroSlides = useMemo(
    () => [
      {
        id: 'carnet',
        eyebrow: lang === 'en' ? 'CHOOSE · PRACTICE · NOTE' : 'CHOISIR · PRATIQUER · NOTER',
        titleLine1: lang === 'en' ? 'Make room for golf.' : 'Fais une place au golf.',
        titleLine2: lang === 'en' ? 'In your week.' : 'Dans ta semaine.',
        desc:
          lang === 'en'
            ? 'Plan your sessions, track scores, unlock weekly challenges and keep every feeling in your A5/A6 logbook.'
            : 'Choisis un parcours selon ton envie et ton temps, prends date dans ta semaine et garde une trace de tes sensations.',
        cta: lang === 'en' ? 'Open my logbook' : 'Ouvrir Mon carnet',
        meta: `${clubs.length} parcours · ${COACHES.length} coachs · Carnet A5 / A6`,
        image: IMAGES.heroFairway,
        objectPos: 'object-center',
        onAction: () => onNavigate('mon-golf'),
      },
      ...(featuredClub
        ? [
            {
              id: 'club',
              eyebrow:
                lang === 'en'
                  ? `COURSE SPOTLIGHT · ${featuredClub.country}`
                  : `GOLF À DÉCOUVRIR · ${featuredClub.country.toUpperCase()}`,
              titleLine1: featuredClub.name,
              titleLine2: `${featuredClub.specs.holes} trous · ${featuredClub.city}`,
              desc:
                featuredClub.detailCaption ||
                `${featuredClub.region} · Par ${featuredClub.specs.par} · Green fee ${featuredClub.specs.greenFeeVisitor}.`,
              cta: lang === 'en' ? 'Explore this course' : 'Découvrir ce golf',
              meta: `${featuredClub.region} · ${featuredClub.specs.greenFeeVisitor}`,
              image: featuredClub.image,
              objectPos: 'object-center',
              onAction: () => onOpenClub(featuredClub),
            },
          ]
        : []),
      {
        id: 'coach',
        eyebrow:
          lang === 'en'
            ? `COACH SPOTLIGHT · ${featuredCoach.country}`
            : `PORTRAIT DE COACH · ${featuredCoach.country.toUpperCase()}`,
        titleLine1: featuredCoach.name,
        titleLine2: featuredCoach.specialty,
        desc: featuredCoach.bio,
        cta: lang === 'en' ? 'Meet our coaches' : 'Découvrir ce coach',
        meta: `${featuredCoach.certification} · ${featuredCoach.city} · ${featuredCoach.sessionRate}`,
        image: getCoachPhoto(featuredCoach.id),
        objectPos: 'object-top',
        onAction: () => onNavigate('coachs'),
      },
      {
        id: 'article',
        eyebrow:
          lang === 'en'
            ? `FEATURED STORY · ${featuredArticle.rubrique}`
            : `ARTICLE À LA UNE · ${featuredArticle.rubrique.toUpperCase()}`,
        titleLine1: featuredArticle.title,
        titleLine2: featuredArticle.location,
        desc: featuredArticle.subtitle,
        cta: lang === 'en' ? 'Read the article' : "Lire l'article",
        meta: `${featuredArticle.author} · ${featuredArticle.readTime}`,
        image: featuredArticle.image,
        objectPos: 'object-center',
        onAction: () => onOpenArticle(featuredArticle),
      },
      ...(featuredEvent
        ? [
            {
              id: 'event',
              eyebrow:
                lang === 'en'
                  ? `UPCOMING EVENT · ${featuredEvent.month}`
                  : `ÉVÉNEMENT · ${featuredEvent.dateLabel.toUpperCase()}`,
              titleLine1: featuredEvent.name,
              titleLine2: `${featuredEvent.city}, ${featuredEvent.country}`,
              desc: `${featuredEvent.format} · ${featuredEvent.club} · ${featuredEvent.spotsLeft} places restantes.`,
              cta: lang === 'en' ? 'See event program' : 'Voir le programme',
              meta: `${featuredEvent.category} · ${featuredEvent.priceLabel}`,
              image: featuredEvent.image,
              objectPos: 'object-center',
              onAction: () => onOpenEvent(featuredEvent),
            },
          ]
        : []),
    ],
    [clubs, events, featuredArticle, featuredClub, featuredCoach, featuredEvent, lang, onNavigate, onOpenArticle, onOpenClub, onOpenEvent]
  );

  useEffect(() => {
    if (heroPaused || heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [heroPaused, heroSlides.length]);

  const activeSlide = heroSlides[heroIdx % heroSlides.length];

  const months = useMemo(
    () => ['Tous', ...Array.from(new Set(events.map((e) => e.month)))],
    [events]
  );
  const categories = useMemo(
    () => ['Toutes', ...Array.from(new Set(events.map((e) => e.category)))],
    [events]
  );

  const filteredEvents = useMemo(() => {
    return events
      .filter((e) => (selectedMonth === 'Tous' ? true : e.month === selectedMonth))
      .filter((e) => (selectedCategory === 'Toutes' ? true : e.category === selectedCategory))
      .slice(0, 3);
  }, [events, selectedMonth, selectedCategory]);

  const faqItems = lang === 'en' ? FAQ_ITEMS_EN : FAQ_ITEMS_FR;
  const shopDuo = SHOP_PRODUCTS.slice(0, 2);

  return (
    <div className="bg-white text-[#092817] pb-20 md:pb-24">
      <div className="mx-auto max-w-[980px] px-4 sm:px-6 pt-5 sm:pt-7 space-y-12 sm:space-y-16">
        {/* 1. HERO CARROUSEL ARRONDI (5 contenus variés : Carnet, Golf, Coach, Article, Événement) */}
        <section
          className="relative overflow-hidden rounded-[26px] sm:rounded-[30px] min-h-[430px] sm:min-h-[480px] flex items-center bg-[#092817]"
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
          aria-roledescription="carousel"
          aria-label="Sélection à la une AfricaGolf"
        >
          {heroSlides.map((slide, i) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-500 ${
                i === heroIdx ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
              aria-hidden={i !== heroIdx}
            >
              <SmartImage
                src={slide.image}
                alt={slide.titleLine1}
                containerClassName="w-full h-full"
                className={`w-full h-full object-cover ${slide.objectPos}`}
                loading={i === 0 ? 'eager' : 'lazy'}
              />
            </div>
          ))}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#092817]/95 via-[#092817]/80 to-[#092817]/28"
            aria-hidden="true"
          />

          <div className="relative z-10 w-full p-7 sm:p-12 md:p-14 pb-16 sm:pb-16 flex flex-col justify-between min-h-[430px] sm:min-h-[480px]">
            <div className="max-w-[580px] my-auto">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F08A5B] mb-3.5">
                {activeSlide.eyebrow}
              </p>
              <h1 className="text-[30px] sm:text-[44px] md:text-[48px] font-extrabold leading-[1.06] tracking-[-0.03em] text-white line-clamp-2">
                {activeSlide.titleLine1}
              </h1>
              <p className="text-[22px] sm:text-[32px] md:text-[36px] font-extrabold leading-[1.1] tracking-[-0.025em] text-[#F07D4B] mt-1">
                {activeSlide.titleLine2}
              </p>
              <p className="text-[14px] sm:text-[15px] text-[#DCE6DF] leading-relaxed mt-4 max-w-[470px] line-clamp-3">
                {activeSlide.desc}
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={activeSlide.onAction}
                  className="min-h-[44px] px-6 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-[13.5px] font-semibold cursor-pointer transition-colors shadow-sm"
                >
                  {activeSlide.cta}
                </button>
              </div>
              <p className="text-[11.5px] text-[#B9CCC0] mt-4">
                {activeSlide.meta}
              </p>
            </div>
          </div>

          {/* Contrôles carrousel discrets en bas */}
          <div className="absolute bottom-5 left-7 sm:left-12 right-7 sm:right-12 z-20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Diapositives">
              {heroSlides.map((slide, i) => {
                const active = i === heroIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={slide.titleLine1}
                    onClick={() => setHeroIdx(i)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      active ? 'w-8 bg-[#F07D4B]' : 'w-2.5 bg-white/40 hover:bg-white/75'
                    }`}
                  />
                );
              })}
              <span className="ml-2 v2-mono text-[11px] font-semibold text-white/80">
                0{heroIdx + 1} / 0{heroSlides.length}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setHeroPaused((p) => !p)}
                aria-label={heroPaused ? 'Relancer le défilement' : 'Mettre en pause'}
                className="h-8 w-8 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                {heroPaused ? (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setHeroIdx((p) => (p - 1 + heroSlides.length) % heroSlides.length)}
                aria-label="Contenu précédent"
                className="h-8 w-8 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setHeroIdx((p) => (p + 1) % heroSlides.length)}
                aria-label="Contenu suivant"
                className="h-8 w-8 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* 2. BANDEAU SPLIT "TES COMPÉTENCES" + RADAR (exact Runweek) */}
        <section className="rounded-[26px] sm:rounded-[30px] bg-gradient-to-br from-[#F2F6F3] to-[#E7EFE9] border border-[#DCE5DD] p-7 sm:p-10 md:p-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 space-y-4">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#55665C]">
              {lang === 'en' ? 'NEW · AFRICAGOLF 360' : 'NOUVEAU · AFRICAGOLF 360'}
            </p>
            <h2 className="text-[28px] sm:text-[34px] font-extrabold leading-[1.1] text-[#092817]">
              {lang === 'en' ? 'Your skills.' : 'Tes compétences.'}
              <span className="block">{lang === 'en' ? 'New horizons.' : 'De nouveaux horizons.'}</span>
            </h2>
            <p className="text-[14px] text-[#37473E] leading-relaxed">
              {lang === 'en'
                ? `Track your estimated index (${profile.estimatedIndex.toFixed(1)}), compare your key areas and plan your next golf goal.`
                : `Du practice au 18 trous : visualise tes acquis techniques, suis ton index estimé (${profile.estimatedIndex.toFixed(1)}) et construis ton prochain objectif.`}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('mon-golf')}
                className="min-h-[42px] px-5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-[13px] font-semibold cursor-pointer transition-colors"
              >
                {lang === 'en' ? 'Open my logbook' : 'Découvrir Mon carnet'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('coachs')}
                className="text-[13px] font-semibold text-[#165335] hover:underline underline-offset-4 cursor-pointer"
              >
                {lang === 'en' ? 'Find a coach' : 'Trouver un coach'}
              </button>
            </div>
          </div>

          <div className="md:col-span-6">
            <GolfRadarChart lang={lang} />
          </div>
        </section>

        {/* 3. TROIS CARTES VISUELLES "CHOISIS CE QUI TE FAIT PROGRESSER." (exact Runweek) */}
        <section>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#B33F0B]">
                {lang === 'en' ? 'ONE STEP AT A TIME' : 'UNE ÉTAPE À LA FOIS'}
              </p>
              <h2 className="text-[30px] sm:text-[38px] font-extrabold leading-[1.06] text-[#092817] mt-2">
                {lang === 'en' ? 'Choose what moves' : 'Choisis ce qui'}
                <span className="block text-[#B33F0B]">
                  {lang === 'en' ? 'your game forward.' : 'te fait progresser.'}
                </span>
              </h2>
            </div>
            <p className="text-[13px] text-[#55665C] max-w-[260px] leading-relaxed">
              {lang === 'en'
                ? 'A first round, sharper irons or fresh stories from the continent.'
                : 'Un premier départ, un peu plus de régularité ou l’envie de découvrir le continent.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                img: IMAGES.womenGolfers,
                badge: lang === 'en' ? 'STORIES & VOICES' : 'MÉDIA & RÉCITS',
                eyebrow: lang === 'en' ? 'STAY INFORMED' : 'SUIVRE LE CONTINENT',
                title: lang === 'en' ? "L'Actualité" : "L'Actualité",
                desc:
                  lang === 'en'
                    ? 'Long-form reports, player voices, technique pieces and regional golf news.'
                    : 'Grands formats, portraits de joueuses, technique et coulisses des clubs africains.',
                cta: lang === 'en' ? 'Read latest news' : "Lire l'actualité",
                action: () => onNavigate('actualites'),
              },
              {
                img: IMAGES.moroccoClub,
                badge: lang === 'en' ? 'COURSE ATLAS' : 'ATLAS DES PARCOURS',
                eyebrow: lang === 'en' ? 'PLAY & EXPLORE' : 'TROUVER TON PARCOURS',
                title: lang === 'en' ? 'Les clubs' : 'Les clubs',
                desc:
                  lang === 'en'
                    ? 'Filter 9/18-hole layouts, driving ranges, green fees and bookable services.'
                    : 'Filtre par région, trous, practice et services pour préparer ta prochaine sortie.',
                cta: lang === 'en' ? 'Explore clubs' : 'Explorer les clubs',
                action: () => onNavigate('clubs'),
              },
              {
                img: getCoachPhoto('nadia-kamau'),
                badge: lang === 'en' ? 'COACHING' : 'COACHING CERTIFIÉ',
                eyebrow: lang === 'en' ? 'VARIETY & PROGRESS' : 'AFFINER TON SWING',
                title: lang === 'en' ? 'Les coachs' : 'Les coachs',
                desc:
                  lang === 'en'
                    ? 'Connect with PGA-certified pros across Africa for private or weekend clinics.'
                    : 'Contacte des pros certifiés pour un bilan putting, petit jeu ou un stage week-end.',
                cta: lang === 'en' ? 'Meet the coaches' : 'Voir les coachs',
                action: () => onNavigate('coachs'),
              },
            ].map((card) => (
              <article
                key={card.title}
                className="rounded-[22px] border border-[#DCE5DD] bg-white overflow-hidden flex flex-col shadow-[0_2px_10px_-4px_rgba(9,40,23,0.06)]"
              >
                <div className="relative aspect-[16/10] bg-[#E7EFE9] overflow-hidden">
                  <SmartImage
                    src={card.img}
                    alt={card.title}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#092817]/75 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute left-3.5 bottom-3 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                    {card.badge}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#B33F0B]">
                      {card.eyebrow}
                    </p>
                    <h3 className="text-[20px] font-extrabold text-[#092817] mt-1 leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-[13px] text-[#37473E] leading-relaxed mt-2">
                      {card.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={card.action}
                    className="w-full min-h-[40px] px-4 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-[12.5px] font-semibold cursor-pointer transition-colors"
                  >
                    {card.cta}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 4. BANDEAU SOMBRE 3 ÉTAPES (exact Runweek) */}
        <section className="rounded-[26px] sm:rounded-[30px] bg-[#092817] text-white p-7 sm:p-11 md:p-12">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#F08A5B]">
            {lang === 'en' ? 'YOUR GOLF TAKES SHAPE' : 'TON GOLF PREND SA PLACE'}
          </p>
          <h2 className="text-[28px] sm:text-[36px] font-extrabold leading-[1.08] mt-2">
            {lang === 'en' ? 'From spark to ' : "De l'envie aux "}
            <span className="text-[#F08A5B]">
              {lang === 'en' ? 'first fairways.' : 'premiers fairways.'}
            </span>
          </h2>
          <p className="text-[13.5px] text-[#C8D8CE] mt-2.5">
            {lang === 'en'
              ? 'Pick your target. Schedule your round. Record what you learned.'
              : 'Choisis ton cap. Organise ton rendez-vous. Raconte ce que tu as vécu.'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mt-9 pt-8 border-t border-white/15">
            {[
              {
                Icon: Flag,
                title: lang === 'en' ? 'Save the date.' : 'Prends date.',
                desc:
                  lang === 'en'
                    ? 'A tournament or clinic to give your week a clear horizon.'
                    : 'Un tournoi ou un stage pour te donner envie et un prochain départ à noter.',
                cta: lang === 'en' ? 'Find an event' : 'Trouver un événement',
                action: () => onNavigate('evenements'),
              },
              {
                Icon: Calendar,
                title: lang === 'en' ? 'Make room for it.' : 'Fais-lui une place.',
                desc:
                  lang === 'en'
                    ? 'Slot your practice or 9 holes right into your A5 weekly planner.'
                    : 'Choisis ta séance, inscris-la dans ton Agenda A5 et avance à ton rythme.',
                cta: lang === 'en' ? 'Plan my week' : 'Organiser ma semaine',
                action: () => onNavigate('mon-golf'),
              },
              {
                Icon: BookOpen,
                title: lang === 'en' ? 'Keep a trace.' : 'Garde une trace.',
                desc:
                  lang === 'en'
                    ? 'Your feelings count. Jot down sensations and tips in your A6 pocket notes.'
                    : 'Tes sensations comptent. Note ton ressenti et tes repères dans le Bloc-notes A6.',
                cta: lang === 'en' ? 'Open my logbook' : 'Ouvrir mon carnet',
                action: () => onNavigate('mon-golf'),
              },
            ].map(({ Icon, title, desc, cta, action }) => (
              <div key={title} className="flex flex-col justify-between gap-5">
                <div>
                  <span className="inline-flex h-10 w-10 rounded-xl bg-white/10 border border-white/15 items-center justify-center text-[#F08A5B] mb-4">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <h3 className="text-[19px] font-extrabold text-white">{title}</h3>
                  <p className="text-[13px] text-[#C8D8CE] leading-relaxed mt-2">{desc}</p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={action}
                    className="min-h-[36px] px-4 rounded-full border border-white/30 hover:border-white hover:bg-white hover:text-[#092817] text-[12px] font-semibold text-white cursor-pointer transition-colors"
                  >
                    {cta}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. AGENDA FILTRABLE + 3 CARTES AVEC 3 BOUTONS (exact Runweek) */}
        <section>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#B33F0B]">
                {lang === 'en' ? 'A DESIRE. A DATE. A GOAL.' : 'UNE ENVIE. UNE DATE. UN OBJECTIF.'}
              </p>
              <h2 className="text-[28px] sm:text-[34px] font-extrabold leading-[1.08] text-[#092817] mt-2">
                {lang === 'en' ? 'Find your next event.' : 'Trouve ton prochain événement.'}
              </h2>
            </div>
            <p className="text-[13px] text-[#55665C] max-w-[260px]">
              {lang === 'en'
                ? 'From club opens to pro-ams: pick your next African rendezvous.'
                : 'De l’Open régional au Pro-Am : choisis ton prochain rendez-vous, puis prépare-le.'}
            </p>
          </div>

          {/* Barre de filtres blanche arrondie */}
          <div className="rounded-2xl border border-[#DCE5DD] bg-white p-4 mb-6 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-semibold text-[#55665C] mb-1">
                {lang === 'en' ? 'Month' : 'Mois'}
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full min-h-[38px] px-3 rounded-lg border border-[#DCE5DD] bg-white text-[13px] font-medium text-[#092817] cursor-pointer"
              >
                {months.map((m) => (
                  <option key={m} value={m}>
                    {m === 'Tous' ? (lang === 'en' ? 'All months' : 'Tous les mois') : m}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-semibold text-[#55665C] mb-1">
                {lang === 'en' ? 'Format' : 'Catégorie'}
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full min-h-[38px] px-3 rounded-lg border border-[#DCE5DD] bg-white text-[13px] font-medium text-[#092817] cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c === 'Toutes' ? (lang === 'en' ? 'All categories' : 'Toutes catégories') : c}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-4 flex items-center justify-between gap-2 sm:pb-0.5">
              <p className="text-[11px] text-[#55665C]">
                <span className="block font-bold uppercase text-[#092817]">
                  {lang === 'en' ? 'Selection' : 'La sélection AfricaGolf'}
                </span>
                <span className="v2-mono">{filteredEvents.length} / {events.length}</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedMonth('Tous');
                  setSelectedCategory('Toutes');
                }}
                className="min-h-[36px] px-3.5 rounded-lg border border-[#DCE5DD] hover:border-[#092817] text-[12px] font-semibold text-[#092817] cursor-pointer transition-colors"
              >
                {lang === 'en' ? 'Reset' : 'Réinitialiser'}
              </button>
            </div>
          </div>

          {/* 3 cartes événements (même structure Runweek) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {filteredEvents.map((ev) => (
              <article
                key={ev.id}
                className="rounded-[22px] border border-[#DCE5DD] bg-white overflow-hidden flex flex-col shadow-[0_2px_10px_-4px_rgba(9,40,23,0.06)]"
              >
                <div className="relative aspect-[16/10] bg-[#E7EFE9]">
                  <SmartImage
                    src={ev.image}
                    alt={ev.name}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute right-2.5 bottom-2.5 bg-white/95 text-[#092817] text-[10px] font-semibold px-2 py-0.5 rounded-full">
                    {ev.country}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="v2-mono text-[28px] font-extrabold text-[#B33F0B] leading-none">
                        {ev.dayNum}
                      </span>
                      <span className="text-[12px] text-[#55665C] font-medium">{ev.month}</span>
                    </div>
                    <h3 className="text-[17px] font-extrabold text-[#092817] leading-snug mt-2">
                      {ev.name}
                    </h3>
                    <span className="inline-block mt-2.5 bg-[#092817] text-white text-[10.5px] font-bold px-2.5 py-0.5 rounded">
                      {ev.category}
                    </span>
                    <p className="text-[12px] text-[#55665C] mt-2">
                      {ev.city} · {ev.club}
                    </p>
                    <p className="text-[11px] font-semibold text-[#B33F0B] mt-1.5">
                      {ev.priceLabel} · {ev.spotsLeft} places
                    </p>
                  </div>

                  {/* Stack exact de 3 boutons pilules Runweek */}
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => onOpenEvent(ev)}
                      className="w-full min-h-[36px] px-4 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-[12px] font-semibold cursor-pointer transition-colors"
                    >
                      {lang === 'en' ? 'Discover event →' : 'Découvrir la compétition →'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenEvent(ev)}
                      className="w-full min-h-[36px] px-4 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-[12px] font-semibold cursor-pointer transition-colors"
                    >
                      {lang === 'en' ? 'Details & registration ↗' : 'Informations et inscription ↗'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('mon-golf')}
                      className="w-full min-h-[36px] px-4 rounded-full bg-[#E5EFE8] hover:bg-[#D5E6DA] text-[#092817] text-[12px] font-semibold cursor-pointer transition-colors"
                    >
                      {lang === 'en' ? '+ Prepare this event' : '+ Préparer cette étape'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {filteredEvents.length === 0 && (
            <div className="rounded-2xl border border-[#DCE5DD] bg-[#F2F6F3] p-8 text-center text-sm text-[#37473E]">
              {lang === 'en'
                ? 'No events match this filter.'
                : 'Aucun événement ne correspond à ce filtre.'}
            </div>
          )}
        </section>

        {/* 5bis. COACHS EN IMAGES (3 portraits éditoriaux) */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#B33F0B]">
                {lang === 'en' ? 'CERTIFIED PROS' : 'SUR LE TERRAIN'}
              </p>
              <h2 className="text-[28px] sm:text-[34px] font-extrabold leading-[1.08] text-[#092817] mt-1.5">
                {lang === 'en' ? 'Train with local coaches.' : 'Progresse avec nos coachs.'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('coachs')}
              className="text-[13px] font-semibold text-[#165335] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              {lang === 'en' ? 'See all 6 coaches →' : 'Voir les 6 coachs →'}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {COACHES.slice(0, 3).map((coach) => (
              <article
                key={coach.id}
                className="group rounded-[22px] bg-white border border-[#DCE5DD] overflow-hidden flex flex-col shadow-[0_2px_10px_-4px_rgba(9,40,23,0.06)]"
              >
                <button
                  type="button"
                  onClick={() => onNavigate('coachs')}
                  className="relative aspect-[4/3] bg-[#E7EFE9] overflow-hidden cursor-pointer block"
                >
                  <SmartImage
                    src={getCoachPhoto(coach.id)}
                    alt={`${coach.name}, ${coach.city}`}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#092817]/75 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute left-3.5 bottom-3 text-[10.5px] font-bold uppercase tracking-wider text-white">
                    {coach.certification}
                  </span>
                </button>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-[16px] font-extrabold text-[#092817] truncate">
                      {coach.name}
                    </h3>
                    <p className="text-[12px] text-[#55665C] flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="h-3 w-3 text-[#B33F0B] shrink-0" aria-hidden="true" />
                      <span>{coach.city}, {coach.country}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('coachs')}
                    className="min-h-[32px] px-3 rounded-full bg-[#E5EFE8] hover:bg-[#092817] text-[#092817] hover:text-white text-[11.5px] font-semibold cursor-pointer transition-colors shrink-0"
                  >
                    {lang === 'en' ? 'Book' : 'Créneau'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 5ter. GAMIFICATION : DÉFIS & PROGRESSION XP */}
        <section className="rounded-[26px] sm:rounded-[30px] bg-[#F2F6F3] border border-[#DCE5DD] p-6 sm:p-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#B33F0B]">
                {lang === 'en' ? 'CHALLENGES & REWARDS' : 'DÉFIS & PROGRESSION'}
              </p>
              <h2 className="text-[26px] sm:text-[32px] font-extrabold text-[#092817] leading-tight mt-1.5">
                {lang === 'en' ? `Level ${gamification.level.level}` : `Niveau ${gamification.level.level}`} ·{' '}
                {lang === 'en' ? gamification.level.nameEn : gamification.level.nameFr}
              </h2>
              <p className="text-[13px] text-[#37473E] mt-1">
                <strong className="v2-mono text-[#092817]">{gamification.totalXp} XP</strong> ·{' '}
                {gamification.unlockedBadgeIds.length}/{BADGE_DEFS.length}{' '}
                {lang === 'en' ? 'badges unlocked' : 'badges débloqués'} ·{' '}
                <span className="inline-flex items-center gap-1 font-semibold text-[#B33F0B]">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  {gamification.streakDays} j
                </span>
              </p>
            </div>
            <div className="w-full md:w-64 space-y-2">
              <div className="h-2.5 rounded-full bg-white border border-[#DCE5DD] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#B33F0B] transition-all duration-300"
                  style={{ width: `${gamification.progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#55665C] v2-mono">
                <span>{gamification.progressPct}%</span>
                <span>{gamification.level.nextXp} XP</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {WEEKLY_CHALLENGES.slice(0, 3).map((ch) => {
              const done = gamification.completedChallengeIds.includes(ch.id);
              return (
                <div
                  key={ch.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 ${
                    done ? 'bg-[#E5EFE8] border-[#165335]' : 'bg-white border-[#DCE5DD]'
                  }`}
                >
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#B33F0B]">
                      {lang === 'en' ? ch.categoryEn : ch.categoryFr} · +{ch.xp} XP
                    </p>
                    <h3 className="text-[15px] font-extrabold text-[#092817] mt-1 leading-snug">
                      {lang === 'en' ? ch.titleEn : ch.titleFr}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleChallenge(ch.id)}
                    className={`w-full min-h-[34px] px-3 rounded-full text-[12px] font-semibold cursor-pointer inline-flex items-center justify-center gap-1 transition-colors ${
                      done
                        ? 'bg-[#165335] text-white'
                        : 'bg-[#092817] hover:bg-[#B33F0B] text-white'
                    }`}
                  >
                    {done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{done ? (lang === 'en' ? 'Completed' : 'Défi validé') : (lang === 'en' ? 'Complete' : 'Valider')}</span>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#37473E]">
              <Trophy className="h-4 w-4 text-[#B33F0B]" aria-hidden="true" />
              {lang === 'en'
                ? 'Earn XP from sessions, A6 notes, events & coach bookings.'
                : 'Gagne des XP grâce à tes séances, notes A6, inscriptions et réservations coach.'}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('mon-golf')}
              className="text-[12.5px] font-bold text-[#165335] hover:underline underline-offset-4 cursor-pointer"
            >
              {lang === 'en' ? 'See all badges & ranking →' : 'Tous les défis & classement →'}
            </button>
          </div>
        </section>

        {/* 6. BOUTIQUE DUO 2 COLONNES (exact Runweek "Agenda A5 / Bloc-notes A6") */}
        <section>
          <div className="mb-7">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#B33F0B]">
              {lang === 'en' ? 'THE AFRICAGOLF SHOP' : 'LA BOUTIQUE AFRICAGOLF'}
            </p>
            <h2 className="text-[28px] sm:text-[36px] font-extrabold leading-[1.08] text-[#092817] mt-2">
              {lang === 'en' ? 'Pick your gear. Keep a trace.' : 'Prends date. Garde une trace.'}
            </h2>
            <p className="text-[13.5px] text-[#55665C] mt-1.5">
              {lang === 'en'
                ? 'Demo catalog preview — no real charge processed.'
                : 'Une sélection essentielle pour tes parcours (aperçu démonstration, sans débit réel).'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {shopDuo.map((item) => (
              <article
                key={item.id}
                className="rounded-[24px] border border-[#DCE5DD] bg-white overflow-hidden flex flex-col shadow-[0_2px_10px_-4px_rgba(9,40,23,0.06)]"
              >
                <div className="bg-[#F2F6F3] aspect-[4/3] p-6 sm:p-8 flex items-center justify-center">
                  <div className="w-full h-full overflow-hidden rounded-xl border border-[#DCE5DD] bg-white">
                    <SmartImage
                      src={item.image}
                      alt={lang === 'en' ? item.nameEn : item.nameFr}
                      containerClassName="w-full h-full"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#B33F0B]">
                      {item.category} · {item.brand}
                    </p>
                    <h3 className="text-[22px] font-extrabold text-[#092817] mt-1 leading-snug">
                      {lang === 'en' ? item.nameEn : item.nameFr}
                    </h3>
                    <p className="text-[13.5px] font-semibold text-[#165335] mt-1">
                      {lang === 'en' ? item.descEn : item.descFr}
                    </p>
                    <ul className="mt-4 space-y-1.5 text-[12.5px] text-[#37473E] list-disc pl-4">
                      {item.specs.slice(0, 3).map((sp) => (
                        <li key={sp.labelFr}>
                          {lang === 'en' ? `${sp.labelEn}: ${sp.valueEn}` : `${sp.labelFr} : ${sp.valueFr}`}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="v2-mono text-[24px] font-extrabold text-[#092817]">
                      {item.priceEur.toFixed(2).replace('.', ',')} €
                    </p>
                    <p className="v2-mono text-[11.5px] text-[#55665C]">
                      ≈ {item.priceFcfa.toLocaleString('fr-FR')} FCFA · Wave, Orange Money, CinetPay, Stripe
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('golfshop')}
                      className="mt-4 min-h-[40px] px-5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-[12.5px] font-semibold cursor-pointer transition-colors"
                    >
                      {lang === 'en' ? 'Discover in shop' : 'Découvrir dans la boutique'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 7. BANDEAU DERNIER ARTICLE + FAQ ACCORDÉON (exact Runweek) */}
        <section className="max-w-[760px] mx-auto pt-4">
          <h2 className="text-[28px] sm:text-[34px] font-extrabold text-[#092817] mb-6">
            {lang === 'en' ? 'Frequently asked questions' : 'Questions fréquentes'}
          </h2>
          <div className="divide-y divide-[#DCE5DD] border-t border-b border-[#DCE5DD]">
            {faqItems.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="text-[14px] sm:text-[15px] font-semibold text-[#092817] group-hover:text-[#165335] transition-colors">
                      {item.q}
                    </span>
                    <span className="text-[#B33F0B] shrink-0">
                      {isOpen ? (
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-[13.5px] text-[#37473E] leading-relaxed pr-8">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-5 text-[12.5px] font-semibold">
            <button
              type="button"
              onClick={() => onOpenArticle(ARTICLES[0])}
              className="text-[#B33F0B] hover:underline underline-offset-4 cursor-pointer"
            >
              {lang === 'en' ? 'Read featured story ↗' : 'Lire le grand récit de la semaine ↗'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ajouter-golf')}
              className="text-[#165335] hover:underline underline-offset-4 cursor-pointer"
            >
              {lang === 'en' ? 'List a golf club ↗' : 'Référencer un club ↗'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
