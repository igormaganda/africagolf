import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Share2,
  ShieldCheck,
  Shirt,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { ClubEntry, TournamentEntry } from '../../types';
import { SmartImage } from '../ui/SmartImage';
import { exportTournamentToIcs } from '../../utils/icsExport';
import { useLanguage } from '../../i18n';

interface EventDetailViewProps {
  event: TournamentEntry;
  linkedClub?: ClubEntry;
  relatedEvents: TournamentEntry[];
  isRegistered: boolean;
  isSaved: boolean;
  onBack: () => void;
  onRegisterEvent: (eventId: string) => void;
  onToggleSave: (eventId: string) => void;
  onOpenClub: (club: ClubEntry) => void;
  onSelectEvent: (event: TournamentEntry) => void;
}

export function EventDetailView({
  event,
  linkedClub,
  relatedEvents,
  isRegistered,
  isSaved,
  onBack,
  onRegisterEvent,
  onToggleSave,
  onOpenClub,
  onSelectEvent,
}: EventDetailViewProps) {
  const { t } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPlayers, setRegPlayers] = useState('1');
  const [regIndex, setRegIndex] = useState('');
  const [regNote, setRegNote] = useState('');
  const [regError, setRegError] = useState('');
  const [copied, setCopied] = useState(false);

  const filledCount = Math.max(0, event.totalSpots - event.spotsLeft);
  const fillPercent = Math.min(100, Math.round((filledCount / Math.max(1, event.totalSpots)) * 100));
  const lowSpots = event.spotsLeft > 0 && event.spotsLeft <= 10;

  const handleShare = () => {
    const shareText = `${event.name} (${event.dateLabel}, ${event.club}) — AfricaGolf`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.includes('@')) {
      setRegError('Veuillez renseigner votre nom complet et une adresse e-mail valide.');
      return;
    }
    setRegError('');
    onRegisterEvent(event.id);
  };

  const defaultSchedule = [
    {
      time: '07 h 30',
      title: 'Accueil des joueurs & émargement',
      detail: 'Vérification des inscriptions, remise des cartes de score et café au club-house.',
    },
    {
      time: '08 h 30',
      title: 'Premiers départs',
      detail: `${event.format} sur le parcours de ${event.club}.`,
    },
    {
      time: '13 h 30',
      title: 'Moment convivial & clôture',
      detail: 'Affichage des résultats et échanges entre participants.',
    },
  ];

  const schedule = event.schedule && event.schedule.length > 0 ? event.schedule : defaultSchedule;

  return (
    <div className="bg-[#E7EEE6] pb-20">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Barre de retour & actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[42px] px-4 rounded-full bg-white border border-[#B8C7BC] hover:bg-[#DCEBE1] text-[#092817] text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.events.backToEvents}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(event.id)}
              aria-label={isSaved ? t.events.saved : t.events.save}
              className={`min-h-[42px] px-4 rounded-full border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#092817] border-[#092817] text-white'
                  : 'bg-white border-[#B8C7BC] text-[#092817] hover:bg-[#DCEBE1]'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>{isSaved ? t.events.saved : t.events.save}</span>
            </button>

            <button
              type="button"
              onClick={() => exportTournamentToIcs(event)}
              className="min-h-[42px] px-4 rounded-full bg-white border border-[#B8C7BC] hover:bg-[#DCEBE1] text-[#092817] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <CalendarPlus className="h-4 w-4 text-[#165335]" aria-hidden="true" />
              <span>Agenda .ics</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="min-h-[42px] px-4 rounded-full bg-white border border-[#B8C7BC] hover:bg-[#DCEBE1] text-[#092817] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="h-4 w-4 text-[#165335]" aria-hidden="true" />
              ) : (
                <Share2 className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{copied ? t.events.linkCopied : t.events.share}</span>
            </button>
          </div>
        </div>

        {/* Hero détail */}
        <section className="bento-card rounded-[28px] overflow-hidden mb-7">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 relative">
              <SmartImage
                src={event.image}
                alt={event.name}
                containerClassName="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[280px] w-full"
                fallbackTitle={event.club}
              />
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-[#092817] text-white text-xs font-bold shadow-sm">
                  {event.category}
                </span>
                {event.officialBadge && (
                  <span className="px-3 py-1 rounded-full bg-white text-[#165335] text-xs font-bold shadow-sm inline-flex items-center gap-1 border border-[#B8C7BC]">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Officiel
                  </span>
                )}
                {event.sponsored && (
                  <span className="px-3 py-1 rounded-full bg-[#FFF5ED] text-[#B33F0B] border border-[#E5B89A] text-xs font-bold shadow-sm inline-flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    À la une
                  </span>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-white">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-14 h-16 rounded-2xl bg-[#E7EEE6] border border-[#B8C7BC] flex flex-col items-center justify-center shrink-0">
                    <span className="text-[11px] font-extrabold text-[#B33F0B] uppercase">
                      {event.dayLabel}
                    </span>
                    <span className="text-2xl font-extrabold text-[#092817] leading-none tabular-nums">
                      {event.dayNum}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#165335] tabular-nums">
                      {event.dateLabel}
                    </p>
                    <p className="text-xs font-medium text-[#37473E] mt-0.5">
                      {event.region ? `${event.region} · ` : ''}
                      {event.country}
                    </p>
                  </div>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#092817] leading-[1.15]">
                  {event.name}
                </h1>

                <p className="text-sm text-[#37473E] leading-relaxed mt-3">
                  {event.description}
                </p>

                {/* Métadonnées clés */}
                <dl className="mt-5 pt-5 border-t border-[#BCCAC0] grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <dt className="font-semibold text-[#37473E]">Format</dt>
                    <dd className="font-bold text-[#092817] mt-0.5">{event.format}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#37473E]">Niveau requis</dt>
                    <dd className="font-bold text-[#092817] mt-0.5">
                      {event.level || 'Tous niveaux'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#37473E]">Clôture inscriptions</dt>
                    <dd className="font-bold text-[#092817] mt-0.5 tabular-nums">
                      {event.registrationDeadline || '48 h avant le départ'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#37473E]">Tarif</dt>
                    <dd className="font-extrabold text-[#092817] text-sm mt-0.5 tabular-nums">
                      {event.priceLabel}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Jauge de places + bouton inscription */}
              <div className="mt-6 pt-5 border-t border-[#BCCAC0]">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className={`font-bold ${lowSpots ? 'text-[#B33F0B]' : 'text-[#165335]'}`}>
                    {lowSpots
                      ? `Plus que ${event.spotsLeft} places disponibles`
                      : `${event.spotsLeft} places restantes`}
                  </span>
                  <span className="font-semibold text-[#37473E] tabular-nums">
                    {filledCount} / {event.totalSpots} inscrits
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#DCEBE1] overflow-hidden border border-[#B8C7BC]">
                  <div
                    className={`h-full rounded-full transition-all ${
                      lowSpots ? 'bg-[#B33F0B]' : 'bg-[#165335]'
                    }`}
                    style={{ width: `${fillPercent}%` }}
                  />
                </div>

                {isRegistered ? (
                  <div className="mt-4 p-3.5 rounded-2xl bg-[#DCEBE1] border border-[#9BB9A5] flex items-center gap-2.5 text-[#092817]">
                    <Check className="h-5 w-5 text-[#165335] shrink-0" aria-hidden="true" />
                    <div className="text-xs">
                      <p className="font-extrabold">Pré-inscription enregistrée</p>
                      <p className="text-[#2F3E35]">
                        Confirmation envoyée selon les modalités de {event.club}.
                      </p>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(true);
                      setRegError('');
                    }}
                    className="mt-4 w-full min-h-[48px] rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-bold transition-colors cursor-pointer"
                  >
                    Réserver ma place — {event.priceLabel}
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Corps principal 2 colonnes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Colonne gauche : Présentation, Programme, Inclus */}
          <div className="lg:col-span-8 space-y-6">
            <section className="bento-card rounded-3xl p-6 sm:p-8">
              <h2 className="text-xl font-extrabold text-[#092817]">
                À propos de l’événement
              </h2>
              <p className="text-sm sm:text-base text-[#2F3E35] leading-relaxed mt-3">
                {event.longDescription || event.description}
              </p>

              {event.highlights && event.highlights.length > 0 && (
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {event.highlights.map((item) => (
                    <div
                      key={item}
                      className="rounded-2xl bg-[#E7EEE6] border border-[#B8C7BC] p-3.5 flex items-start gap-2"
                    >
                      <Check className="h-4 w-4 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                      <span className="text-xs font-bold text-[#092817] leading-snug">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Programme détaillé */}
            <section className="bento-card rounded-3xl p-6 sm:p-8">
              <h2 className="text-xl font-extrabold text-[#092817] flex items-center gap-2">
                <Clock className="h-5 w-5 text-[#165335]" aria-hidden="true" />
                <span>Programme indicatif</span>
              </h2>

              <ol className="mt-5 space-y-4">
                {schedule.map((step, idx) => (
                  <li
                    key={`${step.time}-${idx}`}
                    className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-5 pb-4 border-b border-[#BCCAC0] last:border-b-0 last:pb-0"
                  >
                    <span className="text-xs font-extrabold text-[#B33F0B] bg-[#FFF5ED] border border-[#E5B89A] px-3 py-1 rounded-full tabular-nums w-fit shrink-0">
                      {step.time}
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-[#092817]">{step.title}</p>
                      <p className="text-xs sm:text-sm text-[#37473E] mt-0.5 leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Ce qui est inclus */}
            {event.includedItems && event.includedItems.length > 0 && (
              <section className="bento-card rounded-3xl p-6 sm:p-8">
                <h2 className="text-xl font-extrabold text-[#092817]">
                  Ce qui est inclus dans l’inscription
                </h2>
                <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {event.includedItems.map((inc) => (
                    <li
                      key={inc}
                      className="flex items-start gap-2.5 text-sm text-[#0F1F16]"
                    >
                      <span className="mt-0.5 h-5 w-5 rounded-full bg-[#DCEBE1] text-[#165335] border border-[#9BB9A5] flex items-center justify-center shrink-0">
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                      <span className="font-medium leading-snug">{inc}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Colonne droite : Lieu, Organisateur, Code vestimentaire */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Club hôte */}
            <div className="bento-card rounded-3xl p-6">
              <p className="text-xs font-extrabold text-[#165335] uppercase tracking-wider">
                Club hôte
              </p>
              <h3 className="text-lg font-extrabold text-[#092817] mt-1">{event.club}</h3>
              <p className="text-sm text-[#37473E] flex items-center gap-1.5 mt-1">
                <MapPin className="h-4 w-4 text-[#B33F0B] shrink-0" aria-hidden="true" />
                <span>
                  {event.city}, {event.country}
                </span>
              </p>

              {linkedClub && (
                <>
                  <div className="mt-4 rounded-2xl overflow-hidden border border-[#B8C7BC]">
                    <SmartImage
                      src={linkedClub.image}
                      alt={linkedClub.name}
                      containerClassName="aspect-[16/9] w-full"
                      fallbackTitle={linkedClub.name}
                    />
                  </div>
                  <p className="text-xs text-[#37473E] leading-relaxed mt-3">
                    {linkedClub.tagline}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenClub(linkedClub)}
                    className="mt-4 w-full min-h-[42px] rounded-full bg-[#092817] hover:bg-[#165335] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Voir la fiche complète du golf</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {/* Informations pratiques & organisateur */}
            <div className="bento-card rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-extrabold text-[#092817]">
                Informations pratiques
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <Shirt className="h-4 w-4 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-[#092817]">Tenue</p>
                    <p className="text-[#37473E] mt-0.5 leading-relaxed">
                      {event.dressCode || 'Tenue de golf classique recommandée.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 pt-3 border-t border-[#BCCAC0]">
                  <Users className="h-4 w-4 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-[#092817]">Organisateur</p>
                    <p className="text-[#37473E] mt-0.5">
                      {event.organizerName || `Direction du club — ${event.club}`}
                    </p>
                  </div>
                </div>

                {event.organizerPhone && (
                  <div className="flex items-center gap-2.5 text-[#0F1F16] font-semibold">
                    <Phone className="h-4 w-4 text-[#165335] shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">{event.organizerPhone}</span>
                  </div>
                )}

                {event.organizerEmail && (
                  <div className="flex items-center gap-2.5 text-[#0F1F16] font-semibold break-all">
                    <Mail className="h-4 w-4 text-[#165335] shrink-0" aria-hidden="true" />
                    <span>{event.organizerEmail}</span>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>

        {/* Autres événements similaires */}
        {relatedEvents.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#092817] mb-5">
              Autres rendez-vous à découvrir
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedEvents.map((rel) => (
                <article
                  key={rel.id}
                  onClick={() => onSelectEvent(rel)}
                  className="bento-card rounded-3xl overflow-hidden flex flex-col cursor-pointer hover:border-[#165335] transition-colors group"
                >
                  <SmartImage
                    src={rel.image}
                    alt={rel.name}
                    containerClassName="aspect-[16/10] w-full"
                    fallbackTitle={rel.city}
                  />
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs font-bold text-[#165335] tabular-nums">
                      {rel.category} · {rel.dateLabel}
                    </p>
                    <h3 className="text-base font-extrabold text-[#092817] mt-1 leading-snug group-hover:text-[#165335] transition-colors">
                      {rel.name}
                    </h3>
                    <p className="text-xs text-[#37473E] mt-1.5">
                      {rel.club}, {rel.city}
                    </p>
                    <div className="mt-auto pt-4 flex items-center justify-between text-xs font-bold">
                      <span className="text-[#092817] tabular-nums">{rel.priceLabel}</span>
                      <span className="text-[#B33F0B]">Voir le détail →</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Tiroir pré-inscription */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#092817]/65 backdrop-blur-[2px] flex items-end sm:items-center justify-end"
          role="dialog"
          aria-modal="true"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full sm:max-w-md sm:h-full max-h-[92vh] overflow-y-auto bg-white p-6 sm:p-8 shadow-2xl rounded-t-3xl sm:rounded-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#BCCAC0]">
              <div>
                <p className="text-xs font-bold text-[#165335] flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{event.dateLabel}</span>
                </p>
                <h2 className="text-xl font-extrabold text-[#092817] mt-1 leading-snug">
                  {event.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Fermer"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#092817] hover:bg-[#E7EEE6] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {isRegistered ? (
              <div className="mt-8 space-y-4">
                <div className="p-5 rounded-2xl bg-[#DCEBE1] border border-[#9BB9A5] flex items-start gap-3">
                  <Check className="h-5 w-5 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-extrabold text-[#092817]">
                      Pré-inscription enregistrée !
                    </p>
                    <p className="text-xs text-[#2F3E35] leading-relaxed mt-1">
                      Votre demande est transmise à <strong>{event.club}</strong>. Le règlement (
                      {event.priceLabel}) se fera selon les modalités envoyées par e-mail.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="w-full min-h-[44px] rounded-full bg-[#092817] text-white text-sm font-bold cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                <p className="text-xs text-[#37473E]">
                  {event.club}, {event.city} · Tarif :{' '}
                  <strong className="text-[#092817]">{event.priceLabel}</strong>
                </p>

                <div>
                  <label htmlFor="detail-reg-name" className="block text-xs font-bold text-[#092817] mb-1">
                    Prénom et nom *
                  </label>
                  <input
                    id="detail-reg-name"
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Lamine Koné"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#F4F7F3] text-sm text-[#0F1F16] placeholder:text-[#4B5B51] border border-[#BCCAC0]"
                  />
                </div>

                <div>
                  <label htmlFor="detail-reg-email" className="block text-xs font-bold text-[#092817] mb-1">
                    E-mail *
                  </label>
                  <input
                    id="detail-reg-email"
                    type="email"
                    inputMode="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="lamine@exemple.com"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#F4F7F3] text-sm text-[#0F1F16] placeholder:text-[#4B5B51] border border-[#BCCAC0]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="detail-reg-phone" className="block text-xs font-bold text-[#092817] mb-1">
                      Téléphone / WhatsApp
                    </label>
                    <input
                      id="detail-reg-phone"
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+225 07 00 00 00"
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F4F7F3] text-sm text-[#0F1F16] placeholder:text-[#4B5B51] border border-[#BCCAC0]"
                    />
                  </div>
                  <div>
                    <label htmlFor="detail-reg-players" className="block text-xs font-bold text-[#092817] mb-1">
                      Participants
                    </label>
                    <input
                      id="detail-reg-players"
                      type="text"
                      inputMode="numeric"
                      value={regPlayers}
                      onChange={(e) => setRegPlayers(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F4F7F3] text-sm text-[#0F1F16] tabular-nums border border-[#BCCAC0]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="detail-reg-index" className="block text-xs font-bold text-[#092817] mb-1">
                    Index ou niveau (optionnel)
                  </label>
                  <input
                    id="detail-reg-index"
                    type="text"
                    value={regIndex}
                    onChange={(e) => setRegIndex(e.target.value)}
                    placeholder="Ex. 14,5 ou débutant"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#F4F7F3] text-sm text-[#0F1F16] placeholder:text-[#4B5B51] border border-[#BCCAC0]"
                  />
                </div>

                <div>
                  <label htmlFor="detail-reg-note" className="block text-xs font-bold text-[#092817] mb-1">
                    Demande particulière (optionnel)
                  </label>
                  <textarea
                    id="detail-reg-note"
                    rows={2}
                    value={regNote}
                    onChange={(e) => setRegNote(e.target.value)}
                    placeholder="Location de série, caddie, départ matinal..."
                    className="w-full p-3 rounded-xl bg-[#F4F7F3] text-sm text-[#0F1F16] placeholder:text-[#4B5B51] border border-[#BCCAC0]"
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
    </div>
  );
}
