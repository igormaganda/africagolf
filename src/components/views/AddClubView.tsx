import { ChangeEvent, FormEvent, useState } from 'react';
import {
  ArrowRight,
  Check,
  ImagePlus,
  Video,
  X,
} from 'lucide-react';
import { AVAILABLE_SERVICES_CATALOG, IMAGES } from '../../data/africgolfData';
import { ClubEntry, ClubMediaItem, ClubService } from '../../types';
import { SmartImage } from '../ui/SmartImage';

interface AddClubViewProps {
  onAddClub: (club: ClubEntry) => void;
  onOpenClub: (club: ClubEntry) => void;
}

type PlanTier = 'essentiel' | 'partenaire' | 'vitrine';

const PLAN_OPTIONS: {
  id: PlanTier;
  name: string;
  priceEur: string;
  priceFcfa: string;
  period: string;
  tagline: string;
  features: string[];
}[] = [
  {
    id: 'essentiel',
    name: 'Essentiel',
    priceEur: '0 €',
    priceFcfa: '0 FCFA',
    period: 'pour toujours',
    tagline: 'Présence fiable dans l’annuaire africain.',
    features: ['Fiche club vérifiée', 'Tarifs green fee & contact', '3 photos max'],
  },
  {
    id: 'partenaire',
    name: 'Club Partenaire',
    priceEur: '79 €',
    priceFcfa: '50 000 FCFA',
    period: '/ mois',
    tagline: 'Convertir les joueurs locaux et la diaspora.',
    features: [
      'Jusqu’à 10 photos & vidéos du parcours',
      'Services réservables (voiturette, caddie, cours)',
      '1 événement mis à la une / trimestre',
    ],
  },
  {
    id: 'vitrine',
    name: 'Vitrine & Média',
    priceEur: '180 €',
    priceFcfa: '115 000 FCFA',
    period: '/ mois',
    tagline: 'Visibilité éditoriale complète sur AfricaGolf.',
    features: [
      'Tout Club Partenaire inclus',
      '1 article publi-rédactionnel signé chaque trimestre',
      'Mise en avant dans la lettre du jeudi & l’annuaire',
    ],
  },
];

const COVER_PRESETS = [
  { label: 'Savane & palmiers', url: IMAGES.heroFairway },
  { label: 'Oliviers & club-house', url: IMAGES.moroccoClub },
  { label: 'Côte & lagon', url: IMAGES.mauritiusCoast },
  { label: 'Bushveld doré', url: IMAGES.southAfricaSavanna },
];

export function AddClubView({ onAddClub, onOpenClub }: AddClubViewProps) {
  const [currency, setCurrency] = useState<'eur' | 'fcfa'>('fcfa');
  const [plan, setPlan] = useState<PlanTier>('partenaire');

  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [region, setRegion] = useState<ClubEntry['region']>('Afrique de l’Ouest');
  const [phone, setPhone] = useState('');
  const [holes, setHoles] = useState('18');
  const [par, setPar] = useState('72');
  const [slope, setSlope] = useState('124');
  const [greenFeeVisitor, setGreenFeeVisitor] = useState('');
  const [tagline, setTagline] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'Voiturette électrique',
    'Caddie diplômé',
    'Cours individuel avec pro',
  ]);
  const [wantAdvertorial, setWantAdvertorial] = useState(true);
  const [coverUrl, setCoverUrl] = useState(IMAGES.heroFairway);
  const [extraMedia, setExtraMedia] = useState<ClubMediaItem[]>([]);
  const [errors, setErrors] = useState<{ name?: string; city?: string; country?: string }>({});
  const [createdClub, setCreatedClub] = useState<ClubEntry | null>(null);

  const toggleService = (serviceName: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceName)
        ? prev.filter((s) => s !== serviceName)
        : [...prev, serviceName]
    );
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const items: ClubMediaItem[] = Array.from(files).slice(0, 6).map((file, idx) => {
      const url = URL.createObjectURL(file);
      return {
        id: `upload-${Date.now()}-${idx}`,
        type: file.type.startsWith('video/') ? 'video' : 'photo',
        url,
        thumbnail: file.type.startsWith('video/') ? coverUrl : url,
        caption: file.name.replace(/\.[^.]+$/, ''),
        duration: file.type.startsWith('video/') ? 'Vidéo' : undefined,
      };
    });
    setExtraMedia((prev) => [...prev, ...items]);
    if (items[0]?.type === 'photo') {
      setCoverUrl(items[0].url);
    }
  };

  const handleAddVideoUrl = () => {
    if (!videoUrl.trim()) return;
    setExtraMedia((prev) => [
      ...prev,
      {
        id: `vid-${Date.now()}`,
        type: 'video',
        url: videoUrl.trim(),
        thumbnail: coverUrl,
        caption: 'Vidéo de présentation du parcours',
        duration: 'Vidéo',
      },
    ]);
    setVideoUrl('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    if (!name.trim()) nextErrors.name = 'Indiquez le nom du golf.';
    if (!city.trim()) nextErrors.city = 'Indiquez la ville.';
    if (!country.trim()) nextErrors.country = 'Indiquez le pays.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const servicesList: ClubService[] = selectedServices.map((s, idx) => ({
      id: `srv-${Date.now()}-${idx}`,
      name: s,
      category:
        s.includes('Cours') || s.includes('Stage')
          ? 'Coaching'
          : s.includes('Restaurant') || s.includes('Navette')
          ? 'Hospitalité'
          : s.includes('Caddie')
          ? 'Parcours'
          : 'Matériel',
      priceLabel: 'Sur devis / club',
      unit: 'à la réservation',
      description: 'Service proposé directement par le club et réservable depuis cette fiche.',
      available: true,
    }));

    const newClub: ClubEntry = {
      id: `${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
      name: name.trim(),
      city: city.trim(),
      country: country.trim(),
      region,
      type: 'Club',
      verified: plan !== 'essentiel',
      premium: plan === 'partenaire' || plan === 'vitrine',
      isNewSubmission: true,
      planTier: plan,
      image: coverUrl,
      imageAlt: `Parcours ${name.trim()} à ${city.trim()}`,
      detailImage: extraMedia.find((m) => m.type === 'photo')?.url || IMAGES.womenGolfers,
      detailCaption: `Ajouté via l’espace propriétaires AfricaGolf (${city.trim()}).`,
      gallery: [
        {
          id: `cov-${Date.now()}`,
          type: 'photo',
          url: coverUrl,
          thumbnail: coverUrl,
          caption: `${name.trim()} — Vue principale`,
        },
        ...extraMedia,
      ],
      services: servicesList,
      tagline:
        tagline.trim() ||
        `Un parcours accueillant à ${city.trim()}, prêt à recevoir les joueurs locaux et voyageurs.`,
      history:
        tagline.trim() ||
        `${name.trim()} rejoint l’annuaire AfricaGolf pour partager ses départs, ses services sur place et son actualité auprès des golfeurs francophones.`,
      atmosphere: 'Accueil club, réservations directes et services complémentaires.',
      accessNote: `${city.trim()}, ${country.trim()}. Contactez directement le club pour confirmer votre créneau.`,
      bookingUrl: '#',
      phone: phone.trim() || '+225 00 00 00 00',
      bestSeason: 'Toute l’année',
      specs: {
        holes: parseInt(holes, 10) || 18,
        par: parseInt(par, 10) || 72,
        lengthMeters: 6150,
        slope: parseInt(slope, 10) || 122,
        courseRating: '71,5',
        greenFeeResident: 'Sur demande',
        greenFeeVisitor: greenFeeVisitor.trim() || 'Sur demande',
        architect: 'À compléter',
        opened: 2020,
      },
      signatureHoles: [],
      hotels: [],
    };

    onAddClub(newClub);
    setCreatedClub(newClub);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-[#E7EEE6] pb-16">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <section className="rounded-[28px] bg-gradient-to-br from-[#092817] via-[#174A2E] to-[#165335] text-white p-6 sm:p-10 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#DCEBE1]/85 mb-2">
                Portail propriétaires & directeurs de golf
              </p>
              <h1 className="text-3xl sm:text-[42px] font-extrabold leading-[1.08]">
                Inscrivez votre golf et touchez les joueurs du continent
              </h1>
              <p className="text-sm sm:text-base text-[#F2F7F3] leading-relaxed mt-3">
                Valorisez votre parcours en photos et vidéos, proposez vos services réservables
                (voiturettes, caddies, stages) et commandez vos articles publi-rédactionnels.
              </p>
            </div>

            <div className="inline-flex p-1 rounded-full bg-white/15 self-start shrink-0">
              <button
                type="button"
                onClick={() => setCurrency('fcfa')}
                className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${
                  currency === 'fcfa' ? 'bg-white text-[#092817]' : 'text-[#F2F7F3]'
                }`}
              >
                FCFA
              </button>
              <button
                type="button"
                onClick={() => setCurrency('eur')}
                className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${
                  currency === 'eur' ? 'bg-white text-[#092817]' : 'text-[#F2F7F3]'
                }`}
              >
                EUR (€)
              </button>
            </div>
          </div>
        </section>

        {createdClub ? (
          <div className="bento-card rounded-3xl p-8 sm:p-10 max-w-2xl mx-auto text-center space-y-4">
            <div className="h-14 w-14 rounded-full bg-[#DCEBE1] text-[#165335] mx-auto flex items-center justify-center">
              <Check className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#092817]">
              « {createdClub.name} » est en ligne dans l’annuaire !
            </h2>
            <p className="text-sm text-[#37473E] leading-relaxed">
              Votre fiche ({PLAN_OPTIONS.find((p) => p.id === plan)?.name}) inclut{' '}
              {createdClub.gallery?.length || 1} média(s) et {createdClub.services?.length || 0}{' '}
              service(s) réservable(s).
              {wantAdvertorial && ' Notre rédaction vous contactera pour cadrer votre article publi-rédactionnel.'}
            </p>
            <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onOpenClub(createdClub)}
                className="min-h-[46px] px-6 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Voir ma fiche publiée</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setCreatedClub(null)}
                className="min-h-[46px] px-5 rounded-full bg-[#E7EEE6] text-[#092817] text-sm font-semibold cursor-pointer"
              >
                Ajouter un autre golf
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Formulaire principal */}
            <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6" noValidate>
              {/* 1. Formule de visibilité */}
              <div className="bento-card rounded-3xl p-6">
                <h2 className="text-lg font-extrabold text-[#092817] mb-4">
                  1. Choisissez votre formule de visibilité
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {PLAN_OPTIONS.map((opt) => {
                    const active = plan === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPlan(opt.id)}
                        className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                          active
                            ? 'border-[#092817] bg-[#DCEBE1] ring-1 ring-[#092817]'
                            : 'border-[#BCCAC0] bg-[#E7EEE6] hover:bg-white'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-[#165335]">{opt.name}</p>
                          <p className="text-2xl font-extrabold text-[#092817] mt-1 tabular-nums">
                            {currency === 'fcfa' ? opt.priceFcfa : opt.priceEur}
                          </p>
                          <p className="text-[11px] text-[#37473E]">{opt.period}</p>
                          <p className="text-xs text-[#0F1F16] mt-2 leading-snug">{opt.tagline}</p>
                        </div>
                        <ul className="mt-3 pt-3 border-t border-[#B0C6BA] space-y-1.5 text-[11px] text-[#0F1F16]">
                          {opt.features.map((f) => (
                            <li key={f} className="flex items-start gap-1.5">
                              <Check className="h-3.5 w-3.5 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Identité & caractéristiques */}
              <div className="bento-card rounded-3xl p-6 space-y-4">
                <h2 className="text-lg font-extrabold text-[#092817]">
                  2. Informations du parcours
                </h2>

                <div>
                  <label htmlFor="club-name" className="block text-xs font-semibold text-[#092817] mb-1">
                    Nom du club ou du golf
                  </label>
                  <input
                    id="club-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex. Golf Club de Assinie"
                    className={`w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm border ${
                      errors.name ? 'border-[#992D1E]' : 'border-[#BCCAC0]'
                    }`}
                  />
                  {errors.name && (
                    <p className="text-xs text-[#992D1E] mt-1">{errors.name}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="club-city" className="block text-xs font-semibold text-[#092817] mb-1">
                      Ville
                    </label>
                    <input
                      id="club-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Assinie"
                      className={`w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm border ${
                        errors.city ? 'border-[#992D1E]' : 'border-[#BCCAC0]'
                      }`}
                    />
                    {errors.city && (
                      <p className="text-xs text-[#992D1E] mt-1">{errors.city}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="club-country" className="block text-xs font-semibold text-[#092817] mb-1">
                      Pays
                    </label>
                    <input
                      id="club-country"
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="Côte d’Ivoire"
                      className={`w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm border ${
                        errors.country ? 'border-[#992D1E]' : 'border-[#BCCAC0]'
                      }`}
                    />
                    {errors.country && (
                      <p className="text-xs text-[#992D1E] mt-1">{errors.country}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="club-region" className="block text-xs font-semibold text-[#092817] mb-1">
                      Région
                    </label>
                    <select
                      id="club-region"
                      value={region}
                      onChange={(e) => setRegion(e.target.value as ClubEntry['region'])}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[#E7EEE6] text-sm border border-[#BCCAC0]"
                    >
                      <option value="Afrique de l’Ouest">Afrique de l’Ouest</option>
                      <option value="Afrique du Nord">Afrique du Nord</option>
                      <option value="Afrique de l’Est">Afrique de l’Est</option>
                      <option value="Océan Indien">Océan Indien</option>
                      <option value="Afrique Australe">Afrique Australe</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label htmlFor="club-holes" className="block text-xs font-semibold text-[#092817] mb-1">
                      Trous
                    </label>
                    <input
                      id="club-holes"
                      type="text"
                      inputMode="numeric"
                      value={holes}
                      onChange={(e) => setHoles(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#E7EEE6] text-sm tabular-nums border border-[#BCCAC0]"
                    />
                  </div>
                  <div>
                    <label htmlFor="club-par" className="block text-xs font-semibold text-[#092817] mb-1">
                      Par
                    </label>
                    <input
                      id="club-par"
                      type="text"
                      inputMode="numeric"
                      value={par}
                      onChange={(e) => setPar(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#E7EEE6] text-sm tabular-nums border border-[#BCCAC0]"
                    />
                  </div>
                  <div>
                    <label htmlFor="club-slope" className="block text-xs font-semibold text-[#092817] mb-1">
                      Slope
                    </label>
                    <input
                      id="club-slope"
                      type="text"
                      inputMode="numeric"
                      value={slope}
                      onChange={(e) => setSlope(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#E7EEE6] text-sm tabular-nums border border-[#BCCAC0]"
                    />
                  </div>
                  <div>
                    <label htmlFor="club-fee" className="block text-xs font-semibold text-[#092817] mb-1">
                      Green fee visiteur
                    </label>
                    <input
                      id="club-fee"
                      type="text"
                      value={greenFeeVisitor}
                      onChange={(e) => setGreenFeeVisitor(e.target.value)}
                      placeholder="45 000 FCFA"
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#E7EEE6] text-sm border border-[#BCCAC0]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="club-phone" className="block text-xs font-semibold text-[#092817] mb-1">
                      Téléphone / WhatsApp réservations
                    </label>
                    <input
                      id="club-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+225 07 00 00 00 00"
                      className="w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm tabular-nums border border-[#BCCAC0]"
                    />
                  </div>
                  <div>
                    <label htmlFor="club-tagline" className="block text-xs font-semibold text-[#092817] mb-1">
                      Phrase d’accroche
                    </label>
                    <input
                      id="club-tagline"
                      type="text"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      placeholder="Un 18 trous lumineux entre lagune et océan."
                      className="w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm border border-[#BCCAC0]"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Photos & vidéos */}
              <div className="bento-card rounded-3xl p-6 space-y-4">
                <h2 className="text-lg font-extrabold text-[#092817]">
                  3. Photos & vidéos du parcours
                </h2>

                <div>
                  <p className="text-xs text-[#37473E] mb-2">
                    Choisissez une couverture ou importez vos propres photos/vidéos :
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {COVER_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setCoverUrl(preset.url)}
                        className={`rounded-xl overflow-hidden border-2 transition-all cursor-pointer text-left ${
                          coverUrl === preset.url ? 'border-[#092817]' : 'border-transparent'
                        }`}
                      >
                        <SmartImage
                          src={preset.url}
                          alt={preset.label}
                          containerClassName="aspect-[4/3] w-full"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <label className="min-h-[48px] px-4 rounded-xl border border-dashed border-[#165335] bg-[#DCEBE1]/60 hover:bg-[#DCEBE1] flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-[#092817] cursor-pointer transition-colors">
                    <ImagePlus className="h-4 w-4 text-[#165335]" aria-hidden="true" />
                    <span>Importer photos ou vidéos</span>
                    <input
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>

                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="Lien vidéo YouTube / Vimeo..."
                      className="flex-1 min-h-[48px] px-3.5 rounded-xl bg-[#E7EEE6] text-xs sm:text-sm border border-[#BCCAC0]"
                    />
                    <button
                      type="button"
                      onClick={handleAddVideoUrl}
                      className="min-h-[48px] px-4 rounded-xl bg-[#092817] text-white text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      Ajouter
                    </button>
                  </div>
                </div>

                {extraMedia.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {extraMedia.map((m) => (
                      <div
                        key={m.id}
                        className="inline-flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full bg-[#E7EEE6] border border-[#BCCAC0] text-xs text-[#092817]"
                      >
                        {m.type === 'video' ? (
                          <Video className="h-3.5 w-3.5 text-[#B33F0B]" aria-hidden="true" />
                        ) : (
                          <ImagePlus className="h-3.5 w-3.5 text-[#165335]" aria-hidden="true" />
                        )}
                        <span className="max-w-[160px] truncate">{m.caption}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setExtraMedia((prev) => prev.filter((item) => item.id !== m.id))
                          }
                          aria-label="Retirer ce média"
                          className="p-0.5 hover:text-[#992D1E] cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 4. Services réservables & Publi-rédactionnel */}
              <div className="bento-card rounded-3xl p-6 space-y-4">
                <h2 className="text-lg font-extrabold text-[#092817]">
                  4. Services réservables & publi-rédactionnel
                </h2>
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_SERVICES_CATALOG.map((srv) => {
                    const active = selectedServices.includes(srv);
                    return (
                      <button
                        key={srv}
                        type="button"
                        onClick={() => toggleService(srv)}
                        className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#092817] text-white'
                            : 'bg-[#E7EEE6] text-[#0F1F16] border border-[#BCCAC0]'
                        }`}
                      >
                        {active ? `✓ ${srv}` : srv}
                      </button>
                    );
                  })}
                </div>

                <label className="mt-3 p-4 rounded-2xl bg-[#FFF5ED] border border-[#B33F0B]/25 flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wantAdvertorial}
                    onChange={(e) => setWantAdvertorial(e.target.checked)}
                    className="mt-1 accent-[#B33F0B] h-4 w-4"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#092817]">
                      Ajouter un article publi-rédactionnel sur AfricaGolf
                    </p>
                    <p className="text-xs text-[#37473E] leading-relaxed mt-0.5">
                      Reportage photo & texte clairement étiqueté « Contenu partenaire », relayé
                      dans la lettre du jeudi auprès des golfeurs et de la diaspora.
                    </p>
                  </div>
                </label>
              </div>

              <button
                type="submit"
                className="w-full min-h-[52px] rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Publier ma fiche dans l’annuaire</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            {/* Aperçu en direct de la carte annuaire */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
              <p className="text-xs font-bold text-[#165335]">Aperçu en direct</p>
              <div className="bento-card rounded-3xl overflow-hidden">
                <SmartImage
                  src={coverUrl}
                  alt="Aperçu de couverture"
                  containerClassName="aspect-[4/3] w-full"
                />
                <div className="p-5">
                  <p className="text-xs text-[#37473E]">
                    {city || 'Ville'}, {country || 'Pays'}
                    {plan !== 'essentiel' && (
                      <>
                        {' · '}
                        <span className="text-[#165335] font-semibold">Vérifié</span>
                      </>
                    )}
                    {(plan === 'partenaire' || plan === 'vitrine') && (
                      <>
                        {' · '}
                        <span className="text-[#6A3F03] font-semibold">Partenaire</span>
                      </>
                    )}
                  </p>
                  <h3 className="text-lg font-extrabold text-[#092817] mt-1">
                    {name || 'Nom de votre golf'}
                  </h3>
                  <p className="text-xs text-[#37473E] mt-1.5 leading-relaxed">
                    {tagline || 'Votre phrase d’accroche apparaîtra ici dans l’annuaire.'}
                  </p>
                  <div className="mt-4 pt-3 border-t border-[#BCCAC0] flex items-center justify-between text-xs tabular-nums">
                    <span className="font-medium text-[#0F1F16]">
                      {holes} trous · Par {par}
                    </span>
                    <span className="font-bold text-[#6A3F03]">
                      {greenFeeVisitor || 'Tarif visiteur'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#37473E] mt-2">
                    {1 + extraMedia.length} média(s) · {selectedServices.length} service(s)
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
