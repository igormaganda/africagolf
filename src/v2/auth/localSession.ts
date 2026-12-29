import { PersonaId } from '../../types';

export interface PlayerSession {
  id: string;
  name: string;
  email: string;
  city: string;
  personaId: PersonaId;
  handicapLabel: string;
  signedInAt: string;
  isDemo?: boolean;
}

interface StoredLocalAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  city: string;
  personaId: PersonaId;
  handicapLabel: string;
}

export const STORAGE_AUTH_SESSION = 'africgolf_auth_session_v1';
const STORAGE_LOCAL_ACCOUNTS = 'africgolf_local_accounts_v1';

// Simple non-cryptographic local obfuscation for demo accounts stored only in the browser.
function simpleHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export function loadPlayerSession(): PlayerSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_AUTH_SESSION);
    return raw ? (JSON.parse(raw) as PlayerSession) : null;
  } catch {
    return null;
  }
}

export function savePlayerSession(session: PlayerSession | null): void {
  try {
    if (!session) {
      window.localStorage.removeItem(STORAGE_AUTH_SESSION);
    } else {
      window.localStorage.setItem(STORAGE_AUTH_SESSION, JSON.stringify(session));
    }
  } catch {
    // Ignore quota errors
  }
}

function loadAccounts(): StoredLocalAccount[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_LOCAL_ACCOUNTS);
    return raw ? (JSON.parse(raw) as StoredLocalAccount[]) : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: StoredLocalAccount[]): void {
  try {
    window.localStorage.setItem(STORAGE_LOCAL_ACCOUNTS, JSON.stringify(accounts));
  } catch {
    // Ignore quota errors
  }
}

export function registerLocalAccount(params: {
  name: string;
  email: string;
  password: string;
  city: string;
  handicapLabel: string;
}): { ok: true; session: PlayerSession } | { ok: false; error: string } {
  const email = params.email.trim().toLowerCase();
  if (!params.name.trim()) return { ok: false, error: 'Veuillez renseigner votre prénom et nom.' };
  if (!email.includes('@')) return { ok: false, error: 'Adresse e-mail invalide.' };
  if (params.password.length < 4) {
    return { ok: false, error: 'Choisissez un mot de passe d’au moins 4 caractères.' };
  }

  const accounts = loadAccounts();
  if (accounts.some((a) => a.email === email)) {
    return { ok: false, error: 'Un compte local existe déjà avec cet e-mail.' };
  }

  const account: StoredLocalAccount = {
    id: `acc-${Date.now()}`,
    name: params.name.trim(),
    email,
    passwordHash: simpleHash(params.password),
    city: params.city.trim() || 'Abidjan',
    personaId: 'lamine',
    handicapLabel: params.handicapLabel.trim() || 'Index 18,0',
  };

  saveAccounts([account, ...accounts]);

  const session: PlayerSession = {
    id: account.id,
    name: account.name,
    email: account.email,
    city: account.city,
    personaId: account.personaId,
    handicapLabel: account.handicapLabel,
    signedInAt: new Date().toISOString(),
  };
  savePlayerSession(session);
  return { ok: true, session };
}

export function signInLocalAccount(params: {
  email: string;
  password: string;
}): { ok: true; session: PlayerSession } | { ok: false; error: string } {
  const email = params.email.trim().toLowerCase();
  if (!email.includes('@')) return { ok: false, error: 'Adresse e-mail invalide.' };
  if (!params.password) return { ok: false, error: 'Veuillez saisir votre mot de passe.' };

  const accounts = loadAccounts();
  const match = accounts.find((a) => a.email === email);
  if (!match || match.passwordHash !== simpleHash(params.password)) {
    return {
      ok: false,
      error: 'Identifiants introuvables sur cet appareil. Créez un compte ou utilisez un profil démo.',
    };
  }

  const session: PlayerSession = {
    id: match.id,
    name: match.name,
    email: match.email,
    city: match.city,
    personaId: match.personaId,
    handicapLabel: match.handicapLabel,
    signedInAt: new Date().toISOString(),
  };
  savePlayerSession(session);
  return { ok: true, session };
}

export function signInDemoPersona(params: {
  personaId: PersonaId;
  name: string;
  city: string;
  handicap: number;
}): PlayerSession {
  const session: PlayerSession = {
    id: `demo-${params.personaId}`,
    name: params.name,
    email: `${params.personaId}@africagolf.local`,
    city: params.city,
    personaId: params.personaId,
    handicapLabel: `Index ${params.handicap.toFixed(1)}`,
    signedInAt: new Date().toISOString(),
    isDemo: true,
  };
  savePlayerSession(session);
  return session;
}
