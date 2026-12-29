// Password gate for the whole site, run by Vercel Routing Middleware on every
// request (pages, images, files). The browser shows its own sign-in box; any
// username works, the password must match the SITE_PASSWORD environment
// variable set in the Vercel project settings. The password never lives in
// this repository. If SITE_PASSWORD is not set, the site stays locked.

declare const process: { env: Record<string, string | undefined> };

const REALM = 'Aroosha Design Studio';

function locked(status: number, body: string, extra: Record<string, string> = {}) {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extra,
    },
  });
}

// Compares in time that does not depend on where the strings differ.
function safeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  const n = Math.max(x.length, y.length);
  for (let i = 0; i < n; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

function suppliedPassword(request: Request): string | null {
  const header = request.headers.get('authorization') ?? '';
  const space = header.indexOf(' ');
  if (space < 0 || header.slice(0, space).toLowerCase() !== 'basic') return null;
  try {
    const bytes = Uint8Array.from(atob(header.slice(space + 1).trim()), (c) => c.charCodeAt(0));
    const decoded = new TextDecoder().decode(bytes);
    const colon = decoded.indexOf(':');
    return colon < 0 ? null : decoded.slice(colon + 1);
  } catch {
    return null;
  }
}

export default function middleware(request: Request) {
  const password = process.env.SITE_PASSWORD;
  if (!password) {
    return locked(503, 'This site is locked: no password has been set up yet.');
  }

  const supplied = suppliedPassword(request);
  if (supplied !== null && safeEqual(supplied, password)) {
    return; // correct password: serve the page as normal
  }

  return locked(401, 'Password required.', {
    'WWW-Authenticate': `Basic realm="${REALM}", charset="UTF-8"`,
  });
}
