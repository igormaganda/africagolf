import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

export type AppLang = 'fr' | 'en';

const STORAGE_LANG_KEY = 'africgolf_lang_v1';

interface Translations {
  nav: {
    home: string;
    news: string;
    mobileNews: string;
    media: string;
    directory: string;
    clubs: string;
    coaches: string;
    events: string;
    escapades: string;
    shop: string;
    mobileShop: string;
    myGolf: string;
    addClub: string;
    mobileAgenda: string;
    mobileClubs: string;
    ariaMain: string;
    ariaMobile: string;
    switchLang: string;
  };
  footer: {
    tagline: string;
    forGolfers: string;
    forClubs: string;
    trust: string;
    mediaStories: string;
    clubsCoaches: string;
    eventsTournaments: string;
    golfEscapes: string;
    myGolfDash: string;
    addMyClub: string;
    publishEvent: string;
    pricingAdvertorials: string;
    bookingsSpace: string;
    adFreeActive: string;
    premiumOffer: string;
    gdprPrefs: string;
    copyright: string;
    indexNotice: string;
  };
  events: {
    eyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    publishBtn: string;
    publishNote: string;
    featuredTag: string;
    viewProgram: string;
    register: string;
    registered: string;
    searchPlaceholder: string;
    filters: string;
    region: string;
    country: string;
    month: string;
    level: string;
    price: string;
    sortLabel: string;
    lowSpots: string;
    officialOnly: string;
    savedLabel: string;
    reset: string;
    resultsSingular: string;
    resultsPlural: string;
    noResults: string;
    details: string;
    spotsLeft: string;
    backToEvents: string;
    save: string;
    saved: string;
    share: string;
    linkCopied: string;
    about: string;
    scheduleTitle: string;
    includedTitle: string;
    hostClub: string;
    viewClubSheet: string;
    practicalInfo: string;
    dressCode: string;
    organizer: string;
    relatedEvents: string;
    reserveBtn: string;
    format: string;
    levelRequired: string;
    deadline: string;
    rate: string;
    all: string;
    allFeminine: string;
  };
  myGolf: {
    subtitle: string;
    nonOfficialNotice: string;
    tabOverview: string;
    tabScorecard: string;
    tabDistances: string;
    tabFriends: string;
    tabPractice: string;
    tabRules: string;
    tabMatrix: string;
    tabReport: string;
    saveRound: string;
    roundSaved: string;
    strokePlay: string;
    stableford: string;
    roundHistory: string;
    noRoundsYet: string;
    holesLabel: string;
    pointsLabel: string;
    targetDistanceTitle: string;
    targetDistancePlaceholder: string;
    competitionMode: string;
    competitionModeHint: string;
    recommendedClub: string;
    noClubMatch: string;
    essentialView: string;
    fullView: string;
    friendsTitle: string;
    friendsNote: string;
    modeMatchPlay: string;
    mode420: string;
    modeViper: string;
    modeCup: string;
    puttingLogTitle: string;
    puttingDrill: string;
    attempts: string;
    made: string;
    logSession: string;
    successRate: string;
    prepChecklistTitle: string;
    rulesTitle: string;
    rulesDisclaimer: string;
    licenceTitle: string;
    licenceDisclaimer: string;
    licenceFront: string;
    licenceBack: string;
    backupTitle: string;
    backupExport: string;
    backupImport: string;
    backupImported: string;
    backupError: string;
    backupNote: string;
  };
}

const DICT: Record<AppLang, Translations> = {
  fr: {
    nav: {
      home: 'Accueil',
      news: "L'Actualité",
      mobileNews: 'Actu',
      media: 'Média',
      directory: "L'Annuaire",
      clubs: 'Les clubs',
      coaches: 'Les coachs',
      events: "L'agenda",
      escapades: 'Escapades',
      shop: 'La boutique',
      mobileShop: 'Boutique',
      myGolf: 'Mon carnet',
      addClub: 'Ajouter un golf',
      mobileAgenda: 'Agenda',
      mobileClubs: 'Clubs',
      ariaMain: 'Navigation principale',
      ariaMobile: 'Navigation mobile',
      switchLang: 'Changer de langue',
    },
    footer: {
      tagline:
        'Le média-portail qui relie les golfeurs africains et les propriétaires de parcours : récits, annuaire enrichi, événements et progression joueur.',
      forGolfers: 'Pour les golfeurs',
      forClubs: 'Clubs & Propriétaires',
      trust: 'Confiance',
      mediaStories: 'Média & reportages',
      clubsCoaches: 'Annuaire clubs & coachs',
      eventsTournaments: 'Événements & tournois',
      golfEscapes: 'Escapades golfiques',
      myGolfDash: 'Tableau de bord Mon carnet',
      addMyClub: 'Ajouter mon golf',
      publishEvent: 'Publier un événement',
      pricingAdvertorials: 'Tarifs & publi-rédactionnels',
      bookingsSpace: 'Espace réservations',
      adFreeActive: 'Mode sans pub actif',
      premiumOffer: 'Offre Premium',
      gdprPrefs: 'Préférences RGPD',
      copyright: '© 2026 AfricaGolf — Édition bilingue FR / EN.',
      indexNotice: 'Index estimé Mon carnet : calculé sur vos dernières cartes, non officiel.',
    },
    events: {
      eyebrow: 'Agenda officiel & rencontres du continent',
      heroTitle: 'Tournois, Pro-Am et matinées découverte',
      heroSubtitle:
        'Filtrez par pays, mois, niveau ou tarif, consultez la fiche détaillée de chaque compétition et inscrivez-vous directement auprès du club organisateur.',
      publishBtn: 'Publier un événement',
      publishNote: 'Gratuit ou à la une dès 49 € (32 000 FCFA)',
      featuredTag: 'À la une',
      viewProgram: 'Voir le programme',
      register: 'S’inscrire',
      registered: 'Inscrit',
      searchPlaceholder: 'Ville, club, format...',
      filters: 'Filtres',
      region: 'Région',
      country: 'Pays',
      month: 'Mois',
      level: 'Niveau',
      price: 'Tarif',
      sortLabel: 'Trier :',
      lowSpots: 'Dernières places (≤ 10)',
      officialOnly: 'Événements officiels',
      savedLabel: 'Sauvegardés',
      reset: 'Réinitialiser',
      resultsSingular: 'résultat',
      resultsPlural: 'résultats',
      noResults: 'Aucun événement ne correspond à vos filtres.',
      details: 'Détails',
      spotsLeft: 'places restantes',
      backToEvents: 'Retour aux événements',
      save: 'Sauvegarder',
      saved: 'Sauvegardé',
      share: 'Partager',
      linkCopied: 'Lien copié',
      about: 'À propos de l’événement',
      scheduleTitle: 'Programme indicatif',
      includedTitle: 'Ce qui est inclus dans l’inscription',
      hostClub: 'Club hôte',
      viewClubSheet: 'Voir la fiche complète du golf',
      practicalInfo: 'Informations pratiques',
      dressCode: 'Tenue',
      organizer: 'Organisateur',
      relatedEvents: 'Autres rendez-vous à découvrir',
      reserveBtn: 'Réserver ma place',
      format: 'Format',
      levelRequired: 'Niveau requis',
      deadline: 'Clôture inscriptions',
      rate: 'Tarif',
      all: 'Tous',
      allFeminine: 'Toutes',
    },
    myGolf: {
      subtitle: 'Carnet joueur local : parties, étalonnage, défis amicaux, entraînement et repères.',
      nonOfficialNotice: 'index estimé — calculé sur vos dernières cartes, non officiel.',
      tabOverview: 'Vue d’ensemble',
      tabScorecard: 'Carte & Historique',
      tabDistances: 'Étalonnage & Sac',
      tabFriends: 'Entre amis',
      tabPractice: 'Putting & Prépa',
      tabRules: 'Règles & Repères',
      tabMatrix: 'Matrice 3×3',
      tabReport: 'Bilan 90 j & Licence',
      saveRound: 'Archiver cette partie',
      roundSaved: 'Partie enregistrée dans votre historique local.',
      strokePlay: 'Stroke Play',
      stableford: 'Stableford (estimé)',
      roundHistory: 'Historique de mes cartes',
      noRoundsYet: 'Aucune partie archivée pour l’instant. Enregistrez votre carte en cours.',
      holesLabel: 'trous',
      pointsLabel: 'pts Stableford',
      targetDistanceTitle: 'Assistant choix de club',
      targetDistancePlaceholder: 'Distance cible (ex. 125 m)',
      competitionMode: 'Mode compétition',
      competitionModeHint: 'Désactive les recommandations de club conformément aux règles.',
      recommendedClub: 'Repères conseillés d’après votre sac',
      noClubMatch: 'Saisissez une distance entre 20 et 300 m pour comparer avec votre sac.',
      essentialView: 'Essentiel',
      fullView: 'Complet',
      friendsTitle: 'Défis entre amis & Trophée du Club',
      friendsNote:
        'Formules conviviales entre partenaires. Ce suivi local ne constitue pas une compétition officielle ni un service de paiement.',
      modeMatchPlay: 'Match Play',
      mode420: '4-2-0',
      modeViper: 'Vipère',
      modeCup: 'Trophée des Amis',
      puttingLogTitle: 'Journal d’entraînement Putting',
      puttingDrill: 'Exercice',
      attempts: 'Tentatives',
      made: 'Réussis',
      logSession: 'Ajouter la séance',
      successRate: 'Réussite',
      prepChecklistTitle: 'Check-list avant-partie',
      rulesTitle: 'Arbitrage & signalisation du parcours',
      rulesDisclaimer:
        'Aide pédagogique indicative. En compétition officielle, seul l’arbitre ou le comité du club tranche.',
      licenceTitle: 'Copie de licence & sauvegarde locale',
      licenceDisclaimer:
        'Copie conservée localement sur votre appareil. Ce n’est pas une licence fédérale officielle.',
      licenceFront: 'Recto',
      licenceBack: 'Verso',
      backupTitle: 'Sauvegarde JSON de mon carnet',
      backupExport: 'Exporter JSON',
      backupImport: 'Importer JSON',
      backupImported: 'Carnet restauré avec succès.',
      backupError: 'Fichier JSON invalide ou incompatible.',
      backupNote: 'Vos données restent sur cet appareil. Pensez à exporter régulièrement une copie.',
    },
  },
  en: {
    nav: {
      home: 'Home',
      news: 'News',
      mobileNews: 'News',
      media: 'Media',
      directory: 'Directory',
      clubs: 'Clubs',
      coaches: 'Coaches',
      events: 'Calendar',
      escapades: 'Getaways',
      shop: 'Shop',
      mobileShop: 'Shop',
      myGolf: 'My Golf',
      addClub: 'Add a Club',
      mobileAgenda: 'Calendar',
      mobileClubs: 'Clubs',
      ariaMain: 'Main navigation',
      ariaMobile: 'Mobile navigation',
      switchLang: 'Switch language',
    },
    footer: {
      tagline:
        'The media portal connecting African golfers and course owners: editorial stories, enriched directory, events and player tracking.',
      forGolfers: 'For golfers',
      forClubs: 'Clubs & Owners',
      trust: 'Trust',
      mediaStories: 'Media & stories',
      clubsCoaches: 'Clubs & coaches directory',
      eventsTournaments: 'Events & tournaments',
      golfEscapes: 'Golf getaways',
      myGolfDash: 'My Golf dashboard',
      addMyClub: 'Add my club',
      publishEvent: 'Publish an event',
      pricingAdvertorials: 'Pricing & advertorials',
      bookingsSpace: 'Bookings desk',
      adFreeActive: 'Ad-free mode active',
      premiumOffer: 'Premium plan',
      gdprPrefs: 'Privacy preferences',
      copyright: '© 2026 AfricaGolf — Bilingual FR / EN edition.',
      indexNotice: 'Estimated My Golf index: computed from your recent rounds, unofficial.',
    },
    events: {
      eyebrow: 'Official calendar & continental gatherings',
      heroTitle: 'Tournaments, Pro-Ams & discovery mornings',
      heroSubtitle:
        'Filter by country, month, skill level or price, inspect full event programs and pre-register directly with the host club.',
      publishBtn: 'Publish an event',
      publishNote: 'Free or featured from €49 (32,000 FCFA)',
      featuredTag: 'Featured',
      viewProgram: 'View program',
      register: 'Register',
      registered: 'Registered',
      searchPlaceholder: 'City, club, format...',
      filters: 'Filters',
      region: 'Region',
      country: 'Country',
      month: 'Month',
      level: 'Level',
      price: 'Price',
      sortLabel: 'Sort:',
      lowSpots: 'Few spots left (≤ 10)',
      officialOnly: 'Official events',
      savedLabel: 'Saved',
      reset: 'Reset',
      resultsSingular: 'result',
      resultsPlural: 'results',
      noResults: 'No events match your current filters.',
      details: 'Details',
      spotsLeft: 'spots left',
      backToEvents: 'Back to events',
      save: 'Save',
      saved: 'Saved',
      share: 'Share',
      linkCopied: 'Link copied',
      about: 'About this event',
      scheduleTitle: 'Tentative schedule',
      includedTitle: 'Included with registration',
      hostClub: 'Host club',
      viewClubSheet: 'View full club profile',
      practicalInfo: 'Practical details',
      dressCode: 'Dress code',
      organizer: 'Organizer',
      relatedEvents: 'More upcoming events',
      reserveBtn: 'Reserve my spot',
      format: 'Format',
      levelRequired: 'Level required',
      deadline: 'Registration deadline',
      rate: 'Entry fee',
      all: 'All',
      allFeminine: 'All',
    },
    myGolf: {
      subtitle: 'Local player logbook: scorecards, bag gapping, friendly games, practice & rules.',
      nonOfficialNotice: 'estimated index — computed from your recent cards, unofficial.',
      tabOverview: 'Overview',
      tabScorecard: 'Scorecard & History',
      tabDistances: 'Bag & Carry',
      tabFriends: 'Friendly Games',
      tabPractice: 'Putting & Prep',
      tabRules: 'Rules & Markers',
      tabMatrix: '3×3 Matrix',
      tabReport: '90-Day Review & Card',
      saveRound: 'Save this round',
      roundSaved: 'Round saved to your local history.',
      strokePlay: 'Stroke Play',
      stableford: 'Stableford (est.)',
      roundHistory: 'Saved rounds history',
      noRoundsYet: 'No archived rounds yet. Save your active scorecard to build history.',
      holesLabel: 'holes',
      pointsLabel: 'Stableford pts',
      targetDistanceTitle: 'Club selection helper',
      targetDistancePlaceholder: 'Target distance (e.g. 125 m)',
      competitionMode: 'Competition mode',
      competitionModeHint: 'Disables club recommendations to follow competition rules.',
      recommendedClub: 'Suggested options from your bag',
      noClubMatch: 'Enter a distance between 20 and 300 m to match against your bag.',
      essentialView: 'Essential',
      fullView: 'Full',
      friendsTitle: 'Friendly Games & Club Cup',
      friendsNote:
        'Casual side games for playing partners. This local tracker is unofficial and does not handle payments.',
      modeMatchPlay: 'Match Play',
      mode420: '4-2-0',
      modeViper: 'Viper',
      modeCup: 'Friends Cup',
      puttingLogTitle: 'Putting Practice Log',
      puttingDrill: 'Drill',
      attempts: 'Attempts',
      made: 'Made',
      logSession: 'Log session',
      successRate: 'Make rate',
      prepChecklistTitle: 'Pre-round checklist',
      rulesTitle: 'Course markers & quick rulings',
      rulesDisclaimer:
        'Educational reference only. In official play, the referee or committee always decides.',
      licenceTitle: 'License copy & local backup',
      licenceDisclaimer:
        'Stored locally on your device only. Not an official federation license card.',
      licenceFront: 'Front',
      licenceBack: 'Back',
      backupTitle: 'JSON logbook backup',
      backupExport: 'Export JSON',
      backupImport: 'Import JSON',
      backupImported: 'Logbook successfully restored.',
      backupError: 'Invalid or incompatible JSON file.',
      backupNote: 'Your data stays on this device. Export a backup regularly.',
    },
  },
};

interface LanguageContextValue {
  lang: AppLang;
  setLang: (lang: AppLang) => void;
  toggleLang: () => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLang>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
      return saved === 'en' ? 'en' : 'fr';
    } catch {
      return 'fr';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  const setLang = (next: AppLang) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'fr' ? 'en' : 'fr'));

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t: DICT[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
