// Password gate for the whole site, run by Vercel Routing Middleware on every
// request (pages, images, files). Visitors without access get the studio's own
// sign-in page. The password must match the SITE_PASSWORD environment variable
// set in the Vercel project settings; it never lives in this repository. If
// SITE_PASSWORD is not set, the site stays locked.
//
// A correct password sets a signed cookie that lasts 30 days. The signature is
// keyed with the password, so changing SITE_PASSWORD signs everyone out.

declare const process: { env: Record<string, string | undefined> };

const COOKIE = 'studio_access';
const MAX_AGE = 60 * 60 * 24 * 30; // seconds

function signInPage(status: number, message = '') {
  const locked = status === 503;
  const body = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Aroosha Design Studio</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@500;700&family=Red+Hat+Text:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{--ink:#123c40;--mute:#4c6a6d;--line:#7f9a9c;--coral:#ef6262;--teal:#5bbfc7;--error:#b3302f}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100svh;display:flex;flex-direction:column;background:#fff;color:var(--ink);
  font:400 16px/1.5 "Red Hat Text",system-ui,sans-serif;color-scheme:light;overflow-x:hidden;position:relative}
main{position:relative;z-index:1;width:100%;max-width:408px;padding:48px 24px 40px}
h1{margin:0 0 12px;max-width:7em;font:700 40px/1.05 "Red Hat Display",system-ui,sans-serif;letter-spacing:-.025em}
p{margin:0}
.intro{color:var(--mute);margin-bottom:32px}
label{display:block;font-weight:500;margin-bottom:6px}
input{display:block;width:100%;height:48px;padding:0 14px;font:inherit;color:inherit;background:#fff;border:1.5px solid var(--line);border-radius:6px}
input[aria-invalid=true]{border-color:var(--error)}
.error{color:var(--error);margin-top:8px}
button{margin-top:16px;height:48px;padding:0 24px;font:inherit;font-weight:500;color:#fff;background:var(--ink);border:0;border-radius:6px;cursor:pointer}
button:hover{background:#1c5a60}
:focus-visible{outline:3px solid var(--teal);outline-offset:2px}
/* The mark is cut flat on its right and bottom sides, so it sits in that corner of the window. */
.mark{display:block;width:100%;height:auto;margin-top:auto}
@media(min-width:760px) and (orientation:landscape){
  main{padding:clamp(32px,9vh,96px) 0 32px;margin-left:clamp(32px,6vw,96px);width:340px}
  h1{font-size:52px}
  .mark{position:absolute;right:0;bottom:0;margin:0;width:min(calc(100vw - 400px),108vh)}
}
</style>
</head>
<body>
<main>
<h1>Aroosha Design Studio</h1>
${
  locked
    ? '<p class="intro">This site is locked because no password has been set up yet.</p>'
    : `<p class="intro">This site is private. Enter the password you were given to see it.</p>
<form method="post">
<label for="password">Password</label>
<input id="password" name="password" type="password" autocomplete="current-password" required autofocus${
        message ? ' aria-invalid="true" aria-describedby="error"' : ''
      }>
${message ? `<p class="error" id="error" role="alert">${message}</p>` : ''}
<button type="submit">Open site</button>
</form>`
}
</main>
<svg class="mark" viewBox="0.4 0.7 87.8 66.1" aria-hidden="true">
<g fill="#5bbfc7"><path d="M81.1,3.8c-.3,0-.6,0-.8,0l-6.8,11c-.5-2.8-1.3-5.3-2.5-7.3-1.3.8-2.7,1.7-4.1,2.8,0,.9.2,1.8.2,2.8,0,11.4-7.5,26.6-22.3,42.7-3.1,3.3-6,6.8-8.8,9,0,.7.2,1.4.4,2,5.1-3.8,10.2-9.7,15.3-16.1l.6.6q-5.8,8.4-5.8,14.1c0,.5,0,.9,0,1.4h9c2.1-7.1,12.4-26.7,33.2-55.4v-2.4C87.3,5.6,84.6,3.8,81.1,3.8"/><path d="M13.3,61c0-8.2,4.2-21.3,13.3-33.9C38.6,10.3,52.3,2.2,58.5,2.2s5.6,1.4,7,4c1.2-.5,2.4-1,3.5-1.4-2.6-2.7-6.1-4.1-10.3-4.1-10.3,0-25.3,6.9-38.2,20.2C7.3,34.6.4,50.2.4,59.2s.5,5.4,1.3,7.6h12.7C13.7,65.3,13.3,63.3,13.3,61"/></g>
<g fill="#ef6262"><path d="M83.9,2.5c-.8-.1-1.7-.2-2.6-.2-3.6,0-7.8.9-12.3,2.5-1.1.5-2.3.9-3.5,1.5-7.3,3.3-15.2,8.7-22.4,16.2-13.3,13.7-20.1,29.3-20.1,38.3s.2,4.2.7,6h12.7c-.1-.3-.2-.5-.2-.8-.2-.6-.3-1.3-.3-2,0-.5,0-.9,0-1.4,0-8.2,4.2-21.3,13.2-33.9,5.9-8.2,12.2-14.3,17.8-18.4,1.4-1.1,2.8-2,4.1-2.8,3.7-2.2,6.9-3.4,9.3-3.6.2,0,.5-.1.8-.1,3.5,0,6.2,1.8,7.6,5.2v-4.9C87.2,3.3,85.7,2.8,83.9,2.5"/><path d="M66.1,57.4c-3.7,3.9-7.2,7-10.5,9.4h3c4.7-3.7,9.7-8.5,14.4-14.5l.6.6q-5.7,8.2-5.8,13.9h9.5c.1-.2.2-.5.3-.7.4-1.1.9-2.3,1.6-3.7,1.8-4,5.7-11.1,9.4-17.3v-24.8C86.1,30.5,77.8,44.7,66.1,57.4"/></g>
</svg>
</body>
</html>`;
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
      'X-Frame-Options': 'SAMEORIGIN',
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

async function sign(expires: string, password: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(`${COOKIE}.${expires}`));
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hasAccess(request: Request, password: string): Promise<boolean> {
  const header = request.headers.get('cookie') ?? '';
  for (const part of header.split(';')) {
    const [name, value = ''] = part.trim().split('=');
    if (name !== COOKIE) continue;
    const [expires, mac = ''] = value.split('.');
    if (!/^\d+$/.test(expires) || Number(expires) * 1000 < Date.now()) continue;
    if (safeEqual(mac, await sign(expires, password))) return true;
  }
  return false;
}

async function submittedPassword(request: Request): Promise<string> {
  try {
    const value = (await request.formData()).get('password');
    return typeof value === 'string' ? value : '';
  } catch {
    return '';
  }
}

export default async function middleware(request: Request) {
  const password = process.env.SITE_PASSWORD;
  if (!password) return signInPage(503);

  if (await hasAccess(request, password)) return; // serve the page as normal

  if (request.method !== 'POST') return signInPage(401);

  if (!safeEqual(await submittedPassword(request), password)) {
    return signInPage(401, 'That password didn’t match. Check it and try again.');
  }

  const expires = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  const url = new URL(request.url);
  return new Response(null, {
    status: 303,
    headers: {
      // One leading slash only, so the redirect can never leave this site.
      Location: url.pathname.replace(/^\/+/, '/') + url.search,
      'Set-Cookie': `${COOKIE}=${expires}.${await sign(expires, password)}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
      'Cache-Control': 'no-store',
    },
  });
}
