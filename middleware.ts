import createMiddleware from 'next-intl/middleware';
import type { NextRequest } from 'next/server';
import { routing } from './i18n/routing';

const localize = createMiddleware(routing);
const posters = new Map([
  ['/', '/images/scenes/daylight-phone-light.webp'],
  ['/services', '/images/services-poster-phone.avif'],
]);

export default function middleware(request: NextRequest) {
  const response = localize(request);
  const path = request.nextUrl.pathname.replace(/^\/ar(?=\/|$)/, '') || '/';
  const poster = posters.get(path);
  // Let portrait browsers start the hero before parsing the page's scripts.
  if (poster && request.headers.get('sec-fetch-dest') === 'document' && !response.headers.has('location')) {
    response.headers.append('Link', `<${poster}>; rel=preload; as=image; type="${poster.endsWith(".avif") ? "image/avif" : "image/webp"}"; fetchpriority=high; media="(max-width: 767px) and (max-aspect-ratio: 3/4)"`);
  }
  return response;
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
