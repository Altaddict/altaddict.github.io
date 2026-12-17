/* Hilfsfunktionen: sicheres HTML, API, Formate, Meldungen. */
class Raw { constructor(s) { this.s = s; } }
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const out = (v) => (v === null || v === undefined || typeof v === 'boolean' ? '' : v instanceof Raw ? v.s : Array.isArray(v) ? v.map(out).join('') : String(v).replace(/[&<>"']/g, (c) => ESC[c]));
/** Jeder eingesetzte Wert wird maskiert, außer er kommt selbst aus html``. */
export const html = (s, ...v) => new Raw(s.reduce((a, part, i) => a + part + (i < v.length ? out(v[i]) : ''), ''));
export const put = (el, content) => { el.innerHTML = out(content); return el; };
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const state = { user: null, config: null };

/** Datei-Version (GitHub Pages): kein Server, nur fertige JSON-Dateien. */
export const isStatic = !!document.querySelector('meta[name=nur-dateien]');

async function staticApi(path) {
  if (path === '/auth/me') return { user: null };
  const res = /^\/(config|mods(\/[a-z0-9-]+)?)$/.test(path) ? await fetch(`/data${path}.json`).catch(() => null) : { status: 404 };
  if (!res) throw new Error('Keine Verbindung.');
  if (!res.ok) throw Object.assign(new Error('Nicht gefunden.'), { status: 404 });
  return res.json();
}

export async function api(path, { method = 'GET', body, raw, headers = {} } = {}) {
  if (isStatic) return staticApi(path);
  let res;
  try {
    res = await fetch('/api' + path, {
      method,
      headers: { 'X-Requested-With': 'fetch', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers },
      body: raw || (body === undefined ? undefined : JSON.stringify(body)),
    });
  } catch {
    throw new Error('Keine Verbindung zum Server.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(data?.error || `Fehler ${res.status}`), { status: res.status });
  return data;
}

export const go = (url, replace = false) => document.dispatchEvent(new CustomEvent('go', { detail: { url, replace } }));
export const euro = (c) => (c / 100).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
export const price = (c) => (c > 0 ? euro(c) : 'Gratis');
export const size = (b) => (b < 1048576 ? `${Math.round(b / 1024)} KB` : `${(b / 1048576).toLocaleString('de-DE', { maximumFractionDigits: 1 })} MB`);
const parse = (s) => new Date(`${s.replace(' ', 'T')}Z`);
export const day = (s) => parse(s).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
export const moment = (s) => parse(s).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const cap = (m) => html`<span class="cap" aria-hidden="true">${(m.name || '?')[0]}</span>`;
export const pic = (src, extra = '') => html`<div class="pic">${src ? html`<img src="${src}" alt="" loading="lazy" />` : html`<img class="mark" src="/img/icon.svg" alt="" />`}${extra}</div>`;

const TAG = { paid: 'good', payment_review: 'beta', pending_payment: 'beta', cancelled: '', refunded: 'bad', open: 'beta', answered: 'good', closed: '' };
export const TICKET = { open: 'Offen', answered: 'Beantwortet', closed: 'Geschlossen' };
export const tag = (status, label) => html`<span class="tag ${TAG[status] || ''}">${label}</span>`;

export function toast(text, bad = false) {
  const el = document.createElement('div');
  el.className = `toast${bad ? ' bad' : ''}`;
  el.textContent = text;
  $('#toasts').append(el);
  setTimeout(() => el.remove(), bad ? 7000 : 3500);
}

/** Formular → API. Zeigt Fehler im [data-err]-Feld und sperrt den Knopf solange. */
export function onSubmit(form, fn) {
  const err = $('[data-err]', form);
  form.addEventListener('input', () => { if (err) err.textContent = ''; });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.submitter || $('[type=submit]', form);
    if (btn) btn.disabled = true;
    try {
      await fn(values(form));
    } catch (ex) {
      if (err) { err.textContent = ex.message; err.scrollIntoView({ block: 'nearest' }); } else toast(ex.message, true);
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}
export function values(form) {
  const o = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.type === 'checkbox') o[el.name] = el.checked;
    else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; } else o[el.name] = el.value;
  }
  return o;
}
/** Klick → async Aktion, Fehler als Meldung. */
export function onClick(sel, fn, root = document) {
  $$(sel, root).forEach((b) => b.addEventListener('click', async () => {
    b.disabled = true;
    try { await fn(b); } catch (e) { toast(e.message, true); } finally { b.disabled = false; }
  }));
}
export const bindCopy = (root) => onClick('[data-copy]', async (b) => {
  await navigator.clipboard.writeText(b.dataset.copy);
  toast('Kopiert');
}, root);
export const copyRow = (value) => html`<div class="copy"><b class="num">${value}</b><button class="btn slim" type="button" data-copy="${value}">Kopieren</button></div>`;

/** Rückfrage. Liefert false oder den Text (bzw. true ohne Textfeld). */
export function ask({ title, text, button, input }) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    put(d, html`<form method="dialog" class="stack"><h2>${title}</h2><p>${text}</p>
      ${input ? html`<label class="field"><span>${input}</span><input name="v" maxlength="300" /></label>` : ''}
      <div class="row"><button class="btn main" value="ok">${button}</button><button class="btn" value="" formnovalidate>Zurück</button></div></form>`);
    d.addEventListener('close', () => { resolve(d.returnValue === 'ok' ? (input ? $('input', d).value.trim() : true) : false); d.remove(); });
    document.body.append(d);
    d.showModal();
  });
}
