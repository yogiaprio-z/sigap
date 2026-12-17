import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

import { env } from '@/lib/env';
import type { Database } from '@/types/database';

const imageExtensions = /\.(?:avif|bmp|gif|ico|jpe?g|png|svg|webp)$/i;
const iconFile = /^\/(?:favicon|icon|apple-icon)(?:\.[^/]+)?$/i;

function isPublicPath(pathname: string) {
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';

  return (
    normalizedPath === '/login' ||
    normalizedPath === '/api/health' ||
    normalizedPath === '/manifest.webmanifest' ||
    iconFile.test(normalizedPath) ||
    normalizedPath.startsWith('/_next/static/') ||
    normalizedPath === '/_next/image' ||
    normalizedPath.startsWith('/_next/image/') ||
    imageExtensions.test(normalizedPath)
  );
}

export async function updateSession(request: NextRequest) {
  if (isPublicPath(request.nextUrl.pathname)) {
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    return supabaseResponse;
  }

  const redirectResponse = NextResponse.redirect(new URL('/login', request.url));

  supabaseResponse.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });

  return redirectResponse;
}
