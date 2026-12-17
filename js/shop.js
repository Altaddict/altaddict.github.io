/* Startseite, Mod-Seite, Kauf. */
import { html, put, $, $$, state, api, go, euro, price, size, day, cap, pic, onSubmit } from './lib.js';


const buyLabel = (m) => (!m.file ? 'Bald da' : m.price_cents > 0 ? 'Kaufen' : 'Laden');
const card = (m) => html`<a class="card" href="/mod/${m.slug}">${pic(m.image, m.beta ? html`<span class="tag beta">Beta</span>` : '')}
  <div class="body"><h3>${m.name}</h3><p>${m.tagline}</p><div class="foot"><strong>${price(m.price_cents)}</strong><span class="btn main slim">${buyLabel(m)}</span></div></div></a>`;

export async function home({ show }) {
  const { mods } = await api('/mods');
  const top = mods.find((m) => m.image);
  const cats = [...new Set(mods.map((m) => m.category).filter(Boolean))];
  const root = show('', html`
    ${top ? html`<a class="hero" href="/mod/${top.slug}"><div class="stack"><h1>${top.name}</h1><p>${top.tagline}</p>
      <div class="row"><span class="price">${price(top.price_cents)}</span><span class="btn main">Ansehen</span></div></div>${pic(top.image)}</a>` : ''}
    ${mods.length ? html`<div class="tools"><div class="chips" role="group" aria-label="Kategorie">${['Alle', ...cats].map((c, i) => html`<button class="chip" type="button" data-cat="${i ? c : ''}" aria-pressed="${i ? 'false' : 'true'}">${c}</button>`)}</div>
      <input type="search" placeholder="Suchen" aria-label="Suchen" /><select aria-label="Sortieren"><option value="">Empfohlen</option><option value="up">Preis aufsteigend</option><option value="down">Preis absteigend</option></select></div>
      <div class="grid" data-grid></div>` : html`<h1>Hier gibt es bald etwas</h1>`}`);
  if (!root || !mods.length) return;
  let cat = '';
  const draw = () => {
    const text = $('input[type=search]', root).value.trim().toLowerCase();
    const sort = $('select', root).value;
    const list = mods.filter((m) => (!cat || m.category === cat) && `${m.name} ${m.tagline} ${m.category}`.toLowerCase().includes(text));
    if (sort) list.sort((a, b) => (sort === 'up' ? 1 : -1) * (a.price_cents - b.price_cents));
    put($('[data-grid]', root), list.length ? list.map(card) : html`<p>Dazu gibt es nichts. Probier einen anderen Suchbegriff.</p>`);
  };
  $$('[data-cat]', root).forEach((b) => b.addEventListener('click', () => {
    cat = b.dataset.cat;
    $$('[data-cat]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    draw();
  }));
  $('input[type=search]', root).addEventListener('input', draw);
  $('select', root).addEventListener('change', draw);
  draw();
}

export async function mod({ show, params }) {
  const { mod: m } = await api(`/mods/${encodeURIComponent(params.slug)}`);
  const [latest, ...older] = m.files;
  const dl = (f, label, cls = '') => html`<a class="btn ${cls}" href="${f.url || `/api/download/${f.id}`}" download>${label}</a>`;
  const action = !latest
    ? html`<p>Für diese Mod gibt es noch keine Datei.</p>`
    : m.can_download
      ? html`${dl(latest, 'Herunterladen', 'main wide')}<p class="small soft">${latest.filename}, ${size(latest.size)}. <a href="/hilfe">So baust du sie ein</a></p>`
      : html`<a class="btn main wide" href="/kaufen/${m.slug}">Kaufen</a><p class="small soft">Einmal zahlen. Updates dieser Mod sind dabei.</p>`;

  const root = show(m.name, html`
    <div class="page">
      <div class="stack" style="--gap:36px">
        <div class="gallery stack" style="--gap:12px">${m.images.length ? html`<a class="pic" data-big href="${m.images[0].url}" target="_blank" aria-label="Screenshot groß öffnen"><img src="${m.images[0].url}" alt="${m.images[0].caption || m.name}" /></a>` : pic(null)}
          ${m.images.length > 1 ? html`<div class="strip">${m.images.map((i, n) => html`<button type="button" data-shot="${i.url}" aria-pressed="${n ? 'false' : 'true'}" aria-label="Screenshot ${n + 1}"><img src="${i.url}" alt="" /></button>`)}</div>` : ''}</div>
        ${m.active ? '' : html`<p class="hint blue">Diese Mod ist im Shop versteckt.</p>`}
        ${m.description ? html`<p class="pre">${m.description}</p>` : ''}
        ${m.controls.length ? html`<section class="stack"><h2>Steuerung</h2><table class="controls"><tbody>${m.controls.map(([k, what]) => html`<tr>
          <td>${k.startsWith('/') ? html`<code>${k}</code>` : html`<span class="cap tiny">${k}</span>`}</td><td>${what}</td></tr>`)}</tbody></table></section>` : ''}
        ${m.note || m.beta ? html`<section class="stack"><h2>Vorher wissen</h2><div class="hint stack" style="--gap:8px">
          ${m.beta ? html`<p>Beta: Diese Mod ist im Spiel noch nicht gründlich getestet. Fehler bitte über die <a href="/hilfe">Hilfe</a> melden.</p>` : ''}
          ${m.note ? html`<p class="pre">${m.note}</p>` : ''}</div></section>` : ''}
        ${older.length || latest?.changelog ? html`<section class="stack"><h2>Versionen</h2><div class="files">${m.files.map((f) => html`<div class="stack" style="--gap:6px">
          <div class="row between"><h3>${f.version}</h3>${m.can_download ? dl(f, size(f.size), 'slim') : ''}</div>
          <p class="small soft">Minecraft ${f.mc_version}, ${day(f.created_at)}</p>${f.changelog ? html`<p class="pre">${f.changelog}</p>` : ''}</div>`)}</div></section>` : ''}
      </div>
      <aside class="side sticky stack">
        <div class="stack" style="--gap:8px">${m.beta ? html`<div><span class="tag beta">Beta</span></div>` : ''}<h1 style="font-size:1.7rem">${m.name}</h1><p class="soft">${m.tagline}</p></div>
        <div class="price">${m.owned ? 'Gekauft' : price(m.price_cents)}</div>${action}
        ${latest ? html`<dl class="facts"><dt>Minecraft</dt><dd>${latest.mc_version}</dd><dt>Version</dt><dd>${latest.version}</dd>${latest.license ? html`<dt>Lizenz</dt><dd><a href="/lizenzen">${latest.license}</a></dd>` : ''}<dt>Stand</dt><dd>${day(latest.created_at)}</dd>
          ${m.downloads ? html`<dt>Downloads</dt><dd>${m.downloads.toLocaleString('de-DE')}</dd>` : ''}</dl>
          <div><strong>Du brauchst außerdem</strong><ul class="small">${latest.requires.split(' | ').filter(Boolean).map((x) => html`<li>${x}</li>`)}</ul></div>
          <details class="small"><summary>Prüfsumme (SHA-256)</summary><p class="hash">${latest.sha256}</p></details>` : ''}
      </aside>
    </div>`);
  if (!root) return;
  $$('[data-shot]', root).forEach((b) => b.addEventListener('click', () => {
    $('[data-big]', root).href = b.dataset.shot;
    $('[data-big] img', root).src = b.dataset.shot;
    $$('[data-shot]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));
}

export async function checkout({ show, params }) {
  const { mod: m } = await api(`/mods/${encodeURIComponent(params.slug)}`);
  if (m.can_download && state.user.role !== 'admin') return go(`/mod/${m.slug}`, true);
  const { payments } = (state.config = await api('/config'));
  if (!show(`${m.name} kaufen`, html`
    <form class="box narrow stack" style="--gap:22px;max-width:560px">
      <div class="title">${cap(m)}<div><h1 style="font-size:1.8rem">${m.name} kaufen</h1></div></div>
      ${payments.length ? html`<fieldset class="stack" style="--gap:10px"><legend style="padding:0;font-weight:600;margin-bottom:8px">Zahlungsart</legend>
        ${payments.map((p, i) => html`<label class="choice"><input type="radio" name="payment_method" value="${p.id}" ${i ? '' : 'checked'} /><span><strong>${p.name}</strong><br />
          <span class="small soft">${p.auto ? 'Wird automatisch erkannt, danach ist der Download sofort frei.' : 'Wir prüfen die Zahlung von Hand und schalten dann frei.'}</span></span></label>`)}</fieldset>
      <label class="check"><input type="checkbox" name="accept_terms" /><span>Ich akzeptiere die <a href="/agb" target="_blank">AGB</a> und habe die <a href="/datenschutz" target="_blank">Datenschutzerklärung</a> gelesen.</span></label>
      <label class="check"><input type="checkbox" name="accept_withdrawal" /><span>Ich möchte den Download sofort nach der Zahlung bekommen. Mir ist klar, dass ich damit mein Widerrufsrecht verliere.</span></label>
      <div class="row between"><span>Gesamt</span><span class="price">${euro(m.price_cents)}</span></div>
      <p class="err" data-err></p><button class="btn main wide" type="submit">Zahlungspflichtig bestellen</button>`
      : html`<p>Im Moment ist keine Zahlungsart aktiv. Melde dich über die <a href="/hilfe">Hilfe</a>.</p>`}
    </form>`)) return undefined;
  onSubmit($('form', $('#view')), async (v) => {
    const { number } = await api('/account/orders', { method: 'POST', body: { ...v, mod: m.slug } });
    go(`/bestellung/${number}`);
  });
  return undefined;
}
