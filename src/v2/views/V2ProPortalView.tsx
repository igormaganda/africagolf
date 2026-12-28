import { useEffect, useState } from 'react';
import {
  Building2,
  CalendarCheck,
  Check,
  Clock,
  CreditCard,
  PlusCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AppView, ClubEntry, TournamentEntry } from '../../types';
import { useLanguage } from '../../i18n';

interface CoachBookingReq {
  id: string;
  coachId: string;
  coachName: string;
  studentName: string;
  contact: string;
  slot: string;
  createdAt: string;
}

interface TeeSlot {
  id: string;
  time: string;
  course: string;
  players: number;
  priceLabel: string;
  open: boolean;
}

const STORAGE_PRO_SLOTS = 'africgolf_pro_slots_v1';

const DEFAULT_SLOTS: TeeSlot[] = [
  { id: 'slot-1', time: '07 h 15', course: '18 trous · Départ 1', players: 4, priceLabel: '45 000 FCFA', open: true },
  { id: 'slot-2', time: '08 h 30', course: '18 trous · Départ 1', players: 4, priceLabel: '45 000 FCFA', open: true },
  { id: 'slot-3', time: '10 h 00', course: '9 trous · Parcours école', players: 3, priceLabel: '25 000 FCFA', open: false },
  { id: 'slot-4', time: '14 h 30', course: '18 trous · Départ 1', players: 4, priceLabel: '35 000 FCFA', open: true },
];

interface V2ProPortalViewProps {
  clubs: ClubEntry[];
  events: TournamentEntry[];
  registeredEventIds: string[];
  onNavigate: (view: AppView) => void;
}

export function V2ProPortalView({
  clubs,
  events,
  registeredEventIds,
  onNavigate,
}: V2ProPortalViewProps) {
  const { lang } = useLanguage();
  const isEn = lang === 'en';

  const [slots, setSlots] = useState<TeeSlot[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_PRO_SLOTS);
      return raw ? (JSON.parse(raw) as TeeSlot[]) : DEFAULT_SLOTS;
    } catch {
      return DEFAULT_SLOTS;
    }
  });

  const [coachRequests] = useState<CoachBookingReq[]>(() => {
    try {
      const raw = window.localStorage.getItem('africgolf_coach_requests_v1');
      return raw ? (JSON.parse(raw) as CoachBookingReq[]) : [];
    } catch {
      return [];
    }
  });

  const [customClubs] = useState<ClubEntry[]>(() => {
    try {
      const raw = window.localStorage.getItem('africgolf_custom_clubs_v1');
      return raw ? (JSON.parse(raw) as ClubEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PRO_SLOTS, JSON.stringify(slots));
    } catch {
      // Ignore quota errors
    }
  }, [slots]);

  const toggleSlot = (id: string) => {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, open: !s.open } : s)));
  };

  const openSlotsCount = slots.filter((s) => s.open).length;

  return (
    <div className="bg-white pb-24 md:pb-20">
      <div className="mx-auto max-w-[980px] px-4 sm:px-6 pt-6 sm:pt-10 space-y-8">
        <section className="pb-6 border-b border-[#092817] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="v2-mono text-xs uppercase tracking-wider text-[#B33F0B] font-semibold">
              {isEn ? 'Clubs, Academies & Coaches' : 'Espace Clubs, Académies & Coachs'}
            </p>
            <h1 className="text-[32px] sm:text-[42px] font-extrabold text-[#092817] leading-tight mt-1">
              {isEn ? 'Pro Portal' : 'Espace Pro'}
            </h1>
            <p className="text-sm text-[#37473E] mt-2 max-w-xl">
              {isEn
                ? 'Manage tee-time availability, review incoming coach requests, track submitted clubs and monitor event registrations.'
                : 'Pilotez vos créneaux de départ, consultez vos demandes de cours reçues, suivez vos fiches soumises et vos inscrits.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('ajouter-golf')}
            className="min-h-[42px] px-5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            <span>{isEn ? 'Add a club' : 'Référencer un club'}</span>
          </button>
        </section>

        {/* KPI compacts */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { label: isEn ? 'Directory clubs' : 'Clubs inscrits', value: clubs.length, icon: Building2 },
            { label: isEn ? 'Open tee slots' : 'Départs ouverts', value: `${openSlotsCount}/${slots.length}`, icon: Clock },
            { label: isEn ? 'Coach requests' : 'Demandes coach', value: coachRequests.length, icon: Users },
            { label: isEn ? 'Event RSVPs' : 'Inscrits agenda', value: registeredEventIds.length, icon: CalendarCheck },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="rounded-2xl bg-[#F2F6F3] border border-[#DCE5DD] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between text-[#165335]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#55665C]">
                    {kpi.label}
                  </span>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <p className="v2-mono text-2xl font-extrabold text-[#092817]">{kpi.value}</p>
              </div>
            );
          })}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Gestion créneaux tee times */}
          <section className="lg:col-span-7 rounded-2xl border border-[#DCE5DD] bg-white overflow-hidden">
            <div className="px-5 py-4 bg-[#F2F6F3] border-b border-[#DCE5DD] flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#092817]">
                {isEn ? 'Tee-time availability (demo)' : 'Disponibilité des départs (démo)'}
              </h2>
              <span className="text-[11px] font-semibold text-[#55665C]">
                {isEn ? 'Click to toggle' : 'Cliquer pour ouvrir / fermer'}
              </span>
            </div>
            <div className="divide-y divide-[#E6ECE7]">
              {slots.map((s) => (
                <div key={s.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-[#092817] v2-mono">
                      {s.time}{' '}
                      <span className="font-sans font-semibold text-[#37473E]">· {s.course}</span>
                    </p>
                    <p className="text-xs text-[#55665C]">
                      {s.players} {isEn ? 'players max' : 'joueurs max'} · {s.priceLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSlot(s.id)}
                    className={`min-h-[34px] px-3.5 rounded-full text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
                      s.open
                        ? 'bg-[#E5EFE8] text-[#165335] border border-[#165335]'
                        : 'bg-[#F2F6F3] text-[#55665C] border border-[#DCE5DD]'
                    }`}
                  >
                    {s.open && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{s.open ? (isEn ? 'Open' : 'Ouvert') : (isEn ? 'Full' : 'Complet')}</span>
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Demandes de cours reçues */}
          <section className="lg:col-span-5 rounded-2xl border border-[#DCE5DD] bg-white overflow-hidden">
            <div className="px-5 py-4 bg-[#F2F6F3] border-b border-[#DCE5DD]">
              <h2 className="text-base font-extrabold text-[#092817]">
                {isEn ? 'Incoming coach requests' : 'Demandes de coaching reçues'}
              </h2>
            </div>
            {coachRequests.length === 0 ? (
              <div className="p-5 text-xs text-[#37473E] space-y-2">
                <p>
                  {isEn
                    ? 'No requests yet. Bookings made in the Coaches page appear here immediately.'
                    : 'Aucune demande enregistrée. Les réservations effectuées dans Les coachs apparaissent ici instantanément.'}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('coachs')}
                  className="text-[#B33F0B] font-bold hover:underline cursor-pointer"
                >
                  {isEn ? 'Open Coaches →' : 'Voir Les coachs →'}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#E6ECE7]">
                {coachRequests.slice(0, 6).map((req) => (
                  <div key={req.id} className="px-5 py-3.5 space-y-0.5">
                    <p className="text-sm font-bold text-[#092817]">{req.studentName}</p>
                    <p className="text-xs text-[#165335] font-semibold">
                      {req.coachName} · {req.slot}
                    </p>
                    <p className="text-[11px] text-[#55665C]">
                      {req.contact} · {req.createdAt}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Fiches soumises & Événements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="rounded-2xl border border-[#DCE5DD] bg-white p-5 space-y-3">
            <h2 className="text-base font-extrabold text-[#092817] flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#165335]" aria-hidden="true" />
              <span>{isEn ? 'Submitted clubs' : 'Nouvelles fiches soumises'}</span>
            </h2>
            {customClubs.length === 0 ? (
              <p className="text-xs text-[#55665C]">
                {isEn
                  ? 'No custom club submitted yet in this browser.'
                  : 'Aucune nouvelle fiche soumise pour le moment dans cet espace.'}
              </p>
            ) : (
              <ul className="divide-y divide-[#E6ECE7] text-xs">
                {customClubs.map((c) => (
                  <li key={c.id} className="py-2 flex items-center justify-between">
                    <span className="font-bold text-[#092817]">{c.name}</span>
                    <span className="text-[#55665C]">{c.city}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-[#DCE5DD] bg-white p-5 space-y-3">
            <h2 className="text-base font-extrabold text-[#092817]">
              {isEn ? 'Active events' : 'Événements suivis'}
            </h2>
            <ul className="divide-y divide-[#E6ECE7] text-xs">
              {events.slice(0, 4).map((ev) => (
                <li key={ev.id} className="py-2 flex items-center justify-between gap-2">
                  <span className="font-bold text-[#092817] truncate">{ev.name}</span>
                  <span className="v2-mono text-[#165335] shrink-0">{ev.spotsLeft} pl.</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Cadre paiements réels transparent (sans clés fictives) */}
        <section className="rounded-3xl bg-[#092817] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F08A5B] flex items-center gap-1.5">
              <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEn ? 'Payment gateways' : 'Encaissements & paiements'}</span>
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              {isEn
                ? 'Ready for CinetPay, Wave, Orange Money, Stripe & PayPal'
                : 'Prêt pour CinetPay, Wave, Orange Money, Stripe & PayPal'}
            </h2>
            <p className="text-xs sm:text-sm text-[#C8D8CE] leading-relaxed">
              {isEn
                ? 'No live payment key is active yet. Once your merchant accounts and backend endpoints are configured, online green-fee, tournament and shop checkouts can be enabled seamlessly.'
                : 'Aucune clé marchande active n’est connectée à ce stade. La boutique et les réservations fonctionnent en mode démonstration sécurisé jusqu’à l’ajout de vos accès serveurs marchands.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('abonnement')}
            className="min-h-[42px] px-5 rounded-full bg-white text-[#092817] hover:bg-[#F2F6F3] text-xs font-bold cursor-pointer shrink-0 transition-colors"
          >
            {isEn ? 'View Pro plans' : 'Voir les formules partenaires'}
          </button>
        </section>
      </div>
    </div>
  );
}
