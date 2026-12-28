import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useLanguage } from '../../i18n';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const { lang } = useLanguage();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 left-4 z-[530] inline-flex items-center gap-2 rounded-full bg-[#B33F0B] text-white px-4 py-2 text-[12px] font-bold shadow-lg no-print"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>
        {lang === 'en'
          ? 'Offline mode — logbook saved locally'
          : 'Hors connexion — Mon carnet reste disponible'}
      </span>
    </div>
  );
}
