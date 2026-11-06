import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { assertSameOrigin } from '@/lib/csrf';
import { ForbiddenError } from '@/lib/db';
import { getAppUserById, updateAppUser } from '@/lib/app-users';
import type { AppUser } from '@/types';

type Context = { params: Promise<{ id: string }> };
const adminRoles = new Set([
  'Admin',
  'admin',
  'CollegeHeadmaster',
  'CollegeViceHeadmaster',
  'FacultyHeadmaster',
  'FacultyViceHeadmaster'
]);

export async function GET(_request: Request, context: Context) {
  const session = await auth();
  const { id } = await context.params;
  if (!session?.user || (session.user.id !== id && !adminRoles.has(session.user.role))) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
  const user = await getAppUserById(id);
  return user
    ? NextResponse.json(user)
    : NextResponse.json({ error: 'not_found' }, { status: 404 });
}

export async function PATCH(request: NextRequest, context: Context) {
  const session = await auth();
  const { id } = await context.params;
  if (!session?.user || (session.user.id !== id && !adminRoles.has(session.user.role))) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
  try {
    assertSameOrigin(request);
    const body: unknown = await request.json();
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: 'invalid_profile' }, { status: 400 });
    }
    const updates = body as Partial<AppUser>;
    if (session.user.id === id) {
      delete updates.role;
      delete updates.status;
      delete updates.email;
      delete updates.id;
      delete updates.createdAt;
    }
    const user = await updateAppUser(id, updates);
    return user
      ? NextResponse.json(user)
      : NextResponse.json({ error: 'not_found' }, { status: 404 });
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: 'cross_origin' }, { status: 403 });
    }
    console.error('[app-users:update]', error);
    return NextResponse.json({ error: 'database_error' }, { status: 500 });
  }
}
