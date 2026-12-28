import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ExternalLink,
  MapPin,
  Phone,
  Play,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Article, ClubEntry, ClubMediaItem, ClubService } from '../../types';
import { SmartImage } from '../ui/SmartImage';
import { GlossaryTerm } from '../ui/GlossaryTerm';
import { ClubWeatherCard } from '../weather/ClubWeatherCard';
import { VerifiedReviewsSection } from '../reviews/VerifiedReviewsSection';

interface ClubDetailViewProps {
  club: ClubEntry;
  onBack: () => void;
  linkedArticle?: Article;
  onOpenArticle: (article: Article) => void;
}

export function ClubDetailView({
  club,
  onBack,
  linkedArticle,
  onOpenArticle,
}: ClubDetailViewProps) {
  const [contactSent, setContactSent] = useState(false);
  const [activeMedia, setActiveMedia] = useState<ClubMediaItem | null>(null);
  const [bookingService, setBookingService] = useState<ClubService | null>(null);
  const [bookedServiceIds, setBookedServiceIds] = useState<string[]>([]);
  const [bookDate, setBookDate] = useState('Samedi 07 h 30');
  const [bookGuests, setBookGuests] = useState('2');
  const [bookEmail, setBookEmail] = useState('');
  const [bookError, setBookError] = useState('');

  const galleryItems: ClubMediaItem[] =
    club.gallery && club.gallery.length > 0
      ? club.gallery
      : [
          {
            id: 'default-1',
            type: 'photo',
            url: club.image,
            thumbnail: club.image,
            caption: club.imageAlt,
          },
          {
            id: 'default-2',
            type: 'photo',
            url: club.detailImage,
            thumbnail: club.detailImage,
            caption: club.detailCaption,
          },
        ];

  const handleConfirmServiceBooking = (e: FormEvent) => {
    e.preventDefault();
    if (!bookEmail.includes('@')) {
      setBookError('Veuillez indiquer une adresse e-mail valide pour recevoir la confirmation.');
      return;
    }
    if (bookingService) {
      setBookedServiceIds((prev) =>
        prev.includes(bookingService.id) ? prev : [...prev, bookingService.id]
      );
    }
    setBookError('');
  };

  return (
    <div className="bg-[#E7EEE6] pb-16">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-6">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[42px] px-4 rounded-full bg-white border border-[#BCCAC0] inline-flex items-center gap-2 text-sm font-semibold text-[#092817] hover:bg-[#DCEBE1] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Retour à l’annuaire</span>
        </button>

        {/* En-tête fiche club */}
        <div className="mt-5 bento-card rounded-[28px] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs text-[#37473E] flex flex-wrap items-center gap-x-2 gap-y-1 mb-2">
              <span>{club.region}</span>
              <span aria-hidden="true">·</span>
              <span>{club.city}, {club.country}</span>
              {club.verified && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#165335] font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Vérifié
                  </span>
                </>
              )}
              {club.premium && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#6A3F03] font-semibold">Partenaire</span>
                </>
              )}
              {club.isNewSubmission && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#B33F0B] font-semibold">Nouvelle fiche</span>
                </>
              )}
            </p>
            <h1 className="text-3xl sm:text-[42px] font-extrabold text-[#092817] leading-[1.1]">
              {club.name}
            </h1>
            <p className="text-sm sm:text-base text-[#37473E] leading-relaxed mt-2.5 max-w-2xl">
              {club.tagline}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2 lg:items-end shrink-0">
            <button
              type="button"
              onClick={() => setContactSent(true)}
              className="min-h-[46px] px-6 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {contactSent ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Demande envoyée</span>
                </>
              ) : (
                <>
                  <span>Réserver un départ</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
            <p className="text-xs text-[#37473E] flex items-center gap-1.5 tabular-nums">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{club.phone}</span>
            </p>
          </div>
        </div>

        {/* Galerie photos & vidéos interactive */}
        <section className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8">
            <button
              type="button"
              onClick={() => setActiveMedia(galleryItems[0])}
              className="w-full h-full block text-left cursor-pointer group relative"
            >
              <SmartImage
                src={galleryItems[0].thumbnail}
                alt={galleryItems[0].caption}
                loading="eager"
                containerClassName="aspect-[16/10] w-full rounded-3xl h-full border border-[#BCCAC0]"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                fallbackTitle={club.name}
              />
            </button>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-4">
            {galleryItems.slice(1, 3).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveMedia(item)}
                className="bento-card rounded-3xl overflow-hidden text-left flex flex-col justify-between group cursor-pointer relative"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <SmartImage
                    src={item.thumbnail}
                    alt={item.caption}
                    containerClassName="w-full h-full"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackTitle={item.caption}
                  />
                  {item.type === 'video' && (
                    <span className="absolute inset-0 bg-[#092817]/35 flex items-center justify-center">
                      <span className="h-12 w-12 rounded-full bg-white text-[#092817] flex items-center justify-center shadow-lg">
                        <Play className="h-5 w-5 ml-0.5" fill="currentColor" aria-hidden="true" />
                      </span>
                    </span>
                  )}
                </div>
                <p className="p-3.5 text-xs text-[#37473E] leading-snug">
                  {item.type === 'video' && (
                    <span className="font-bold text-[#B33F0B] mr-1.5">
                      Vidéo {item.duration || ''}
                    </span>
                  )}
                  {item.caption}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* Contenu principal + Services réservables */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-5">
            {/* Services réservables sur place */}
            {club.services && club.services.length > 0 && (
              <section className="bento-card rounded-3xl p-6 sm:p-7">
                <div className="flex items-end justify-between gap-4 mb-4">
                  <div>
                    <p className="text-xs font-bold text-[#165335]">Réservation directe</p>
                    <h2 className="text-xl font-extrabold text-[#092817] mt-0.5">
                      Services à réserver sur place
                    </h2>
                  </div>
                  <span className="text-xs text-[#37473E]">
                    {club.services.length} option{club.services.length > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="divide-y divide-[#BCCAC0]">
                  {club.services.map((srv) => {
                    const booked = bookedServiceIds.includes(srv.id);
                    return (
                      <div
                        key={srv.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#37473E]">{srv.category}</p>
                          <p className="text-sm sm:text-base font-bold text-[#092817]">
                            {srv.name}
                          </p>
                          <p className="text-xs text-[#37473E] mt-0.5">{srv.description}</p>
                        </div>
                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                          <div className="sm:text-right">
                            <p className="text-sm font-extrabold text-[#092817] tabular-nums">
                              {srv.priceLabel}
                            </p>
                            <p className="text-[11px] text-[#37473E]">{srv.unit}</p>
                          </div>
                          {booked ? (
                            <span className="inline-flex items-center gap-1 px-3.5 min-h-[36px] rounded-full bg-[#DCEBE1] text-[#165335] text-xs font-semibold">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Réservé</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setBookingService(srv);
                                setBookError('');
                              }}
                              className="min-h-[38px] px-4 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              Réserver
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Article publi-rédactionnel associé */}
            {linkedArticle && (
              <section className="bento-card rounded-3xl p-6 bg-gradient-to-br from-[#F2F7F4] to-white flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div>
                  <p className="text-xs font-bold text-[#6A3F03] flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Contenu partenaire · Publi-rédactionnel</span>
                  </p>
                  <h3 className="text-lg font-extrabold text-[#092817] mt-1 leading-snug">
                    {linkedArticle.title}
                  </h3>
                  <p className="text-xs text-[#37473E] mt-1">{linkedArticle.readTime}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenArticle(linkedArticle)}
                  className="min-h-[42px] px-5 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Lire l’article
                </button>
              </section>
            )}

            <section className="bento-card rounded-3xl p-6 sm:p-7">
              <h2 className="text-xl font-extrabold text-[#092817] mb-3">Histoire & caractère</h2>
              <p className="text-[15px] leading-[1.75] text-[#0F1F16]">{club.history}</p>
              <p className="text-[15px] leading-[1.75] text-[#37473E] mt-3">
                <strong className="text-[#092817]">Sur place :</strong> {club.atmosphere}
              </p>
            </section>

            {club.signatureHoles.length > 0 && (
              <section className="bento-card rounded-3xl p-6 sm:p-7">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#165335]">
                      Guide terrain & conseils caddie
                    </p>
                    <h2 className="text-xl font-extrabold text-[#092817] mt-0.5">
                      Trous signature
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-[#55665C]">
                    {club.signatureHoles.length} trous clés
                  </span>
                </div>
                <div className="divide-y divide-[#BCCAC0]">
                  {club.signatureHoles.map((sh) => (
                    <div key={sh.hole} className="py-3.5 flex items-start gap-4">
                      <div className="w-16 shrink-0">
                        <p className="text-lg font-extrabold text-[#092817] tabular-nums leading-none">
                          N° {sh.hole}
                        </p>
                        <p className="text-xs font-semibold text-[#B33F0B] mt-1 tabular-nums">
                          Par {sh.par}
                        </p>
                      </div>
                      <p className="text-sm text-[#0F1F16] leading-relaxed">{sh.note}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="bento-card rounded-3xl p-6 sm:p-7">
              <h2 className="text-xl font-extrabold text-[#092817] mb-3">Accès & meilleure saison</h2>
              <p className="text-sm text-[#0F1F16] leading-relaxed flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{club.accessNote}</span>
              </p>
              <p className="text-sm text-[#37473E] mt-2">
                Période conseillée : <span className="text-[#092817] font-semibold">{club.bestSeason}</span>
              </p>
            </section>

            <VerifiedReviewsSection targetId={club.id} targetName={club.name} />
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <ClubWeatherCard
              clubId={club.id}
              city={club.city}
              region={club.region}
              bestSeason={club.bestSeason}
            />

            <div className="bento-card rounded-3xl p-6">
              <h2 className="text-lg font-extrabold text-[#092817] pb-3 border-b border-[#BCCAC0]">
                Fiche technique & tarifs
              </h2>
              <dl className="divide-y divide-[#BCCAC0] text-sm">
                {club.specs.holes > 0 && (
                  <>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="text-[#37473E]">Parcours</dt>
                      <dd className="font-bold text-[#092817] tabular-nums">
                        {club.specs.holes} trous · <GlossaryTerm glossaryKey="par" variant="subtle" /> {club.specs.par}
                      </dd>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="text-[#37473E]">Longueur</dt>
                      <dd className="font-bold text-[#092817] tabular-nums">
                        {club.specs.lengthMeters.toLocaleString('fr-FR')} m
                      </dd>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="text-[#37473E]">
                        <GlossaryTerm glossaryKey="slope" variant="subtle" /> / Rating
                      </dt>
                      <dd className="font-bold text-[#092817] tabular-nums">
                        {club.specs.slope} / {club.specs.courseRating}
                      </dd>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="text-[#37473E]">Ouverture</dt>
                      <dd className="font-medium text-[#0F1F16] tabular-nums">
                        {club.specs.opened} ({club.specs.architect})
                      </dd>
                    </div>
                  </>
                )}
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#37473E]">
                    <GlossaryTerm glossaryKey="greenFee" label="Green fee" variant="subtle" /> résident
                  </dt>
                  <dd className="font-bold text-[#092817] tabular-nums text-right">
                    {club.specs.greenFeeResident}
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#37473E]">Tarif visiteur</dt>
                  <dd className="font-bold text-[#6A3F03] tabular-nums text-right">
                    {club.specs.greenFeeVisitor}
                  </dd>
                </div>
                {club.coachName && (
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-[#37473E]">Coach référent</dt>
                    <dd className="font-bold text-[#165335]">{club.coachName}</dd>
                  </div>
                )}
              </dl>
            </div>

            {club.hotels.length > 0 && (
              <div className="bento-card rounded-3xl p-6">
                <h2 className="text-lg font-extrabold text-[#092817] pb-3 border-b border-[#BCCAC0]">
                  Hôtels à proximité
                </h2>
                <ul className="divide-y divide-[#BCCAC0]">
                  {club.hotels.map((hotel) => (
                    <li key={hotel.name} className="py-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-bold text-[#092817]">{hotel.name}</p>
                        <p className="text-xs font-semibold text-[#6A3F03] whitespace-nowrap tabular-nums">
                          {hotel.priceFrom}
                        </p>
                      </div>
                      <p className="text-xs text-[#37473E] mt-1">
                        {hotel.distance} du départ · {hotel.style}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Modale aperçu photo / vidéo */}
      {activeMedia && (
        <div
          className="fixed inset-0 z-50 bg-[#092817]/80 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveMedia(null)}
        >
          <div
            className="max-w-3xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#BCCAC0]">
              <p className="text-sm font-bold text-[#092817] truncate">{activeMedia.caption}</p>
              <button
                type="button"
                onClick={() => setActiveMedia(null)}
                aria-label="Fermer la galerie"
                className="min-h-[38px] min-w-[38px] rounded-full hover:bg-[#E7EEE6] flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="p-4 bg-[#092817]">
              <SmartImage
                src={activeMedia.thumbnail}
                alt={activeMedia.caption}
                containerClassName="aspect-[16/9] w-full rounded-2xl"
              />
              {activeMedia.type === 'video' && (
                <p className="text-xs text-[#EEF5F0] text-center mt-3">
                  Aperçu vidéo du club ({activeMedia.duration || 'hd'}) — le flux complet s’ouvre
                  sur la chaîne du club partenaire.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tiroir de réservation d’un service */}
      {bookingService && (
        <div
          className="fixed inset-0 z-50 bg-[#092817]/55 backdrop-blur-[2px] flex items-end sm:items-center justify-end"
          role="dialog"
          aria-modal="true"
          onClick={() => setBookingService(null)}
        >
          <div
            className="w-full sm:max-w-md sm:h-full max-h-[90vh] overflow-y-auto bg-white p-6 sm:p-8 shadow-2xl rounded-t-3xl sm:rounded-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#BCCAC0]">
              <div>
                <p className="text-xs font-bold text-[#165335]">{club.name}</p>
                <h2 className="text-xl font-extrabold text-[#092817] mt-0.5">
                  {bookingService.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBookingService(null)}
                aria-label="Fermer"
                className="min-h-[40px] min-w-[40px] rounded-full hover:bg-[#E7EEE6] flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {bookedServiceIds.includes(bookingService.id) ? (
              <div className="mt-8 space-y-4">
                <div className="p-5 rounded-2xl bg-[#DCEBE1] flex items-start gap-3">
                  <Check className="h-5 w-5 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-[#092817]">Service pré-réservé.</p>
                    <p className="text-xs text-[#0F1F16] leading-relaxed mt-1">
                      Créneau souhaité : <strong>{bookDate}</strong> ({bookGuests} pers.). Le club
                      vous confirmera la disponibilité à {bookEmail}.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingService(null)}
                  className="w-full min-h-[44px] rounded-full bg-[#092817] text-white text-sm font-semibold cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            ) : (
              <form onSubmit={handleConfirmServiceBooking} className="mt-6 space-y-4" noValidate>
                <p className="text-sm font-extrabold text-[#6A3F03] tabular-nums">
                  {bookingService.priceLabel}{' '}
                  <span className="text-xs font-normal text-[#37473E]">
                    ({bookingService.unit})
                  </span>
                </p>

                <div>
                  <label htmlFor="srv-date" className="block text-xs font-semibold text-[#092817] mb-1">
                    Jour & créneau souhaités
                  </label>
                  <input
                    id="srv-date"
                    type="text"
                    value={bookDate}
                    onChange={(e) => setBookDate(e.target.value)}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm border border-[#BCCAC0]"
                  />
                </div>

                <div>
                  <label htmlFor="srv-guests" className="block text-xs font-semibold text-[#092817] mb-1">
                    Nombre de personnes
                  </label>
                  <input
                    id="srv-guests"
                    type="text"
                    inputMode="numeric"
                    value={bookGuests}
                    onChange={(e) => setBookGuests(e.target.value)}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm tabular-nums border border-[#BCCAC0]"
                  />
                </div>

                <div>
                  <label htmlFor="srv-email" className="block text-xs font-semibold text-[#092817] mb-1">
                    E-mail de confirmation
                  </label>
                  <input
                    id="srv-email"
                    type="email"
                    inputMode="email"
                    value={bookEmail}
                    onChange={(e) => setBookEmail(e.target.value)}
                    placeholder="prenom@exemple.com"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm border border-[#BCCAC0]"
                  />
                </div>

                {bookError && (
                  <p className="text-xs text-[#992D1E]" role="alert">
                    {bookError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-semibold cursor-pointer"
                >
                  Confirmer la réservation
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
