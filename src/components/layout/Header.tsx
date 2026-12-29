import { Calendar, Flag, Globe, MapPin, Newspaper, ShoppingBag } from 'lucide-react';
import { AppView } from '../../types';
import { useLanguage } from '../../i18n';
import { AfricGolfLogo } from '../ui/AfricGolfLogo';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onSwitchToV2?: () => void;
}

export function Header({ activeView, onNavigate, onSwitchToV2 }: HeaderProps) {
  const { lang, setLang, t } = useLanguage();

  const desktopNavItems: { id: AppView; label: string }[] = [
    { id: 'actualites', label: t.nav.news },
    { id: 'annuaire', label: t.nav.directory },
    { id: 'clubs', label: t.nav.clubs },
    { id: 'coachs', label: t.nav.coaches },
    { id: 'evenements', label: t.nav.events },
    { id: 'mon-golf', label: t.nav.myGolf },
    { id: 'golfshop', label: t.nav.shop },
  ];

  const mobileNavItems: { id: AppView; shortLabel: string; icon: typeof Newspaper }[] = [
    { id: 'actualites', shortLabel: t.nav.mobileNews, icon: Newspaper },
    { id: 'annuaire', shortLabel: t.nav.directory.replace(/^L'/, ''), icon: MapPin },
    { id: 'evenements', shortLabel: t.nav.mobileAgenda, icon: Calendar },
    { id: 'mon-golf', shortLabel: t.nav.myGolf, icon: Flag },
    { id: 'golfshop', shortLabel: t.nav.mobileShop, icon: ShoppingBag },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md text-[#0F1F16] border-b border-[#BCCAC0] no-print">
        <div className="mx-auto max-w-[1280px] h-14 md:h-[74px] px-3 sm:px-5 lg:px-8 flex items-center justify-between gap-2 lg:gap-5">
          {/* Zone 1 : Logo moderne AfricaGolf (retour Accueil) */}
          <button
            type="button"
            onClick={() => onNavigate('media')}
            aria-label={`AfricaGolf — ${t.nav.home}`}
            className="whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
          >
            <span className="hidden sm:inline-flex">
              <AfricGolfLogo />
            </span>
            <span className="sm:hidden inline-flex">
              <AfricGolfLogo compact />
            </span>
          </button>

          {/* Zone 2 : Navigation principale desktop (7 rubriques) */}
          <nav
            aria-label={t.nav.ariaMain}
            className="hidden md:flex items-center gap-3.5 lg:gap-5 text-[13px] lg:text-sm font-medium overflow-x-auto no-scrollbar py-1"
          >
            {desktopNavItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#092817] font-bold'
                      : 'text-[#37473E] hover:text-[#092817]'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 -bottom-1 h-[2.5px] rounded-full bg-[#092817] transition-opacity duration-200 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3 : Sélecteur V2 + FR/EN + CTA Terracotta #B33F0B */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {onSwitchToV2 && (
              <button
                type="button"
                onClick={onSwitchToV2}
                className="min-h-[30px] px-2.5 rounded-full bg-[#111110] hover:bg-[#1446C8] text-white text-[11px] font-extrabold whitespace-nowrap cursor-pointer transition-colors"
                title="Basculer vers la V2 Carnet"
              >
                V2
              </button>
            )}
            <div
              className="flex items-center rounded-full bg-[#E7EEE6] border border-[#B8C7BC] p-0.5"
              role="group"
              aria-label={t.nav.switchLang}
            >
              <Globe className="h-3.5 w-3.5 text-[#165335] ml-1.5 mr-1 hidden xl:block" aria-hidden="true" />
              {(['fr', 'en'] as const).map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    aria-pressed={active}
                    className={`min-h-[28px] sm:min-h-[30px] px-2 sm:px-2.5 rounded-full text-[11px] font-extrabold uppercase transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#092817] text-white'
                        : 'text-[#092817] hover:bg-[#DCEBE1]'
                    }`}
                  >
                    {code}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('ajouter-golf')}
              className={`min-h-[36px] md:min-h-[42px] px-3 md:px-4 rounded-full text-[11px] sm:text-xs md:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs ${
                activeView === 'ajouter-golf'
                  ? 'bg-[#092817] text-white ring-2 ring-[#B33F0B]/40'
                  : 'bg-[#B33F0B] hover:bg-[#923107] text-white'
              }`}
            >
              <span className="hidden sm:inline">{t.nav.addClub}</span>
              <span className="sm:hidden">{lang === 'en' ? '+ Club' : '+ Golf'}</span>
            </button>
          </div>
        </div>

        {/* Bandeau mobile rapide pour accéder aux 7 rubriques */}
        <nav
          aria-label={t.nav.ariaMain}
          className="md:hidden border-t border-[#D6E0D8] bg-[#F7FAF6] px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
        >
          {desktopNavItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`min-h-[30px] px-3 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[#092817] text-white'
                    : 'bg-white border border-[#C6D3C9] text-[#092817]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Navigation mobile basse compacte avec safe-area */}
      <nav
        aria-label={t.nav.ariaMobile}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 pb-[env(safe-area-inset-bottom)] h-[calc(3.75rem+env(safe-area-inset-bottom))] bg-white/95 backdrop-blur-md border-t border-[#BCCAC0] grid grid-cols-5 items-center no-print shadow-[0_-4px_16px_rgba(9,40,23,0.08)]"
      >
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeView === item.id ||
            (item.id === 'annuaire' && (activeView === 'clubs' || activeView === 'coachs'));
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`h-full min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                isActive ? 'text-[#092817]' : 'text-[#37473E]'
              }`}
            >
              <span
                className={`p-1 rounded-full transition-colors ${
                  isActive ? 'bg-[#092817] text-white' : ''
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="text-[11px] leading-none font-bold whitespace-nowrap">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
