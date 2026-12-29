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
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white border border-[#DCE5DD] p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E6ECE7]">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#165335] text-[11px] font-bold uppercase tracking-[0.14em]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Confidentialité & RGPD</span>
            </div>
            <h2 id="rgpd-modal-title" className="text-[24px] font-extrabold text-[#092817] leading-tight">
              Vos préférences, en toute clarté
            </h2>
            <p className="text-[13.5px] text-[#55665C] leading-[1.65] pt-0.5">
              Vous gardez la main sur vos données. Chaque choix est réversible à tout moment depuis
              le pied de page.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="h-10 w-10 shrink-0 flex items-center justify-center rounded-full bg-[#F2F6F3] text-[#092817] hover:bg-[#E5EFE8] transition-colors cursor-pointer"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        <div className="divide-y divide-[#E6ECE7] mt-2">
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
            <div key={item.key} className="py-5 flex items-center justify-between gap-6">
              <div className="space-y-1">
                <p className="text-[14px] font-extrabold text-[#092817]">{item.title}</p>
                <p className="text-[12.5px] text-[#55665C] leading-[1.6]">{item.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences[item.key]}
                onClick={() => togglePref(item.key)}
                className={`min-h-[38px] px-4 text-[12px] font-bold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  preferences[item.key]
                    ? 'bg-[#165335] text-white'
                    : 'bg-[#F2F6F3] text-[#37473E] border border-[#DCE5DD] hover:border-[#092817]'
                }`}
              >
                {preferences[item.key] ? 'Activé' : 'Désactivé'}
              </button>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-5 border-t border-[#E6ECE7] flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 rounded-full bg-[#092817] text-white text-[13px] font-bold hover:bg-[#165335] transition-colors cursor-pointer"
          >
            Enregistrer et fermer
          </button>
        </div>
      </div>
    </div>
  );
}
