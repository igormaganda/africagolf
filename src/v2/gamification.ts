export interface GamificationChallenge {
  id: string;
  xp: number;
  categoryFr: string;
  categoryEn: string;
  titleFr: string;
  titleEn: string;
  descFr: string;
  descEn: string;
}

export interface GamificationBadgeDef {
  id: string;
  titleFr: string;
  titleEn: string;
  descFr: string;
  descEn: string;
  thresholdLabelFr: string;
  thresholdLabelEn: string;
}

export interface GamificationState {
  completedChallengeIds: string[];
  bonusXp: number;
  streakDays: number;
  lastActiveDate: string;
}

export interface GamificationLevel {
  level: number;
  nameFr: string;
  nameEn: string;
  minXp: number;
  nextXp: number;
}

export const STORAGE_GAMIF = 'africgolf_gamif_v1';

export const DEFAULT_GAMIF_STATE: GamificationState = {
  completedChallengeIds: ['ch-putt-10'],
  bonusXp: 40,
  streakDays: 3,
  lastActiveDate: new Date().toISOString().slice(0, 10),
};

export const LEVELS: GamificationLevel[] = [
  { level: 1, nameFr: 'Débutant', nameEn: 'Rookie', minXp: 0, nextXp: 150 },
  { level: 2, nameFr: 'Fairway', nameEn: 'Fairway', minXp: 150, nextXp: 350 },
  { level: 3, nameFr: 'Régulier', nameEn: 'Consistent', minXp: 350, nextXp: 600 },
  { level: 4, nameFr: 'Scratch', nameEn: 'Scratch', minXp: 600, nextXp: 900 },
  { level: 5, nameFr: 'Ambassadeur', nameEn: 'Ambassador', minXp: 900, nextXp: 1200 },
];

export const WEEKLY_CHALLENGES: GamificationChallenge[] = [
  {
    id: 'ch-putt-10',
    xp: 45,
    categoryFr: 'Putting',
    categoryEn: 'Putting',
    titleFr: 'Série 10 putts à 1,5 m',
    titleEn: '10-putt drill from 1.5 m',
    descFr: 'Enchaîne 10 putts droits sans forcer le rythme et note ton score.',
    descEn: 'Roll 10 straight putts with a calm tempo and record your count.',
  },
  {
    id: 'ch-plan-week',
    xp: 40,
    categoryFr: 'Agenda A5',
    categoryEn: 'Weekly A5',
    titleFr: 'Planifier 2 séances cette semaine',
    titleEn: 'Schedule 2 sessions this week',
    descFr: 'Bloque un créneau practice et une sortie parcours dans Mon carnet.',
    descEn: 'Lock one range slot and one round inside Mon carnet.',
  },
  {
    id: 'ch-note-a6',
    xp: 35,
    categoryFr: 'Bloc-notes A6',
    categoryEn: 'Pocket A6',
    titleFr: 'Écrire une sensation à chaud',
    titleEn: 'Log one post-round feeling',
    descFr: 'Consigne un repère utile juste après ton seau de balles ou ton 9 trous.',
    descEn: 'Write one crisp takeaway right after hitting balls or playing 9 holes.',
  },
  {
    id: 'ch-explore-club',
    xp: 30,
    categoryFr: 'Annuaire',
    categoryEn: 'Directory',
    titleFr: 'Explorer 2 parcours africains',
    titleEn: 'Explore 2 African courses',
    descFr: 'Ajoute deux clubs en favoris sur la carte interactive de L’Annuaire.',
    descEn: 'Favorite two clubs on the interactive Directory map.',
  },
  {
    id: 'ch-agenda-rsvp',
    xp: 55,
    categoryFr: 'L’agenda',
    categoryEn: 'Calendar',
    titleFr: 'Choisir ton prochain tournoi',
    titleEn: 'Pick your next event',
    descFr: 'Garde ou inscris-toi à une compétition ou initiation à venir.',
    descEn: 'Save or RSVP to an upcoming tournament or clinic.',
  },
  {
    id: 'ch-short-game',
    xp: 60,
    categoryFr: 'Petit jeu',
    categoryEn: 'Short game',
    titleFr: 'Défi up & down (5 balles)',
    titleEn: 'Up & down challenge (5 balls)',
    descFr: 'Autour du green, réussis au moins 3 approches-putts sur 5 essais.',
    descEn: 'Around the green, save par at least 3 times out of 5.',
  },
];

export const BADGE_DEFS: GamificationBadgeDef[] = [
  {
    id: 'badge-first-step',
    titleFr: 'Premier départ',
    titleEn: 'First tee',
    descFr: '1re séance ou défi validé dans la plateforme.',
    descEn: 'First completed session or challenge.',
    thresholdLabelFr: '1 action',
    thresholdLabelEn: '1 action',
  },
  {
    id: 'badge-note-keeper',
    titleFr: 'Plume du green',
    titleEn: 'Field note keeper',
    descFr: 'Au moins 2 notes enregistrées dans le Bloc-notes A6.',
    descEn: 'At least 2 notes saved in Pocket Notes A6.',
    thresholdLabelFr: '2 notes A6',
    thresholdLabelEn: '2 A6 notes',
  },
  {
    id: 'badge-agenda-rsvp',
    titleFr: 'Compétiteur',
    titleEn: 'Competitor',
    descFr: 'Inscrit ou pré-inscrit à un événement de L’agenda.',
    descEn: 'Registered to an event in the Calendar.',
    thresholdLabelFr: '1 événement',
    thresholdLabelEn: '1 event',
  },
  {
    id: 'badge-explorer',
    titleFr: 'Explorateur d’Afrique',
    titleEn: 'Africa explorer',
    descFr: 'Au moins 2 adresses ajoutées en favoris dans L’Annuaire.',
    descEn: 'At least 2 listings saved in the Directory.',
    thresholdLabelFr: '2 favoris',
    thresholdLabelEn: '2 favorites',
  },
  {
    id: 'badge-reader',
    titleFr: 'Lecteur assidu',
    titleEn: 'Avid reader',
    descFr: 'Au moins 1 article gardé dans L’Actualité.',
    descEn: 'At least 1 article saved in News.',
    thresholdLabelFr: '1 article',
    thresholdLabelEn: '1 story',
  },
  {
    id: 'badge-coached',
    titleFr: 'Suivi pro',
    titleEn: 'Coached player',
    descFr: 'Une demande de créneau envoyée à un coach certifié.',
    descEn: 'One booking request sent to a certified coach.',
    thresholdLabelFr: '1 coach',
    thresholdLabelEn: '1 coach',
  },
  {
    id: 'badge-challenger',
    titleFr: 'Régularité hebdo',
    titleEn: 'Weekly streak',
    descFr: 'Au moins 3 défis de la semaine validés.',
    descEn: 'At least 3 weekly challenges completed.',
    thresholdLabelFr: '3 défis',
    thresholdLabelEn: '3 challenges',
  },
  {
    id: 'badge-scratch',
    titleFr: 'Cap Scratch',
    titleEn: 'Scratch tier',
    descFr: 'Atteindre 600 XP cumulés sur AfricaGolf.',
    descEn: 'Reach 600 total XP on AfricaGolf.',
    thresholdLabelFr: '600 XP',
    thresholdLabelEn: '600 XP',
  },
];

export interface GamificationMetricsInput {
  sessionsDone: number;
  notesCount: number;
  savedArticlesCount: number;
  registeredEventsCount: number;
  favListingsCount: number;
  coachRequestsCount: number;
  state: GamificationState;
}

export interface GamificationSnapshot {
  totalXp: number;
  level: GamificationLevel;
  progressPct: number;
  unlockedBadgeIds: string[];
  streakDays: number;
  completedChallengeIds: string[];
}

export function computeGamification(input: GamificationMetricsInput): GamificationSnapshot {
  const challengeXp = WEEKLY_CHALLENGES.filter((c) =>
    input.state.completedChallengeIds.includes(c.id)
  ).reduce((sum, c) => sum + c.xp, 0);

  const totalXp =
    input.state.bonusXp +
    challengeXp +
    input.sessionsDone * 40 +
    input.notesCount * 30 +
    input.registeredEventsCount * 50 +
    input.savedArticlesCount * 15 +
    input.favListingsCount * 15 +
    input.coachRequestsCount * 60;

  let current = LEVELS[0];
  for (const lvl of LEVELS) {
    if (totalXp >= lvl.minXp) current = lvl;
  }

  const span = Math.max(1, current.nextXp - current.minXp);
  const progressPct =
    current.level === LEVELS[LEVELS.length - 1].level
      ? 100
      : Math.min(100, Math.round(((totalXp - current.minXp) / span) * 100));

  const unlockedBadgeIds: string[] = [];
  if (input.sessionsDone > 0 || input.state.completedChallengeIds.length > 0) {
    unlockedBadgeIds.push('badge-first-step');
  }
  if (input.notesCount >= 2) unlockedBadgeIds.push('badge-note-keeper');
  if (input.registeredEventsCount >= 1) unlockedBadgeIds.push('badge-agenda-rsvp');
  if (input.favListingsCount >= 2) unlockedBadgeIds.push('badge-explorer');
  if (input.savedArticlesCount >= 1) unlockedBadgeIds.push('badge-reader');
  if (input.coachRequestsCount >= 1) unlockedBadgeIds.push('badge-coached');
  if (input.state.completedChallengeIds.length >= 3) unlockedBadgeIds.push('badge-challenger');
  if (totalXp >= 600) unlockedBadgeIds.push('badge-scratch');

  return {
    totalXp,
    level: current,
    progressPct,
    unlockedBadgeIds,
    streakDays: input.state.streakDays,
    completedChallengeIds: input.state.completedChallengeIds,
  };
}

export const DEMO_LEADERBOARD = [
  { id: 'lb-1', name: 'Salif Ndiaye', club: 'Golf de Dakar', xp: 640 },
  { id: 'lb-2', name: 'Amina El Idrissi', club: 'Dar Es Salam, Rabat', xp: 525 },
  { id: 'lb-3', name: 'Kwame Mensah', club: 'Achimota, Accra', xp: 410 },
  { id: 'lb-4', name: 'Rina Patel', club: 'Muthaiga, Nairobi', xp: 295 },
];
