import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { assertSameOrigin } from '@/lib/csrf';
import { createAppUser } from '@/lib/app-users';
import { rateLimit } from '@/lib/rate-limit';
import { registerSchema } from '@/schemas/auth';
import { ConflictError } from '@/lib/db';
import { UserRole } from '@/types';

const selfServiceRoles = new Set<UserRole>([
  UserRole.STUDENT,
  UserRole.TEACHER,
  UserRole.ALUMNI,
  UserRole.ORGANIZER,
  UserRole.ENTERPRISE
]);

function clientIp(request: NextRequest): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0].trim()
    ?? request.headers.get('x-real-ip')
    ?? 'unknown';
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const body: unknown = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'invalid_registration' }, { status: 400 });
    }
    if (!selfServiceRoles.has(parsed.data.role)) {
      return NextResponse.json({ error: 'role_requires_administrator' }, { status: 403 });
    }

    const email = parsed.data.email.trim().toLowerCase();
    const ipLimit = rateLimit(`app-register:${clientIp(request)}`, 5, 3_600_000);
    const emailLimit = rateLimit(`app-register-email:${email}`, 3, 3_600_000);
    if (!ipLimit.allowed || !emailLimit.allowed) {
      return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const {
      password: _password,
      confirmPassword: _confirmPassword,
      phoneNumber: _phoneNumber,
      ...profile
    } = parsed.data;
    await createAppUser({
      ...profile,
      email,
      status: 'pending_approval'
    }, passwordHash);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'invalid_registration' }, { status: 400 });
    }
    if ((error as { code?: string }).code === '23505') {
      return NextResponse.json({ error: 'email_taken' }, { status: 409 });
    }
    console.error('[app-users:register]', error);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}
