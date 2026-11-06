import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { auth } from '@/auth';
import { assertSameOrigin } from '@/lib/csrf';
import { ForbiddenError } from '@/lib/db';
import { changeAppUserPassword, getAppUserPasswordHash } from '@/lib/app-users';

type Context = { params: Promise<{ id: string }> };
const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8)
});

export async function POST(request: NextRequest, context: Context) {
  const session = await auth();
  const { id } = await context.params;
  if (!session?.user || session.user.id !== id) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
  try {
    assertSameOrigin(request);
    const parsed = passwordSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'invalid_password' }, { status: 400 });
    const currentHash = await getAppUserPasswordHash(id);
    if (!currentHash || !await bcrypt.compare(parsed.data.currentPassword, currentHash)) {
      return NextResponse.json({ error: 'invalid_current_password' }, { status: 400 });
    }
    const newHash = await bcrypt.hash(parsed.data.newPassword, 12);
    if (!await changeAppUserPassword(id, newHash)) {
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: 'cross_origin' }, { status: 403 });
    }
    console.error('[app-users:password]', error);
    return NextResponse.json({ error: 'database_error' }, { status: 500 });
  }
}
