import { ArrowUp, ChevronRight } from 'lucide-react';
import { AppView } from '../../types';
import { useLanguage } from '../../i18n';
import { AfricGolfLogo } from '../../components/ui/AfricGolfLogo';
import { PWAInstallButton } from '../../components/ui/PWAInstallButton';

interface V2FooterProps {
  onNavigate: (view: AppView) => void;
  onSwitchToV1: () => void;
  onOpenRgpd: () => void;
}

export function V2Footer({ onNavigate, onSwitchToV1, onOpenRgpd }: V2FooterProps) {
  const { lang, setLang, t } = useLanguage();

  return (
    <footer className="bg-[#092817] text-white pt-14 pb-24 md:pb-10 no-print">
      <div className="mx-auto max-w-[980px] px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          {/* Colonne marque sur carte blanche arrondie (façon Runweek) */}
          <div className="md:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('media')}
              className="inline-flex items-center bg-white rounded-lg px-3.5 py-2 cursor-pointer"
              aria-label="AfricaGolf"
            >
              <AfricGolfLogo compact />
            </button>
            <p className="text-[13px] text-[#C8D8CE] leading-relaxed max-w-[260px]">
              {lang === 'en'
                ? 'Choose your next round, make space for golf in your week, and keep a trace of every step.'
                : 'Choisis ton prochain départ, fais une place au golf dans ta semaine et garde une trace de tes progrès.'}
            </p>
            <p className="text-[12px] font-semibold text-[#F08A5B]">
              {lang === 'en' ? 'Progressing across Africa' : 'Progresser ensemble'}
            </p>
            <div className="pt-1">
              <PWAInstallButton variant="footer" />
            </div>
          </div>

          {/* 4 colonnes de liens concises avec chevrons terracotta */}
          <div className="md:col-span-2">
            <h3 className="text-[12px] font-bold text-white mb-3.5">
              {lang === 'en' ? 'Explore' : 'Prendre le départ'}
            </h3>
            <ul className="space-y-2.5 text-[12.5px] text-[#C8D8CE]">
              {(
                [
                  ['actualites', t.nav.news],
                  ['annuaire', t.nav.directory],
                  ['clubs', t.nav.clubs],
                  ['coachs', t.nav.coaches],
                ] as [AppView, string][]
              ).map(([view, label]) => (
                <li key={view}>
                  <button
                    type="button"
                    onClick={() => onNavigate(view)}
                    className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors"
                  >
                    <ChevronRight className="h-3 w-3 text-[#F08A5B] shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[12px] font-bold text-white mb-3.5">
              {lang === 'en' ? 'Calendar' : 'Rendez-vous'}
            </h3>
            <ul className="space-y-2.5 text-[12.5px] text-[#C8D8CE]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('evenements')}
                  className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors"
                >
                  <ChevronRight className="h-3 w-3 text-[#F08A5B] shrink-0" aria-hidden="true" />
                  <span>{t.nav.events}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('escapades')}
                  className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors"
                >
                  <ChevronRight className="h-3 w-3 text-[#F08A5B] shrink-0" aria-hidden="true" />
                  <span>{t.nav.escapades}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('ajouter-golf')}
                  className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors"
                >
                  <ChevronRight className="h-3 w-3 text-[#F08A5B] shrink-0" aria-hidden="true" />
                  <span>{t.nav.addClub}</span>
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[12px] font-bold text-white mb-3.5">
              {lang === 'en' ? 'Shop & Gear' : 'La boutique'}
            </h3>
            <ul className="space-y-2.5 text-[12.5px] text-[#C8D8CE]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('golfshop')}
                  className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors"
                >
                  <ChevronRight className="h-3 w-3 text-[#F08A5B] shrink-0" aria-hidden="true" />
                  <span>{lang === 'en' ? 'All products' : 'Catalogue'}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('mon-golf')}
                  className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors"
                >
                  <ChevronRight className="h-3 w-3 text-[#F08A5B] shrink-0" aria-hidden="true" />
                  <span>Agenda A5</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('mon-golf')}
                  className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors"
                >
                  <ChevronRight className="h-3 w-3 text-[#F08A5B] shrink-0" aria-hidden="true" />
                  <span>Bloc-notes A6</span>
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[12px] font-bold text-white mb-3.5">
              {lang === 'en' ? 'Your space' : 'À tes côtés'}
            </h3>
            <ul className="space-y-2.5 text-[12.5px] text-[#C8D8CE]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('mon-golf')}
                  className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors"
                >
                  <ChevronRight className="h-3 w-3 text-[#F08A5B] shrink-0" aria-hidden="true" />
                  <span>{t.nav.myGolf}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('espace-pro')}
                  className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors"
                >
                  <ChevronRight className="h-3 w-3 text-[#F08A5B] shrink-0" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Pro Portal' : 'Espace Pro'}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('abonnement')}
                  className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors"
                >
                  <ChevronRight className="h-3 w-3 text-[#F08A5B] shrink-0" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Partnerships' : 'Partenariats'}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onSwitchToV1}
                  className="inline-flex items-center gap-1.5 text-[#F08A5B] hover:text-white font-semibold cursor-pointer transition-colors"
                >
                  <ChevronRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Edition V1' : 'Version V1'}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenRgpd}
                  className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors"
                >
                  <ChevronRight className="h-3 w-3 text-[#F08A5B] shrink-0" aria-hidden="true" />
                  <span>{t.footer.gdprPrefs}</span>
                </button>
              </li>
            </ul>
            <div className="mt-4 inline-flex border border-white/20 rounded-full overflow-hidden">
              {(['fr', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`min-h-[26px] px-2.5 text-[10px] font-bold v2-mono uppercase cursor-pointer transition-colors ${
                    lang === 'fr' && code === 'fr'
                      ? 'bg-white text-[#092817]'
                      : lang === 'en' && code === 'en'
                      ? 'bg-white text-[#092817]'
                      : 'text-[#C8D8CE] hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12px] text-[#9EB5A7]">
          <p>© 2026 AfricaGolf — {lang === 'en' ? 'Progressing together.' : 'Progresser ensemble.'}</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 text-white hover:text-[#F08A5B] font-semibold cursor-pointer transition-colors"
          >
            <span>{lang === 'en' ? 'Back to top' : 'Retour en haut'}</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
