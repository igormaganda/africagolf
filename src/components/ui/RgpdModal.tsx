import { X, ShieldCheck } from 'lucide-react';
import { SavedPreferences } from '../../types';

interface RgpdModalProps {
  open: boolean;
  onClose: () => void;
  preferences: SavedPreferences;
  onSave: (prefs: SavedPreferences) => void;
}

export function RgpdModal({ open, onClose, preferences, onSave }: RgpdModalProps) {
  if (!open) return null;

  const togglePref = (key: keyof SavedPreferences) => {
    onSave({ ...preferences, [key]: !preferences[key] });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#092817]/55 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rgpd-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white border border-[#BCCAC0] p-6 sm:p-7 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#BCCAC0]">
          <div>
            <div className="flex items-center gap-2 text-[#165335] text-xs font-bold mb-1">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Confidentialité & RGPD</span>
            </div>
            <h2 id="rgpd-modal-title" className="text-2xl font-extrabold text-[#092817]">
              Vos préférences, en toute clarté
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#0F1F16] hover:bg-[#E7EEE6] transition-colors -mr-2 -mt-2 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm text-[#37473E] leading-relaxed mt-4">
          Vous gardez la main sur vos données. Chaque choix est réversible à tout moment depuis le
          pied de page.
        </p>

        <div className="divide-y divide-[#BCCAC0] mt-4">
          {(
            [
              {
                key: 'localHistory' as const,
                title: 'Sauvegarde locale Mon carnet',
                desc: 'Conserve vos distances et cartes de score sur cet appareil même avec une connexion faible.',
              },
              {
                key: 'analytics' as const,
                title: 'Mesure d’audience sobre',
                desc: 'Statistiques anonymes pour améliorer la vitesse mobile et la lisibilité.',
              },
              {
                key: 'newsletter' as const,
                title: 'Lettre éditoriale du jeudi',
                desc: 'Un récit de terrain et l’agenda des tournois chaque semaine.',
              },
            ]
          ).map((item) => (
            <div key={item.key} className="py-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#092817]">{item.title}</p>
                <p className="text-xs text-[#37473E] leading-relaxed mt-1">{item.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences[item.key]}
                onClick={() => togglePref(item.key)}
                className={`min-h-[40px] px-4 text-xs font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  preferences[item.key]
                    ? 'bg-[#092817] text-white'
                    : 'bg-[#E7EEE6] text-[#37473E] border border-[#BCCAC0]'
                }`}
              >
                {preferences[item.key] ? 'Activé' : 'Désactivé'}
              </button>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 rounded-full bg-[#092817] text-white text-sm font-semibold hover:bg-[#165335] transition-colors cursor-pointer"
          >
            Enregistrer et fermer
          </button>
        </div>
      </div>
    </div>
  );
}
