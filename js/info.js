/* Hilfe, Anfragen und Rechtstexte. AGB und Datenschutz sind Vorlagen: vor dem Veröffentlichen prüfen. */
import { hasChat, openChat } from './chat.js';
import { html, $, state, api, go, moment, tag, TICKET, toast, onSubmit, isStatic } from './lib.js';

export const missing = () => html`<div class="stack"><h1>Diese Seite gibt es nicht</h1><p>Vielleicht wurde die Mod entfernt oder der Link ist falsch.</p><a class="btn main" href="/">Alle Mods ansehen</a></div>`;

export const thread = (t, mineIsStaff) => html`<div class="stack" style="--gap:10px">${t.messages.map((m) => html`<div class="msg ${m.is_staff ? 'staff' : ''}">
  <p class="small soft">${m.is_staff ? (mineIsStaff ? 'Du' : state.config.store.name) : mineIsStaff ? t.username : 'Du'}, ${moment(m.created_at)} Uhr</p><p class="pre break">${m.body}</p></div>`)}</div>`;

export async function help({ show, query }) {
  const s = state.config.store;
  const tickets = state.user ? (await api('/account/tickets')).tickets : [];
  const root = show('Hilfe', html`<div class="page"><div class="stack" style="--gap:44px"><h1>Hilfe</h1>
    <section class="stack"><h2>Eine Mod einbauen</h2><ol>
      <li>Installiere <a href="https://fabricmc.net/use/installer/" target="_blank" rel="noopener noreferrer">Fabric</a> für die Minecraft-Version, die auf der Mod-Seite steht.</li>
      <li>Lade die <a href="https://modrinth.com/mod/fabric-api" target="_blank" rel="noopener noreferrer">Fabric API</a> für dieselbe Version herunter.</li>
      <li>Drück <span class="cap tiny">Win</span> + <span class="cap tiny">R</span>, gib <code>%appdata%\\.minecraft\\mods</code> ein und öffne den Ordner. Falls es ihn nicht gibt, leg ihn an.</li>
      <li>Leg die Mod und die Fabric API als <code>.jar</code> in den Ordner. Nicht entpacken.</li>
      <li>Starte Minecraft mit dem Fabric-Profil.</li></ol>
      <p>In der Modrinth App geht es kürzer: Profil öffnen und die Jar unter „Content“ hineinziehen.</p></section>
    <section class="stack"><h2>Die Taste macht nichts</h2><p>Oft benutzt eine andere Mod dieselbe Taste. Du kannst sie in Minecraft unter Optionen, Steuerung, Tastenbelegung ändern. Doppelt belegte Tasten sind dort rot.</p></section>
    <section class="stack"><h2>Minecraft startet nicht mehr</h2><p>Meistens passt die Minecraft-Version nicht zur Mod, oder die Fabric API fehlt. Nimm die Mod wieder aus dem Ordner. Startet das Spiel dann, schreib uns und häng den Text aus <code>logs\\latest.log</code> an.</p></section></div>
    <aside class="side stack"><h2>Schreib uns</h2>
    ${state.user ? html`<form class="stack"><label class="field"><span>Betreff</span><input name="subject" required minlength="3" maxlength="120" value="${query.get('betreff') || ''}" /></label>
      <label class="field"><span>Nachricht</span><textarea name="message" rows="5" required minlength="5" maxlength="4000"></textarea></label><p class="err" data-err></p><button class="btn main wide" type="submit">Absenden</button></form>
      ${tickets.length ? html`<h3>Deine Anfragen</h3><div class="lines">${tickets.map((t) => html`<a href="/hilfe/${t.id}"><strong class="break">${t.subject}</strong>${tag(t.status, TICKET[t.status])}</a>`)}</div>` : ''}`
      : isStatic ? html`${hasChat() ? html`<button class="btn main wide" type="button" data-chat>Live-Chat öffnen</button>` : ''}${s.discord_url ? html`<a class="btn main wide" href="${s.discord_url}" target="_blank" rel="noopener noreferrer">Auf Discord schreiben</a>` : ''}${s.contact_email ? html`<a class="btn wide" href="mailto:${s.contact_email}">E-Mail schreiben</a>` : ''}${hasChat() || s.discord_url || s.contact_email ? '' : html`<p>Hier steht bald ein Kontakt.</p>`}`
      : html`<p>Melde dich an, damit wir dir hier antworten können.</p><a class="btn main wide" href="/login?weiter=/hilfe">Anmelden</a>`}
    ${s.contact_email && !isStatic ? html`<p class="small">Oder per E-Mail: <a href="mailto:${s.contact_email}" class="break">${s.contact_email}</a></p>` : ''}</aside></div>`);
  root?.querySelector('[data-chat]')?.addEventListener('click', openChat);
  const f = root && $('form', root);
  if (f) onSubmit(f, async (v) => { const { id } = await api('/account/tickets', { method: 'POST', body: v }); go(`/hilfe/${id}`); });
}

export async function ticket({ show, params }) {
  let { ticket: t } = await api(`/account/tickets/${params.id}`);
  const draw = () => {
    const root = show(t.subject, html`<div class="read stack" style="--gap:22px"><a href="/hilfe">Zurück zur Hilfe</a><div class="row between"><h1 class="break" style="font-size:2rem">${t.subject}</h1>${tag(t.status, TICKET[t.status])}</div>${thread(t, false)}
      <form class="stack"><label class="field"><span>Antworten</span><textarea name="message" rows="4" required maxlength="4000"></textarea></label><p class="err" data-err></p><button class="btn main" type="submit">Absenden</button></form></div>`);
    if (root) onSubmit($('form', root), async (v) => { t = (await api(`/account/tickets/${t.id}/messages`, { method: 'POST', body: v })).ticket; draw(); toast('Gesendet'); });
  };
  draw();
}

const doc = (title, sections) => html`<article class="read stack" style="--gap:30px"><h1>${title}</h1>${sections.map(([h, b]) => html`<section class="stack" style="--gap:10px"><h2>${h}</h2>${b}</section>`)}</article>`;

export async function terms({ show }) {
  show('AGB', doc('Allgemeine Geschäftsbedingungen', [
    ['Wer verkauft', html`<p>Anbieter ist die im <a href="/impressum">Impressum</a> genannte Person. Diese Bedingungen gelten für alle Downloads und Käufe auf dieser Seite.</p>`],
    ['Was du bekommst', html`<p>Wir bieten selbst programmierte Mods für Minecraft: Java Edition als Datei zum Herunterladen an. Minecraft selbst ist nicht enthalten. Für welche Version eine Mod gedacht ist und was sie braucht, steht auf ihrer Seite. Mods mit dem Hinweis „Beta“ sind noch nicht gründlich getestet.</p>`],
    ['Bestellung und Zahlung', html`<p>Mit „Zahlungspflichtig bestellen“ gibst du ein verbindliches Angebot ab. Der Vertrag kommt zustande, wenn wir deine Zahlung bestätigen. Kommt innerhalb von 48 Stunden keine Zahlung an, wird die Bestellung storniert.</p>`],
    ['Widerrufsrecht', html`<p>Verbraucher können einen Kauf im Internet normalerweise 14 Tage lang ohne Grund widerrufen. Bei digitalen Inhalten endet dieses Recht, sobald der Download freigeschaltet ist, wenn du dem vorher ausdrücklich zugestimmt hast. Diese Zustimmung fragen wir bei der Bestellung ab.</p>`],
    ['Nutzung', html`<p>Du darfst gekaufte Mods selbst nutzen, auch auf mehreren eigenen Geräten. Weiterverkaufen, weitergeben, hochladen oder in Modpacks aufnehmen darfst du sie nicht, außer die Lizenz der jeweiligen Mod erlaubt es ausdrücklich. Auch deinen Lizenzschlüssel darfst du nicht weitergeben.</p>`],
    ['Server-Regeln', html`<p>Viele Server verbieten bestimmte Mods. Ob du eine Mod auf einem Server benutzen darfst, musst du selbst prüfen. Für Sperren durch Server haften wir nicht.</p>`],
    ['Wenn etwas nicht funktioniert', html`<p>Läuft eine gekaufte Mod nicht wie beschrieben, melde dich über die <a href="/hilfe">Hilfe</a>. Deine gesetzlichen Rechte bei Mängeln bleiben bestehen.</p>`],
  ]));
}

export async function privacy({ show }) {
  if (isStatic) {
    show('Datenschutz', doc('Datenschutzerklärung', [
      ['Verantwortlich', html`<p>Verantwortlich ist die im <a href="/impressum">Impressum</a> genannte Person.</p>`],
      ['Was diese Seite speichert', html`<p>${hasChat() ? 'Nichts, solange du den Live-Chat nicht öffnest.' : 'Nichts.'} Es gibt keine Konten, keine Werbung und kein Tracking.</p>`],
      ['Hosting', html`<p>Die Seite liegt bei GitHub Pages, einem Dienst der GitHub, Inc. (USA). GitHub verarbeitet beim Aufruf deine IP-Adresse, um die Seite auszuliefern und abzusichern (Art. 6 Abs. 1 f DSGVO). Mehr dazu steht in der <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von GitHub</a>.</p>`],
      ...(hasChat() ? [['Live-Chat', html`<p>Der Chat läuft über tawk.to inc. (USA). Er wird erst geladen, wenn du ihn öffnest. Dann verarbeitet tawk.to deine IP-Adresse und deine Nachrichten und kann Cookies setzen. Mehr dazu in der <a href="https://www.tawk.to/privacy-policy/" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von tawk.to</a>.</p>`]] : []),
      ['Kontakt', html`<p>Schreibst du uns über Discord oder per E-Mail, nutzen wir deine Angaben nur, um dir zu antworten.</p>`],
      ['Deine Rechte', html`<p>Du kannst Auskunft, Berichtigung und Löschung verlangen, der Verarbeitung widersprechen und dich bei einer Datenschutz-Aufsichtsbehörde beschweren.</p>`],
    ]));
    return;
  }
  show('Datenschutz', doc('Datenschutzerklärung', [
    ['Verantwortlich', html`<p>Verantwortlich ist die im <a href="/impressum">Impressum</a> genannte Person.</p>`],
    ['Ohne Konto', html`<p>Du kannst die Seite ansehen und Gratis-Mods laden, ohne dich anzumelden. Wir zählen Downloads, aber ohne zu speichern, wer du bist.</p>`],
    ['Mit Konto', html`<ul><li>Benutzername, E-Mail-Adresse und dein Passwort als nicht umkehrbarer Hash</li><li>Bestellungen, Zahlungsnummern, Lizenzschlüssel und Downloads</li><li>deine Nachrichten an uns</li><li>IP-Adresse und Browser-Kennung zu jeder Anmeldung, damit wir Missbrauch erkennen. Nach 30 Tagen werden sie gelöscht.</li></ul><p>Wir brauchen das, um den Kaufvertrag zu erfüllen (Art. 6 Abs. 1 b DSGVO) und die Seite zu schützen (Art. 6 Abs. 1 f DSGVO).</p>`],
    ['Cookies', html`<p>Es gibt genau einen Cookie. Er hält dich angemeldet und wird nur beim Anmelden gesetzt. Es gibt keine Werbung und kein Tracking, und dein Browser lädt nichts von fremden Servern.</p>`],
    ['Zahlungen', html`<p>Bei PayPal gilt zusätzlich die Datenschutzerklärung von PayPal. Krypto-Zahlungen stehen öffentlich auf der jeweiligen Blockchain. Unser Server fragt dort über öffentliche Dienste ab, ob eine Zahlung bei uns angekommen ist.</p>`],
    ['Wie lange wir speichern', html`<p>Dein Konto löschen wir auf Wunsch. Bestelldaten müssen wir so lange aufheben, wie es das Steuerrecht verlangt.</p>`],
    ['Deine Rechte', html`<p>Du kannst Auskunft, Berichtigung, Löschung, Einschränkung und eine Kopie deiner Daten verlangen und der Verarbeitung widersprechen. Schreib uns dazu über die <a href="/hilfe">Hilfe</a>. Du kannst dich auch bei einer Datenschutz-Aufsichtsbehörde beschweren.</p>`],
  ]));
}

const MEANING = {
  'CC0-1.0': 'Frei für alle: nutzen, ändern und weitergeben ohne Bedingungen.',
  MIT: 'Nutzen, ändern und weitergeben erlaubt, solange der Lizenztext dabei bleibt.',
  ARR: 'Alle Rechte vorbehalten: nur selbst nutzen, nicht weitergeben.',
  'All Rights Reserved': 'Nur selbst nutzen. Weiterverkaufen, weitergeben, hochladen und in Modpacks packen ist verboten. Videos und Streams sind erlaubt.',
};
export async function licenses({ show }) {
  const { mods } = await api('/mods');
  const list = mods.filter((m) => m.file);
  show('Lizenzen', doc('Lizenzen', [
    ['Mods in diesem Shop', html`<p>Die Lizenz steht in jeder Mod-Datei. Sie legt fest, was du mit der Mod machen darfst.</p><div class="lines">${list.map((m) => html`<a href="/mod/${m.slug}"><span><strong>${m.name}</strong><br /><span class="small soft">${MEANING[m.file.license] || (m.file.license ? 'Es gilt der Text dieser Lizenz.' : 'Ohne Angabe gilt: nur selbst nutzen, nicht weitergeben.')}</span></span><span class="tag">${m.file.license || 'Keine Angabe'}</span></a>`)}</div>`],
    ...(isStatic ? [] : [['Lizenzschlüssel', html`<p>Kaufst du eine Mod, bekommst du einen Lizenzschlüssel. Er ist dein Kaufbeleg, gehört zu deinem Konto und läuft nicht ab. Du findest ihn mit allen Versionen der Mod in der <a href="/bibliothek">Bibliothek</a>. Wird der Kauf erstattet, gilt er nicht mehr. Für Gratis-Mods brauchst du keinen.</p>`]]),
    ['Software dieser Seite', html`<ul>${isStatic ? '' : html`<li><a href="https://nodejs.org" target="_blank" rel="noopener noreferrer">Node.js</a>, MIT-Lizenz</li><li><a href="https://expressjs.com" target="_blank" rel="noopener noreferrer">Express</a>, MIT-Lizenz</li>`}<li>Schrift Poppins, SIL Open Font License 1.1 (<a href="/fonts/OFL-LICENSE-Poppins.txt" target="_blank">Lizenztext</a>)</li></ul>`],
    ['Marken', html`<p>Minecraft ist eine Marke von Mojang und Microsoft. Dieser Shop ist kein offizielles Minecraft-Produkt und nicht von Mojang oder Microsoft genehmigt oder mit ihnen verbunden. Für Minecraft selbst gilt die <a href="https://www.minecraft.net/de-de/eula" target="_blank" rel="noopener noreferrer">Minecraft-EULA</a>.</p>`],
  ]));
}

export async function imprint({ show }) {
  const s = state.config.store;
  show('Impressum', html`<article class="read stack"><h1>Impressum</h1>${s.imprint ? html`<p class="pre">${s.imprint}</p>` : html`<p>Das Impressum ist noch nicht eingetragen.</p>`}
    ${s.contact_email ? html`<p>E-Mail: <a href="mailto:${s.contact_email}">${s.contact_email}</a></p>` : ''}</article>`);
}
