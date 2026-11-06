import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { assertSameOrigin } from '@/lib/csrf';
import { ForbiddenError, pool } from '@/lib/db';

type Context = { params: Promise<{ collection: string }> };
type DocumentCollection =
  | 'attendances'
  | 'chat'
  | 'contracts'
  | 'events'
  | 'invitations'
  | 'inventory'
  | 'offers'
  | 'registrations'
  | 'startups';

const allowedCollections = new Set<DocumentCollection>([
  'attendances', 'chat', 'contracts', 'events', 'invitations',
  'inventory', 'offers', 'registrations', 'startups',
]);
const publicCollections = new Set<DocumentCollection>(['events', 'offers', 'startups']);
const adminRoles = new Set(['Admin', 'admin']);
const inventoryRoles = new Set(['Admin', 'admin', 'LabStaff']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isUniqueViolation(error: unknown): boolean {
  return isRecord(error) && error.code === '23505';
}

function belongsToUser(data: Record<string, unknown>, fields: string[], user: { id: string; email?: string | null }) {
  const identities = [user.id, user.email]
    .filter((value): value is string => Boolean(value))
    .map((value) => value.toLowerCase());
  return fields.some((field) => identities.includes(String(data[field] ?? '').toLowerCase()));
}

async function getCollection(context: Context): Promise<DocumentCollection | null> {
  const { collection } = await context.params;
  return allowedCollections.has(collection as DocumentCollection)
    ? collection as DocumentCollection
    : null;
}

export async function GET(request: NextRequest, context: Context) {
  const collection = await getCollection(context);
  if (!collection) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const user = (await auth())?.user;
  if (!publicCollections.has(collection) && !user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  if (collection === 'invitations' && !adminRoles.has(user?.role ?? '')) {
    return NextResponse.json({ error: user ? 'forbidden' : 'unauthorized' }, { status: user ? 403 : 401 });
  }
  if (collection === 'inventory' && (!user || !inventoryRoles.has(user.role))) {
    return NextResponse.json({ error: user ? 'forbidden' : 'unauthorized' }, { status: user ? 403 : 401 });
  }

  let filters: Record<string, string | number | boolean | null> = {};
  const rawFilters = request.nextUrl.searchParams.get('filters');
  if (rawFilters) {
    try {
      const parsed: unknown = JSON.parse(rawFilters);
      if (!isRecord(parsed)) throw new Error('filters must be an object');
      filters = parsed as Record<string, string | number | boolean | null>;
    } catch {
      return NextResponse.json({ error: 'invalid_filters' }, { status: 400 });
    }
  }

  const values: unknown[] = [collection];
  const predicates: string[] = [];
  for (const [field, value] of Object.entries(filters)) {
    if (!/^[a-zA-Z][a-zA-Z0-9_]{0,63}$/.test(field) ||
        !(typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' || value === null)) {
      return NextResponse.json({ error: 'invalid_filters' }, { status: 400 });
    }
    values.push(field, value === null ? null : String(value));
    predicates.push(`data ->> $${values.length - 1} = $${values.length}`);
  }

  if (collection === 'contracts' && !adminRoles.has(user?.role ?? '')) {
    if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    values.push(user.id, user.email ?? '');
    const idIndex = values.length - 1;
    const emailIndex = values.length;
    predicates.push(
      `(data ->> 'studentId' IN ($${idIndex}, $${emailIndex}) OR ` +
      `data ->> 'enterpriseId' IN ($${idIndex}, $${emailIndex}))`,
    );
  }
  if (collection === 'registrations' && !adminRoles.has(user?.role ?? '')) {
    values.push(user?.id ?? '', user?.email ?? '');
    const idIndex = values.length - 1;
    const emailIndex = values.length;
    predicates.push(`LOWER(data ->> 'userId') IN (LOWER($${idIndex}), LOWER($${emailIndex}))`);
  }
  if (collection === 'attendances' && !adminRoles.has(user?.role ?? '')) {
    values.push(user?.id ?? '', user?.email ?? '');
    const idIndex = values.length - 1;
    const emailIndex = values.length;
    predicates.push(`LOWER(data ->> 'userId') IN (LOWER($${idIndex}), LOWER($${emailIndex}))`);
  }
  if (collection === 'chat' && !adminRoles.has(user?.role ?? '')) {
    values.push(user?.id ?? '', user?.email ?? '');
    const idIndex = values.length - 1;
    const emailIndex = values.length;
    predicates.push(`data ->> 'userId' IN ($${idIndex}, $${emailIndex})`);
  }
  if (collection === 'chat' && !user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  if (collection === 'startups' && !adminRoles.has(user?.role ?? '')) {
    predicates.push(`data ->> 'status' = 'approved'`);
  }

  const orderBy = request.nextUrl.searchParams.get('orderBy');
  const direction = request.nextUrl.searchParams.get('direction') === 'desc' ? 'DESC' : 'ASC';
  const orderClause = orderBy && /^[a-zA-Z][a-zA-Z0-9_]{0,63}$/.test(orderBy)
    ? `, data ->> '${orderBy}' ${direction} NULLS LAST`
    : '';

  try {
    const result = await pool.query<{ id: string; data: Record<string, unknown> }>(
      `SELECT id, data FROM app_documents
       WHERE collection = $1${predicates.length ? ` AND ${predicates.join(' AND ')}` : ''}
       ORDER BY created_at DESC${orderClause}
       LIMIT 500`,
      values,
    );
    return NextResponse.json(result.rows.map(({ id, data }) => ({ ...data, id })));
  } catch (error) {
    console.error('[app-data:list]', error);
    return NextResponse.json({ error: 'database_error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest, context: Context) {
  const collection = await getCollection(context);
  if (!collection) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const user = (await auth())?.user;
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (collection === 'events' && !adminRoles.has(user.role)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
  if (collection === 'inventory' && !inventoryRoles.has(user.role)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  try {
    assertSameOrigin(request);
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: 'cross_origin' }, { status: 403 });
    }
    throw error;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_document' }, { status: 400 });
  }
  if (!isRecord(body)) return NextResponse.json({ error: 'invalid_document' }, { status: 400 });

  const document = { ...body };
  delete document.id;
  const actorId = user.email ?? user.id;

  if (collection === 'registrations') {
    if (typeof document.eventId !== 'string' || !document.eventId) {
      return NextResponse.json({ error: 'invalid_document' }, { status: 400 });
    }
    const event = await pool.query(
      `SELECT 1 FROM app_documents WHERE collection = 'events' AND id = $1`,
      [document.eventId],
    );
    if (!event.rowCount) return NextResponse.json({ error: 'event_not_found' }, { status: 404 });
    document.userId = actorId;
    document.status = 'registered';
  } else if (collection === 'offers') {
    document.authorId = actorId;
    document.authorName = user.name ?? '';
    document.authorRole = user.role;
  } else if (collection === 'startups') {
    const members = [
      ...(Array.isArray(document.studentIds) ? document.studentIds : []),
      ...(Array.isArray(document.teacherIds) ? document.teacherIds : []),
    ];
    if (!adminRoles.has(user.role) && !members.some((member) =>
      typeof member === 'string' &&
      [user.id, user.email].some((identity) => identity?.toLowerCase() === member.toLowerCase())
    )) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    document.status = 'pending_approval';
  } else if (collection === 'contracts') {
    if (!belongsToUser(document, ['enterpriseId'], user) || user.role !== 'Enterprise' ||
      typeof document.offerId !== 'string') {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    const offer = await pool.query<{ data: Record<string, unknown> }>(
      `SELECT data FROM app_documents WHERE collection = 'offers' AND id = $1`,
      [document.offerId],
    );
    if (!offer.rows[0] || offer.rows[0].data.authorId !== document.studentId) {
      return NextResponse.json({ error: 'invalid_document' }, { status: 400 });
    }
    document.enterpriseId = actorId;
    document.status = 'pending_enterprise_fill';
  } else if (collection === 'invitations') {
    if (typeof document.startupId !== 'string' || typeof document.invitedEmail !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(document.invitedEmail) ||
      !['Student', 'Teacher'].includes(String(document.roleToInvite))) {
      return NextResponse.json({ error: 'invalid_document' }, { status: 400 });
    }
    const startup = await pool.query<{ data: Record<string, unknown> }>(
      `SELECT data FROM app_documents WHERE collection = 'startups' AND id = $1`,
      [document.startupId],
    );
    if (!startup.rows[0] || !belongsToUser(startup.rows[0].data, ['ownerId', 'authorId'], user) &&
      ![...(Array.isArray(startup.rows[0]?.data.studentIds) ? startup.rows[0].data.studentIds : []),
        ...(Array.isArray(startup.rows[0]?.data.teacherIds) ? startup.rows[0].data.teacherIds : [])]
        .some((member) => typeof member === 'string' &&
          [user.id, user.email].some((identity) => identity?.toLowerCase() === member.toLowerCase()))) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    document.invitedBy = actorId;
    document.status = 'pending_admin_approval';
  } else if (collection === 'chat' || collection === 'attendances') {
    document.userId = user.id;
    if (collection === 'chat') {
      document.authorId = actorId;
      document.authorName = user.name ?? '';
      document.authorRole = user.role;
    }
  }

  const id = typeof body.id === 'string' && body.id.length > 0 ? body.id : randomUUID();
  try {
    await pool.query(
      `INSERT INTO app_documents (collection, id, data) VALUES ($1, $2, $3::jsonb)`,
      [collection, id, JSON.stringify(document)],
    );
    return NextResponse.json({ ...document, id }, { status: 201 });
  } catch (error) {
    if (isUniqueViolation(error)) return NextResponse.json({ error: 'already_exists' }, { status: 409 });
    console.error('[app-data:create]', error);
    return NextResponse.json({ error: 'database_error' }, { status: 500 });
  }
}
