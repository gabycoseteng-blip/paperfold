import { NextRequest, NextResponse } from 'next/server';
import { exchangeCode } from '@/lib/gcal';

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  if (!code) {
    return NextResponse.redirect(new URL('/?error=no_code', req.url));
  }

  try {
    const tokens = await exchangeCode(code);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // Redirect back to app with token in hash (client-side will store in localStorage)
    const redirectUrl = new URL(appUrl);
    redirectUrl.pathname = '/';
    redirectUrl.hash = `gcal_token=${tokens.access_token}`;

    return NextResponse.redirect(redirectUrl.toString());
  } catch (error) {
    console.error('OAuth error:', error);
    return NextResponse.redirect(new URL('/?error=oauth_failed', req.url));
  }
}
