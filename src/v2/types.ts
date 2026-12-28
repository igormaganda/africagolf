export type DayCode = 'LUN' | 'MAR' | 'MER' | 'JEU' | 'VEN' | 'SAM' | 'DIM';

export type SessionType =
  | 'Practice'
  | 'Putting'
  | 'Parcours 9 trous'
  | 'Parcours 18 trous'
  | 'Cours coach'
  | 'Mobilité & Physique';

export interface WeeklySession {
  id: string;
  day: DayCode;
  type: SessionType;
  title: string;
  durationMin: number;
  location: string;
  focus: string;
  done: boolean;
}

export interface FieldNote {
  id: string;
  dateLabel: string;
  type: SessionType;
  location: string;
  feeling: 1 | 2 | 3 | 4 | 5;
  headline: string;
  content: string;
  coachTip?: string;
}

export const DAYS_ORDER: { code: DayCode; labelFr: string; labelEn: string; shortNum: string }[] = [
  { code: 'LUN', labelFr: 'Lundi', labelEn: 'Monday', shortNum: '12' },
  { code: 'MAR', labelFr: 'Mardi', labelEn: 'Tuesday', shortNum: '13' },
  { code: 'MER', labelFr: 'Mercredi', labelEn: 'Wednesday', shortNum: '14' },
  { code: 'JEU', labelFr: 'Jeudi', labelEn: 'Thursday', shortNum: '15' },
  { code: 'VEN', labelFr: 'Vendredi', labelEn: 'Friday', shortNum: '16' },
  { code: 'SAM', labelFr: 'Samedi', labelEn: 'Saturday', shortNum: '17' },
  { code: 'DIM', labelFr: 'Dimanche', labelEn: 'Sunday', shortNum: '18' },
];

export const SESSION_TYPES: SessionType[] = [
  'Practice',
  'Putting',
  'Parcours 9 trous',
  'Parcours 18 trous',
  'Cours coach',
  'Mobilité & Physique',
];

export const DEFAULT_WEEKLY_SESSIONS: WeeklySession[] = [
  {
    id: 'ws-1',
    day: 'LUN',
    type: 'Mobilité & Physique',
    title: 'Mobilité hanches & rotation thoracique',
    durationMin: 25,
    location: 'Maison',
    focus: 'Améliorer le turn du haut du corps sans forcer le bas du dos.',
    done: true,
  },
  {
    id: 'ws-2',
    day: 'MER',
    type: 'Putting',
    title: 'Routine dosage 3 m – 6 m – 12 m',
    durationMin: 40,
    location: 'Putting green',
    focus: '30 balles de vitesse + 10 putts consécutifs à 1,5 m.',
    done: true,
  },
  {
    id: 'ws-3',
    day: 'JEU',
    type: 'Practice',
    title: 'Wedges 50–80 m & trajectoires basses',
    durationMin: 45,
    location: 'Ivoire Golf Club',
    focus: 'Caler les repères de demi-swing au 56° et au PW.',
    done: false,
  },
  {
    id: 'ws-4',
    day: 'VEN',
    type: 'Cours coach',
    title: 'Point technique fer 7 avec coach',
    durationMin: 60,
    location: 'Practice couvert',
    focus: 'Contrôle de l’alignement des épaules et contact balle-terre.',
    done: false,
  },
  {
    id: 'ws-5',
    day: 'SAM',
    type: 'Parcours 18 trous',
    title: 'Départ matinal 07 h 15 — Partie d’entraînement',
    durationMin: 240,
    location: 'Ivoire Golf Club',
    focus: 'Appliquer la routine respiratoire sur chaque mise en jeu.',
    done: false,
  },
];

export const DEFAULT_FIELD_NOTES: FieldNote[] = [
  {
    id: 'fn-1',
    dateLabel: '14 janv.',
    type: 'Putting',
    location: 'Ivoire Golf Club · Green d’entraînement',
    feeling: 4,
    headline: 'Bon ressenti sur les longs putts en descente',
    content:
      'En regardant le trou pendant 2 coups d’essai, la distance est devenue beaucoup plus naturelle. Zéro trois-putts sur la dernière série de 9 balles.',
    coachTip: 'Garder les épaules calmes, accélérer à travers la balle.',
  },
  {
    id: 'fn-2',
    dateLabel: '11 janv.',
    type: 'Parcours 18 trous',
    location: 'Ivoire Golf Club',
    feeling: 3,
    headline: 'Aller solide (+5), quelques mises en jeu lâchées à droite',
    content:
      'Super contact sur les fers moyens. Sur les trous 12 et 15, le rythme est devenu trop rapide avec le driver : penser à marquer la pause en haut du swing.',
    coachTip: 'Privilégier le bois 3 sur le 12 si le vent souffle de face.',
  },
  {
    id: 'fn-3',
    dateLabel: '08 janv.',
    type: 'Practice',
    location: 'Practice couvert',
    feeling: 5,
    headline: 'Nouveau repère au wedge 56° à 55 m',
    content:
      'Mains à hauteur de hanches, balle au milieu du stance : dispersion resserrée autour du drapeau. À tester sur le parcours samedi.',
  },
];
