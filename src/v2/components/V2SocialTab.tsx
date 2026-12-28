import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Check, MapPin, Plus, Trash2, Trophy, UserPlus, Users } from 'lucide-react';
import { useLanguage } from '../../i18n';

interface SocialMatch {
  id: string;
  title: string;
  format: 'Match Play' | 'Scramble à 2' | 'Stableford amical' | 'Mini-Cup 3 tours';
  club: string;
  dateLabel: string;
  teamA: string;
  teamB: string;
  scoreA: number;
  scoreB: number;
  status: 'À venir' | 'En cours' | 'Terminée';
}

interface PartnerListing {
  id: string;
  name: string;
  city: string;
  region: string;
  handicap: string;
  availability: string;
  style: string;
}

const STORAGE_MATCHES = 'africgolf_social_matches_v1';
const STORAGE_PARTNER_REQS = 'africgolf_partner_requests_v1';

const SEED_MATCHES: SocialMatch[] = [
  {
    id: 'sm-1',
    title: 'Cup des potes — Lagune Ébrié',
    format: 'Match Play',
    club: 'Ivoire Golf Club, Abidjan',
    dateLabel: 'Samedi 07 h 30',
    teamA: 'Lamine & Stéphane',
    teamB: 'Kouadio & Marc',
    scoreA: 3,
    scoreB: 2,
    status: 'En cours',
  },
  {
    id: 'sm-2',
    title: 'Scramble de fin de mois',
    format: 'Scramble à 2',
    club: 'Golf des Almadies, Dakar',
    dateLabel: 'Dimanche 08 h 00',
    teamA: 'Awa & Moussa',
    teamB: 'Cheikh & David',
    scoreA: 0,
    scoreB: 0,
    status: 'À venir',
  },
];

const PARTNER_DIRECTORY: PartnerListing[] = [
  {
    id: 'pt-1',
    name: 'Awa Ndiaye',
    city: 'Dakar',
    region: 'Afrique de l’Ouest',
    handicap: 'Index 19',
    availability: 'Sam. & dim. matin',
    style: 'Partie conviviale 18 trous',
  },
  {
    id: 'pt-2',
    name: 'Stéphane Brou',
    city: 'Abidjan',
    region: 'Afrique de l’Ouest',
    handicap: 'Index 14',
    availability: 'Mer. 16h · Sam. tôt',
    style: 'Match Play amical',
  },
  {
    id: 'pt-3',
    name: 'Karim Tazi',
    city: 'Rabat',
    region: 'Afrique du Nord',
    handicap: 'Index 9',
    availability: 'Vendredi après-midi',
    style: 'Rythme soutenu / parcours rouge',
  },
  {
    id: 'pt-4',
    name: 'Grace Wanjiru',
    city: 'Nairobi',
    region: 'Afrique de l’Est',
    handicap: 'Index 24',
    availability: 'Dimanche matin',
    style: '9 trous détente & petit jeu',
  },
  {
    id: 'pt-5',
    name: 'Olivier Koenig',
    city: 'Trou d’Eau Douce',
    region: 'Océan Indien',
    handicap: 'Index 16',
    availability: 'Mar. & sam. matin',
    style: 'Scramble & découverte',
  },
  {
    id: 'pt-6',
    name: 'Sipho Dlamini',
    city: 'Le Cap',
    region: 'Afrique Australe',
    handicap: 'Index 11',
    availability: 'Week-end',
    style: 'Départs matinaux links',
  },
];

interface V2SocialTabProps {
  onActionXp?: (message: string) => void;
}

export function V2SocialTab({ onActionXp }: V2SocialTabProps) {
  const { lang } = useLanguage();
  const isEn = lang === 'en';

  const [matches, setMatches] = useState<SocialMatch[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_MATCHES);
      return raw ? (JSON.parse(raw) as SocialMatch[]) : SEED_MATCHES;
    } catch {
      return SEED_MATCHES;
    }
  });

  const [requestedPartnerIds, setRequestedPartnerIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_PARTNER_REQS);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [regionFilter, setRegionFilter] = useState('Toutes');
  const [matchTitle, setMatchTitle] = useState('');
  const [matchFormat, setMatchFormat] = useState<SocialMatch['format']>('Match Play');
  const [matchClub, setMatchClub] = useState('');
  const [matchDate, setMatchDate] = useState('Samedi 08 h 00');
  const [teamA, setTeamA] = useState('');
  const [teamB, setTeamB] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_MATCHES, JSON.stringify(matches));
    } catch {
      // Ignore quota errors
    }
  }, [matches]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PARTNER_REQS, JSON.stringify(requestedPartnerIds));
    } catch {
      // Ignore quota errors
    }
  }, [requestedPartnerIds]);

  const filteredPartners = useMemo(
    () =>
      regionFilter === 'Toutes'
        ? PARTNER_DIRECTORY
        : PARTNER_DIRECTORY.filter((p) => p.region === regionFilter),
    [regionFilter]
  );

  const handleCreateMatch = (e: FormEvent) => {
    e.preventDefault();
    if (!matchTitle.trim() || !teamA.trim() || !teamB.trim()) return;
    const item: SocialMatch = {
      id: `sm-${Date.now()}`,
      title: matchTitle.trim(),
      format: matchFormat,
      club: matchClub.trim() || 'Club local',
      dateLabel: matchDate.trim() || 'À définir',
      teamA: teamA.trim(),
      teamB: teamB.trim(),
      scoreA: 0,
      scoreB: 0,
      status: 'En cours',
    };
    setMatches((prev) => [item, ...prev]);
    setMatchTitle('');
    setMatchClub('');
    setTeamA('');
    setTeamB('');
    onActionXp?.(isEn ? '+25 XP · Match created' : '+25 XP · Partie créée');
  };

  const adjustScore = (id: string, team: 'A' | 'B', delta: number) => {
    setMatches((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              scoreA: team === 'A' ? Math.max(0, m.scoreA + delta) : m.scoreA,
              scoreB: team === 'B' ? Math.max(0, m.scoreB + delta) : m.scoreB,
            }
          : m
      )
    );
  };

  const handleDeleteMatch = (id: string) => {
    setMatches((prev) => prev.filter((m) => m.id !== id));
  };

  const handleRequestPartner = (id: string) => {
    setRequestedPartnerIds((prev) => {
      if (prev.includes(id)) return prev;
      onActionXp?.(isEn ? '+20 XP · Invite sent' : '+20 XP · Invitation envoyée');
      return [...prev, id];
    });
  };

  return (
    <div className="space-y-10">
      {/* Bloc 1 : Parties entre amis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#DCE5DD]">
            <div>
              <p className="v2-mono text-[11px] uppercase text-[#165335] font-semibold">
                {isEn ? 'Friendly competitions' : 'Compétitions amicales'}
              </p>
              <h2 className="text-xl font-extrabold text-[#092817] flex items-center gap-2 mt-0.5">
                <Trophy className="h-5 w-5 text-[#B33F0B]" aria-hidden="true" />
                <span>{isEn ? 'Friends matches' : 'Parties entre amis'}</span>
              </h2>
            </div>
            <span className="v2-mono text-xs text-[#55665C]">{matches.length} en cours</span>
          </div>

          {matches.map((m) => (
            <article
              key={m.id}
              className="rounded-2xl border border-[#DCE5DD] bg-white p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="v2-mono text-[10.5px] uppercase text-[#B33F0B] font-bold">
                    {m.format} · {m.status}
                  </p>
                  <h3 className="text-[17px] font-extrabold text-[#092817] mt-0.5">{m.title}</h3>
                  <p className="text-xs text-[#55665C] flex items-center gap-1 mt-1">
                    <MapPin className="h-3 w-3 text-[#B33F0B]" aria-hidden="true" />
                    <span>
                      {m.club} · {m.dateLabel}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteMatch(m.id)}
                  aria-label="Supprimer la partie"
                  className="p-1.5 text-[#55665C] hover:text-[#092817] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#E6ECE7]">
                <div className="rounded-xl bg-[#F2F6F3] border border-[#DCE5DD] p-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#092817] truncate">{m.teamA}</span>
                  <div className="inline-flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => adjustScore(m.id, 'A', -1)}
                      className="h-7 w-7 rounded-md bg-white border border-[#DCE5DD] text-xs font-bold cursor-pointer"
                    >
                      −
                    </button>
                    <span className="v2-mono text-base font-extrabold text-[#165335] w-6 text-center">
                      {m.scoreA}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustScore(m.id, 'A', 1)}
                      className="h-7 w-7 rounded-md bg-white border border-[#DCE5DD] text-xs font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F2F6F3] border border-[#DCE5DD] p-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#092817] truncate">{m.teamB}</span>
                  <div className="inline-flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => adjustScore(m.id, 'B', -1)}
                      className="h-7 w-7 rounded-md bg-white border border-[#DCE5DD] text-xs font-bold cursor-pointer"
                    >
                      −
                    </button>
                    <span className="v2-mono text-base font-extrabold text-[#B33F0B] w-6 text-center">
                      {m.scoreB}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustScore(m.id, 'B', 1)}
                      className="h-7 w-7 rounded-md bg-white border border-[#DCE5DD] text-xs font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Formulaire création mini-compétition */}
        <form
          onSubmit={handleCreateMatch}
          className="lg:col-span-5 bg-white border border-[#092817] rounded-2xl p-5 sm:p-6 space-y-3"
        >
          <p className="v2-mono text-[11px] uppercase text-[#165335] font-semibold">
            {isEn ? 'Create a game' : 'Lancer un défi'}
          </p>
          <h3 className="text-lg font-extrabold text-[#092817]">
            {isEn ? 'New friendly match' : 'Nouvelle partie entre amis'}
          </h3>
          <input
            type="text"
            required
            value={matchTitle}
            onChange={(e) => setMatchTitle(e.target.value)}
            placeholder={isEn ? 'Title (e.g. Saturday Cup)*' : 'Nom (ex. Cup du samedi)*'}
            className="w-full min-h-[40px] px-3 rounded-lg border border-[#DCE5DD] text-sm"
          />
          <select
            value={matchFormat}
            onChange={(e) => setMatchFormat(e.target.value as SocialMatch['format'])}
            className="w-full min-h-[40px] px-3 rounded-lg border border-[#DCE5DD] bg-white text-sm font-medium"
          >
            <option value="Match Play">Match Play</option>
            <option value="Scramble à 2">Scramble à 2</option>
            <option value="Stableford amical">Stableford amical</option>
            <option value="Mini-Cup 3 tours">Mini-Cup 3 tours</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={matchClub}
              onChange={(e) => setMatchClub(e.target.value)}
              placeholder={isEn ? 'Club' : 'Parcours'}
              className="min-h-[40px] px-3 rounded-lg border border-[#DCE5DD] text-xs"
            />
            <input
              type="text"
              value={matchDate}
              onChange={(e) => setMatchDate(e.target.value)}
              placeholder={isEn ? 'Tee time' : 'Jour & heure'}
              className="min-h-[40px] px-3 rounded-lg border border-[#DCE5DD] text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={teamA}
              onChange={(e) => setTeamA(e.target.value)}
              placeholder={isEn ? 'Team A*' : 'Équipe A*'}
              className="min-h-[40px] px-3 rounded-lg border border-[#DCE5DD] text-xs"
            />
            <input
              type="text"
              required
              value={teamB}
              onChange={(e) => setTeamB(e.target.value)}
              placeholder={isEn ? 'Team B*' : 'Équipe B*'}
              className="min-h-[40px] px-3 rounded-lg border border-[#DCE5DD] text-xs"
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[42px] rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{isEn ? 'Create match (+25 XP)' : 'Créer la partie (+25 XP)'}</span>
          </button>
        </form>
      </div>

      {/* Bloc 2 : Trouver un partenaire */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-[#DCE5DD]">
          <div>
            <p className="v2-mono text-[11px] uppercase text-[#165335] font-semibold">
              {isEn ? 'Community board' : 'Tableau communautaire'}
            </p>
            <h2 className="text-xl font-extrabold text-[#092817] flex items-center gap-2 mt-0.5">
              <Users className="h-5 w-5 text-[#165335]" aria-hidden="true" />
              <span>{isEn ? 'Find a playing partner' : 'Trouver un partenaire de jeu'}</span>
            </h2>
          </div>
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="min-h-[38px] px-3 rounded-full bg-[#F2F6F3] border border-[#DCE5DD] text-xs font-semibold cursor-pointer"
          >
            <option value="Toutes">{isEn ? 'All regions' : 'Toutes régions'}</option>
            <option value="Afrique de l’Ouest">Afrique de l’Ouest</option>
            <option value="Afrique du Nord">Afrique du Nord</option>
            <option value="Afrique de l’Est">Afrique de l’Est</option>
            <option value="Océan Indien">Océan Indien</option>
            <option value="Afrique Australe">Afrique Australe</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPartners.map((p) => {
            const invited = requestedPartnerIds.includes(p.id);
            return (
              <article
                key={p.id}
                className="rounded-2xl bg-[#F2F6F3] border border-[#DCE5DD] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15.5px] font-extrabold text-[#092817]">{p.name}</h3>
                    <span className="v2-mono text-[11px] font-bold text-[#165335] bg-white border border-[#DCE5DD] rounded-full px-2.5 py-0.5">
                      {p.handicap}
                    </span>
                  </div>
                  <p className="text-xs text-[#55665C] mt-1 flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-[#B33F0B]" aria-hidden="true" />
                    <span>
                      {p.city} · {p.region}
                    </span>
                  </p>
                  <p className="text-xs text-[#0F1F16] mt-2">{p.style}</p>
                  <p className="text-[11px] text-[#55665C] mt-0.5">{p.availability}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleRequestPartner(p.id)}
                  className={`w-full min-h-[36px] rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    invited
                      ? 'bg-[#E5EFE8] text-[#165335] border border-[#165335]'
                      : 'bg-[#092817] hover:bg-[#165335] text-white'
                  }`}
                >
                  {invited ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isEn ? 'Invite sent' : 'Invitation envoyée'}</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isEn ? 'Propose a round' : 'Proposer un départ'}</span>
                    </>
                  )}
                </button>
              </article>
            );
          })}
        </div>
        <p className="text-[11.5px] text-[#55665C]">
          {isEn
            ? 'Partner profiles shown are demo placeholders stored locally until cloud accounts are activated.'
            : 'Les profils affichés sont des exemples locaux en attente d’activation de la synchronisation cloud.'}
        </p>
      </section>
    </div>
  );
}
