import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { AppView } from '../../types';

interface SubscriptionViewProps {
  premiumPreview: boolean;
  onTogglePremiumPreview: () => void;
  onNavigate: (view: AppView) => void;
}

type AudienceMode = 'golfeurs' | 'clubs';
type PlanId = 'mensuel' | 'annuel' | 'fcfa';

export function SubscriptionView({
  premiumPreview,
  onTogglePremiumPreview,
  onNavigate,
}: SubscriptionViewProps) {
  const [audience, setAudience] = useState<AudienceMode>('golfeurs');
  const [plan, setPlan] = useState<PlanId>('annuel');

  const selectedPlanDetails = {
    mensuel: { price: '5,99 €', period: '/ mois', note: 'Sans engagement, arrêt en un clic.' },
    annuel: { price: '49 €', period: '/ an', note: 'Soit 4,08 €/mois — environ 32 % d’économie.' },
    fcfa: {
      price: '2 500 FCFA',
      period: '/ mois',
      note: 'Adapté à l’Afrique de l’Ouest et Centrale (Mobile Money).',
    },
  }[plan];

  return (
    <div className="bg-[#E7EEE6] pb-16">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <section className="rounded-[28px] bg-gradient-to-br from-[#D4E7E0] via-[#E9F2EE] to-white border border-[#B0C6BA] p-6 sm:p-10 mb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#165335] mb-2">Offres & Monétisation</p>
              <h1 className="text-3xl sm:text-[42px] font-extrabold text-[#092817] leading-[1.1]">
                Des offres claires pour les golfeurs et pour les clubs
              </h1>
              <p className="text-sm sm:text-base text-[#2F3E35] leading-relaxed mt-3">
                Le média et la recherche d’annuaire restent gratuits pour tous.
              </p>
            </div>

            <div className="inline-flex p-1 rounded-full bg-white border border-[#B0C6BA] self-start shrink-0">
              <button
                type="button"
                onClick={() => setAudience('golfeurs')}
                className={`min-h-[40px] px-5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer ${
                  audience === 'golfeurs' ? 'bg-[#092817] text-white' : 'text-[#37473E]'
                }`}
              >
                Golfeurs
              </button>
              <button
                type="button"
                onClick={() => setAudience('clubs')}
                className={`min-h-[40px] px-5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer ${
                  audience === 'clubs' ? 'bg-[#B33F0B] text-white' : 'text-[#37473E]'
                }`}
              >
                Clubs & Propriétaires
              </button>
            </div>
          </div>
        </section>

        {audience === 'golfeurs' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5 bento-card rounded-3xl p-7">
              <p className="text-xs font-bold text-[#165335]">Gratuit pour toujours</p>
              <h2 className="text-2xl font-extrabold text-[#092817] mt-1">Lecteur & Annuaire</h2>
              <p className="text-4xl font-extrabold text-[#092817] mt-4 tabular-nums">0 €</p>
              <ul className="mt-6 space-y-3 text-sm text-[#0F1F16]">
                {[
                  'Tous les récits éditoriaux et la lettre du jeudi',
                  'Annuaire complet des clubs, photos, vidéos et services',
                  'Accès à la page Événements & inscriptions',
                  'Carte de score mobile et carte de distances de base',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7 bento-card rounded-3xl p-7 sm:p-8 ring-1 ring-[#092817]/15 flex flex-col justify-between">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#BCCAC0]">
                  <div>
                    <p className="text-xs font-bold text-[#B33F0B]">Membre Premium</p>
                    <h2 className="text-2xl font-extrabold text-[#092817] mt-0.5">
                      Mon carnet complet & lecture sans pub
                    </h2>
                  </div>
                  <div className="inline-flex p-1 rounded-full bg-[#E7EEE6] gap-1 self-start">
                    {(
                      [
                        { id: 'annuel', label: 'Annuel' },
                        { id: 'mensuel', label: 'Mensuel' },
                        { id: 'fcfa', label: 'FCFA' },
                      ] as { id: PlanId; label: string }[]
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPlan(item.id)}
                        className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                          plan === item.id ? 'bg-[#092817] text-white' : 'text-[#37473E]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-baseline gap-2">
                  <p className="text-4xl font-extrabold text-[#092817] tabular-nums">
                    {selectedPlanDetails.price}
                  </p>
                  <span className="text-sm text-[#37473E]">{selectedPlanDetails.period}</span>
                </div>
                <p className="text-xs text-[#37473E] mt-1">{selectedPlanDetails.note}</p>

                <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#0F1F16]">
                  {[
                    'Matrice du golfeur 3×3 liée aux exercices',
                    'Briefing matinal avant chaque départ',
                    'Bilan 90 jours partageable (PDF & lien)',
                    'Export PNG/PDF de la carte de distances',
                    'Zéro publicité sur tout le média',
                    'Suivi de l’index estimé (non officiel)',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[#B33F0B] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onTogglePremiumPreview}
                  className="min-h-[46px] px-6 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-sm font-semibold cursor-pointer"
                >
                  {premiumPreview ? 'Désactiver l’aperçu sans pub' : 'Tester l’aperçu sans pub'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('mon-golf')}
                  className="min-h-[46px] px-5 rounded-full bg-[#E7EEE6] text-[#092817] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Ouvrir Mon carnet</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                name: 'Fiche Essentielle',
                price: '0 €',
                sub: 'Pour toujours',
                points: ['Nom, localisation, green fees', 'Lien de réservation externe', '3 photos'],
                cta: 'Ajouter mon golf',
                view: 'ajouter-golf' as AppView,
              },
              {
                name: 'Club Partenaire',
                price: '79 € / mois',
                sub: 'ou 50 000 FCFA / mois',
                points: [
                  'Galerie photos & vidéos (jusqu’à 10)',
                  'Services réservables (voiturette, caddie, cours)',
                  '1 événement à la une / trimestre',
                ],
                cta: 'Choisir Partenaire',
                view: 'ajouter-golf' as AppView,
                featured: true,
              },
              {
                name: 'Vitrine & Publi-rédactionnel',
                price: '180 € / mois',
                sub: 'ou 115 000 FCFA / mois',
                points: [
                  'Tout Club Partenaire inclus',
                  '1 article publi-rédactionnel trimestriel',
                  'Relais dans la lettre du jeudi',
                ],
                cta: 'Commander ma vitrine',
                view: 'ajouter-golf' as AppView,
              },
            ].map((offer) => (
              <div
                key={offer.name}
                className={`bento-card rounded-3xl p-7 flex flex-col justify-between ${
                  offer.featured ? 'ring-2 ring-[#B33F0B]' : ''
                }`}
              >
                <div>
                  <p className={`text-xs font-bold ${offer.featured ? 'text-[#B33F0B]' : 'text-[#165335]'}`}>
                    {offer.name}
                  </p>
                  <p className="text-3xl font-extrabold text-[#092817] mt-2 tabular-nums">
                    {offer.price}
                  </p>
                  <p className="text-xs text-[#37473E] mt-1">{offer.sub}</p>
                  <ul className="mt-6 space-y-2.5 text-sm text-[#0F1F16]">
                    {offer.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(offer.view)}
                  className={`mt-7 w-full min-h-[44px] rounded-full text-sm font-semibold cursor-pointer ${
                    offer.featured
                      ? 'bg-[#B33F0B] hover:bg-[#923107] text-white'
                      : 'bg-[#092817] hover:bg-[#165335] text-white'
                  }`}
                >
                  {offer.cta}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
