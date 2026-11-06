import 'server-only';
import { randomUUID } from 'node:crypto';
import { pool } from '@/lib/db';
import type { AppUser } from '@/types';

export interface AuthenticatedAppUser extends AppUser {
  passwordHash: string;
}

type AppUserRow = {
  id: string;
  email: string;
  password_hash: string;
  status: AppUser['status'];
  profile: Omit<AppUser, 'id' | 'email' | 'status' | 'createdAt'>;
  created_at: string;
};

function mapAppUser(row: AppUserRow): AppUser {
  return {
    ...row.profile,
    id: row.id,
    email: row.email,
    status: row.status,
    createdAt: new Date(row.created_at).toISOString()
  };
}

export async function getAppUserByEmail(email: string): Promise<AuthenticatedAppUser | null> {
  const result = await pool.query<AppUserRow>(
    `SELECT id, email, password_hash, status, profile, created_at
     FROM app_users WHERE email = $1`,
    [email.trim().toLowerCase()]
  );
  const row = result.rows[0];
  if (!row) return null;
  return { ...mapAppUser(row), passwordHash: row.password_hash };
}

export async function getAppUserById(id: string): Promise<AppUser | null> {
  const result = await pool.query<AppUserRow>(
    `SELECT id, email, password_hash, status, profile, created_at
     FROM app_users WHERE id = $1`,
    [id]
  );
  return result.rows[0] ? mapAppUser(result.rows[0]) : null;
}

export async function listAppUsers(faculty?: string): Promise<AppUser[]> {
  const result = faculty
    ? await pool.query<AppUserRow>(
        `SELECT id, email, password_hash, status, profile, created_at
         FROM app_users WHERE profile ->> 'faculty' = $1 ORDER BY created_at DESC`,
        [faculty]
      )
    : await pool.query<AppUserRow>(
        `SELECT id, email, password_hash, status, profile, created_at
         FROM app_users ORDER BY created_at DESC`
      );
  return result.rows.map(mapAppUser);
}

export async function createAppUser(
  user: Omit<AppUser, 'id' | 'createdAt'>,
  passwordHash: string
): Promise<AppUser> {
  const id = randomUUID();
  const profile = { ...user };
  const result = await pool.query<AppUserRow>(
    `INSERT INTO app_users (id, email, password_hash, status, profile)
     VALUES ($1, $2, $3, $4, $5::jsonb)
     RETURNING id, email, password_hash, status, profile, created_at`,
    [id, user.email.trim().toLowerCase(), passwordHash, user.status, JSON.stringify(profile)]
  );
  return mapAppUser(result.rows[0]);
}

export async function updateAppUser(
  id: string,
  updates: Partial<AppUser>
): Promise<AppUser | null> {
  const { id: _id, email: _email, createdAt: _createdAt, password: _password, ...profileUpdates } = updates;
  const result = await pool.query<AppUserRow>(
    `UPDATE app_users
     SET profile = profile || $2::jsonb,
         status = COALESCE($3, status),
         updated_at = now()
     WHERE id = $1
     RETURNING id, email, password_hash, status, profile, created_at`,
    [id, JSON.stringify(profileUpdates), updates.status ?? null]
  );
  return result.rows[0] ? mapAppUser(result.rows[0]) : null;
}

export async function changeAppUserPassword(id: string, passwordHash: string): Promise<boolean> {
  const result = await pool.query(
    `UPDATE app_users SET password_hash = $2, updated_at = now() WHERE id = $1`,
    [id, passwordHash]
  );
  return result.rowCount === 1;
}

export async function getAppUserPasswordHash(id: string): Promise<string | null> {
  const result = await pool.query<{ password_hash: string }>(
    `SELECT password_hash FROM app_users WHERE id = $1`,
    [id]
  );
  return result.rows[0]?.password_hash ?? null;
}
