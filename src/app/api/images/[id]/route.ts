import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { ensureImageTable } from '@/lib/images';

type Context = { params: Promise<{ id: string }> };

const ID_PATTERN = /^[0-9a-f-]{36}$/i;

export async function GET(_request: Request, context: Context) {
  const { id } = await context.params;
  if (!ID_PATTERN.test(id)) return new NextResponse('Not found', { status: 404 });

  try {
    await ensureImageTable();
    const result = await pool.query<{ content_type: string; data: Buffer }>(
      `SELECT content_type, data FROM app_images WHERE id = $1`,
      [id],
    );
    const row = result.rows[0];
    if (!row) return new NextResponse('Not found', { status: 404 });

    return new NextResponse(new Uint8Array(row.data), {
      headers: {
        'Content-Type': row.content_type,
        'Content-Length': String(row.data.length),
        // Each upload gets a new id, so the bytes behind a URL never change.
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Image fetch failed', error);
    return new NextResponse('Server error', { status: 500 });
  }
}
