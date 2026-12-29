import { useEffect, useState } from 'react';
import {
  AppView,
  Article,
  ClubEntry,
  PersonaId,
  PersonaProfile,
  TournamentEntry,
} from '../types';
import { ARTICLES } from '../data/africgolfData';
import { V2Header } from './components/V2Header';
import { V2Footer } from './components/V2Footer';
import { V2HomeView } from './views/V2HomeView';
import { V2NewsView } from './views/V2NewsView';
import { V2DirectoryView } from './views/V2DirectoryView';
import { V2ClubsView } from './views/V2ClubsView';
import { V2CoachesView } from './views/V2CoachesView';
import { V2EventsView } from './views/V2EventsView';
import { V2CarnetView } from './views/V2CarnetView';
import { V2ShopView } from './views/V2ShopView';
import { V2ProPortalView } from './views/V2ProPortalView';
import { V2CarnetAuthGate } from './components/V2CarnetAuthGate';
import { PlayerSession, loadPlayerSession, savePlayerSession } from './auth/localSession';
import { ClubDetailView } from '../components/views/ClubDetailView';
import { EventDetailView } from '../components/views/EventDetailView';
import { AddClubView } from '../components/views/AddClubView';
import { EscapadesView } from '../components/views/EscapadesView';
import { SubscriptionView } from '../components/views/SubscriptionView';
import { OfflineIndicator } from '../components/ui/OfflineIndicator';
import {
  DEFAULT_FIELD_NOTES,
  DEFAULT_WEEKLY_SESSIONS,
  FieldNote,
  WeeklySession,
} from './types';
import {
  DEFAULT_GAMIF_STATE,
  GamificationState,
  STORAGE_GAMIF,
  WEEKLY_CHALLENGES,
  computeGamification,
} from './gamification';

const STORAGE_V2_WEEK = 'africgolf_v2_week_v1';
const STORAGE_V2_NOTES = 'africgolf_v2_notes_v1';

interface V2AppProps {
  allClubs: ClubEntry[];
  allEvents: TournamentEntry[];
  profiles: Record<PersonaId, PersonaProfile>;
  activePersonaId: PersonaId;
  onSelectPersona: (id: PersonaId) => void;
  onUpdateProfile: (profile: PersonaProfile) => void;
  savedArticleIds: string[];
  onToggleSaveArticle: (id: string) => void;
  registeredEventIds: string[];
  onRegisterEvent: (id: string) => void;
  savedEventIds: string[];
  onToggleSaveEvent: (id: string) => void;
  onAddClub: (club: ClubEntry) => void;
  onOpenArticle: (article: Article) => void;
  onOpenRgpd: () => void;
  premiumPreview: boolean;
  onTogglePremiumPreview: () => void;
  onSwitchToV1: () => void;
}

export function V2App({
  allClubs,
  allEvents,
  profiles,
  activePersonaId,
  onSelectPersona,
  onUpdateProfile,
  savedArticleIds,
  onToggleSaveArticle,
  registeredEventIds,
  onRegisterEvent,
  savedEventIds,
  onToggleSaveEvent,
  onAddClub,
  onOpenArticle,
  onOpenRgpd,
  premiumPreview,
  onTogglePremiumPreview,
  onSwitchToV1,
}: V2AppProps) {
  const [activeView, setActiveView] = useState<AppView>('media');
  const [selectedClub, setSelectedClub] = useState<ClubEntry | null>(null);
  const [clubOrigin, setClubOrigin] = useState<'annuaire' | 'clubs'>('clubs');
  const [selectedEvent, setSelectedEvent] = useState<TournamentEntry | null>(null);
  const [playerSession, setPlayerSession] = useState<PlayerSession | null>(loadPlayerSession);

  const handleAuthenticated = (session: PlayerSession) => {
    setPlayerSession(session);
    onSelectPersona(session.personaId);
    showToast(`Bienvenue ${session.name.split(' ')[0]} !`);
  };

  const handleSignOut = () => {
    savePlayerSession(null);
    setPlayerSession(null);
    showToast('Vous êtes déconnecté de Mon carnet');
  };

  const [weeklySessions, setWeeklySessions] = useState<WeeklySession[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_V2_WEEK);
      return raw ? (JSON.parse(raw) as WeeklySession[]) : DEFAULT_WEEKLY_SESSIONS;
    } catch {
      return DEFAULT_WEEKLY_SESSIONS;
    }
  });

  const [fieldNotes, setFieldNotes] = useState<FieldNote[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_V2_NOTES);
      return raw ? (JSON.parse(raw) as FieldNote[]) : DEFAULT_FIELD_NOTES;
    } catch {
      return DEFAULT_FIELD_NOTES;
    }
  });

  const [gamifState, setGamifState] = useState<GamificationState>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_GAMIF);
      return raw ? (JSON.parse(raw) as GamificationState) : DEFAULT_GAMIF_STATE;
    } catch {
      return DEFAULT_GAMIF_STATE;
    }
  });

  const [coachReqBump, setCoachReqBump] = useState(0);
  const [xpToast, setXpToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setXpToast(msg);
    window.setTimeout(() => {
      setXpToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_GAMIF, JSON.stringify(gamifState));
    } catch {
      // Ignore quota errors
    }
  }, [gamifState]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_V2_WEEK, JSON.stringify(weeklySessions));
    } catch {
      // Ignore quota errors
    }
  }, [weeklySessions]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_V2_NOTES, JSON.stringify(fieldNotes));
    } catch {
      // Ignore quota errors
    }
  }, [fieldNotes]);

  const navigate = (view: AppView) => {
    setActiveView(view);
    setSelectedClub(null);
    setSelectedEvent(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenClub = (club: ClubEntry, origin: 'annuaire' | 'clubs' = 'clubs') => {
    setClubOrigin(origin);
    setSelectedClub(club);
    setSelectedEvent(null);
    setActiveView(origin);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEvent = (event: TournamentEntry) => {
    setSelectedEvent(event);
    setSelectedClub(null);
    setActiveView('evenements');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddSession = (session: Omit<WeeklySession, 'id'>) => {
    setWeeklySessions((prev) => [{ ...session, id: `ws-${Date.now()}` }, ...prev]);
  };

  const handleToggleSessionDone = (id: string) => {
    setWeeklySessions((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        if (!s.done) showToast('+40 XP · Séance validée');
        return { ...s, done: !s.done };
      })
    );
  };

  const handleDeleteSession = (id: string) => {
    setWeeklySessions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleAddNote = (note: Omit<FieldNote, 'id'>) => {
    setFieldNotes((prev) => [{ ...note, id: `fn-${Date.now()}` }, ...prev]);
    showToast('+30 XP · Note A6 ajoutée');
  };

  const handleDeleteNote = (id: string) => {
    setFieldNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleToggleChallenge = (challengeId: string) => {
    const ch = WEEKLY_CHALLENGES.find((c) => c.id === challengeId);
    setGamifState((prev) => {
      const exists = prev.completedChallengeIds.includes(challengeId);
      if (!exists && ch) showToast(`+${ch.xp} XP · Défi validé !`);
      return {
        ...prev,
        completedChallengeIds: exists
          ? prev.completedChallengeIds.filter((id) => id !== challengeId)
          : [...prev.completedChallengeIds, challengeId],
      };
    });
  };

  const favListingsCount = (() => {
    try {
      const raw = window.localStorage.getItem('africgolf_fav_listings_v1');
      return raw ? (JSON.parse(raw) as string[]).length : 0;
    } catch {
      return 0;
    }
  })();

  const coachRequestsCount = (() => {
    try {
      const raw = window.localStorage.getItem('africgolf_coach_requests_v1');
      return raw ? (JSON.parse(raw) as unknown[]).length : 0;
    } catch {
      return 0;
    }
  })() + coachReqBump * 0;

  const gamification = computeGamification({
    sessionsDone: weeklySessions.filter((s) => s.done).length,
    notesCount: fieldNotes.length,
    savedArticlesCount: savedArticleIds.length,
    registeredEventsCount: registeredEventIds.length,
    favListingsCount,
    coachRequestsCount,
    state: gamifState,
  });

  const linkedArticleForClub = selectedClub?.linkedArticleId
    ? ARTICLES.find((a) => a.id === selectedClub.linkedArticleId)
    : undefined;

  return (
    <div className="v2-shell min-h-screen flex flex-col">
      <V2Header
        activeView={activeView}
        onNavigate={navigate}
        onSwitchToV1={onSwitchToV1}
        isAuthenticated={Boolean(playerSession)}
      />

      <main className="flex-1">
        {activeView === 'media' && (
          <V2HomeView
            clubs={allClubs}
            events={allEvents}
            profile={profiles[activePersonaId]}
            weeklySessions={weeklySessions}
            onToggleSessionDone={handleToggleSessionDone}
            onOpenArticle={onOpenArticle}
            onOpenClub={(c) => handleOpenClub(c, 'clubs')}
            onOpenEvent={handleOpenEvent}
            onNavigate={navigate}
            gamification={gamification}
            onToggleChallenge={handleToggleChallenge}
          />
        )}

        {activeView === 'actualites' && (
          <V2NewsView
            onOpenArticle={onOpenArticle}
            savedArticleIds={savedArticleIds}
            onToggleSaveArticle={onToggleSaveArticle}
            onNavigate={navigate}
            premiumPreview={premiumPreview}
          />
        )}

        {activeView === 'annuaire' &&
          (selectedClub ? (
            <ClubDetailView
              club={selectedClub}
              onBack={() => {
                setSelectedClub(null);
                setActiveView(clubOrigin);
              }}
              linkedArticle={linkedArticleForClub}
              onOpenArticle={onOpenArticle}
            />
          ) : (
            <V2DirectoryView
              clubs={allClubs}
              events={allEvents}
              onOpenClub={(c) => handleOpenClub(c, 'annuaire')}
              onNavigate={navigate}
            />
          ))}

        {activeView === 'clubs' &&
          (selectedClub ? (
            <ClubDetailView
              club={selectedClub}
              onBack={() => {
                setSelectedClub(null);
                setActiveView(clubOrigin);
              }}
              linkedArticle={linkedArticleForClub}
              onOpenArticle={onOpenArticle}
            />
          ) : (
            <V2ClubsView
              clubs={allClubs}
              onOpenClub={(c) => handleOpenClub(c, 'clubs')}
              onNavigate={navigate}
            />
          ))}

        {activeView === 'coachs' && (
          <V2CoachesView
            clubs={allClubs}
            onOpenClub={(c) => handleOpenClub(c, 'clubs')}
            onCoachRequestSent={() => {
              setCoachReqBump((n) => n + 1);
              showToast('+60 XP · Demande envoyée');
            }}
          />
        )}

        {activeView === 'evenements' &&
          (selectedEvent ? (
            <EventDetailView
              event={selectedEvent}
              linkedClub={allClubs.find((c) => c.id === selectedEvent.clubId)}
              relatedEvents={allEvents.filter((e) => e.id !== selectedEvent.id).slice(0, 3)}
              isRegistered={registeredEventIds.includes(selectedEvent.id)}
              isSaved={savedEventIds.includes(selectedEvent.id)}
              onBack={() => setSelectedEvent(null)}
              onRegisterEvent={onRegisterEvent}
              onToggleSave={onToggleSaveEvent}
              onOpenClub={(c) => handleOpenClub(c, 'clubs')}
              onSelectEvent={handleOpenEvent}
            />
          ) : (
            <V2EventsView
              events={allEvents}
              registeredEventIds={registeredEventIds}
              savedEventIds={savedEventIds}
              onToggleSaveEvent={onToggleSaveEvent}
              onRegisterEvent={onRegisterEvent}
              onOpenEvent={handleOpenEvent}
            />
          ))}

        {activeView === 'mon-golf' &&
          (playerSession ? (
            <V2CarnetView
              session={playerSession}
              onSignOut={handleSignOut}
              profiles={profiles}
              activePersonaId={activePersonaId}
              onSelectPersona={onSelectPersona}
              onUpdateProfile={onUpdateProfile}
              weeklySessions={weeklySessions}
              onAddSession={handleAddSession}
              onToggleSessionDone={handleToggleSessionDone}
              onDeleteSession={handleDeleteSession}
              fieldNotes={fieldNotes}
              onAddNote={handleAddNote}
              onDeleteNote={handleDeleteNote}
              gamification={gamification}
              onToggleChallenge={handleToggleChallenge}
              onNotify={showToast}
            />
          ) : (
            <V2CarnetAuthGate
              profiles={profiles}
              onAuthenticated={handleAuthenticated}
              onOpenRgpd={onOpenRgpd}
            />
          ))}

        {activeView === 'golfshop' && <V2ShopView />}

        {activeView === 'ajouter-golf' && (
          <AddClubView onAddClub={onAddClub} onOpenClub={(c) => handleOpenClub(c, 'clubs')} />
        )}

        {activeView === 'escapades' && <EscapadesView />}

        {activeView === 'abonnement' && (
          <SubscriptionView
            premiumPreview={premiumPreview}
            onTogglePremiumPreview={onTogglePremiumPreview}
            onNavigate={navigate}
          />
        )}

        {activeView === 'espace-pro' && (
          <V2ProPortalView
            clubs={allClubs}
            events={allEvents}
            registeredEventIds={registeredEventIds}
            onNavigate={navigate}
          />
        )}
      </main>

      <V2Footer
        onNavigate={navigate}
        onSwitchToV1={onSwitchToV1}
        onOpenRgpd={onOpenRgpd}
      />

      <OfflineIndicator />

      {xpToast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 z-[520] rounded-full bg-[#092817] text-white px-4 py-2.5 text-[12.5px] font-bold shadow-xl border border-[#6EC294]/40 no-print"
        >
          {xpToast}
        </div>
      )}
    </div>
  );
}
