import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { assertSameOrigin } from '@/lib/csrf';
import { ForbiddenError, pool } from '@/lib/db';

type Context = { params: Promise<{ collection: string; id: string }> };
type User = { id: string; email?: string | null; role: string };
const allowedCollections = new Set([
  'attendances', 'chat', 'contracts', 'events', 'invitations',
  'inventory', 'offers', 'registrations', 'startups',
]);
const adminRoles = new Set(['Admin', 'admin']);
const inventoryRoles = new Set(['Admin', 'admin', 'LabStaff']);
const publicCollections = new Set(['events', 'offers', 'startups']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function belongsToUser(data: Record<string, unknown>, fields: string[], user: User) {
  const identities = [user.id, user.email]
    .filter((value): value is string => Boolean(value))
    .map((value) => value.toLowerCase());
  return fields.some((field) => identities.includes(String(data[field] ?? '').toLowerCase()));
}

function isStartupMember(data: Record<string, unknown>, user: User) {
  const members = [
    ...(Array.isArray(data.studentIds) ? data.studentIds : []),
    ...(Array.isArray(data.teacherIds) ? data.teacherIds : []),
  ];
  return members.some((member) => typeof member === 'string' &&
    [user.id, user.email].some((identity) => identity?.toLowerCase() === member.toLowerCase()));
}

function canAccessDocument(collection: string, data: Record<string, unknown>, user: User) {
  if (adminRoles.has(user.role)) return true;
  switch (collection) {
    case 'contracts':
      return belongsToUser(data, ['studentId', 'enterpriseId'], user);
    case 'invitations':
      return belongsToUser(data, ['invitedBy', 'invitedEmail'], user);
    case 'registrations':
      return belongsToUser(data, ['userId'], user);
    case 'attendances':
      return belongsToUser(data, ['userId'], user);
    case 'offers':
      return belongsToUser(data, ['authorId'], user);
    case 'startups':
      return belongsToUser(data, ['ownerId', 'authorId'], user) || isStartupMember(data, user);
    case 'inventory':
      return inventoryRoles.has(user.role);
    case 'chat':
      return belongsToUser(data, ['userId'], user);
    default:
      return false;
  }
}

async function getDocument(collection: string, id: string) {
  return pool.query<{ data: Record<string, unknown> }>(
    `SELECT data FROM app_documents WHERE collection = $1 AND id = $2`,
    [collection, id],
  );
}

export async function GET(_request: NextRequest, context: Context) {
  const { collection, id } = await context.params;
  if (!allowedCollections.has(collection)) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }
  try {
    const result = await getDocument(collection, id);
    if (!result.rows[0]) return NextResponse.json(null, { status: 200 });

    const user = (await auth())?.user;
    if (!publicCollections.has(collection) && !user) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }
    if (!publicCollections.has(collection) && user && !canAccessDocument(collection, result.rows[0].data, user)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    if (collection === 'startups' && !adminRoles.has(user?.role ?? '') &&
      result.rows[0].data.status !== 'approved' &&
      !(user && canAccessDocument(collection, result.rows[0].data, user))) {
      return NextResponse.json(
        { error: user ? 'forbidden' : 'not_found' },
        { status: user ? 403 : 404 },
      );
    }
    return NextResponse.json({ ...result.rows[0].data, id });
  } catch (error) {
    console.error('[app-data:get]', error);
    return NextResponse.json({ error: 'database_error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: Context) {
  const { collection, id } = await context.params;
  if (!allowedCollections.has(collection)) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }
  const user = (await auth())?.user;
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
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

  try {
    const existing = await getDocument(collection, id);
    if (!existing.rows[0]) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    const oldData = existing.rows[0].data;
    if (!canAccessDocument(collection, oldData, user)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    if (collection === 'events' && !adminRoles.has(user.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    if (collection === 'startups' && !adminRoles.has(user.role) &&
      Object.keys(body).some((key) => !['description', 'website', 'photoUrls', 'changeLog'].includes(key))) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    if (collection === 'contracts' && !adminRoles.has(user.role)) {
      const isEnterprise = belongsToUser(oldData, ['enterpriseId'], user);
      const allowedFields = isEnterprise
        ? ['contractDetails', 'price', 'status', 'enterprisePaymentConfirmedAt', 'updatedAt']
        : ['status', 'studentAgreedAt', 'studentPaymentConfirmedAt', 'updatedAt'];
      if (Object.keys(body).some((key) => !allowedFields.includes(key))) {
        return NextResponse.json({ error: 'forbidden' }, { status: 403 });
      }
      if (isEnterprise && (
        (('contractDetails' in body || 'price' in body) && oldData.status !== 'pending_enterprise_fill') ||
        ('enterprisePaymentConfirmedAt' in body && oldData.status !== 'active' && oldData.status !== 'payment_pending') ||
        ('status' in body && body.status !== 'pending_student_acceptance' && body.status !== 'completed') ||
        ('status' in body && body.status === 'completed' && !oldData.studentPaymentConfirmedAt)
      )) {
        return NextResponse.json({ error: 'forbidden' }, { status: 403 });
      }
      if (!isEnterprise && (
        ('status' in body && body.status !== 'active' && body.status !== 'completed') ||
        ('status' in body && body.status === 'active' && oldData.status !== 'pending_student_acceptance') ||
        ('studentPaymentConfirmedAt' in body && oldData.status !== 'active' && oldData.status !== 'payment_pending') ||
        ('status' in body && body.status === 'completed' && !oldData.enterprisePaymentConfirmedAt) ||
        ('studentAgreedAt' in body && oldData.status !== 'pending_student_acceptance') ||
        ('studentPaymentConfirmedAt' in body && oldData.status !== 'active' && oldData.status !== 'payment_pending')
      )) {
        return NextResponse.json({ error: 'forbidden' }, { status: 403 });
      }
    }
    if (collection === 'invitations' && (!adminRoles.has(user.role) ||
      (body.status !== 'approved' && body.status !== 'rejected') ||
      Object.keys(body).some((key) => key !== 'status' && key !== 'updatedAt'))) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    if (collection === 'chat' && !adminRoles.has(user.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const data = { ...oldData, ...body };
    delete data.id;
    if (!adminRoles.has(user.role)) {
      for (const field of ['userId', 'eventId', 'authorId', 'ownerId', 'studentId', 'enterpriseId', 'senderId', 'recipientId', 'invitedBy', 'invitedEmail']) {
        if (field in oldData) data[field] = oldData[field];
      }
    }
    await pool.query(
      `UPDATE app_documents SET data = $3::jsonb, updated_at = now()
       WHERE collection = $1 AND id = $2`,
      [collection, id, JSON.stringify(data)],
    );
    return NextResponse.json({ ...data, id });
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: 'cross_origin' }, { status: 403 });
    }
    console.error('[app-data:update]', error);
    return NextResponse.json({ error: 'database_error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  const { collection, id } = await context.params;
  if (!allowedCollections.has(collection)) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }
  const user = (await auth())?.user;
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  try {
    assertSameOrigin(request);
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: 'cross_origin' }, { status: 403 });
    }
    throw error;
  }

  try {
    const existing = await getDocument(collection, id);
    if (!existing.rows[0]) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    if (!canAccessDocument(collection, existing.rows[0].data, user)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    const admin = adminRoles.has(user.role);
    if (collection === 'events' && !admin) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    if (collection === 'contracts' && !admin) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    if (collection === 'invitations' && !admin &&
      !belongsToUser(existing.rows[0].data, ['invitedBy'], user)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    if (collection === 'chat' && !admin &&
      !belongsToUser(existing.rows[0].data, ['userId'], user)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    await pool.query(
      `DELETE FROM app_documents WHERE collection = $1 AND id = $2`,
      [collection, id],
    );
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: 'cross_origin' }, { status: 403 });
    }
    console.error('[app-data:delete]', error);
    return NextResponse.json({ error: 'database_error' }, { status: 500 });
  }
}
