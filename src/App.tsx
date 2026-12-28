/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  ARTICLES,
  CLUBS,
  INITIAL_PERSONAS,
  TOURNAMENTS,
} from './data/africgolfData';
import {
  AppView,
  Article,
  ClubEntry,
  PersonaId,
  PersonaProfile,
  SavedPreferences,
  TournamentEntry,
} from './types';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { MediaHomeView } from './components/views/MediaHomeView';
import { NewsView } from './components/views/NewsView';
import { DirectoryView } from './components/views/DirectoryView';
import { ClubsView } from './components/views/ClubsView';
import { CoachesView } from './components/views/CoachesView';
import { ClubDetailView } from './components/views/ClubDetailView';
import { EventsView } from './components/views/EventsView';
import { EventDetailView } from './components/views/EventDetailView';
import { AddClubView } from './components/views/AddClubView';
import { EscapadesView } from './components/views/EscapadesView';
import { GolfShopView } from './components/views/GolfShopView';
import { MonGolfView } from './components/views/MonGolfView';
import { SubscriptionView } from './components/views/SubscriptionView';
import { ArticleReaderModal } from './components/views/ArticleReaderModal';
import { RgpdModal } from './components/ui/RgpdModal';
import { V2App } from './v2/V2App';

const STORAGE_EDITION_KEY = 'africgolf_edition_v1';

const STORAGE_PROFILES_KEY = 'africgolf_profiles_v1';
const STORAGE_SAVED_KEY = 'africgolf_saved_articles_v1';
const STORAGE_PREFS_KEY = 'africgolf_rgpd_prefs_v1';
const STORAGE_CUSTOM_CLUBS_KEY = 'africgolf_custom_clubs_v1';
const STORAGE_CUSTOM_EVENTS_KEY = 'africgolf_custom_events_v1';
const STORAGE_REG_EVENTS_KEY = 'africgolf_reg_events_v1';
const STORAGE_SAVED_EVENTS_KEY = 'africgolf_saved_events_v1';

const DEFAULT_PREFS: SavedPreferences = {
  analytics: false,
  newsletter: false,
  localHistory: true,
};

function safeLoad<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [edition, setEdition] = useState<'v1' | 'v2'>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_EDITION_KEY);
      return saved === 'v1' ? 'v1' : 'v2';
    } catch {
      return 'v2';
    }
  });
  const [activeView, setActiveView] = useState<AppView>('media');
  const [selectedClub, setSelectedClub] = useState<ClubEntry | null>(null);
  const [clubOriginView, setClubOriginView] = useState<'annuaire' | 'clubs'>('clubs');
  const [selectedEvent, setSelectedEvent] = useState<TournamentEntry | null>(null);
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);
  const [rgpdOpen, setRgpdOpen] = useState(false);
  const [premiumPreview, setPremiumPreview] = useState(false);
  const [activePersonaId, setActivePersonaId] = useState<PersonaId>('lamine');

  const [preferences, setPreferences] = useState<SavedPreferences>(() =>
    safeLoad<SavedPreferences>(STORAGE_PREFS_KEY, DEFAULT_PREFS)
  );
  const [profiles, setProfiles] = useState<Record<PersonaId, PersonaProfile>>(() =>
    safeLoad<Record<PersonaId, PersonaProfile>>(STORAGE_PROFILES_KEY, INITIAL_PERSONAS)
  );
  const [savedArticleIds, setSavedArticleIds] = useState<string[]>(() =>
    safeLoad<string[]>(STORAGE_SAVED_KEY, [])
  );
  const [customClubs, setCustomClubs] = useState<ClubEntry[]>(() =>
    safeLoad<ClubEntry[]>(STORAGE_CUSTOM_CLUBS_KEY, [])
  );
  const [customEvents, setCustomEvents] = useState<TournamentEntry[]>(() =>
    safeLoad<TournamentEntry[]>(STORAGE_CUSTOM_EVENTS_KEY, [])
  );
  const [registeredEventIds, setRegisteredEventIds] = useState<string[]>(() =>
    safeLoad<string[]>(STORAGE_REG_EVENTS_KEY, [])
  );
  const [savedEventIds, setSavedEventIds] = useState<string[]>(() =>
    safeLoad<string[]>(STORAGE_SAVED_EVENTS_KEY, [])
  );

  const allClubs = [...customClubs, ...CLUBS];
  const allEvents = [...customEvents, ...TOURNAMENTS];

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_EDITION_KEY, edition);
    } catch {
      // Ignore storage quota errors
    }
  }, [edition]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota errors
    }
  }, [preferences]);

  useEffect(() => {
    if (!preferences.localHistory) return;
    try {
      window.localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(profiles));
      window.localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedArticleIds));
      window.localStorage.setItem(STORAGE_CUSTOM_CLUBS_KEY, JSON.stringify(customClubs));
      window.localStorage.setItem(STORAGE_CUSTOM_EVENTS_KEY, JSON.stringify(customEvents));
      window.localStorage.setItem(STORAGE_REG_EVENTS_KEY, JSON.stringify(registeredEventIds));
      window.localStorage.setItem(STORAGE_SAVED_EVENTS_KEY, JSON.stringify(savedEventIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    profiles,
    savedArticleIds,
    customClubs,
    customEvents,
    registeredEventIds,
    savedEventIds,
    preferences.localHistory,
  ]);

  const navigate = (view: AppView) => {
    setActiveView(view);
    setSelectedClub(null);
    setSelectedEvent(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenClub = (club: ClubEntry, origin: 'annuaire' | 'clubs' = 'clubs') => {
    setClubOriginView(origin);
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

  const handleToggleSaveEvent = (eventId: string) => {
    setSavedEventIds((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  };

  const handleToggleSaveArticle = (articleId: string) => {
    setSavedArticleIds((prev) =>
      prev.includes(articleId) ? prev.filter((id) => id !== articleId) : [...prev, articleId]
    );
  };

  const handleUpdateProfile = (updated: PersonaProfile) => {
    setProfiles((prev) => ({ ...prev, [updated.id]: updated }));
  };

  const handleAddClub = (newClub: ClubEntry) => {
    setCustomClubs((prev) => [newClub, ...prev]);
  };

  const handlePublishEvent = (newEvent: TournamentEntry) => {
    setCustomEvents((prev) => [newEvent, ...prev]);
  };

  const handleRegisterEvent = (eventId: string) => {
    setRegisteredEventIds((prev) => (prev.includes(eventId) ? prev : [...prev, eventId]));
  };

  const nextArticle = activeArticle
    ? ARTICLES[(ARTICLES.findIndex((a) => a.id === activeArticle.id) + 1) % ARTICLES.length]
    : undefined;

  const linkedArticleForClub = selectedClub?.linkedArticleId
    ? ARTICLES.find((a) => a.id === selectedClub.linkedArticleId)
    : undefined;

  if (edition === 'v2') {
    return (
      <>
        <V2App
          allClubs={allClubs}
          allEvents={allEvents}
          profiles={profiles}
          activePersonaId={activePersonaId}
          onSelectPersona={setActivePersonaId}
          onUpdateProfile={handleUpdateProfile}
          savedArticleIds={savedArticleIds}
          onToggleSaveArticle={handleToggleSaveArticle}
          registeredEventIds={registeredEventIds}
          onRegisterEvent={handleRegisterEvent}
          savedEventIds={savedEventIds}
          onToggleSaveEvent={handleToggleSaveEvent}
          onAddClub={handleAddClub}
          onOpenArticle={setActiveArticle}
          onOpenRgpd={() => setRgpdOpen(true)}
          premiumPreview={premiumPreview}
          onTogglePremiumPreview={() => setPremiumPreview((prev) => !prev)}
          onSwitchToV1={() => {
            setEdition('v1');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
        <ArticleReaderModal
          article={activeArticle}
          onClose={() => setActiveArticle(null)}
          isSaved={activeArticle ? savedArticleIds.includes(activeArticle.id) : false}
          onToggleSave={handleToggleSaveArticle}
          nextArticle={nextArticle}
          onOpenArticle={setActiveArticle}
        />
        <RgpdModal
          open={rgpdOpen}
          onClose={() => setRgpdOpen(false)}
          preferences={preferences}
          onSave={setPreferences}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#E7EEE6] text-[#0F1F16]">
      <Header
        activeView={activeView}
        onNavigate={navigate}
        onSwitchToV2={() => {
          setEdition('v2');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="flex-1">
        {activeView === 'media' && (
          <MediaHomeView
            clubs={allClubs}
            events={allEvents}
            onOpenArticle={setActiveArticle}
            onOpenClub={handleOpenClub}
            onNavigate={navigate}
            savedArticleIds={savedArticleIds}
            onToggleSaveArticle={handleToggleSaveArticle}
            premiumPreview={premiumPreview}
          />
        )}

        {activeView === 'actualites' && (
          <NewsView
            onOpenArticle={setActiveArticle}
            savedArticleIds={savedArticleIds}
            onToggleSaveArticle={handleToggleSaveArticle}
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
                setActiveView(clubOriginView);
              }}
              linkedArticle={linkedArticleForClub}
              onOpenArticle={setActiveArticle}
            />
          ) : (
            <DirectoryView
              clubs={allClubs}
              events={allEvents}
              onOpenClub={(club) => handleOpenClub(club, 'annuaire')}
              onNavigate={navigate}
            />
          ))}

        {activeView === 'clubs' &&
          (selectedClub ? (
            <ClubDetailView
              club={selectedClub}
              onBack={() => {
                setSelectedClub(null);
                setActiveView(clubOriginView);
              }}
              linkedArticle={linkedArticleForClub}
              onOpenArticle={setActiveArticle}
            />
          ) : (
            <ClubsView
              clubs={allClubs}
              onOpenClub={(club) => handleOpenClub(club, 'clubs')}
              onNavigate={navigate}
            />
          ))}

        {activeView === 'coachs' && (
          <CoachesView
            clubs={allClubs}
            onOpenClub={(club) => handleOpenClub(club, 'clubs')}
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
              onRegisterEvent={handleRegisterEvent}
              onToggleSave={handleToggleSaveEvent}
              onOpenClub={handleOpenClub}
              onSelectEvent={handleOpenEvent}
            />
          ) : (
            <EventsView
              events={allEvents}
              registeredEventIds={registeredEventIds}
              savedEventIds={savedEventIds}
              onToggleSaveEvent={handleToggleSaveEvent}
              onRegisterEvent={handleRegisterEvent}
              onPublishEvent={handlePublishEvent}
              clubs={allClubs}
              onOpenClub={handleOpenClub}
              onOpenEvent={handleOpenEvent}
            />
          ))}

        {activeView === 'ajouter-golf' && (
          <AddClubView onAddClub={handleAddClub} onOpenClub={handleOpenClub} />
        )}

        {activeView === 'escapades' && <EscapadesView />}

        {activeView === 'golfshop' && <GolfShopView />}

        {activeView === 'mon-golf' && (
          <MonGolfView
            profiles={profiles}
            activePersonaId={activePersonaId}
            onSelectPersona={setActivePersonaId}
            onUpdateProfile={handleUpdateProfile}
          />
        )}

        {activeView === 'abonnement' && (
          <SubscriptionView
            premiumPreview={premiumPreview}
            onTogglePremiumPreview={() => setPremiumPreview((prev) => !prev)}
            onNavigate={navigate}
          />
        )}
      </main>

      <Footer
        onNavigate={navigate}
        onOpenRgpd={() => setRgpdOpen(true)}
        premiumPreview={premiumPreview}
      />

      <ArticleReaderModal
        article={activeArticle}
        onClose={() => setActiveArticle(null)}
        isSaved={activeArticle ? savedArticleIds.includes(activeArticle.id) : false}
        onToggleSave={handleToggleSaveArticle}
        nextArticle={nextArticle}
        onOpenArticle={setActiveArticle}
      />

      <RgpdModal
        open={rgpdOpen}
        onClose={() => setRgpdOpen(false)}
        preferences={preferences}
        onSave={setPreferences}
      />
    </div>
  );
}
