import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { listAppUsers } from '@/lib/app-users';

const adminRoles = new Set([
  'Admin',
  'admin',
  'CollegeHeadmaster',
  'CollegeViceHeadmaster',
  'FacultyHeadmaster',
  'FacultyViceHeadmaster'
]);

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user || !adminRoles.has(session.user.role)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
  if (session.user.role === 'FacultyHeadmaster' || session.user.role === 'FacultyViceHeadmaster') {
    const faculty = new URL(request.url).searchParams.get('filters');
    let requestedFaculty: string | undefined;
    try {
      requestedFaculty = faculty
        ? (JSON.parse(faculty) as { faculty?: string }).faculty
        : session.user.appUser?.faculty;
    } catch {
      return NextResponse.json({ error: 'invalid_filters' }, { status: 400 });
    }
    if (!requestedFaculty || requestedFaculty !== session.user.appUser?.faculty) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    return NextResponse.json(await listAppUsers(requestedFaculty));
  }
  return NextResponse.json(await listAppUsers());
}
