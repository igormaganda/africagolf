import { AppView } from '../../types';
import { useLanguage } from '../../i18n';
import { AfricGolfLogo } from '../ui/AfricGolfLogo';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onOpenRgpd: () => void;
  premiumPreview: boolean;
}

export function Footer({ onNavigate, onOpenRgpd, premiumPreview }: FooterProps) {
  const { lang, setLang, t } = useLanguage();

  return (
    <footer className="bg-white border-t border-[#BCCAC0] text-[#0F1F16] pt-12 pb-24 md:pb-10 no-print">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#BCCAC0]">
          <div className="md:col-span-4">
            <AfricGolfLogo />
            <p className="text-sm text-[#37473E] leading-relaxed mt-3 max-w-sm">
              {t.footer.tagline}
            </p>
            <p className="text-xs font-semibold text-[#37473E] mt-4">
              Abidjan · Dakar · Rabat · Nairobi · Paris
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-extrabold text-[#092817] mb-3">{t.footer.forGolfers}</h3>
            <ul className="space-y-2.5 text-sm text-[#37473E]">
              <li>
                <button type="button" onClick={() => onNavigate('actualites')} className="hover:text-[#092817] cursor-pointer">
                  {t.nav.news}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('annuaire')} className="hover:text-[#092817] cursor-pointer">
                  {t.nav.directory}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('clubs')} className="hover:text-[#092817] cursor-pointer">
                  {t.nav.clubs}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('coachs')} className="hover:text-[#092817] cursor-pointer">
                  {t.nav.coaches}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('evenements')} className="hover:text-[#092817] cursor-pointer">
                  {t.nav.events}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('escapades')} className="hover:text-[#092817] cursor-pointer">
                  {t.footer.golfEscapes}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('mon-golf')} className="hover:text-[#092817] cursor-pointer">
                  {t.nav.myGolf}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('golfshop')} className="hover:text-[#092817] cursor-pointer">
                  {t.nav.shop}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-extrabold text-[#092817] mb-3">{t.footer.forClubs}</h3>
            <ul className="space-y-2.5 text-sm text-[#37473E]">
              <li>
                <button type="button" onClick={() => onNavigate('ajouter-golf')} className="hover:text-[#092817] font-bold text-[#B33F0B] cursor-pointer">
                  {t.footer.addMyClub}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('evenements')} className="hover:text-[#092817] cursor-pointer">
                  {t.footer.publishEvent}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('abonnement')} className="hover:text-[#092817] cursor-pointer">
                  {t.footer.pricingAdvertorials}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('annuaire')} className="hover:text-[#092817] cursor-pointer">
                  {t.footer.bookingsSpace}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-sm font-extrabold text-[#092817] mb-3">{t.footer.trust}</h3>
            <ul className="space-y-2.5 text-sm text-[#37473E]">
              <li>
                <button type="button" onClick={() => onNavigate('abonnement')} className="hover:text-[#092817] cursor-pointer">
                  {premiumPreview ? t.footer.adFreeActive : t.footer.premiumOffer}
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenRgpd} className="hover:text-[#092817] cursor-pointer">
                  {t.footer.gdprPrefs}
                </button>
              </li>
              <li className="pt-2">
                <div className="inline-flex items-center rounded-full bg-[#E7EEE6] border border-[#B8C7BC] p-0.5">
                  {(['fr', 'en'] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLang(code)}
                      className={`min-h-[28px] px-2.5 rounded-full text-[11px] font-extrabold uppercase cursor-pointer ${
                        lang === code ? 'bg-[#092817] text-white' : 'text-[#092817]'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-medium text-[#37473E]">
          <p>{t.footer.copyright}</p>
          <p>{t.footer.indexNotice}</p>
        </div>
      </div>
    </footer>
  );
}
