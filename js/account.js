/* Anmelden, Bibliothek, Bestellung, Konto. */
import { html, $, state, api, go, euro, size, day, moment, cap, tag, toast, onSubmit, onClick, bindCopy, copyRow, ask } from './lib.js';

const next = (q) => { const n = q.get('weiter') || ''; return /^\/(?!\/)/.test(n) ? n : null; };
const field = (name, label, attrs, hint = '') => html`<label class="field"><span>${label}</span><input name="${name}" required ${attrs} />${hint ? html`<small>${hint}</small>` : ''}</label>`;

function signIn(ctx, { title, path, fields, button, other }) {
  if (state.user) return go(next(ctx.query) || '/bibliothek', true);
  const w = next(ctx.query) ? `?weiter=${encodeURIComponent(next(ctx.query))}` : '';
  if (!ctx.show(title, html`<form class="box narrow stack" style="--gap:18px"><h1 style="font-size:2rem">${title}</h1>${fields}
    <p class="err" data-err></p><button class="btn main wide" type="submit">${button}</button><p class="small">${other(w)}</p></form>`)) return undefined;
  onSubmit($('#view form'), async (v) => {
    state.user = (await api(path, { method: 'POST', body: v })).user;
    go(next(ctx.query) || '/bibliothek', true);
  });
  return undefined;
}

export const login = async (ctx) => signIn(ctx, {
  title: 'Anmelden', path: '/auth/login', button: 'Anmelden',
  fields: html`${field('login', 'Benutzername oder E-Mail', html`autocomplete="username"`)}${field('password', 'Passwort', html`type="password" autocomplete="current-password"`)}`,
  other: (w) => html`Noch kein Konto? <a href="/registrieren${w}">Registrieren</a>`,
});
export const register = async (ctx) => signIn(ctx, {
  title: 'Registrieren', path: '/auth/register', button: 'Konto anlegen',
  fields: html`${field('username', 'Benutzername', html`autocomplete="username" minlength="3" maxlength="20"`)}${field('email', 'E-Mail', html`type="email" autocomplete="email"`)}
    ${field('password', 'Passwort', html`type="password" autocomplete="new-password" minlength="8"`, 'Mindestens 8 Zeichen.')}`,
  other: (w) => html`Schon ein Konto? <a href="/login${w}">Anmelden</a>. Für Gratis-Mods brauchst du keins.`,
});

export async function library({ show }) {
  const { mods, orders } = await api('/account/library');
  const open = orders.filter((o) => o.status !== 'paid');
  const root = show('Bibliothek', html`<div class="stack" style="--gap:40px">
    <div class="stack"><h1>Bibliothek</h1>
    ${mods.length ? mods.map((m) => html`<div class="box stack"><div class="row between"><div class="row">${cap(m)}<h2><a href="/mod/${m.slug}">${m.name}</a></h2></div>
      ${m.files[0] ? html`<a class="btn main" href="/api/download/${m.files[0].id}" download>${m.files[0].version} herunterladen</a>` : ''}</div>
      <div><p class="small soft" style="margin-bottom:6px">Dein Lizenzschlüssel, gekauft am ${day(m.created_at)}</p>${copyRow(m.license_key)}</div>
      ${m.files.length > 1 ? html`<details><summary>Ältere Versionen</summary><ul class="small" style="margin-top:10px">${m.files.slice(1).map((f) => html`<li><a href="/api/download/${f.id}" download>${f.version} für Minecraft ${f.mc_version}</a> (${size(f.size)})</li>`)}</ul></details>` : ''}</div>`)
      : html`<p>Gekaufte Mods landen hier mit Lizenzschlüssel und Download. Gratis-Mods lädst du direkt auf ihrer Seite.</p><a class="btn main" href="/">Mods ansehen</a>`}</div>
    ${open.length ? html`<section class="stack"><h2>Andere Bestellungen</h2><div class="lines">${open.map((o) => html`<a href="/bestellung/${o.number}"><span><strong>${o.mod_name}</strong><br /><span class="small soft">${o.number}, ${day(o.created_at)}</span></span>
      <span class="row">${tag(o.status, o.status_label)}<span class="num">${euro(o.total_cents)}</span></span></a>`)}</div></section>` : ''}</div>`);
  if (root) bindCopy(root);
}

function payBox(o) {
  const c = o.crypto;
  const ref = (label, text) => html`<form class="stack" data-ref style="--gap:12px"><label class="field"><span>${label}</span><input name="reference" maxlength="120" required autocomplete="off" /></label>
    <p class="err" data-err></p><button class="btn ${c ? '' : 'main'}" type="submit">${text}</button></form>`;
  if (!c) {
    return html`<section class="box stack" style="--gap:20px"><h2>Mit PayPal bezahlen</h2>
      <div><p style="margin-bottom:6px">Sende <strong>${euro(o.total_cents)}</strong> an</p>${copyRow(o.paypal)}</div>
      <div><p style="margin-bottom:6px">Schreib in die Nachricht</p>${copyRow(o.number)}</div>
      ${ref('Transaktionscode aus PayPal', 'Zahlung melden')}
      <p class="small soft">Den Code findest du in PayPal in den Details der Zahlung. Wir vergleichen ihn mit unserem Konto und schalten dann den Download frei.</p></section>`;
  }
  return html`<section class="box stack" style="--gap:20px"><h2>Mit ${c.coin} bezahlen</h2>
    ${c.quote_expired ? html`<div class="hint stack" style="--gap:10px"><p>Der Kurs für diesen Betrag ist abgelaufen. Hol dir einen neuen Betrag, aber nur, wenn du noch nichts geschickt hast.</p><button class="btn" type="button" data-requote>Neuer Betrag</button></div>` : ''}
    <div><p style="margin-bottom:6px">Sende genau (${c.ticker})</p>${copyRow(c.amount)}</div>
    <div><p style="margin-bottom:6px">an diese ${c.coin}-Adresse</p>${copyRow(c.address)}</div>
    <p>Am exakten Betrag erkennen wir deine Zahlung. Zahl am besten aus einer eigenen Wallet, denn Börsen ziehen oft Gebühren vom Betrag ab.${c.quote_expired ? '' : html` Er gilt bis ${moment(c.quote_expires_at)} Uhr.`}</p>
    <p class="hint blue"><strong>Wir warten auf deine Zahlung.</strong> Die Seite aktualisiert sich von selbst, du musst nichts weiter eintragen.</p>
    <details><summary>Vor über 15 Minuten bezahlt und nichts passiert?</summary><div style="margin-top:14px">${ref('Transaktionsnummer (TXID) aus deiner Wallet', 'Prüfen')}</div></details></section>`;
}

export async function order(ctx) {
  const url = `/account/orders/${encodeURIComponent(ctx.params.number)}`;
  let { order: o } = await api(url);
  const post = async (path, body) => { o = (await api(url + path, { method: 'POST', body })).order; draw(); };

  function draw() {
    const status = {
      pending_payment: () => payBox(o),
      payment_review: () => html`<p class="hint blue">${o.crypto ? o.crypto.note || 'Wir suchen deine Zahlung auf der Blockchain.' : 'Danke! Wir schauen im PayPal-Konto nach und schalten den Download dann frei.'}</p>`,
      paid: () => html`<section class="box stack"><h2>Bezahlt, viel Spaß!</h2>${o.license_key ? html`<div><p class="small soft" style="margin-bottom:6px">Dein Lizenzschlüssel</p>${copyRow(o.license_key)}</div>` : ''}<a class="btn main" href="/bibliothek">Zum Download</a></section>`,
      cancelled: () => html`<p class="hint">Diese Bestellung ist storniert.${o.mod.slug ? html` <a href="/mod/${o.mod.slug}">Zur Mod</a>` : ''}</p>`,
      refunded: () => html`<p class="hint">Der Betrag wurde erstattet, die Lizenz gilt nicht mehr.</p>`,
    }[o.status]();
    const root = ctx.show(`Bestellung ${o.number}`, html`<div class="page"><div class="stack" style="--gap:24px">
      <div class="title">${cap(o.mod)}<div><h1 style="font-size:2rem">${o.mod.name}</h1><div class="row" style="margin-top:6px"><span class="soft">${o.number}</span>${tag(o.status, o.status_label)}</div></div></div>${status}</div>
      <aside class="side stack"><h3>Verlauf</h3>${o.events.map((e) => html`<div class="small"><p>${e.message}</p><p class="soft">${moment(e.created_at)} Uhr</p></div>`)}
      ${o.status === 'pending_payment' ? html`<p class="small soft">Ohne Zahlung wird die Bestellung am ${moment(o.expires_at)} Uhr storniert.</p><button class="btn slim warn" type="button" data-cancel>Bestellung stornieren</button>` : ''}
      <p class="small"><a href="/hilfe?betreff=${encodeURIComponent(`Bestellung ${o.number}`)}">Problem melden</a></p></aside></div>`);
    if (!root) return;
    bindCopy(root);
    const f = $('[data-ref]', root);
    if (f) onSubmit(f, (v) => post('/reference', v));
    onClick('[data-requote]', () => post('/requote'), root);
    onClick('[data-cancel]', async () => { if (await ask({ title: 'Bestellung stornieren?', text: 'Mach das nur, wenn du noch nicht bezahlt hast.', button: 'Stornieren' })) await post('/cancel'); }, root);
  }
  draw();

  const timer = setInterval(async () => {
    if (!ctx.alive() || !['pending_payment', 'payment_review'].includes(o.status)) return clearInterval(timer);
    if (document.hidden || $('#view input')?.value) return undefined;
    const fresh = await api(url).catch(() => null);
    if (!fresh || !ctx.alive() || JSON.stringify(fresh.order) === JSON.stringify(o)) return undefined;
    const paid = fresh.order.status === 'paid' && o.status !== 'paid';
    const wasOpen = $('#view details')?.open;
    o = fresh.order;
    draw();
    if (wasOpen && $('#view details')) $('#view details').open = true;
    if (paid) toast('Zahlung bestätigt, dein Download ist frei.');
    return undefined;
  }, 10000);
}

export async function settings({ show }) {
  const u = state.user;
  const root = show('Konto', html`<div class="narrow stack" style="--gap:24px"><div class="row between"><div><h1 style="font-size:2rem">${u.username}</h1><p class="soft">${u.email}</p></div><button class="btn" type="button" data-out>Abmelden</button></div>
    <form class="box stack"><h2>Passwort ändern</h2>${field('current', 'Aktuelles Passwort', html`type="password" autocomplete="current-password"`)}
    ${field('next', 'Neues Passwort', html`type="password" autocomplete="new-password" minlength="8"`, 'Mindestens 8 Zeichen. Andere Geräte werden dabei abgemeldet.')}
    <p class="err" data-err></p><button class="btn main" type="submit">Passwort ändern</button></form></div>`);
  if (!root) return;
  onClick('[data-out]', async () => { await api('/auth/logout', { method: 'POST' }); state.user = null; go('/'); }, root);
  const f = $('form', root);
  onSubmit(f, async (v) => { await api('/auth/password', { method: 'POST', body: v }); f.reset(); toast('Passwort geändert'); });
}
