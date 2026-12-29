import { Download, Share, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useLanguage } from '../../i18n';

interface PWAInstallButtonProps {
  variant?: 'footer' | 'card';
}

export function PWAInstallButton({ variant = 'footer' }: PWAInstallButtonProps) {
  const { isInstalled, canPrompt, isIOS, promptInstall } = usePWAInstall();
  const { lang } = useLanguage();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (canPrompt) {
      await promptInstall();
    } else if (isIOS) {
      setShowIOSGuide(true);
    } else {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'card'
            ? 'inline-flex items-center gap-2 min-h-[38px] px-4 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-[12px] font-semibold cursor-pointer transition-colors'
            : 'inline-flex items-center gap-1.5 text-[12px] font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-full px-3.5 py-1.5 cursor-pointer transition-colors'
        }
      >
        <Download className="h-3.5 w-3.5 text-[#F08A5B]" aria-hidden="true" />
        <span>{lang === 'en' ? 'Install app' : 'Installer l’app'}</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[540] bg-black/55 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-white border border-[#DCE5DD] p-6 space-y-3.5 text-[#092817] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-[18px] font-extrabold">
                {lang === 'en' ? 'Install AfricaGolf' : 'Installer AfricaGolf sur votre mobile'}
              </h2>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Fermer"
                className="h-8 w-8 rounded-full hover:bg-[#F2F6F3] flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-[13px] text-[#37473E] leading-relaxed">
              {isIOS
                ? lang === 'en'
                  ? 'In Safari, tap Share then choose “Add to Home Screen” to open AfricaGolf full-screen and keep your logbook offline.'
                  : 'Dans Safari, appuyez sur Partager puis choisissez « Sur l’écran d’accueil » pour ouvrir AfricaGolf en plein écran et accéder à Mon carnet hors connexion.'
                : lang === 'en'
                ? 'Open your browser menu and select “Install app” or “Add to Home screen” to keep AfricaGolf on your device.'
                : 'Ouvrez le menu de votre navigateur et choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».'}
            </p>
            <div className="flex items-center gap-2 rounded-2xl bg-[#F2F6F3] border border-[#DCE5DD] p-3 text-[12px] font-semibold text-[#165335]">
              <Share className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {lang === 'en'
                  ? 'Partager → Add to Home Screen'
                  : 'Partager → Sur l’écran d’accueil'}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
