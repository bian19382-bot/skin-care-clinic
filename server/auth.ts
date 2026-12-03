import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import type { AppRole, UserProfile } from '../src/types/clinic';
import { getDb, saveDb } from './store';

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

// Keep session secret in process.env or ephemeral randomBytes in memory
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : EPHEMERAL_SECRET;
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

interface SessionPayload {
  userId: string;
  email: string;
  role: AppRole;
  exp: number;
}

export function createSessionToken(user: UserProfile): string {
  const payload: SessionPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as SessionPayload;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export interface AuthenticatedRequest extends Request {
  adminUser?: UserProfile;
}

export function isBootstrapSetupNeeded(): boolean {
  if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0) {
    return false;
  }
  const db = getDb();
  return db.adminCredentials.length === 0;
}

export function verifyLoginAttempt(emailInput: string, passwordInput: string): UserProfile | null {
  const email = emailInput.trim().toLowerCase();
  const db = getDb();
  const user = db.userProfiles.find(
    (u) => u.email.toLowerCase() === email && u.is_active,
  );
  if (!user) return null;

  // Environment passcode overrides claimed fallback for owner_admin
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode && user.role === 'owner_admin') {
    const a = Buffer.from(passwordInput);
    const b = Buffer.from(envPasscode);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return user;
    }
    return null;
  }

  const cred = db.adminCredentials.find((c) => c.userId === user.id);
  if (!cred) return null;
  if (!verifyPassword(passwordInput, cred.passwordHash, cred.salt)) {
    return null;
  }
  return user;
}

export function claimFirstOwnerPassword(emailInput: string, passwordInput: string): {
  ok: boolean;
  user?: UserProfile;
  error?: string;
} {
  if (!isBootstrapSetupNeeded()) {
    return { ok: false, error: 'Admin setup has already been completed.' };
  }
  const email = emailInput.trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return { ok: false, error: 'Please enter a valid clinic email address.' };
  }
  if (!passwordInput || passwordInput.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.' };
  }
  const db = getDb();
  let owner = db.userProfiles.find((u) => u.role === 'owner_admin');
  if (!owner) {
    owner = {
      id: 'user-owner-1',
      email,
      full_name: 'Dr. Kaynat Imtiaz',
      display_name: 'Owner Admin',
      phone: '03086283066',
      preferred_locale: 'en',
      is_active: true,
      role: 'owner_admin',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.userProfiles.push(owner);
  } else {
    owner.email = email;
    owner.updated_at = new Date().toISOString();
  }

  const { hash, salt } = hashPassword(passwordInput);
  db.adminCredentials.push({
    userId: owner.id,
    email: owner.email,
    passwordHash: hash,
    salt,
    createdAt: new Date().toISOString(),
  });
  db.auditLogs.unshift({
    id: crypto.randomUUID(),
    actor_user_id: owner.id,
    actor_label: owner.display_name || owner.full_name,
    action: 'owner_admin_claimed',
    entity_table: 'user_profiles',
    entity_id: owner.id,
    summary: 'Initial Owner Admin credentials configured.',
    created_at: new Date().toISOString(),
  });
  saveDb(db);
  return { ok: true, user: owner };
}

export function requireAdminAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid.' });
    return;
  }
  const db = getDb();
  const user = db.userProfiles.find((u) => u.id === payload.userId && u.is_active);
  if (!user) {
    res.status(401).json({ error: 'Account unavailable.' });
    return;
  }
  req.adminUser = user;
  next();
}

export function requireRoles(allowedRoles: AppRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.adminUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!allowedRoles.includes(req.adminUser.role)) {
      res.status(403).json({ error: 'You do not have permission to perform this action.' });
      return;
    }
    next();
  };
}
