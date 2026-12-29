import { FormEvent, useState } from 'react';
import { ArrowRight, Calendar, Check, X } from 'lucide-react';
import { ESCAPADES } from '../../data/africgolfData';
import { EscapadeDestination } from '../../types';
import { SmartImage } from '../ui/SmartImage';

interface QuoteFormState {
  fullName: string;
  email: string;
  players: string;
  departureMonth: string;
  notes: string;
}

export function EscapadesView() {
  const [selected, setSelected] = useState<EscapadeDestination | null>(null);
  const [submittedFor, setSubmittedFor] = useState<string | null>(null);
  const [form, setForm] = useState<QuoteFormState>({
    fullName: '',
    email: '',
    players: '2',
    departureMonth: 'Mars 2027',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof QuoteFormState, string>>>({});

  const openQuote = (destination: EscapadeDestination) => {
    setSelected(destination);
    setSubmittedFor(null);
    setErrors({});
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof QuoteFormState, string>> = {};
    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Indiquez votre prénom et nom.';
    }
    if (!form.email.trim() || !form.email.includes('@') || !form.email.includes('.')) {
      nextErrors.email = 'Saisissez une adresse e-mail valide.';
    }
    const playersNum = Number(form.players);
    if (!Number.isFinite(playersNum) || playersNum < 1 || playersNum > 20) {
      nextErrors.players = 'Entre 1 et 20 joueurs.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0 && selected) {
      setSubmittedFor(selected.title);
    }
  };

  return (
    <div className="bg-[#E7EEE6] pb-16">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <section className="rounded-[28px] bg-gradient-to-br from-[#D4E7E0] via-[#E9F2EE] to-white border border-[#B0C6BA] p-6 sm:p-10 mb-8">
          <p className="text-xs font-semibold text-[#165335] mb-2">Escapades AfricaGolf</p>
          <h1 className="text-3xl sm:text-[42px] font-extrabold text-[#092817] leading-[1.1] max-w-2xl">
            Cinq destinations, des prix annoncés dès la première ligne
          </h1>
          <p className="text-sm sm:text-base text-[#2F3E35] leading-relaxed mt-3 max-w-xl">
            Des séjours bâtis avec des clubs partenaires et des hôtels proches des départs — pour
            la diaspora, les couples et les groupes d’amis.
          </p>
        </section>

        <div className="space-y-5">
          {ESCAPADES.map((dest, idx) => (
            <article
              key={dest.id}
              className="bento-card rounded-3xl p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
            >
              <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <SmartImage
                  src={dest.image}
                  alt={dest.imageAlt}
                  containerClassName="aspect-[16/10] w-full rounded-2xl h-full"
                  fallbackTitle={dest.country}
                />
              </div>

              <div
                className={`lg:col-span-6 flex flex-col justify-between py-1 ${
                  idx % 2 === 1 ? 'lg:order-1' : ''
                }`}
              >
                <div>
                  <p className="text-xs text-[#37473E] flex flex-wrap items-center gap-x-2 gap-y-1 mb-2">
                    <span className="font-bold text-[#165335]">{dest.country}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dest.duration}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dest.idealFor}</span>
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#092817] leading-snug">
                    {dest.title}
                  </h2>
                  <p className="text-sm text-[#37473E] leading-relaxed mt-2.5">{dest.subtitle}</p>

                  <dl className="mt-5 pt-4 border-t border-[#BCCAC0] space-y-2 text-sm">
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="text-[#37473E]">Parcours pressentis</dt>
                      <dd className="text-[#092817] font-semibold sm:text-right">
                        {dest.courses.join(' · ')}
                      </dd>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="text-[#37473E] flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#165335]" aria-hidden="true" />
                        <span>Meilleure saison</span>
                      </dt>
                      <dd className="text-[#092817] font-semibold">{dest.season}</dd>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="text-[#37473E]">Inclus</dt>
                      <dd className="text-[#0F1F16] sm:text-right">{dest.highlights.join(' · ')}</dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 pt-4 border-t border-[#BCCAC0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xl font-extrabold text-[#092817] tabular-nums">
                      {dest.priceFrom}
                    </p>
                    <p className="text-xs text-[#37473E]">Estimation transparente hors vols</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openQuote(dest)}
                    className="min-h-[44px] px-5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Demander un devis</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-[#092817]/55 backdrop-blur-[2px] flex items-end sm:items-center justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-drawer-title"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full sm:max-w-md sm:h-full max-h-[92vh] overflow-y-auto bg-white p-6 sm:p-8 shadow-2xl rounded-t-3xl sm:rounded-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#BCCAC0]">
              <div>
                <p className="text-xs font-bold text-[#165335]">{selected.country}</p>
                <h2
                  id="quote-drawer-title"
                  className="text-2xl font-extrabold text-[#092817] mt-0.5 leading-snug"
                >
                  {selected.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Fermer"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#0F1F16] hover:bg-[#E7EEE6] -mr-2 -mt-2 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {submittedFor ? (
              <div className="mt-8 space-y-4">
                <div className="p-5 rounded-2xl bg-[#DCEBE1] flex items-start gap-3">
                  <Check className="h-5 w-5 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-[#092817] text-sm">
                      Demande bien enregistrée.
                    </p>
                    <p className="text-xs text-[#0F1F16] leading-relaxed mt-1.5">
                      Merci {form.fullName}. Une proposition chiffrée pour{' '}
                      <strong>{submittedFor}</strong> ({form.players} joueur{Number(form.players) > 1 ? 's' : ''}, {form.departureMonth}) sera envoyée à {form.email}.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="w-full min-h-[46px] rounded-full bg-[#092817] text-white text-sm font-semibold cursor-pointer"
                >
                  Revenir aux escapades
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                <p className="text-xs text-[#37473E]">
                  Base indicative : <strong className="text-[#092817]">{selected.priceFrom}</strong>.
                  Aucun paiement demandé ici.
                </p>

                <div>
                  <label htmlFor="quote-name" className="block text-xs font-semibold text-[#092817] mb-1">
                    Prénom et nom
                  </label>
                  <input
                    id="quote-name"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Chantal Mbarga"
                    className={`w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm border ${
                      errors.fullName ? 'border-[#992D1E]' : 'border-[#BCCAC0] focus:border-[#165335]'
                    }`}
                  />
                  {errors.fullName && (
                    <p className="text-xs text-[#992D1E] mt-1" role="alert">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="quote-email" className="block text-xs font-semibold text-[#092817] mb-1">
                    Adresse e-mail
                  </label>
                  <input
                    id="quote-email"
                    type="email"
                    inputMode="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="chantal@exemple.com"
                    className={`w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm border ${
                      errors.email ? 'border-[#992D1E]' : 'border-[#BCCAC0] focus:border-[#165335]'
                    }`}
                  />
                  {errors.email && (
                    <p className="text-xs text-[#992D1E] mt-1" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="quote-players" className="block text-xs font-semibold text-[#092817] mb-1">
                      Joueurs
                    </label>
                    <input
                      id="quote-players"
                      type="text"
                      inputMode="numeric"
                      value={form.players}
                      onChange={(e) => setForm({ ...form, players: e.target.value })}
                      className={`w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm tabular-nums border ${
                        errors.players ? 'border-[#992D1E]' : 'border-[#BCCAC0] focus:border-[#165335]'
                      }`}
                    />
                    {errors.players && (
                      <p className="text-xs text-[#992D1E] mt-1" role="alert">
                        {errors.players}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="quote-month" className="block text-xs font-semibold text-[#092817] mb-1">
                      Mois souhaité
                    </label>
                    <input
                      id="quote-month"
                      type="text"
                      value={form.departureMonth}
                      onChange={(e) => setForm({ ...form, departureMonth: e.target.value })}
                      className="w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm border border-[#BCCAC0] focus:border-[#165335]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="quote-notes" className="block text-xs font-semibold text-[#092817] mb-1">
                    Envies particulières (facultatif)
                  </label>
                  <textarea
                    id="quote-notes"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Accompagnant non-golfeur, location de clubs, cours avec un pro..."
                    className="w-full p-3.5 rounded-xl bg-[#E7EEE6] text-sm border border-[#BCCAC0] focus:border-[#165335]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-full bg-[#092817] hover:bg-[#165335] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Envoyer ma demande
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
