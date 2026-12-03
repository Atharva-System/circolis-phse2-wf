/* Access-code gate for the hosted prototype (Netlify Edge Function, runs before every request).

   - Without a valid pass, every address (pages, scripts, styles, files) redirects to /code.
   - /code shows the access page (code.html). Posting the right code sets an HttpOnly cookie and
     opens the page the visitor asked for, or the landing page.
   - The code lives only in the Netlify environment variable ACCESS_CODE, never in the files or on GitHub.
     The cookie holds a keyed hash of the code, so changing ACCESS_CODE signs everyone out.
   - If ACCESS_CODE is not set, nothing is served (fails closed). */

const COOKIE = 'circolis_pass';
const VIEW = 'circolis_view';   // readable by the page: "full" shows the internal links; the gate itself decides what is served

/* Internal pages and files: never served with the client code. Design A pages go to their Design B version. */
const INTERNAL = /^\/(notes|coverage|circolis-scope|extract|user-flow|csrd-journey|dma-review-concept)(-b)?(\.html)?\/?$|^\/(README|designsystem)\.md$|^\/assets\/(estimate-summary|circolis-reqs|howden-reqs)\.js$|^\/netlify\//i;
const B_PAGES = ['admin', 'approvals', 'audit', 'calculations', 'circolis-admin', 'collect', 'company', 'dashboard', 'datapoint', 'dma', 'evidence', 'factors', 'index', 'regulations', 'report-editor', 'report-preview', 'report', 'review', 'scope', 'signin', 'signup', 'sources', 'workflow', 'guide'];
const DAYS = 7;

function env(name) {
  try { if (typeof Netlify !== 'undefined' && Netlify.env) return Netlify.env.get(name); } catch (e) {}
  try { if (typeof Deno !== 'undefined') return Deno.env.get(name); } catch (e) {}
  try { if (typeof process !== 'undefined') return process.env[name]; } catch (e) {}
  return undefined;
}

async function passFor(code) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(code), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode('circolis-prototype-pass-v1'));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function same(a, b) {
  a = String(a || ''); b = String(b || '');
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

function cookieOf(req, name) {
  const m = (req.headers.get('cookie') || '').split(/;\s*/).find((c) => c.indexOf(name + '=') === 0);
  return m ? decodeURIComponent(m.slice(name.length + 1)) : '';
}

/* Only same-site paths, never "//host" or "/\host" */
function safeNext(n) { return typeof n === 'string' && /^\/(?![\/\\])/.test(n) && !/^\/code(\.html)?(\?|$)/.test(n) ? n : '/'; }

function go(to, extra) {
  const h = new Headers({ Location: to, 'Cache-Control': 'no-store' });
  if (extra) h.append('Set-Cookie', extra);
  return new Response(null, { status: 303, headers: h });
}

export default async function gate(req, context) {
  const url = new URL(req.url);
  const path = url.pathname;
  const isCode = path === '/code' || path === '/code.html' || path === '/code/';
  const secret = env('ACCESS_CODE');
  const innerRaw = env('INTERNAL_ACCESS_CODE');
  const inner = innerRaw && innerRaw.trim() !== String(secret || '').trim() ? innerRaw : '';   // the same value as ACCESS_CODE would open the internal pages to every client: ignore it

  if (!secret) {
    return new Response('This prototype is not open yet: the access code is not configured.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
  }

  if (isCode) {
    if (req.method === 'POST') {
      const form = await req.formData().catch(() => null);
      const code = form ? String(form.get('code') || '').trim() : '';
      const next = safeNext(form ? String(form.get('next') || '') : '');
      if (code && inner && same(code, inner)) {
        const pass = await passFor(inner);
        const r = go(next, `${COOKIE}=${pass}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`);
        r.headers.append('Set-Cookie', `${VIEW}=full; Path=/; Max-Age=${DAYS * 86400}; Secure; SameSite=Lax`);
        return r;
      }
      if (code && same(code, secret)) {
        const pass = await passFor(secret);
        const r = go(next, `${COOKIE}=${pass}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`);
        r.headers.append('Set-Cookie', `${VIEW}=; Path=/; Max-Age=0; Secure; SameSite=Lax`);
        return r;
      }
      await new Promise((r) => setTimeout(r, 700)); // slow down guessing
      return go('/code?e=1' + (next !== '/' ? '&next=' + encodeURIComponent(next) : ''));
    }
    if (url.searchParams.has('out')) return go('/code', `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`);
    return context.next(); // the access page itself (code.html, self-contained)
  }

  const have = cookieOf(req, COOKIE);
  const full = !!inner && same(have, await passFor(inner));
  const ok = full || same(have, await passFor(secret));
  if (!ok) {
    const next = path === '/' ? '' : '?next=' + encodeURIComponent(path + url.search);
    return go('/code' + next);
  }
  if (path === '/' || path === '/index-b') return new URL('/index-b.html', req.url); // the landing page is the front door
  if (!full) {
    if (INTERNAL.test(path)) return path.indexOf('/assets/') === 0 ? new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } }) : go('/index-b.html');
    const a = /^\/([a-z-]+?)(\.html)?$/.exec(path);   // a Design A page: open its Design B version
    if (a && B_PAGES.indexOf(a[1]) >= 0) return go('/' + a[1] + '-b.html' + url.search);
  }
  return context.next();
}
