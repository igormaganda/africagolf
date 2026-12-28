import { useState } from 'react';
import { Flag, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../../../i18n';

interface RuleCard {
  id: string;
  markerColor: string;
  badgeFr: string;
  badgeEn: string;
  titleFr: string;
  titleEn: string;
  penaltyFr: string;
  penaltyEn: string;
  stepsFr: string[];
  stepsEn: string[];
}

const RULE_CARDS: RuleCard[] = [
  {
    id: 'red',
    markerColor: 'bg-[#B91C1C]',
    badgeFr: 'Piquet rouge',
    badgeEn: 'Red stake',
    titleFr: 'Zone à pénalité latérale',
    titleEn: 'Lateral penalty area',
    penaltyFr: '1 coup de pénalité (ou jouer sans pénalité depuis la zone si jouable)',
    penaltyEn: '1 penalty stroke (or play it as it lies without penalty)',
    stepsFr: [
      'Jouer la balle comme elle repose (attention : autorisé de poser le club).',
      'Rejouer depuis l’endroit du coup précédent (+1 coup).',
      'Dropper dans la ligne en arrière ou latéralement à 2 longueurs de club du point d’entrée (+1 coup).',
    ],
    stepsEn: [
      'Play the ball as it lies (grounding the club is allowed).',
      'Take stroke-and-distance relief from the previous spot (+1 stroke).',
      'Drop back-on-the-line or laterally within 2 club-lengths of the entry point (+1 stroke).',
    ],
  },
  {
    id: 'yellow',
    markerColor: 'bg-[#CA8A04]',
    badgeFr: 'Piquet jaune',
    badgeEn: 'Yellow stake',
    titleFr: 'Zone à pénalité',
    titleEn: 'Penalty area',
    penaltyFr: '1 coup de pénalité (pas de dégagement latéral)',
    penaltyEn: '1 penalty stroke (no lateral relief option)',
    stepsFr: [
      'Jouer la balle telle qu’elle repose sans pénalité.',
      'Rejouer du même endroit que le coup précédent (+1 coup).',
      'Dropper en arrière dans l’alignement trou — point d’entrée (+1 coup).',
    ],
    stepsEn: [
      'Play the ball as it lies with no penalty.',
      'Replay from the spot of the previous stroke (+1 stroke).',
      'Drop back-on-the-line keeping the entry point between hole and drop spot (+1 stroke).',
    ],
  },
  {
    id: 'white',
    markerColor: 'bg-white border-2 border-[#092817]',
    badgeFr: 'Piquet blanc',
    badgeEn: 'White stake',
    titleFr: 'Hors limites (HL)',
    titleEn: 'Out of bounds (OB)',
    penaltyFr: 'Coup et distance (+1 coup)',
    penaltyEn: 'Stroke and distance (+1 stroke)',
    stepsFr: [
      'Une balle est HL uniquement si elle repose intégralement au-delà de la ligne.',
      'Rejouez une balle depuis le point du coup précédent (+1 coup).',
      'En cas de doute, annoncez et jouez une balle provisoire.',
    ],
    stepsEn: [
      'A ball is OB only when the entire ball lies beyond the boundary line.',
      'Replay from where the previous stroke was made (+1 stroke).',
      'If uncertain, announce and play a provisional ball.',
    ],
  },
  {
    id: 'blue',
    markerColor: 'bg-[#1D4ED8]',
    badgeFr: 'Piquet bleu',
    badgeEn: 'Blue stake',
    titleFr: 'Terrain en réparation (GUR)',
    titleEn: 'Ground under repair',
    penaltyFr: 'Dégagement gratuit obligatoire ou conseillé',
    penaltyEn: 'Free relief (1 club-length from nearest point)',
    stepsFr: [
      'Trouvez le point le plus proche de dégagement complet (pas plus près du trou).',
      'Mesurez 1 longueur de club à partir de ce point.',
      'Droppez à hauteur du genou sans pénalité.',
    ],
    stepsEn: [
      'Find the nearest point of complete relief (no nearer the hole).',
      'Measure 1 club-length from that reference point.',
      'Drop from knee height with no penalty.',
    ],
  },
];

export function RulesMarkersPanel() {
  const { lang, t } = useLanguage();
  const [activeId, setActiveId] = useState<string>('red');
  const active = RULE_CARDS.find((r) => r.id === activeId) || RULE_CARDS[0];

  return (
    <div className="space-y-6">
      <div className="bento-card rounded-3xl p-6">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#092817] flex items-center gap-2">
          <Flag className="h-5 w-5 text-[#165335]" aria-hidden="true" />
          <span>{t.myGolf.rulesTitle}</span>
        </h2>
        <p className="text-xs sm:text-sm text-[#37473E] mt-1 flex items-start gap-2">
          <ShieldAlert className="h-4 w-4 text-[#B33F0B] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t.myGolf.rulesDisclaimer}</span>
        </p>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {RULE_CARDS.map((card) => {
            const isSelected = card.id === active.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setActiveId(card.id)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  isSelected
                    ? 'bg-[#DCEBE1] border-[#092817] ring-1 ring-[#092817]'
                    : 'bg-[#F4F7F3] border-[#B8C7BC] hover:bg-[#E7EEE6]'
                }`}
              >
                <span className={`h-7 w-3 rounded-full shrink-0 ${card.markerColor}`} aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#092817]">
                    {lang === 'en' ? card.badgeEn : card.badgeFr}
                  </p>
                  <p className="text-[11px] text-[#37473E] truncate">
                    {lang === 'en' ? card.titleEn : card.titleFr}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <article className="bento-card rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 pb-4 border-b border-[#BCCAC0]">
          <span className={`h-10 w-4 rounded-full shrink-0 ${active.markerColor}`} aria-hidden="true" />
          <div>
            <p className="text-xs font-extrabold text-[#165335] uppercase tracking-wider">
              {lang === 'en' ? active.badgeEn : active.badgeFr}
            </p>
            <h3 className="text-2xl font-extrabold text-[#092817]">
              {lang === 'en' ? active.titleEn : active.titleFr}
            </h3>
          </div>
        </div>

        <p className="mt-4 inline-flex px-3.5 py-1.5 rounded-full bg-[#FFF5ED] border border-[#E5B89A] text-xs font-bold text-[#B33F0B]">
          {lang === 'en' ? active.penaltyEn : active.penaltyFr}
        </p>

        <ol className="mt-5 space-y-3 list-decimal list-inside text-sm text-[#0F1F16]">
          {(lang === 'en' ? active.stepsEn : active.stepsFr).map((step, i) => (
            <li key={i} className="leading-relaxed font-medium">
              {step}
            </li>
          ))}
        </ol>
      </article>
    </div>
  );
}
