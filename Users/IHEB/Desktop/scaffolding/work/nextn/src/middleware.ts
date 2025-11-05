
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { UserRole } from './types';

// This is a simplified, non-secure way to check roles for the demo.
// In a real app, you would verify a JWT or session token against a server.
interface DemoUser {
  email: string;
  role: UserRole;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // For this demo, we'll check a simulated "session" cookie.
  // In a real app, this would be an HttpOnly, secure cookie.
  const sessionCookie = request.cookies.get('loggedInUser');
  let user: DemoUser | null = null;

  if (sessionCookie) {
    try {
      user = JSON.parse(sessionCookie.value);
    } catch (e) {
      // Invalid cookie, treat as logged out
      user = null;
    }
  }

  // Protect /admin routes
  if (pathname.startsWith('/admin')) {
    if (!user || user.role !== UserRole.ADMIN) {
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }
  }

  // Protect /lab routes
  if (pathname.startsWith('/lab')) {
    if (!user || ![UserRole.ADMIN, UserRole.LAB_STAFF].includes(user.role)) {
       return NextResponse.redirect(new URL('/auth/login', request.url));
    }
  }
  
  // Protect profile pages
  if (pathname.startsWith('/profile') || pathname.startsWith('/startups/submit') || pathname.startsWith('/chat')) {
      if (!user) {
          return NextResponse.redirect(new URL('/auth/login', request.url));
      }
  }


  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: ['/admin/:path*', '/lab/:path*', '/profile/:path*', '/startups/submit', '/chat'],
};
