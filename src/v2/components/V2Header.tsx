import { BookOpen, Calendar, Lock, MapPin, Newspaper, ShoppingBag } from 'lucide-react';
import { AppView } from '../../types';
import { useLanguage } from '../../i18n';
import { AfricGolfLogo } from '../../components/ui/AfricGolfLogo';

interface V2HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onSwitchToV1: () => void;
  isAuthenticated?: boolean;
}

export function V2Header({
  activeView,
  onNavigate,
  onSwitchToV1,
  isAuthenticated = false,
}: V2HeaderProps) {
  const { lang, setLang, t } = useLanguage();

  const navItems: { id: AppView; label: string }[] = [
    { id: 'actualites', label: t.nav.news },
    { id: 'annuaire', label: t.nav.directory },
    { id: 'clubs', label: t.nav.clubs },
    { id: 'coachs', label: t.nav.coaches },
    { id: 'evenements', label: t.nav.events },
    { id: 'mon-golf', label: t.nav.myGolf },
    { id: 'golfshop', label: t.nav.shop },
  ];

  const mobileTabs: { id: AppView; label: string; icon: typeof Newspaper }[] = [
    { id: 'actualites', label: t.nav.mobileNews, icon: Newspaper },
    { id: 'clubs', label: t.nav.mobileClubs, icon: MapPin },
    { id: 'mon-golf', label: 'Carnet', icon: BookOpen },
    { id: 'evenements', label: t.nav.mobileAgenda, icon: Calendar },
    { id: 'golfshop', label: t.nav.mobileShop, icon: ShoppingBag },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E6ECE7] no-print">
        <div className="mx-auto max-w-[1120px] h-14 md:h-[72px] px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Logo gauche */}
          <button
            type="button"
            onClick={() => onNavigate('media')}
            className="whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
            aria-label={`AfricaGolf — ${t.nav.home}`}
          >
            <AfricGolfLogo compact />
          </button>

          {/* Navigation centrale épurée (façon Runweek) */}
          <nav
            aria-label={t.nav.ariaMain}
            className="hidden md:flex items-center gap-4 lg:gap-5 text-[12.5px] lg:text-[13px] font-medium overflow-x-auto no-scrollbar py-1"
          >
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1 ${
                    active ? 'text-[#092817] font-bold' : 'text-[#37473E] hover:text-[#092817]'
                  }`}
                >
                  {item.id === 'mon-golf' && !isAuthenticated && (
                    <Lock className="h-3 w-3 text-[#B33F0B]" aria-hidden="true" />
                  )}
                  <span>{item.label}</span>
                  <span
                    className={`absolute left-0 right-0 -bottom-[2px] h-[2px] rounded-full bg-[#B33F0B] transition-opacity ${
                      active ? 'opacity-100' : 'opacity-0'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </nav>

          {/* Contrôles droite : V1 discret, langue et bouton pilule principal */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onSwitchToV1}
              className="hidden sm:inline-flex items-center min-h-[30px] px-2.5 rounded-full border border-[#DCE5DD] hover:border-[#092817] bg-white text-[11px] font-semibold v2-mono text-[#37473E] hover:text-[#092817] whitespace-nowrap cursor-pointer transition-colors"
              title="Basculer vers l’édition V1"
            >
              V1
            </button>

            <button
              type="button"
              onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
              aria-label={t.nav.switchLang}
              className="min-h-[30px] px-2.5 rounded-full border border-[#DCE5DD] hover:border-[#092817] bg-white text-[11px] font-bold v2-mono uppercase text-[#092817] whitespace-nowrap cursor-pointer transition-colors"
            >
              {lang}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('ajouter-golf')}
              className="min-h-[34px] md:min-h-[38px] px-4 md:px-5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-[12.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-sm"
            >
              <span className="hidden sm:inline">{t.nav.addClub}</span>
              <span className="sm:hidden">{lang === 'en' ? '+ Club' : '+ Golf'}</span>
            </button>
          </div>
        </div>

        {/* Bandeau mobile rapide 7 rubriques */}
        <nav
          aria-label={t.nav.ariaMain}
          className="md:hidden border-t border-[#E6ECE7] bg-[#F2F6F3] px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
        >
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`min-h-[28px] px-3 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1 ${
                  active
                    ? 'bg-[#092817] text-white'
                    : 'bg-white border border-[#DCE5DD] text-[#092817]'
                }`}
              >
                {item.id === 'mon-golf' && !isAuthenticated && (
                  <Lock className="h-2.5 w-2.5 text-[#B33F0B]" aria-hidden="true" />
                )}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Navigation mobile basse minimaliste */}
      <nav
        aria-label={t.nav.ariaMobile}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 pb-[env(safe-area-inset-bottom)] h-[calc(3.75rem+env(safe-area-inset-bottom))] bg-white/95 backdrop-blur-md border-t border-[#DCE5DD] grid grid-cols-5 items-center no-print"
      >
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const active =
            activeView === tab.id ||
            (tab.id === 'clubs' && (activeView === 'annuaire' || activeView === 'coachs'));
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`h-full min-h-[48px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                active ? 'text-[#B33F0B]' : 'text-[#55665C]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="text-[10px] leading-none font-semibold whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
