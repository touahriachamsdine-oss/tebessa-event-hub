import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function GET(request: NextRequest) {
  const eventId = request.nextUrl.searchParams.get('eventId');
  if (!eventId) return NextResponse.json({ error: 'event_id_required' }, { status: 400 });

  try {
    const result = await pool.query<{ count: number }>(
      `SELECT count(*)::int AS count
       FROM app_documents
       WHERE collection = 'registrations' AND data ->> 'eventId' = $1`,
      [eventId],
    );
    return NextResponse.json({ count: result.rows[0]?.count ?? 0 });
  } catch (error) {
    console.error('[app-data:registration-count]', error);
    return NextResponse.json({ error: 'database_error' }, { status: 500 });
  }
}
