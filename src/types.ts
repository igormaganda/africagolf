export type AppView =
  | 'media'
  | 'actualites'
  | 'annuaire'
  | 'clubs'
  | 'coachs'
  | 'evenements'
  | 'escapades'
  | 'golfshop'
  | 'mon-golf'
  | 'abonnement'
  | 'ajouter-golf'
  | 'espace-pro';

export type Rubrique =
  | 'Toutes'
  | 'Parcours'
  | 'Joueurs & Voix'
  | 'Technique'
  | 'Patrimoine'
  | 'Tournois'
  | 'Voyage'
  | 'Partenaire';

export interface GlossaryEntry {
  term: string;
  shortDef: string;
  fieldTip: string;
}

export interface ArticleParagraph {
  text: string;
  glossaryKey?: string;
}

export interface Article {
  id: string;
  title: string;
  subtitle: string;
  rubrique: Exclude<Rubrique, 'Toutes'>;
  author: string;
  authorRole: string;
  publishedAt: string;
  readTime: string;
  location: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  featured?: boolean;
  isSponsored?: boolean;
  partnerName?: string;
  partnerClubId?: string;
  pullQuote: string;
  paragraphs: ArticleParagraph[];
}

export interface ClubCourseSpec {
  holes: number;
  par: number;
  lengthMeters: number;
  slope: number;
  courseRating: string;
  greenFeeResident: string;
  greenFeeVisitor: string;
  architect: string;
  opened: number;
}

export interface NearbyHotel {
  name: string;
  distance: string;
  priceFrom: string;
  style: string;
}

export interface ClubMediaItem {
  id: string;
  type: 'photo' | 'video';
  url: string;
  thumbnail: string;
  caption: string;
  duration?: string;
}

export interface ClubService {
  id: string;
  name: string;
  category: 'Parcours' | 'Matériel' | 'Coaching' | 'Hospitalité';
  priceLabel: string;
  unit: string;
  description: string;
  available: boolean;
}

export interface ClubEntry {
  id: string;
  name: string;
  city: string;
  country: string;
  region:
    | 'Afrique de l’Ouest'
    | 'Afrique du Nord'
    | 'Afrique de l’Est'
    | 'Océan Indien'
    | 'Afrique Australe';
  type: 'Club' | 'Boutique';
  verified: boolean;
  premium: boolean;
  isNewSubmission?: boolean;
  planTier?: 'essentiel' | 'partenaire' | 'vitrine';
  image: string;
  imageAlt: string;
  detailImage: string;
  detailCaption: string;
  gallery?: ClubMediaItem[];
  services?: ClubService[];
  linkedArticleId?: string;
  tagline: string;
  history: string;
  atmosphere: string;
  accessNote: string;
  bookingUrl: string;
  phone: string;
  bestSeason: string;
  specs: ClubCourseSpec;
  signatureHoles: { hole: number; par: number; note: string }[];
  hotels: NearbyHotel[];
  coachName?: string;
}

export interface CoachEntry {
  id: string;
  name: string;
  city: string;
  country: string;
  region?:
    | 'Afrique de l’Ouest'
    | 'Afrique du Nord'
    | 'Afrique de l’Est'
    | 'Océan Indien'
    | 'Afrique Australe';
  club: string;
  clubId?: string;
  certification: string;
  specialty: string;
  specialtyTags?: ('Débutants' | 'Petit jeu' | 'Stratégie' | 'Stages diaspora' | 'Long jeu & Fitting')[];
  formats?: ('Individuel' | 'Collectif' | 'Parcours accompagné' | 'Stage 2–3 j')[];
  languages: string;
  sessionRate: string;
  priceEurApprox?: number;
  experienceYears?: number;
  availabilityLabel?: string;
  bio: string;
  verified: boolean;
  image: string;
  studentCount: number;
  pendingRequests: {
    id: string;
    studentName: string;
    level: string;
    goal: string;
    requestedSlot: string;
    status: 'Nouvelle demande' | 'Confirmée' | 'En suivi';
  }[];
}

export interface EventScheduleItem {
  time: string;
  title: string;
  detail: string;
}

export interface TournamentEntry {
  id: string;
  name: string;
  dayLabel: string;
  dayNum: string;
  dateLabel: string;
  month: string;
  city: string;
  country: string;
  region?:
    | 'Afrique de l’Ouest'
    | 'Afrique du Nord'
    | 'Afrique de l’Est'
    | 'Océan Indien'
    | 'Afrique Australe';
  club: string;
  clubId?: string;
  format: string;
  category: 'Amateur' | 'Pro & Amateur' | 'Jeunes' | 'Dames' | 'Initiation' | 'Stage';
  level?: 'Tous niveaux' | 'Débutant' | 'Index ≤ 24' | 'Index ≤ 15' | 'Licenciés';
  priceLabel: string;
  isFree?: boolean;
  priceEurApprox?: number;
  spotsLeft: number;
  totalSpots: number;
  image: string;
  description: string;
  longDescription?: string;
  registrationDeadline?: string;
  organizerName?: string;
  organizerEmail?: string;
  organizerPhone?: string;
  dressCode?: string;
  officialBadge?: boolean;
  includedItems?: string[];
  highlights?: string[];
  schedule?: EventScheduleItem[];
  featured?: boolean;
  sponsored?: boolean;
  openRegistration: boolean;
}

export interface EscapadeDestination {
  id: string;
  country: string;
  title: string;
  subtitle: string;
  duration: string;
  priceFrom: string;
  season: string;
  courses: string[];
  stayNote: string;
  image: string;
  imageAlt: string;
  highlights: string[];
  idealFor: string;
}

export type PersonaId = 'lamine' | 'chantal' | 'salif';

export interface DistanceClub {
  id: string;
  club: string;
  carry: number;
  total: number;
  note: string;
}

export interface HoleScore {
  hole: number;
  par: number;
  strokes: number;
  putts: number;
  fairwayHit: boolean;
  gir: boolean;
}

export type MatrixLevel = 'solid' | 'progress' | 'focus';

export interface MatrixCell {
  id: string;
  axisX: 'Distance' | 'Direction' | 'Décision';
  axisY: 'Long jeu' | 'Jeu court' | 'Putting';
  level: MatrixLevel;
  statusLabel: string;
  deltaText: string;
  drillTitle: string;
  drillDuration: string;
  coachCue: string;
  steps: string[];
}

export interface PersonaProfile {
  id: PersonaId;
  firstName: string;
  fullName: string;
  age: number;
  city: string;
  roleLabel: string;
  estimatedIndex: number;
  indexTrend: string;
  targetIndex: number;
  streakDays: number;
  routineTitle: string;
  routineMinutes: number;
  routineSummary: string;
  referenceClubId: string;
  roundsLast90: number;
  fairwayRate: number;
  girRate: number;
  puttsPerRound: number;
  avgDeltaVsPar: number;
  reportHighlight: string;
  distances: DistanceClub[];
  scorecard: HoleScore[];
  matrix: MatrixCell[];
}

export interface SavedPreferences {
  analytics: boolean;
  newsletter: boolean;
  localHistory: boolean;
}
