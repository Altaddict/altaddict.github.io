/* Eigener Client: Module auswählen und Anfrage schicken. Neue Module einfach in MODULES eintragen. */
import { html, put, $, $$, state, api, go, toast, onSubmit, isStatic } from './lib.js';

const MODULES = {
  Crystal: [
    ['AutoHitCrystal', 'Setzt Obsidian und Crystal und schlägt zu'],
    ['AutoCrystal', 'Setzt und sprengt Crystals'],
    ['CrystalOptimizer', 'Crystals verschwinden sofort nach dem Schlag'],
    ['AnchorMacro', 'Lädt den Anchor und zündet ihn'],
    ['DoubleAnchor', 'Zwei Anchor direkt nacheinander'],
    ['AutoDoubleHand', 'Nimmt ein zweites Totem in die Hand'],
  ],
  Mace: [
    ['AutoMace', 'Schlägt im Fall mit der Mace zu'],
    ['MaceSwap', 'Wechselt beim Schlag auf die Mace'],
    ['BreachSwap', 'Wechselt beim Schlag auf die Breach-Mace'],
    ['StunSlam', 'Bricht das Schild und schlägt mit der Mace nach'],
    ['AutoWindCharge', 'Wirft eine Wind Charge unter dich'],
  ],
  Schwert: [
    ['TriggerBot', 'Schlägt, wenn du auf einen Gegner zielst'],
    ['AimAssist', 'Hilft beim Zielen'],
    ['AutoClicker', 'Klickt für dich'],
    ['ShieldBreaker', 'Wechselt auf die Axt gegen Schilde'],
    ['AutoWTap', 'Setzt den Sprint nach jedem Treffer neu'],
    ['AutoJumpReset', 'Springt, wenn du getroffen wirst'],
    ['Hitboxes', 'Größere Trefferfläche'],
  ],
  Inventar: [
    ['AutoInventoryTotem', 'Legt im Inventar ein neues Totem in die Hand'],
    ['HoverTotem', 'Nimmt das Totem, über dem die Maus ist'],
    ['AutoTotem', 'Hält immer ein Totem in der zweiten Hand'],
    ['AutoPot', 'Wirft Heiltränke bei wenig Leben'],
    ['AutoPotRefill', 'Füllt Tränke in die Hotbar nach'],
    ['AutoArmor', 'Zieht die beste Rüstung an'],
    ['AutoEat', 'Isst bei Hunger'],
    ['ChestStealer', 'Räumt Kisten schnell leer'],
  ],
  Bewegung: [
    ['AutoSprint', 'Sprintet immer'],
    ['ElytraSwap', 'Tauscht Elytra und Brustplatte'],
    ['AutoFirework', 'Zündet Raketen beim Fliegen'],
    ['KeyPearl', 'Wirft eine Perle auf Knopfdruck'],
    ['FastPlace', 'Setzt Blöcke schneller'],
  ],
  Anzeige: [
    ['PlayerESP', 'Zeigt Spieler durch Wände'],
    ['StorageESP', 'Zeigt Kisten und Spawner durch Wände'],
    ['Tracers', 'Linien zu anderen Spielern'],
    ['NameTags', 'Große Namen mit Leben und Rüstung'],
    ['TargetHUD', 'Infos über deinen Gegner'],
    ['FreeCam', 'Kamera frei bewegen'],
    ['Fullbright', 'Immer hell'],
    ['HUD', 'FPS, Ping, Koordinaten und Modulliste'],
  ],
};

export async function page({ show }) {
  const s = state.config.store;
  const root = show('Eigener Client', html`<form class="page" novalidate>
    <div class="stack" style="--gap:34px"><div class="stack" style="--gap:8px"><h1>Eigener Client</h1><p class="soft">Such dir Name, Farbe und Module aus und schick uns deine Anfrage.</p></div>
      <section class="box stack" style="--gap:20px">
        <div class="two"><label class="field"><span>Name des Clients</span><input name="name" maxlength="30" placeholder="z. B. Nova Client" /></label>
          <label class="field"><span>Dein Discord-Name</span><input name="contact" maxlength="50" placeholder="Damit wir dir antworten können" /></label></div>
        <div class="two"><label class="field"><span>Minecraft-Version</span><select name="mc"><option>1.21.11</option><option>1.21.4</option><option>1.21.1</option><option>Andere (unten angeben)</option></select></label>
          <div class="two" style="grid-template-columns:1fr 1fr"><label class="field"><span>Menü-Taste</span><input name="key" maxlength="20" value="Right Shift" /></label>
            <label class="field"><span>Farbe</span><input name="color" type="color" value="#7c3aed" style="padding:5px" /></label></div></div></section>
      ${Object.entries(MODULES).map(([cat, list]) => html`<fieldset class="stack" data-cat><div class="row between"><h2>${cat}</h2><button class="btn slim" type="button" data-all>Alle auswählen</button></div>
        <div class="mods">${list.map(([n, d]) => html`<label class="choice"><input type="checkbox" data-m="${n}" /><span><strong>${n}</strong><br /><span class="small soft">${d}</span></span></label>`)}</div></fieldset>`)}
      <label class="field"><span>Weitere Wünsche</span><textarea name="extra" rows="4" maxlength="1200" placeholder="Andere Module, Aussehen vom Menü, Logo ..."></textarea></label>
    </div>
    <aside class="side sticky stack"><h2 data-title></h2><p class="soft" data-count></p><div class="picked" data-picked></div>
      <p class="hint small">Die meisten Server verbieten solche Module und sperren dafür. Benutz den Client nur dort, wo er erlaubt ist. Umgehungen für Anti-Cheats bauen wir nicht ein.</p>
      <p class="err" data-err></p><div class="stack" style="--gap:10px" data-send></div></aside></form>`);
  if (!root) return;
  const form = $('form', root);
  const picked = () => $$('[data-m]:checked', root).map((i) => i.dataset.m);

  const draw = () => {
    const list = picked();
    $('[data-title]', root).textContent = form.elements.name.value.trim() || 'Dein Client';
    $('[data-count]', root).textContent = list.length === 1 ? '1 Modul' : `${list.length} Module`;
    put($('[data-picked]', root), list.map((n) => html`<span class="tag">${n}</span>`));
    $$('[data-cat]', root).forEach((f) => { $('[data-all]', f).textContent = $$('[data-m]', f).every((i) => i.checked) ? 'Alle abwählen' : 'Alle auswählen'; });
  };
  form.addEventListener('input', draw);
  $$('[data-all]', root).forEach((b) => b.addEventListener('click', () => {
    const boxes = $$('[data-m]', b.closest('[data-cat]'));
    const on = !boxes.every((i) => i.checked);
    boxes.forEach((i) => { i.checked = on; });
    draw();
  }));
  draw();

  const val = (n) => form.elements[n].value.trim();
  function text() {
    if (!val('name')) throw new Error('Gib deinem Client oben einen Namen.');
    if (!picked().length) throw new Error('Wähle mindestens ein Modul aus.');
    const groups = $$('[data-cat]', root).map((f) => [$('h2', f).textContent, $$('[data-m]:checked', f).map((i) => i.dataset.m)]).filter(([, l]) => l.length);
    return [`Anfrage: eigener Client`, `Name: ${val('name')}`, `Minecraft: ${val('mc')}`, `Menü-Taste: ${val('key') || 'egal'}`, `Farbe: ${val('color')}`,
      val('contact') ? `Discord: ${val('contact')}` : '', '', ...groups.map(([c, l]) => `${c}: ${l.join(', ')}`), val('extra') ? `\nWünsche: ${val('extra')}` : ''].filter((l, i) => l || i === 6).join('\n');
  }
  const title = () => `Client-Anfrage: ${val('name')}`;
  const box = $('[data-send]', root);

  if (!isStatic) {
    put(box, html`<button class="btn main wide" type="submit">${state.user ? 'Anfrage abschicken' : 'Anmelden und abschicken'}</button>`);
    onSubmit(form, async () => {
      const message = text();
      if (!state.user) return go('/login?weiter=/client');
      const { id } = await api('/account/tickets', { method: 'POST', body: { subject: title(), message } });
      toast('Anfrage ist da, wir melden uns hier.');
      return go(`/hilfe/${id}`);
    });
    return;
  }
  // Online-Version ohne Server: Text über Discord, E-Mail oder GitHub schicken.
  const gh = /^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname);
  put(box, html`${s.discord_url ? html`<button class="btn main wide" value="discord">Kopieren und Discord öffnen</button>` : ''}
    ${s.contact_email ? html`<button class="btn wide ${s.discord_url ? '' : 'main'}" value="mail">Per E-Mail schicken</button>` : ''}
    ${!s.discord_url && !s.contact_email && gh ? html`<button class="btn main wide" value="github">Über GitHub schicken</button><p class="small soft">Dafür brauchst du ein GitHub-Konto. Die Anfrage ist dort öffentlich.</p>` : ''}
    <button class="btn wide" value="copy">Text kopieren</button>`);
  let sender = 'copy';
  form.addEventListener('submit', (e) => { sender = e.submitter?.value || 'copy'; }, true);
  onSubmit(form, async () => {
    const how = sender;
    const t = text();
    if (how === 'mail') { location.href = `mailto:${s.contact_email}?subject=${encodeURIComponent(title())}&body=${encodeURIComponent(t)}`; return; }
    if (how === 'github') { window.open(`https://github.com/${gh[1]}/${gh[0]}/issues/new?title=${encodeURIComponent(title())}&body=${encodeURIComponent(t)}`, '_blank', 'noopener'); return; }
    if (how === 'discord') window.open(s.discord_url, '_blank', 'noopener');
    await navigator.clipboard.writeText(t);
    toast(how === 'discord' ? 'Kopiert. Füg den Text auf Discord mit Strg+V ein.' : 'Kopiert');
  });
}
