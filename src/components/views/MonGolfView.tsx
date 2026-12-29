import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Calendar,
  Check,
  Download,
  Flag,
  MapPin,
  Minus,
  Plus,
  Printer,
  Share2,
  Shield,
  Trash2,
  Trophy,
  Upload,
  Users,
} from 'lucide-react';
import {
  DistanceClub,
  HoleScore,
  MatrixCell,
  PersonaId,
  PersonaProfile,
} from '../../types';
import { GlossaryTerm } from '../ui/GlossaryTerm';
import { useLanguage } from '../../i18n';
import { FriendlyGamesPanel } from './monGolf/FriendlyGamesPanel';
import { PracticePrepPanel } from './monGolf/PracticePrepPanel';
import { RulesMarkersPanel } from './monGolf/RulesMarkersPanel';

type MonGolfTab =
  | 'apercu'
  | 'scorecard'
  | 'distances'
  | 'friends'
  | 'practice'
  | 'rules'
  | 'matrice'
  | 'bilan';

interface ArchivedRound {
  id: string;
  date: string;
  strokes: number;
  par: number;
  stableford: number;
  putts: number;
}

interface MonGolfViewProps {
  profiles: Record<PersonaId, PersonaProfile>;
  activePersonaId: PersonaId;
  onSelectPersona: (id: PersonaId) => void;
  onUpdateProfile: (profile: PersonaProfile) => void;
}

const MATRIX_ROWS: MatrixCell['axisY'][] = ['Long jeu', 'Jeu court', 'Putting'];
const MATRIX_COLS: MatrixCell['axisX'][] = ['Distance', 'Direction', 'Décision'];

const PRACTICE_DAYS: Record<PersonaId, { day: string; hours: number; active?: boolean }[]> = {
  lamine: [
    { day: 'Lun', hours: 1.5 },
    { day: 'Mar', hours: 0 },
    { day: 'Mer', hours: 2 },
    { day: 'Jeu', hours: 3, active: true },
    { day: 'Ven', hours: 1 },
  ],
  chantal: [
    { day: 'Lun', hours: 0 },
    { day: 'Mar', hours: 1.5 },
    { day: 'Mer', hours: 0 },
    { day: 'Jeu', hours: 2 },
    { day: 'Ven', hours: 2.5, active: true },
  ],
  salif: [
    { day: 'Lun', hours: 1 },
    { day: 'Mar', hours: 2, active: true },
    { day: 'Mer', hours: 0 },
    { day: 'Jeu', hours: 1.5 },
    { day: 'Ven', hours: 1 },
  ],
};

const TREND_SERIES: Record<PersonaId, Record<'3m' | '6m' | '12m', { label: string; value: number }[]>> = {
  lamine: {
    '3m': [
      { label: 'Oct', value: 15.6 },
      { label: 'Nov', value: 14.9 },
      { label: 'Déc', value: 14.2 },
    ],
    '6m': [
      { label: 'Juil', value: 16.4 },
      { label: 'Août', value: 16.0 },
      { label: 'Sept', value: 15.8 },
      { label: 'Oct', value: 15.6 },
      { label: 'Nov', value: 14.9 },
      { label: 'Déc', value: 14.2 },
    ],
    '12m': [
      { label: 'Jan', value: 18.1 },
      { label: 'Mar', value: 17.4 },
      { label: 'Mai', value: 16.8 },
      { label: 'Juil', value: 16.4 },
      { label: 'Sept', value: 15.8 },
      { label: 'Nov', value: 14.9 },
      { label: 'Déc', value: 14.2 },
    ],
  },
  chantal: {
    '3m': [
      { label: 'Oct', value: 20.4 },
      { label: 'Nov', value: 19.9 },
      { label: 'Déc', value: 19.5 },
    ],
    '6m': [
      { label: 'Juil', value: 21.1 },
      { label: 'Août', value: 20.8 },
      { label: 'Sept', value: 20.6 },
      { label: 'Oct', value: 20.4 },
      { label: 'Nov', value: 19.9 },
      { label: 'Déc', value: 19.5 },
    ],
    '12m': [
      { label: 'Jan', value: 22.4 },
      { label: 'Mar', value: 21.8 },
      { label: 'Mai', value: 21.5 },
      { label: 'Juil', value: 21.1 },
      { label: 'Sept', value: 20.6 },
      { label: 'Nov', value: 19.9 },
      { label: 'Déc', value: 19.5 },
    ],
  },
  salif: {
    '3m': [
      { label: 'Oct', value: 34.5 },
      { label: 'Nov', value: 32.8 },
      { label: 'Déc', value: 31.0 },
    ],
    '6m': [
      { label: 'Juil', value: 36.2 },
      { label: 'Août', value: 35.8 },
      { label: 'Sept', value: 35.1 },
      { label: 'Oct', value: 34.5 },
      { label: 'Nov', value: 32.8 },
      { label: 'Déc', value: 31.0 },
    ],
    '12m': [
      { label: 'Jan', value: 36.2 },
      { label: 'Mar', value: 36.0 },
      { label: 'Mai', value: 35.5 },
      { label: 'Juil', value: 35.1 },
      { label: 'Sept', value: 34.5 },
      { label: 'Nov', value: 32.8 },
      { label: 'Déc', value: 31.0 },
    ],
  },
};

export function MonGolfView({
  profiles,
  activePersonaId,
  onSelectPersona,
  onUpdateProfile,
}: MonGolfViewProps) {
  const { lang, t } = useLanguage();
  const profile = profiles[activePersonaId];
  const [activeTab, setActiveTab] = useState<MonGolfTab>('apercu');
  const [trendRange, setTrendRange] = useState<'3m' | '6m' | '12m'>('12m');
  const [selectedCellId, setSelectedCellId] = useState<string>(
    profile.matrix[6]?.id || profile.matrix[0].id
  );
  const [selectedHoleIdx, setSelectedHoleIdx] = useState<number>(0);
  const [copiedReport, setCopiedReport] = useState(false);

  // Wedgebook-inspired states: Stableford + historique local + assistant club + mode compétition + licence + backup
  const [scoreMode, setScoreMode] = useState<'stroke' | 'stableford'>('stroke');
  const [archivedRounds, setArchivedRounds] = useState<ArchivedRound[]>([]);
  const [roundSavedMsg, setRoundSavedMsg] = useState('');
  const [targetDistInput, setTargetDistInput] = useState('125');
  const [competitionMode, setCompetitionMode] = useState(false);
  const [licenceFront, setLicenceFront] = useState<string | null>(null);
  const [licenceBack, setLicenceBack] = useState<string | null>(null);
  const [backupStatus, setBackupStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Ajout / édition rapide d’une distance (≤ 3 taps, aucune saisie perdue)
  const [clubName, setClubName] = useState('');
  const [carryInput, setCarryInput] = useState('');
  const [totalInput, setTotalInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [distanceErrors, setDistanceErrors] = useState<{
    clubName?: string;
    carry?: string;
    total?: string;
  }>({});
  const [distanceSavedMsg, setDistanceSavedMsg] = useState('');

  const selectedCell =
    profile.matrix.find((c) => c.id === selectedCellId) || profile.matrix[0];

  const scorecardTotals = useMemo(() => {
    const par = profile.scorecard.reduce((acc, h) => acc + h.par, 0);
    const strokes = profile.scorecard.reduce((acc, h) => acc + h.strokes, 0);
    const putts = profile.scorecard.reduce((acc, h) => acc + h.putts, 0);
    const girCount = profile.scorecard.filter((h) => h.gir).length;
    const fairwayOpportunities = profile.scorecard.filter((h) => h.par >= 4).length;
    const fairwayHits = profile.scorecard.filter((h) => h.par >= 4 && h.fairwayHit).length;
    const delta = strokes - par;
    // Estimation Stableford brut simplifiée : eagle=4, birdie=3, par=2, bogey=1, double+=0
    const stablefordGross = profile.scorecard.reduce((acc, h) => {
      const pts = Math.max(0, 2 + (h.par - h.strokes));
      return acc + pts;
    }, 0);
    return {
      par,
      strokes,
      putts,
      delta,
      stablefordGross,
      girPct: Math.round((girCount / Math.max(profile.scorecard.length, 1)) * 100),
      fwPct: Math.round((fairwayHits / Math.max(fairwayOpportunities, 1)) * 100),
    };
  }, [profile.scorecard]);

  const targetDistNum = parseInt(targetDistInput, 10);
  const suggestedClubs = useMemo(() => {
    if (competitionMode || Number.isNaN(targetDistNum) || targetDistNum < 20 || targetDistNum > 300) {
      return [];
    }
    return [...profile.distances]
      .sort((a, b) => Math.abs(a.carry - targetDistNum) - Math.abs(b.carry - targetDistNum))
      .slice(0, 2);
  }, [competitionMode, targetDistNum, profile.distances]);

  const handleSaveCurrentRound = () => {
    const newRound: ArchivedRound = {
      id: `rnd-${Date.now()}`,
      date: new Date().toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', {
        day: '2-digit',
        month: 'short',
      }),
      strokes: scorecardTotals.strokes,
      par: scorecardTotals.par,
      stableford: scorecardTotals.stablefordGross,
      putts: scorecardTotals.putts,
    };
    setArchivedRounds((prev) => [newRound, ...prev]);
    setRoundSavedMsg(t.myGolf.roundSaved);
    setTimeout(() => setRoundSavedMsg(''), 3000);
  };

  const handleExportJsonBackup = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        profile,
        archivedRounds,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `africagolf-carnet-${profile.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJsonBackup = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed?.profile?.distances || !parsed?.profile?.scorecard) {
          throw new Error('Invalid');
        }
        onUpdateProfile(parsed.profile as PersonaProfile);
        if (Array.isArray(parsed.archivedRounds)) {
          setArchivedRounds(parsed.archivedRounds);
        }
        setBackupStatus({ type: 'ok', text: t.myGolf.backupImported });
      } catch {
        setBackupStatus({ type: 'err', text: t.myGolf.backupError });
      }
    };
    reader.readAsText(file);
  };

  const maxTotalDistance = useMemo(
    () => Math.max(...profile.distances.map((d) => d.total), 100),
    [profile.distances]
  );

  // Calcul SVG courbe de tendance d’index estimé
  const trendData = TREND_SERIES[activePersonaId][trendRange];
  const minVal = Math.floor(Math.min(...trendData.map((d) => d.value)) - 1);
  const maxVal = Math.ceil(Math.max(...trendData.map((d) => d.value)) + 1);
  const chartW = 420;
  const chartH = 150;
  const padX = 24;
  const padY = 18;
  const points = trendData.map((d, idx) => {
    const x =
      padX + (idx / Math.max(trendData.length - 1, 1)) * (chartW - padX * 2);
    const y =
      padY + ((d.value - minVal) / Math.max(maxVal - minVal, 1)) * (chartH - padY * 2);
    return { x, y, ...d };
  });
  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${chartH - padY} L ${points[0].x.toFixed(1)} ${chartH - padY} Z`;

  const trendDelta = (trendData[trendData.length - 1].value - trendData[0].value).toFixed(1);
  const activeHole = profile.scorecard[selectedHoleIdx] || profile.scorecard[0];
  const practiceDays = PRACTICE_DAYS[activePersonaId];

  const handleUpdateHole = (holeNum: number, patch: Partial<HoleScore>) => {
    const updatedScorecard = profile.scorecard.map((hole) =>
      hole.hole === holeNum ? { ...hole, ...patch } : hole
    );
    onUpdateProfile({ ...profile, scorecard: updatedScorecard });
  };

  const handleAddDistance = (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof distanceErrors = {};
    if (!clubName.trim()) {
      errs.clubName = 'Nom du club requis (ex. Fer 8).';
    }
    const carryVal = Number(carryInput.replace(',', '.'));
    const totalVal = Number((totalInput || carryInput).replace(',', '.'));
    if (!carryInput.trim() || !Number.isFinite(carryVal) || carryVal < 15 || carryVal > 350) {
      errs.carry = 'Entre 15 et 350 m.';
    }
    if (totalInput.trim() && (!Number.isFinite(totalVal) || totalVal < carryVal || totalVal > 380)) {
      errs.total = '≥ au carry (max 380 m).';
    }
    setDistanceErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const newClub: DistanceClub = {
      id: `${clubName.trim().toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
      club: clubName.trim(),
      carry: Math.round(carryVal),
      total: Math.round(totalVal),
      note: noteInput.trim() || 'Ajouté depuis le practice',
    };

    onUpdateProfile({
      ...profile,
      distances: [newClub, ...profile.distances].sort((a, b) => b.total - a.total),
    });

    setClubName('');
    setCarryInput('');
    setTotalInput('');
    setNoteInput('');
    setDistanceSavedMsg(`« ${newClub.club} » ajouté.`);
    setTimeout(() => setDistanceSavedMsg(''), 2500);
  };

  const handleDeleteDistance = (id: string) => {
    if (profile.distances.length <= 1) return;
    const nextDistances = profile.distances.filter((d) => d.id !== id);
    const nextRef =
      profile.referenceClubId === id ? nextDistances[0].id : profile.referenceClubId;
    onUpdateProfile({ ...profile, distances: nextDistances, referenceClubId: nextRef });
  };

  const handleExportPng = () => {
    const canvas = document.createElement('canvas');
    const rowHeight = 40;
    const width = 920;
    const height = 180 + profile.distances.length * rowHeight;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#E7EEE6';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#092817';
    ctx.fillRect(0, 0, width, 108);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('AfricaGolf — Carte de distances', 44, 50);

    ctx.fillStyle = '#DCEBE1';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(
      `${profile.fullName} · ${profile.city} · Index estimé ${profile.estimatedIndex.toFixed(1).replace('.', ',')} (non officiel)`,
      44,
      80
    );

    let y = 148;
    ctx.fillStyle = '#165335';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('CLUB', 44, y);
    ctx.fillText('CARRY', 270, y);
    ctx.fillText('TOTAL', 360, y);
    ctx.fillText('AMPLITUDE', 460, y);

    y += 16;
    ctx.strokeStyle = '#BCCAC0';
    ctx.beginPath();
    ctx.moveTo(44, y);
    ctx.lineTo(width - 44, y);
    ctx.stroke();

    profile.distances.forEach((d) => {
      y += rowHeight;
      const isRef = d.id === profile.referenceClubId;
      ctx.fillStyle = isRef ? '#B33F0B' : '#092817';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillText(isRef ? `${d.club} (réf.)` : d.club, 44, y - 10);

      ctx.fillStyle = '#0F1F16';
      ctx.font = '15px system-ui, sans-serif';
      ctx.fillText(`${d.carry} m`, 270, y - 10);
      ctx.fillText(`${d.total} m`, 360, y - 10);

      const barW = Math.round((d.total / maxTotalDistance) * 320);
      ctx.fillStyle = isRef ? '#B33F0B' : '#165335';
      ctx.fillRect(460, y - 24, barW, 14);
    });

    const link = document.createElement('a');
    link.download = `africagolf-distances-${profile.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleCopyBilan = () => {
    const text = `Mon bilan 90 jours AfricaGolf (${profile.firstName}) : index estimé ${profile.estimatedIndex
      .toFixed(1)
      .replace('.', ',')} (${profile.indexTrend}, non officiel) · ${profile.fairwayRate} % fairways · ${profile.puttsPerRound
      .toFixed(1)
      .replace('.', ',')} putts / 18 trous.`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2200);
  };

  const cellStyle = (level: MatrixCell['level']) => {
    if (level === 'solid') return 'bg-[#DCEBE1] border-[#165335]/25 text-[#092817]';
    if (level === 'progress') return 'bg-[#F9EDD3] border-[#7C4803]/25 text-[#092817]';
    return 'bg-[#F9E3DE] border-[#992D1E]/25 text-[#092817]';
  };

  const cellBadgeText = (level: MatrixCell['level']) => {
    if (level === 'solid') return 'text-[#165335]';
    if (level === 'progress') return 'text-[#6A3F03]';
    return 'text-[#992D1E]';
  };

  return (
    <div className="bg-[#E7EEE6] pb-16">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* En-tête dashboard inspiré Golfy : titre fort + profil athlète à droite */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 no-print">
          <div>
            <h1 className="text-3xl sm:text-[42px] font-extrabold text-[#092817] leading-[1.08] tracking-tight">
              Suivez votre jeu
            </h1>
            <p className="text-sm sm:text-base text-[#37473E] mt-1.5">
              Jouez plus juste, progressez calmement.{' '}
              <GlossaryTerm glossaryKey="indexEstime" variant="subtle" /> — non officiel.
            </p>
          </div>

          {/* Fiche joueur (sélecteur de persona intégré façon Golfy) */}
          <div className="bento-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-[#092817] text-white flex items-center justify-center text-sm font-extrabold shrink-0">
                {profile.fullName
                  .split(' ')
                  .map((p) => p[0])
                  .join('')}
              </div>
              <div>
                <p className="text-base font-extrabold text-[#092817] leading-tight">
                  {profile.fullName}
                </p>
                <p className="text-xs text-[#37473E] mt-0.5 tabular-nums">
                  {profile.age} ans · {profile.city} · Index estimé{' '}
                  {profile.estimatedIndex.toFixed(1).replace('.', ',')}
                </p>
              </div>
            </div>

            <div
              className="flex items-center gap-1 p-1 rounded-full bg-[#E7EEE6] self-start sm:self-center"
              role="tablist"
              aria-label="Choisir un profil joueur"
            >
              {(['lamine', 'chantal', 'salif'] as PersonaId[]).map((id) => {
                const p = profiles[id];
                const active = activePersonaId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      onSelectPersona(id);
                      setSelectedCellId(profiles[id].matrix[6]?.id || profiles[id].matrix[0].id);
                      setSelectedHoleIdx(0);
                    }}
                    className={`min-h-[34px] px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#092817] text-white'
                        : 'text-[#37473E] hover:text-[#092817]'
                    }`}
                  >
                    {p.firstName}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Barre d’onglets pill-buttons (Golfy + fonctions adaptées carnet joueur) */}
        <div
          className="-mx-4 px-4 sm:mx-0 sm:px-0 flex items-center gap-2 overflow-x-auto pb-5 sm:pb-6 no-scrollbar no-print"
          role="tablist"
          aria-label="Sections Mon carnet"
        >
          {(
            [
              { id: 'apercu', label: t.myGolf.tabOverview },
              { id: 'scorecard', label: t.myGolf.tabScorecard },
              { id: 'distances', label: t.myGolf.tabDistances },
              { id: 'friends', label: t.myGolf.tabFriends },
              { id: 'practice', label: t.myGolf.tabPractice },
              { id: 'rules', label: t.myGolf.tabRules },
              { id: 'matrice', label: t.myGolf.tabMatrix },
              { id: 'bilan', label: t.myGolf.tabReport },
            ] as { id: MonGolfTab; label: string }[]
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] px-4 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#092817] text-white shadow-sm'
                    : 'bg-white border border-[#B8C7BC] text-[#092817] hover:bg-[#DCEBE1]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 1. APERÇU — Fusion Golfy (dot-matrix + courbe index) & Golf Pro (practice bar + plan du trou) */}
        {activeTab === 'apercu' && (
          <div className="space-y-5">
            {/* Ligne 1 : Dernière carte (dot-matrix) + Courbe d’index estimé */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7 bento-card rounded-3xl p-6 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="h-10 w-10 rounded-full bg-[#092817] text-white flex items-center justify-center shrink-0">
                      <Flag className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-base font-extrabold text-[#092817]">Dernière carte</h2>
                      <p className="text-xs text-[#37473E]">
                        {profile.roleLabel.split('·')[1]?.trim() || profile.city} · 9 trous enregistrés
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('scorecard')}
                    className="min-h-[36px] px-3.5 rounded-full bg-[#E7EEE6] hover:bg-[#DCEBE1] text-xs font-semibold text-[#092817] transition-colors cursor-pointer"
                  >
                    Modifier
                  </button>
                </div>

                {/* 4 KPI façon Golfy */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                  <div>
                    <p className="text-xs text-[#37473E]">Score</p>
                    <div className="flex items-baseline gap-1.5 mt-1 tabular-nums">
                      <span className="text-3xl font-extrabold text-[#092817]">
                        {scorecardTotals.strokes}
                      </span>
                      <span className="text-xs font-semibold text-[#165335]">
                        {scorecardTotals.delta >= 0 ? `+${scorecardTotals.delta}` : scorecardTotals.delta}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-[#37473E]">Fairways</p>
                    <p className="text-3xl font-extrabold text-[#092817] mt-1 tabular-nums">
                      {scorecardTotals.fwPct} %
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#37473E]">Greens en rég.</p>
                    <p className="text-3xl font-extrabold text-[#092817] mt-1 tabular-nums">
                      {scorecardTotals.girPct} %
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#37473E]">Putts</p>
                    <p className="text-3xl font-extrabold text-[#092817] mt-1 tabular-nums">
                      {scorecardTotals.putts}
                    </p>
                  </div>
                </div>

                {/* Visualiseur matriciel à points par trou (signature Golfy) */}
                <div className="mt-7 pt-5 border-t border-[#BCCAC0]">
                  <div className="flex items-end justify-between gap-1.5 sm:gap-2 h-28">
                    {profile.scorecard.map((hole, idx) => {
                      const dotCount = Math.min(Math.max(hole.strokes, 2), 7);
                      const isSelected = idx === selectedHoleIdx;
                      const delta = hole.strokes - hole.par;
                      return (
                        <button
                          key={hole.hole}
                          type="button"
                          onClick={() => setSelectedHoleIdx(idx)}
                          aria-label={`Trou ${hole.hole}, ${hole.strokes} coups (par ${hole.par})`}
                          className="flex-1 min-w-[28px] flex flex-col items-center gap-1.5 cursor-pointer group"
                        >
                          <div className="flex flex-col-reverse gap-1">
                            {Array.from({ length: dotCount }).map((_, i) => (
                              <span
                                key={i}
                                className={`h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full transition-colors ${
                                  delta <= 0
                                    ? 'bg-[#165335]'
                                    : delta === 1
                                    ? isSelected
                                      ? 'bg-[#092817]'
                                      : 'bg-[#2B6E4C]'
                                    : isSelected
                                    ? 'bg-[#B33F0B]'
                                    : 'bg-[#6F8877]'
                                }`}
                              />
                            ))}
                          </div>
                          <span
                            className={`text-[11px] font-extrabold tabular-nums ${
                              isSelected ? 'text-[#092817] underline underline-offset-2' : 'text-[#2F3E35]'
                            }`}
                          >
                            {hole.hole}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-[#37473E] mt-3 tabular-nums">
                    Trou {activeHole.hole} sélectionné : <strong className="text-[#092817]">{activeHole.strokes} coups</strong> (Par {activeHole.par}) · {activeHole.putts} putt{activeHole.putts > 1 ? 's' : ''}
                  </p>
                </div>
              </div>

              {/* Courbe d’index estimé (signature Golfy) */}
              <div className="lg:col-span-5 bento-card rounded-3xl p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-[#092817]">
                    Tendance d’index estimé
                  </h2>
                  <div className="flex items-center gap-1 bg-[#E7EEE6] rounded-full p-0.5">
                    {(['3m', '6m', '12m'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setTrendRange(r)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                          trendRange === r ? 'bg-white text-[#092817] shadow-xs' : 'text-[#37473E]'
                        }`}
                      >
                        {r === '3m' ? '3M' : r === '6m' ? '6M' : '12M'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <div>
                    <p className="text-4xl font-extrabold text-[#092817] tabular-nums leading-none">
                      {profile.estimatedIndex.toFixed(1).replace('.', ',')}
                    </p>
                    <p className="text-xs text-[#37473E] mt-1">Index estimé (non officiel)</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#165335] inline-flex items-center gap-0.5 tabular-nums">
                      {Number(trendDelta) <= 0 ? (
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{trendDelta.replace('.', ',')}</span>
                    </p>
                    <p className="text-[11px] text-[#37473E]">sur la période</p>
                  </div>
                </div>

                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full h-36 mt-3"
                  role="img"
                  aria-label="Courbe d’évolution de l’index estimé"
                >
                  <defs>
                    <linearGradient id="indexAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#165335" stopOpacity="0.30" />
                      <stop offset="100%" stopColor="#165335" stopOpacity="0.03" />
                    </linearGradient>
                  </defs>
                  {/* Lignes repères contrastées */}
                  {[0.25, 0.5, 0.75].map((ratio) => (
                    <line
                      key={ratio}
                      x1={padX}
                      x2={chartW - padX}
                      y1={padY + (chartH - padY * 2) * ratio}
                      y2={padY + (chartH - padY * 2) * ratio}
                      stroke="#B8C7BC"
                      strokeWidth="1"
                      strokeDasharray="3 4"
                    />
                  ))}
                  <path d={areaPath} fill="url(#indexAreaGrad)" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#092817"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {points.map((p) => (
                    <g key={p.label}>
                      <circle cx={p.x} cy={p.y} r="4.5" fill="#FFFFFF" stroke="#092817" strokeWidth="2.6" />
                      <text
                        x={p.x}
                        y={chartH - 2}
                        textAnchor="middle"
                        className="fill-[#092817] text-[11px] font-bold"
                      >
                        {p.label}
                      </text>
                    </g>
                  ))}
                </svg>

                <p className="text-xs text-[#37473E] mt-2 leading-relaxed">
                  {profile.routineTitle} ({profile.routineMinutes} min / semaine)
                </p>
              </div>
            </div>

            {/* Ligne 2 : Chiffres clés saison + Prochain départ + Meilleure carte (sombre Golfy) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-4 bento-card rounded-3xl p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h2 className="text-base font-extrabold text-[#092817]">Prochain départ</h2>
                  <Calendar className="h-4 w-4 text-[#165335]" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xl font-extrabold text-[#092817] leading-snug">
                    {profile.roleLabel.split('·')[1]?.trim() || 'Parcours local'}
                  </p>
                  <p className="text-xs text-[#37473E] mt-2 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#165335]" aria-hidden="true" />
                    <span>{profile.city} · Samedi 07 h 15</span>
                  </p>
                  <p className="text-xs text-[#37473E] mt-1.5 flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#165335]" aria-hidden="true" />
                    <span>Partie avec 2 partenaires</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('scorecard')}
                  className="mt-5 min-h-[42px] px-4 rounded-full bg-[#E7EEE6] hover:bg-[#DCEBE1] text-xs font-semibold text-[#092817] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Préparer ma carte</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="lg:col-span-5 bento-card rounded-3xl p-6">
                <h2 className="text-base font-extrabold text-[#092817] mb-4">
                  Chiffres clés (90 jours)
                </h2>
                <div className="grid grid-cols-2 gap-3.5">
                  {[
                    { label: 'Parties jouées', val: `${profile.roundsLast90}`, trend: 'Rythme régulier' },
                    { label: 'Écart moy. / par', val: `+${profile.avgDeltaVsPar.toFixed(1).replace('.', ',')}`, trend: 'En baisse' },
                    { label: 'Fairways', val: `${profile.fairwayRate} %`, trend: 'Zone cible' },
                    { label: 'Putts / 18 t', val: `${profile.puttsPerRound.toFixed(1).replace('.', ',')}`, trend: 'Priorité douce' },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-2xl bg-[#F4F7F3] p-3.5 border border-[#8EA395]"
                    >
                      <p className="text-[11px] font-bold text-[#2F3E35]">{s.label}</p>
                      <p className="text-2xl font-extrabold text-[#092817] tabular-nums mt-1 leading-none">
                        {s.val}
                      </p>
                      <p className="text-[11px] text-[#165335] font-bold mt-1.5">{s.trend}</p>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('bilan')}
                className="lg:col-span-3 text-left rounded-3xl bg-[#092817] text-white p-6 flex flex-col justify-between hover:bg-[#14462A] transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between">
                  <Trophy className="h-7 w-7 text-[#DCEBE1]" aria-hidden="true" />
                  <span className="h-8 w-8 rounded-full bg-white/15 flex items-center justify-center">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-6">
                  <p className="text-xs text-[#E7F1EA]">Bilan 90 jours</p>
                  <p className="text-xl font-extrabold mt-1">
                    {scorecardTotals.strokes} coups ({scorecardTotals.delta >= 0 ? `+${scorecardTotals.delta}` : scorecardTotals.delta})
                  </p>
                  <p className="text-xs text-white/95 mt-1">Ouvrir le rapport partageable</p>
                </div>
              </button>
            </div>

            {/* Ligne 3 : Temps d’entraînement (Golf Pro) + Carte du trou signature SVG (Golf Pro) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-5 bento-card rounded-3xl p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-[#092817]">
                      Temps d’entraînement
                    </h2>
                    <p className="text-xs text-[#37473E] mt-0.5">Séances cette semaine</p>
                  </div>
                  <span className="text-xs font-semibold text-[#B33F0B] tabular-nums">
                    {practiceDays.reduce((a, b) => a + b.hours, 0).toFixed(1).replace('.', ',')} h total
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-5 gap-3 items-end h-44">
                  {practiceDays.map((d) => {
                    const heightPct = d.hours === 0 ? 12 : Math.round((d.hours / 3.2) * 100);
                    return (
                      <div key={d.day} className="flex flex-col items-center justify-end h-full gap-2">
                        <div className="w-full flex-1 flex items-end justify-center">
                          <div
                            className={`w-full max-w-[44px] rounded-full flex items-end justify-center pb-2 transition-all border ${
                              d.active
                                ? 'bg-[#B33F0B] border-[#923107] text-white'
                                : d.hours === 0
                                ? 'bg-[#E7EEE6] border-[#A7B9AC] text-[#2F3E35]'
                                : 'bg-[#C8DFD0] border-[#6F967D] text-[#092817]'
                            }`}
                            style={{ height: `${heightPct}%`, minHeight: '36px' }}
                          >
                            <span className="text-[11px] font-extrabold tabular-nums">
                              {d.hours === 0 ? '—' : `${d.hours}h`}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`text-xs font-bold ${
                            d.active ? 'text-[#092817]' : 'text-[#2F3E35]'
                          }`}
                        >
                          {d.day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Carte stylisée du trou (inspiration directe Golf Pro Main Golf Course) */}
              <div className="lg:col-span-7 bento-card rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-6">
                <div className="w-full sm:w-56 shrink-0 bg-[#DCEBE1] rounded-2xl p-3 border border-[#8EA395]">
                  <svg
                    viewBox="0 0 180 220"
                    className="w-full h-48"
                    role="img"
                    aria-label="Schéma aérien du trou signature"
                  >
                    {/* Rough extérieur */}
                    <path
                      d="M52,205 C26,188 18,142 36,102 C50,70 46,24 96,18 C142,12 162,48 152,90 C142,132 146,182 110,206 Z"
                      fill="#9BBFA0"
                      stroke="#5D8465"
                      strokeWidth="1.5"
                    />
                    {/* Fairway */}
                    <path
                      d="M72,196 C56,174 52,136 68,100 C80,72 78,38 106,36 C132,34 136,64 124,96 C112,128 118,168 96,198 Z"
                      fill="#2E7D4F"
                    />
                    {/* Green */}
                    <ellipse cx="106" cy="50" rx="22" ry="15" fill="#4BA36E" stroke="#FFFFFF" strokeWidth="1.2" />
                    {/* Bunkers sable */}
                    <ellipse cx="78" cy="60" rx="8" ry="12" fill="#F2E2B8" stroke="#9E844A" strokeWidth="1" />
                    <ellipse cx="128" cy="128" rx="9" ry="13" fill="#F2E2B8" stroke="#9E844A" strokeWidth="1" />
                    {/* Eau */}
                    <ellipse cx="52" cy="138" rx="14" ry="20" fill="#2A7A86" opacity="0.9" />
                    {/* Trajectoire */}
                    <path
                      d="M90 190 Q86 130 100 92 Q108 72 108 52"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2.4"
                      strokeDasharray="4 4"
                    />
                    {/* Départ / repère / drapeau */}
                    <circle cx="90" cy="190" r="5.5" fill="#FFFFFF" stroke="#092817" strokeWidth="2.5" />
                    <circle cx="100" cy="92" r="4.5" fill="#FFFFFF" stroke="#092817" strokeWidth="2.2" />
                    <line x1="108" y1="52" x2="108" y2="28" stroke="#092817" strokeWidth="2.5" />
                    <polygon points="108,28 126,35 108,42" fill="#B33F0B" />
                  </svg>
                </div>

                <div className="flex-1 w-full">
                  <p className="text-xs font-semibold text-[#165335]">Parcours principal</p>
                  <h2 className="text-xl font-extrabold text-[#092817] mt-0.5">
                    Trou signature · Par 4
                  </h2>
                  <div className="grid grid-cols-3 gap-4 mt-5 pb-5 border-b border-[#BCCAC0] tabular-nums">
                    <div>
                      <p className="text-[11px] text-[#37473E]">Distance</p>
                      <p className="text-xl font-extrabold text-[#092817] mt-0.5">365 m</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#37473E]">Putts moy.</p>
                      <p className="text-xl font-extrabold text-[#092817] mt-0.5">1,9</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#37473E]">Fairways</p>
                      <p className="text-xl font-extrabold text-[#165335] mt-0.5">
                        {scorecardTotals.fwPct} %
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-[#37473E] leading-relaxed mt-4">
                    Repère du pro : visez la droite du bunker d’eau à la mise en jeu pour laisser
                    votre club de référence en seconde approche.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. CARTE DE DISTANCES */}
        {activeTab === 'distances' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#092817]">
                  Votre carte de distances
                </h2>
                <p className="text-sm text-[#37473E] mt-1">
                  Comparez votre <GlossaryTerm glossaryKey="carry" variant="subtle" /> et votre
                  distance totale. Touchez un club pour le choisir comme référence.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleExportPng}
                  className="min-h-[42px] px-4 rounded-full bg-white border border-[#B0C6BA] text-[#092817] hover:bg-[#DCEBE1] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[42px] px-4 rounded-full bg-[#092817] text-white hover:bg-[#165335] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>PDF</span>
                </button>
              </div>
            </div>

            {/* Assistant choix de club & Mode compétition */}
            <div className="bento-card rounded-3xl p-5 sm:p-6 no-print">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-base font-extrabold text-[#092817]">
                    {t.myGolf.targetDistanceTitle}
                  </h3>
                  <p className="text-xs text-[#37473E] mt-0.5">
                    {competitionMode
                      ? t.myGolf.competitionModeHint
                      : t.myGolf.recommendedClub}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={competitionMode}
                    value={targetDistInput}
                    onChange={(e) => setTargetDistInput(e.target.value)}
                    placeholder={t.myGolf.targetDistancePlaceholder}
                    className="w-36 min-h-[42px] px-3.5 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-sm font-bold text-[#092817] tabular-nums disabled:opacity-50"
                  />

                  <button
                    type="button"
                    onClick={() => setCompetitionMode((p) => !p)}
                    aria-pressed={competitionMode}
                    className={`min-h-[42px] px-4 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      competitionMode
                        ? 'bg-[#B33F0B] border-[#B33F0B] text-white'
                        : 'bg-[#E7EEE6] border-[#B8C7BC] text-[#092817] hover:bg-[#DCEBE1]'
                    }`}
                  >
                    <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.myGolf.competitionMode}</span>
                  </button>
                </div>
              </div>

              {!competitionMode && (
                <div className="mt-4 pt-4 border-t border-[#BCCAC0] flex flex-wrap gap-3">
                  {suggestedClubs.length === 0 ? (
                    <p className="text-xs text-[#37473E]">{t.myGolf.noClubMatch}</p>
                  ) : (
                    suggestedClubs.map((sc, idx) => (
                      <div
                        key={sc.id}
                        className={`px-4 py-2.5 rounded-2xl border text-xs ${
                          idx === 0
                            ? 'bg-[#DCEBE1] border-[#165335] text-[#092817]'
                            : 'bg-[#F4F7F3] border-[#B8C7BC] text-[#0F1F16]'
                        }`}
                      >
                        <span className="font-extrabold">{sc.club}</span>
                        <span className="ml-2 tabular-nums font-semibold">
                          Carry {sc.carry} m · Total {sc.total} m
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 bento-card rounded-3xl p-5 sm:p-6 print-surface">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-[#37473E] border-b border-[#BCCAC0]">
                        <th className="py-2.5 pr-3 font-semibold">Club</th>
                        <th className="py-2.5 px-2 font-semibold text-right">Carry</th>
                        <th className="py-2.5 px-2 font-semibold text-right">Total</th>
                        <th className="py-2.5 pl-4 font-semibold hidden sm:table-cell">Amplitude</th>
                        <th className="py-2.5 pl-2 font-semibold text-right no-print">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#BCCAC0]">
                      {profile.distances.map((d) => {
                        const isRef = d.id === profile.referenceClubId;
                        const widthPct = Math.round((d.total / maxTotalDistance) * 100);
                        return (
                          <tr key={d.id} className={isRef ? 'bg-[#FFF5ED]/70' : ''}>
                            <td className="py-3 pr-3">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateProfile({ ...profile, referenceClubId: d.id })
                                }
                                className="text-left cursor-pointer group"
                              >
                                <span className="font-bold text-[#092817] group-hover:text-[#165335]">
                                  {d.club}
                                </span>
                                {isRef && (
                                  <span className="block text-[11px] font-semibold text-[#B33F0B]">
                                    Référence du sac
                                  </span>
                                )}
                                <span className="block text-[11px] text-[#37473E]">{d.note}</span>
                              </button>
                            </td>
                            <td className="py-3 px-2 text-right font-medium text-[#0F1F16] tabular-nums whitespace-nowrap">
                              {d.carry} m
                            </td>
                            <td className="py-3 px-2 text-right font-extrabold text-[#092817] tabular-nums whitespace-nowrap">
                              {d.total} m
                            </td>
                            <td className="py-3 pl-4 hidden sm:table-cell w-44">
                              <div className="h-2.5 w-full rounded-full bg-[#E7EEE6] overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    isRef ? 'bg-[#B33F0B]' : 'bg-[#165335]'
                                  }`}
                                  style={{ width: `${widthPct}%` }}
                                />
                              </div>
                            </td>
                            <td className="py-3 pl-2 text-right no-print">
                              <button
                                type="button"
                                onClick={() => handleDeleteDistance(d.id)}
                                disabled={profile.distances.length <= 1}
                                aria-label={`Supprimer ${d.club}`}
                                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full text-[#37473E] hover:text-[#992D1E] hover:bg-[#F9E3DE] disabled:opacity-30 transition-colors cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <form
                onSubmit={handleAddDistance}
                className="lg:col-span-4 bento-card rounded-3xl p-6 space-y-4 no-print"
                noValidate
              >
                <h3 className="text-lg font-extrabold text-[#092817]">Ajouter un repère</h3>
                <p className="text-xs text-[#37473E]">
                  Aucune saisie perdue en cas d’erreur.
                </p>

                <div>
                  <label htmlFor="dist-club" className="block text-xs font-semibold text-[#092817] mb-1">
                    Club
                  </label>
                  <input
                    id="dist-club"
                    type="text"
                    placeholder="Ex. Wedge 52°"
                    value={clubName}
                    onChange={(e) => setClubName(e.target.value)}
                    className={`w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm border ${
                      distanceErrors.clubName ? 'border-[#992D1E]' : 'border-[#BCCAC0] focus:border-[#165335]'
                    }`}
                  />
                  {distanceErrors.clubName && (
                    <p className="text-xs text-[#992D1E] mt-1" role="alert">
                      {distanceErrors.clubName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="dist-carry" className="block text-xs font-semibold text-[#092817] mb-1">
                      Carry (m)
                    </label>
                    <input
                      id="dist-carry"
                      type="text"
                      inputMode="numeric"
                      placeholder="95"
                      value={carryInput}
                      onChange={(e) => setCarryInput(e.target.value)}
                      className={`w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm tabular-nums border ${
                        distanceErrors.carry ? 'border-[#992D1E]' : 'border-[#BCCAC0] focus:border-[#165335]'
                      }`}
                    />
                    {distanceErrors.carry && (
                      <p className="text-xs text-[#992D1E] mt-1" role="alert">
                        {distanceErrors.carry}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="dist-total" className="block text-xs font-semibold text-[#092817] mb-1">
                      Total (m)
                    </label>
                    <input
                      id="dist-total"
                      type="text"
                      inputMode="numeric"
                      placeholder="100"
                      value={totalInput}
                      onChange={(e) => setTotalInput(e.target.value)}
                      className={`w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm tabular-nums border ${
                        distanceErrors.total ? 'border-[#992D1E]' : 'border-[#BCCAC0] focus:border-[#165335]'
                      }`}
                    />
                    {distanceErrors.total && (
                      <p className="text-xs text-[#992D1E] mt-1" role="alert">
                        {distanceErrors.total}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="dist-note" className="block text-xs font-semibold text-[#092817] mb-1">
                    Note (facultatif)
                  </label>
                  <input
                    id="dist-note"
                    type="text"
                    placeholder="Sûr face au vent"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#E7EEE6] text-sm border border-[#BCCAC0] focus:border-[#165335]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-full bg-[#092817] hover:bg-[#165335] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Enregistrer
                </button>

                {distanceSavedMsg && (
                  <p className="text-xs text-[#165335] font-semibold flex items-center gap-1.5" role="status">
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>{distanceSavedMsg}</span>
                  </p>
                )}
              </form>
            </div>
          </div>
        )}

        {/* 3. CARTE DE SCORE */}
        {activeTab === 'scorecard' && (
          <div className="space-y-5">
            <div className="bento-card rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#092817]">Carte 9 trous — zone pouce</h2>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setScoreMode('stroke')}
                    className={`min-h-[34px] px-3.5 rounded-full text-xs font-bold cursor-pointer ${
                      scoreMode === 'stroke'
                        ? 'bg-[#092817] text-white'
                        : 'bg-[#E7EEE6] border border-[#B8C7BC] text-[#092817]'
                    }`}
                  >
                    {t.myGolf.strokePlay}
                  </button>
                  <button
                    type="button"
                    onClick={() => setScoreMode('stableford')}
                    className={`min-h-[34px] px-3.5 rounded-full text-xs font-bold cursor-pointer ${
                      scoreMode === 'stableford'
                        ? 'bg-[#165335] text-white'
                        : 'bg-[#E7EEE6] border border-[#B8C7BC] text-[#092817]'
                    }`}
                  >
                    {t.myGolf.stableford}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveCurrentRound}
                    className="min-h-[34px] px-3.5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-xs font-bold cursor-pointer"
                  >
                    {t.myGolf.saveRound}
                  </button>
                </div>
                {roundSavedMsg && (
                  <p className="text-xs font-bold text-[#165335] mt-2">{roundSavedMsg}</p>
                )}
              </div>
              <div className="flex items-center gap-6 tabular-nums">
                <div>
                  <p className="text-[11px] font-semibold text-[#37473E]">
                    {scoreMode === 'stableford' ? t.myGolf.pointsLabel : 'Total'}
                  </p>
                  <p className="text-2xl font-extrabold text-[#092817]">
                    {scoreMode === 'stableford'
                      ? scorecardTotals.stablefordGross
                      : scorecardTotals.strokes}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-[#37473E]">vs Par ({scorecardTotals.par})</p>
                  <p className="text-2xl font-extrabold text-[#B33F0B]">
                    {scorecardTotals.delta >= 0 ? `+${scorecardTotals.delta}` : scorecardTotals.delta}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-[#37473E]">Putts</p>
                  <p className="text-2xl font-extrabold text-[#165335]">{scorecardTotals.putts}</p>
                </div>
              </div>
            </div>

            {/* Historique des cartes archivées */}
            <div className="bento-card rounded-3xl p-5 sm:p-6">
              <h3 className="text-sm font-extrabold text-[#092817] mb-3">
                {t.myGolf.roundHistory} ({archivedRounds.length})
              </h3>
              {archivedRounds.length === 0 ? (
                <p className="text-xs text-[#37473E]">{t.myGolf.noRoundsYet}</p>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {archivedRounds.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-2xl bg-[#F4F7F3] border border-[#B8C7BC] px-4 py-2.5 text-xs tabular-nums"
                    >
                      <span className="font-extrabold text-[#092817]">{r.date}</span>
                      <span className="mx-2 text-[#37473E]">·</span>
                      <span className="font-bold text-[#165335]">{r.strokes} coups</span>
                      <span className="mx-2 text-[#37473E]">·</span>
                      <span className="font-bold text-[#B33F0B]">{r.stableford} pts</span>
                      <span className="mx-2 text-[#37473E]">·</span>
                      <span className="text-[#37473E]">{r.putts} putts</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {profile.scorecard.map((hole) => {
                const holeDelta = hole.strokes - hole.par;
                return (
                  <div key={hole.hole} className="bento-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-baseline justify-between pb-2 border-b border-[#BCCAC0]">
                      <div>
                        <span className="text-lg font-extrabold text-[#092817] tabular-nums">
                          Trou {hole.hole}
                        </span>
                        <span className="text-xs text-[#37473E] ml-2 tabular-nums">
                          Par {hole.par}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          holeDelta <= 0 ? 'text-[#165335]' : 'text-[#B33F0B]'
                        }`}
                      >
                        {holeDelta === 0 ? 'Par' : holeDelta > 0 ? `+${holeDelta}` : `${holeDelta}`}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#37473E]">Coups</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Retirer un coup trou ${hole.hole}`}
                          onClick={() =>
                            handleUpdateHole(hole.hole, { strokes: Math.max(1, hole.strokes - 1) })
                          }
                          className="min-h-[44px] min-w-[44px] rounded-xl bg-[#E7EEE6] flex items-center justify-center hover:bg-[#DCEBE1] cursor-pointer"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <input
                          type="text"
                          inputMode="numeric"
                          aria-label={`Coups trou ${hole.hole}`}
                          value={hole.strokes}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (!Number.isNaN(val) && val >= 1 && val <= 15) {
                              handleUpdateHole(hole.hole, { strokes: val });
                            }
                          }}
                          className="w-11 min-h-[44px] text-center text-xl font-extrabold text-[#092817] bg-transparent tabular-nums"
                        />
                        <button
                          type="button"
                          aria-label={`Ajouter un coup trou ${hole.hole}`}
                          onClick={() =>
                            handleUpdateHole(hole.hole, { strokes: Math.min(15, hole.strokes + 1) })
                          }
                          className="min-h-[44px] min-w-[44px] rounded-xl bg-[#E7EEE6] flex items-center justify-center hover:bg-[#DCEBE1] cursor-pointer"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#37473E]">Putts</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Retirer un putt trou ${hole.hole}`}
                          onClick={() =>
                            handleUpdateHole(hole.hole, { putts: Math.max(0, hole.putts - 1) })
                          }
                          className="min-h-[44px] min-w-[44px] rounded-xl bg-[#E7EEE6] flex items-center justify-center hover:bg-[#DCEBE1] cursor-pointer"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span className="w-11 text-center font-bold text-base text-[#0F1F16] tabular-nums">
                          {hole.putts}
                        </span>
                        <button
                          type="button"
                          aria-label={`Ajouter un putt trou ${hole.hole}`}
                          onClick={() =>
                            handleUpdateHole(hole.hole, { putts: Math.min(6, hole.putts + 1) })
                          }
                          className="min-h-[44px] min-w-[44px] rounded-xl bg-[#E7EEE6] flex items-center justify-center hover:bg-[#DCEBE1] cursor-pointer"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateHole(hole.hole, { fairwayHit: !hole.fairwayHit })
                        }
                        className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          hole.fairwayHit
                            ? 'bg-[#DCEBE1] text-[#092817]'
                            : 'bg-[#E7EEE6] text-[#37473E]'
                        }`}
                      >
                        Fairway {hole.fairwayHit ? 'oui' : 'non'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateHole(hole.hole, { gir: !hole.gir })}
                        className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          hole.gir
                            ? 'bg-[#DCEBE1] text-[#092817]'
                            : 'bg-[#E7EEE6] text-[#37473E]'
                        }`}
                      >
                        GIR {hole.gir ? 'oui' : 'non'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Nouveaux modules inspirés du guide Wedgebook réadaptés */}
        {activeTab === 'friends' && <FriendlyGamesPanel />}
        {activeTab === 'practice' && <PracticePrepPanel />}
        {activeTab === 'rules' && <RulesMarkersPanel />}

        {/* 4. MATRICE 3×3 */}
        {activeTab === 'matrice' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bento-card rounded-3xl p-6">
              <h2 className="text-2xl font-extrabold text-[#092817]">Matrice du golfeur 3×3</h2>
              <p className="text-sm text-[#37473E] mt-1 mb-6">
                Touchez une case pour consulter l’exercice du pro associé.
              </p>

              <div className="overflow-x-auto">
                <div className="min-w-[330px]">
                  <div className="grid grid-cols-4 gap-2 mb-2 text-xs font-semibold text-[#37473E] text-center">
                    <div />
                    {MATRIX_COLS.map((col) => (
                      <div key={col}>{col}</div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {MATRIX_ROWS.map((row) => (
                      <div key={row} className="grid grid-cols-4 gap-2 items-stretch">
                        <div className="flex items-center text-xs font-bold text-[#092817] pr-1">
                          {row}
                        </div>
                        {MATRIX_COLS.map((col) => {
                          const cell = profile.matrix.find(
                            (m) => m.axisY === row && m.axisX === col
                          );
                          if (!cell) return <div key={col} />;
                          const isSelected = cell.id === selectedCell.id;
                          return (
                            <button
                              key={cell.id}
                              type="button"
                              onClick={() => setSelectedCellId(cell.id)}
                              className={`min-h-[82px] p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${cellStyle(
                                cell.level
                              )} ${isSelected ? 'ring-2 ring-[#092817]' : ''}`}
                            >
                              <span className={`text-[11px] font-bold ${cellBadgeText(cell.level)}`}>
                                {cell.statusLabel}
                              </span>
                              <span className="text-[11px] leading-snug text-[#0F1F16]">
                                {cell.deltaText}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <aside className="lg:col-span-5 bento-card rounded-3xl p-6 sm:p-7">
              <p className={`text-xs font-bold ${cellBadgeText(selectedCell.level)}`}>
                {selectedCell.axisY} · {selectedCell.axisX} — {selectedCell.statusLabel}
              </p>
              <h3 className="text-2xl font-extrabold text-[#092817] mt-1.5">
                {selectedCell.drillTitle}
              </h3>
              <p className="text-xs text-[#37473E] mt-1">
                Durée conseillée : {selectedCell.drillDuration}
              </p>
              <p className="mt-4 pt-4 border-t border-[#BCCAC0] text-sm text-[#092817] leading-relaxed italic font-serif-editorial">
                « {selectedCell.coachCue} »
              </p>
              <ol className="mt-4 space-y-2.5 text-sm text-[#0F1F16] list-decimal list-inside">
                {selectedCell.steps.map((step, i) => (
                  <li key={i} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        )}

        {/* 5. BILAN 90 JOURS */}
        {activeTab === 'bilan' && (
          <div className="bento-card rounded-3xl p-7 sm:p-10 print-surface">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#BCCAC0]">
              <div>
                <p className="text-xs font-semibold text-[#165335]">
                  Bilan 90 jours · {profile.fullName} ({profile.city})
                </p>
                <h2 className="text-3xl font-extrabold text-[#092817] mt-1">
                  Une progression calme et régulière
                </h2>
              </div>
              <div className="flex items-center gap-2 no-print shrink-0">
                <button
                  type="button"
                  onClick={handleCopyBilan}
                  className="min-h-[42px] px-4 rounded-full bg-white border border-[#B0C6BA] text-[#092817] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#DCEBE1] transition-colors cursor-pointer"
                >
                  {copiedReport ? (
                    <Check className="h-4 w-4 text-[#165335]" aria-hidden="true" />
                  ) : (
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{copiedReport ? 'Copié' : 'Partager'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[42px] px-4 rounded-full bg-[#092817] text-white text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#165335] transition-colors cursor-pointer"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>PDF</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-8 border-b border-[#BCCAC0]">
              {[
                { label: 'Index estimé', value: profile.estimatedIndex.toFixed(1).replace('.', ','), sub: profile.indexTrend, accent: false },
                { label: 'Fairways touchés', value: `${profile.fairwayRate} %`, sub: `Sur ${profile.roundsLast90} cartes`, accent: false },
                { label: 'Greens en régulation', value: `${profile.girRate} %`, sub: 'Cibler le centre paie', accent: false },
                { label: 'Putts / 18 trous', value: profile.puttsPerRound.toFixed(1).replace('.', ','), sub: 'Moyenne trimestrielle', accent: true },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-xs text-[#37473E]">{stat.label}</p>
                  <p
                    className={`text-4xl font-extrabold tabular-nums mt-1 ${
                      stat.accent ? 'text-[#B33F0B]' : 'text-[#092817]'
                    }`}
                  >
                    {stat.value}
                  </p>
                  <p className="text-xs text-[#165335] mt-1">{stat.sub}</p>
                </div>
              ))}
            </div>

            <div className="pt-6 max-w-2xl">
              <p className="text-base leading-relaxed text-[#0F1F16]">{profile.reportHighlight}</p>
              <p className="text-xs text-[#37473E] mt-4">
                Note de confiance : l’index estimé présenté ici est calculé à partir de vos
                dernières cartes saisies, à titre indicatif et non officiel.
              </p>
            </div>

            {/* Copie de licence locale & Sauvegarde JSON */}
            <div className="mt-8 pt-8 border-t border-[#BCCAC0] grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
              <div className="rounded-2xl bg-[#F4F7F3] border border-[#B8C7BC] p-5 space-y-4">
                <div>
                  <h3 className="text-base font-extrabold text-[#092817]">
                    {t.myGolf.licenceTitle}
                  </h3>
                  <p className="text-xs text-[#37473E] mt-1">{t.myGolf.licenceDisclaimer}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="rounded-2xl bg-white border border-dashed border-[#165335] p-3 text-center cursor-pointer hover:bg-[#DCEBE1] transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setLicenceFront(URL.createObjectURL(file));
                      }}
                    />
                    {licenceFront ? (
                      <img src={licenceFront} alt="Licence recto" className="h-20 w-full object-cover rounded-lg" />
                    ) : (
                      <span className="text-xs font-bold text-[#165335] block py-5">
                        + {t.myGolf.licenceFront}
                      </span>
                    )}
                  </label>
                  <label className="rounded-2xl bg-white border border-dashed border-[#165335] p-3 text-center cursor-pointer hover:bg-[#DCEBE1] transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setLicenceBack(URL.createObjectURL(file));
                      }}
                    />
                    {licenceBack ? (
                      <img src={licenceBack} alt="Licence verso" className="h-20 w-full object-cover rounded-lg" />
                    ) : (
                      <span className="text-xs font-bold text-[#165335] block py-5">
                        + {t.myGolf.licenceBack}
                      </span>
                    )}
                  </label>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F4F7F3] border border-[#B8C7BC] p-5 space-y-4">
                <div>
                  <h3 className="text-base font-extrabold text-[#092817]">
                    {t.myGolf.backupTitle}
                  </h3>
                  <p className="text-xs text-[#37473E] mt-1">{t.myGolf.backupNote}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportJsonBackup}
                    className="min-h-[42px] px-4 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{t.myGolf.backupExport}</span>
                  </button>
                  <label className="min-h-[42px] px-4 rounded-full bg-white border border-[#B8C7BC] hover:bg-[#DCEBE1] text-[#092817] text-xs font-bold inline-flex items-center gap-2 cursor-pointer">
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>{t.myGolf.backupImport}</span>
                    <input
                      type="file"
                      accept="application/json"
                      className="sr-only"
                      onChange={(e) => handleImportJsonBackup(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
                {backupStatus && (
                  <p
                    className={`text-xs font-bold ${
                      backupStatus.type === 'ok' ? 'text-[#165335]' : 'text-[#992D1E]'
                    }`}
                  >
                    {backupStatus.text}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
