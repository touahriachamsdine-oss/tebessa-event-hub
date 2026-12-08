import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { assertSameOrigin } from '@/lib/csrf';
import { pool } from '@/lib/db';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, ensureImageTable } from '@/lib/images';

const adminRoles = new Set(['Admin', 'admin']);

export async function POST(request: NextRequest) {
  const user = (await auth())?.user;
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!adminRoles.has(user.role ?? '')) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
  try {
    assertSameOrigin(request);
  } catch {
    return NextResponse.json({ error: 'cross_origin' }, { status: 403 });
  }

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get('file');
  } catch {
    return NextResponse.json({ error: 'invalid_form' }, { status: 400 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'missing_file' }, { status: 400 });
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return NextResponse.json({ error: 'unsupported_type' }, { status: 415 });
  }
  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: 'file_too_large' }, { status: 413 });
  }

  const id = randomUUID();
  const bytes = Buffer.from(await file.arrayBuffer());
  try {
    await ensureImageTable();
    await pool.query(
      `INSERT INTO app_images (id, content_type, data, size_bytes, created_by) VALUES ($1, $2, $3, $4, $5)`,
      [id, file.type, bytes, bytes.length, user.id ?? null],
    );
  } catch (error) {
    console.error('Image upload failed', error);
    return NextResponse.json({ error: 'database_error' }, { status: 500 });
  }

  return NextResponse.json({ id, url: `/api/images/${id}` }, { status: 201 });
}
