/* Navigation, Kopf- und Fußzeile. */
import { html, put, $, state, api, go, toast, isStatic } from './lib.js';
import * as shop from './shop.js';
import * as account from './account.js';
import * as info from './info.js';
import { chatButton } from './chat.js';
import * as client from './client.js';
import * as admin from './admin.js';

const ROUTES = [
  ['/', shop.home],
  ['/mod/:slug', shop.mod],
  ['/kaufen/:slug', shop.checkout, 'customer'],
  ['/client', client.page],
  ['/login', account.login],
  ['/registrieren', account.register],
  ['/bibliothek', account.library, 'customer'],
  ['/bestellung/:number', account.order, 'customer'],
  ['/konto', account.settings, 'customer'],
  ['/hilfe', info.help],
  ['/hilfe/:id', info.ticket, 'customer'],
  ['/agb', info.terms],
  ['/datenschutz', info.privacy],
  ['/impressum', info.imprint],
  ['/lizenzen', info.licenses],
  ['/admin', admin.overview, 'admin'],
  ['/admin/mods', admin.mods, 'admin'],
  ['/admin/mods/:id', admin.mod, 'admin'],
  ['/admin/bestellungen', admin.orders, 'admin'],
  ['/admin/bestellungen/:id', admin.order, 'admin'],
  ['/admin/hilfe', admin.tickets, 'admin'],
  ['/admin/hilfe/:id', admin.ticket, 'admin'],
  ['/admin/nutzer', admin.users, 'admin'],
  ['/admin/einstellungen', admin.settings, 'admin'],
].map(([path, page, role]) => ({ page, role, re: new RegExp(`^${path.replace(/:(\w+)/g, '(?<$1>[^/]+)')}/?$`) }));

function chrome() {
  const u = state.user;
  const s = state.config.store;
  const here = location.pathname;
  const link = (href, label, on = here === href || here.startsWith(`${href}/`)) => html`<a href="${href}" ${on ? html`aria-current="page"` : ''}>${label}</a>`;
  put($('#top'), html`<div class="bar"><a class="brand" href="/"><img src="/img/icon.svg" alt="" /><span>${/^alt/i.test(s.name) ? html`${s.name.slice(0, 3)}<b>${s.name.slice(3)}</b>` : s.name}</span></a><nav aria-label="Hauptmenü">
    ${link('/', 'Shop', here === '/' || here.startsWith('/mod/'))}${link('/client', 'Eigener Client')}${link('/hilfe', 'Hilfe')}
    ${u ? html`${link('/bibliothek', 'Bibliothek')}${link('/konto', 'Konto')}` : isStatic ? '' : link('/login', 'Anmelden')}
    ${u?.role === 'admin' ? link('/admin', 'Admin') : ''}</nav></div>`);
  put($('#foot'), html`<div><span>Kein offizielles Minecraft-Produkt. Nicht von Mojang oder Microsoft genehmigt oder mit ihnen verbunden.</span>
    <nav aria-label="Rechtliches">${isStatic ? '' : html`<a href="/agb">AGB</a>`}<a href="/datenschutz">Datenschutz</a><a href="/impressum">Impressum</a><a href="/lizenzen">Lizenzen</a>
    ${s.discord_url ? html`<a href="${s.discord_url}" target="_blank" rel="noopener noreferrer">Discord</a>` : ''}</nav></div>`);
}

document.addEventListener('user', chatButton);

let token = 0;
async function render() {
  const mine = ++token;
  const view = $('#view');
  document.dispatchEvent(new Event('leave'));
  chrome();
  const hit = (isStatic ? ROUTES.filter((r) => [shop.home, shop.mod, client.page, info.help, info.privacy, info.imprint, info.licenses].includes(r.page)) : ROUTES).map((r) => ({ ...r, m: r.re.exec(location.pathname) })).find((r) => r.m);
  const show = (title, content) => {
    if (mine !== token) return null;
    document.title = title ? `${title} – ${state.config.store.name}` : state.config.store.name;
    return put(view, content);
  };
  if (hit?.role && !state.user) return go(`/login?weiter=${encodeURIComponent(location.pathname)}`, true);
  if (!hit || (hit.role === 'admin' && state.user.role !== 'admin')) return show('Nicht gefunden', info.missing());
  try {
    const params = Object.fromEntries(Object.entries(hit.m.groups || {}).map(([k, v]) => [k, decodeURIComponent(v)]));
    await hit.page({ show, params, query: new URLSearchParams(location.search), alive: () => mine === token, reload: () => mine === token && render() });
  } catch (e) {
    if (mine !== token) return undefined;
    if (e.status === 401) { state.user = null; return go(`/login?weiter=${encodeURIComponent(location.pathname)}`, true); }
    if (e.status === 404) return show('Nicht gefunden', info.missing());
    console.error(e);
    show('Fehler', html`<div class="stack"><h1>Das hat nicht geklappt</h1><p>${e.message}</p><button class="btn main" id="again">Nochmal versuchen</button></div>`);
    $('#again')?.addEventListener('click', render);
  }
  return undefined;
}

document.addEventListener('go', (e) => {
  history[e.detail.replace ? 'replaceState' : 'pushState'](null, '', e.detail.url);
  scrollTo(0, 0);
  render().then(() => $('#view').focus({ preventScroll: true }));
});
addEventListener('popstate', render);
document.addEventListener('user', chrome);
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a || a.target || a.hasAttribute('download') || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const url = new URL(a.href);
  if (url.origin !== location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/uploads/') || (url.hash && url.pathname === location.pathname)) return;
  e.preventDefault();
  go(url.pathname + url.search);
});

Promise.all([api('/config'), api('/auth/me')])
  .then(([config, me]) => { state.config = config; state.user = me.user; chatButton(); return render(); })
  .catch((e) => { put($('#view'), html`<h1>Der Shop ist gerade nicht erreichbar</h1><p>${e.message} Lade die Seite gleich nochmal.</p>`); toast(e.message, true); });
