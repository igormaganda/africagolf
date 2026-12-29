import { FormEvent, useState } from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import { PersonaId, PersonaProfile } from '../../types';
import { IMAGES } from '../../data/africgolfData';
import { SmartImage } from '../../components/ui/SmartImage';
import {
  PlayerSession,
  registerLocalAccount,
  signInDemoPersona,
  signInLocalAccount,
} from '../auth/localSession';
import { useLanguage } from '../../i18n';

interface V2CarnetAuthGateProps {
  profiles: Record<PersonaId, PersonaProfile>;
  onAuthenticated: (session: PlayerSession) => void;
  onOpenRgpd?: () => void;
}

export function V2CarnetAuthGate({
  profiles,
  onAuthenticated,
  onOpenRgpd,
}: V2CarnetAuthGateProps) {
  const { lang } = useLanguage();
  const isEn = lang === 'en';

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('Abidjan');
  const [handicapLabel, setHandicapLabel] = useState('18,0');
  const [consentChecked, setConsentChecked] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!consentChecked) {
      setError(
        isEn
          ? 'Please confirm local data storage consent before continuing.'
          : 'Veuillez cocher la case de consentement pour continuer.'
      );
      return;
    }

    if (mode === 'signup') {
      const res = registerLocalAccount({
        name,
        email,
        password,
        city,
        handicapLabel: handicapLabel ? `Index ${handicapLabel}` : 'Index estimé',
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onAuthenticated(res.session);
    } else {
      const res = signInLocalAccount({ email, password });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onAuthenticated(res.session);
    }
  };

  return (
    <div className="bg-white pb-24 md:pb-20">
      <div className="mx-auto max-w-[980px] px-4 sm:px-6 pt-6 sm:pt-10">
        {/* Carte unifiée 50 / 50 : photo inspirante à gauche, connexion aérée à droite */}
        <div className="rounded-[28px] overflow-hidden border border-[#DCE5DD] bg-white shadow-[0_14px_40px_-20px_rgba(9,40,23,0.22)] grid grid-cols-1 lg:grid-cols-2 min-h-[620px]">
          {/* MOITIÉ GAUCHE : Image éditoriale plein cadre + texte d'inspiration & motivation */}
          <section className="relative min-h-[320px] lg:min-h-full bg-[#092817] flex flex-col justify-between p-8 sm:p-10 lg:p-12 overflow-hidden">
            <SmartImage
              src={IMAGES.heroFairway}
              alt={isEn ? 'Sunrise over an African golf fairway' : 'Lever de soleil sur un fairway africain'}
              containerClassName="absolute inset-0 w-full h-full"
              className="w-full h-full object-cover object-center"
              loading="eager"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#092817]/95 via-[#092817]/50 to-[#092817]/30"
              aria-hidden="true"
            />

            <div className="relative z-10">
              <span className="inline-flex items-center rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                {isEn ? 'My Logbook · AfricaGolf' : 'Mon carnet · AfricaGolf'}
              </span>
            </div>

            <div className="relative z-10 space-y-5 mt-16 lg:mt-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#F08A5B]">
                {isEn ? 'Play · Reflect · Progress' : 'Choisir · Pratiquer · Noter'}
              </p>
              <h1 className="text-[30px] sm:text-[36px] font-extrabold text-white leading-[1.12]">
                {isEn
                  ? 'Every round leaves a lesson worth keeping.'
                  : 'Chaque partie laisse une trace qui fait progresser.'}
              </h1>
              <p className="text-[14.5px] text-[#E6EFE9] leading-[1.7] max-w-[38ch]">
                {isEn
                  ? 'Structure your week before teeing off, write down what clicked right after the 18th green, and watch your consistency grow round after round.'
                  : 'Prépare ta semaine avant de prendre le départ, note tes sensations à chaud après le 18e green et mesure ta régularité saison après saison.'}
              </p>
              <div className="pt-4 border-t border-white/20 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] font-semibold text-[#DCE6DF]">
                <span>{isEn ? 'Weekly A5 planner' : 'Agenda A5'}</span>
                <span className="opacity-50" aria-hidden="true">·</span>
                <span>{isEn ? 'Pocket notes A6' : 'Bloc-notes A6'}</span>
                <span className="opacity-50" aria-hidden="true">·</span>
                <span>{isEn ? '90-day progress' : 'Bilan 90 j'}</span>
              </div>
            </div>
          </section>

          {/* MOITIÉ DROITE : Formulaire Connexion / Inscription ultra lisible & respirant */}
          <section className="p-8 sm:p-10 lg:p-12 flex flex-col justify-center bg-white">
            <div className="w-full max-w-[390px] mx-auto">
              {/* Titre + description bien espacés */}
              <header className="mb-7">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#165335]">
                  {isEn ? 'Private Player Space' : 'Espace joueur privé'}
                </p>
                <h2 className="text-[26px] sm:text-[30px] font-extrabold text-[#092817] leading-tight mt-2">
                  {mode === 'login'
                    ? isEn ? 'Welcome back' : 'Bon retour parmi nous'
                    : isEn ? 'Create your space' : 'Créer votre carnet'}
                </h2>
                <p className="text-[13.5px] text-[#55665C] leading-[1.65] mt-3">
                  {mode === 'login'
                    ? isEn
                      ? 'Sign in to access your weekly planner, pocket notes, scorecard and challenges.'
                      : 'Connectez-vous pour retrouver votre semaine, vos notes à chaud, vos cartes et vos défis.'
                    : isEn
                    ? 'Set up your personal logbook in seconds. Everything stays stored directly on your device.'
                    : 'Ouvrez votre espace personnel en quelques secondes. Vos données restent stockées sur cet appareil.'}
                </p>
              </header>

              {/* Sélecteur Connexion / Créer un compte */}
              <div
                className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#F2F6F3] border border-[#DCE5DD] mb-7"
                role="tablist"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`min-h-[38px] rounded-full text-[12.5px] font-bold cursor-pointer transition-all ${
                    mode === 'login'
                      ? 'bg-[#092817] text-white shadow-sm'
                      : 'text-[#37473E] hover:text-[#092817]'
                  }`}
                >
                  {isEn ? 'Sign in' : 'Connexion'}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  onClick={() => {
                    setMode('signup');
                    setError('');
                  }}
                  className={`min-h-[38px] rounded-full text-[12.5px] font-bold cursor-pointer transition-all ${
                    mode === 'signup'
                      ? 'bg-[#092817] text-white shadow-sm'
                      : 'text-[#37473E] hover:text-[#092817]'
                  }`}
                >
                  {isEn ? 'Create account' : 'Créer un compte'}
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-[12px] font-bold text-[#092817] mb-1.5"
                    >
                      {isEn ? 'Full name' : 'Prénom et nom'}
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isEn ? 'e.g. Lamine Koné' : 'Ex. Lamine Koné'}
                      className="w-full min-h-[44px] px-4 rounded-xl bg-[#F2F6F3]/60 focus:bg-white border border-[#DCE5DD] text-sm text-[#092817] transition-colors"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-[12px] font-bold text-[#092817] mb-1.5"
                  >
                    {isEn ? 'Email address' : 'Adresse e-mail'}
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="prenom@exemple.com"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#F2F6F3]/60 focus:bg-white border border-[#DCE5DD] text-sm text-[#092817] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-[12px] font-bold text-[#092817] mb-1.5"
                  >
                    {isEn ? 'Password' : 'Mot de passe'}
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#F2F6F3]/60 focus:bg-white border border-[#DCE5DD] text-sm text-[#092817] transition-colors"
                  />
                </div>

                {mode === 'signup' && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label
                        htmlFor="auth-city"
                        className="block text-[12px] font-bold text-[#092817] mb-1.5"
                      >
                        {isEn ? 'City' : 'Ville'}
                      </label>
                      <input
                        id="auth-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Abidjan"
                        className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F2F6F3]/60 focus:bg-white border border-[#DCE5DD] text-xs text-[#092817]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="auth-index"
                        className="block text-[12px] font-bold text-[#092817] mb-1.5"
                      >
                        {isEn ? 'Est. index' : 'Index estimé'}
                      </label>
                      <input
                        id="auth-index"
                        type="text"
                        value={handicapLabel}
                        onChange={(e) => setHandicapLabel(e.target.value)}
                        placeholder="18,0"
                        className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F2F6F3]/60 focus:bg-white border border-[#DCE5DD] text-xs text-[#092817] v2-mono"
                      />
                    </div>
                  </div>
                )}

                {/* Case à cocher consentement alignée proprement */}
                <div className="pt-2">
                  <label
                    htmlFor="auth-consent"
                    className="flex items-start gap-3 cursor-pointer select-none"
                  >
                    <input
                      id="auth-consent"
                      type="checkbox"
                      checked={consentChecked}
                      onChange={(e) => {
                        setConsentChecked(e.target.checked);
                        if (error) setError('');
                      }}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-[3px] h-[18px] w-[18px] rounded-[5px] border shrink-0 flex items-center justify-center transition-colors ${
                        consentChecked
                          ? 'bg-[#165335] border-[#165335] text-white'
                          : 'bg-white border-[#9BB0A1]'
                      }`}
                    >
                      {consentChecked && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <span className="text-[12.5px] text-[#37473E] leading-[1.55]">
                      {isEn
                        ? 'I agree that my profile and logbook entries are stored locally on this device.'
                        : 'J’accepte que mon profil et les données de Mon carnet soient enregistrés localement sur cet appareil.'}
                    </span>
                  </label>
                </div>

                {error && (
                  <p
                    className="text-[12.5px] font-semibold text-[#992D1E] bg-[#F9E3DE] border border-[#EBC0B8] rounded-xl px-3.5 py-2.5 leading-snug"
                    role="alert"
                  >
                    {error}
                  </p>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-[14px] font-bold cursor-pointer transition-colors shadow-sm"
                  >
                    {mode === 'signup'
                      ? isEn ? 'Create & open My Logbook' : 'Créer & ouvrir Mon carnet'
                      : isEn ? 'Sign in to My Logbook' : 'Accéder à Mon carnet'}
                  </button>
                </div>
              </form>

              {/* Séparateur & accès démo instantané */}
              <div className="mt-7 pt-6 border-t border-[#E6ECE7] space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#55665C]">
                  {isEn ? 'Or try a demo profile' : 'Ou tester un profil démo'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.values(profiles).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        onAuthenticated(
                          signInDemoPersona({
                            personaId: p.id,
                            name: p.fullName,
                            city: p.city,
                            handicap: p.estimatedIndex,
                          })
                        )
                      }
                      className="rounded-full bg-[#F2F6F3] hover:bg-[#E5EFE8] border border-[#DCE5DD] hover:border-[#165335] px-3.5 py-2 text-[12px] font-semibold text-[#092817] cursor-pointer transition-colors"
                    >
                      {p.firstName} · <span className="v2-mono text-[#165335]">{p.estimatedIndex.toFixed(1)}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Bloc confidentialité & RGPD bien espacé */}
              <div className="mt-6 pt-5 border-t border-[#E6ECE7] flex items-start gap-2.5 text-[11.5px] text-[#55665C] leading-[1.6]">
                <ShieldCheck className="h-4 w-4 text-[#165335] shrink-0 mt-[3px]" aria-hidden="true" />
                <p>
                  {isEn
                    ? 'Private by default: no third-party tracker or external sync without your choice. '
                    : 'Confidentialité respectée : aucune donnée transmise à un serveur externe sans votre accord. '}
                  {onOpenRgpd && (
                    <button
                      type="button"
                      onClick={onOpenRgpd}
                      className="text-[#165335] font-bold underline underline-offset-2 hover:text-[#092817] cursor-pointer"
                    >
                      {isEn ? 'Manage GDPR preferences' : 'Gérer mes préférences RGPD'}
                    </button>
                  )}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
