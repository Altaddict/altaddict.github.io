/* Eigener Client: Module auswählen und Anfrage schicken. Neue Module einfach in MODULES eintragen. */
import { hasChat, openChat } from './chat.js';
import { html, put, $, $$, state, api, go, toast, onSubmit, isStatic } from './lib.js';

const MODULES = {
  Combat: [
    ['AutoHitCrystal', 'Setzt Obsidian und Crystal und schlägt zu'],
    ['AutoCrystal', 'Setzt und sprengt Crystals'],
    ['CrystalOptimizer', 'Crystals verschwinden sofort nach dem Schlag'],
    ['AnchorMacro', 'Lädt den Anchor und zündet ihn'],
    ['DoubleAnchor', 'Zwei Anchor direkt nacheinander'],
    ['AutoMace', 'Schlägt im Fall mit der Mace zu'],
    ['MaceSwap', 'Wechselt beim Schlag auf die Mace'],
    ['BreachSwap', 'Wechselt beim Schlag auf die Breach-Mace'],
    ['StunSlam', 'Bricht das Schild und schlägt mit der Mace nach'],
    ['MaceBomber', 'Mace-Angriffe aus der Luft'],
    ['SpearSwap', 'Wechselt beim Schlag auf den Speer'],
    ['ElytraSwap', 'Tauscht Elytra und Brustplatte'],
    ['AutoWindCharge', 'Wirft eine Wind Charge unter dich'],
    ['TriggerBot', 'Schlägt, wenn du auf einen Gegner zielst'],
    ['KillAura', 'Schlägt Gegner in deiner Nähe'],
    ['AimAssist', 'Hilft beim Zielen'],
    ['AutoClicker', 'Klickt für dich'],
    ['ShieldBreaker', 'Wechselt auf die Axt gegen Schilde'],
    ['NoHitDelay', 'Keine Pause nach einem Schlag ins Leere'],
    ['AutoWTap', 'Setzt den Sprint nach jedem Treffer neu'],
    ['AutoJumpReset', 'Springt, wenn du getroffen wirst'],
    ['HitBox', 'Größere Trefferfläche'],
    ['StaticHitBoxes', 'Trefferfläche ändert sich nicht bei Bewegungen'],
  ],
  Totem: [
    ['AutoTotem', 'Hält immer ein Totem in der zweiten Hand'],
    ['AutoInventoryTotem', 'Legt im Inventar ein neues Totem in die Hand'],
    ['HoverTotem', 'Nimmt das Totem, über dem die Maus ist'],
    ['TotemOffhand', 'Legt ein Totem in die zweite Hand'],
    ['AutoDoubleHand', 'Nimmt ein zweites Totem in die Hand'],
  ],
  Misc: [
    ['FastPlace', 'Setzt Blöcke schneller'],
    ['FreeCam', 'Kamera frei bewegen'],
    ['FreeLook', 'Umsehen, ohne dich zu drehen'],
    ['AutoFirework', 'Zündet Raketen beim Fliegen'],
    ['ElytraGlide', 'Längeres Gleiten mit der Elytra'],
    ['AutoSprint', 'Sprintet immer'],
    ['KeyPearl', 'Wirft eine Perle auf Knopfdruck'],
    ['AutoTool', 'Nimmt das passende Werkzeug'],
    ['SwingSpeed', 'Tempo der Schlagbewegung'],
    ['AutoEat', 'Isst bei Hunger'],
    ['AutoMine', 'Baut automatisch ab'],
    ['AutoPot', 'Wirft Heiltränke bei wenig Leben'],
    ['AutoPotRefill', 'Füllt Tränke in die Hotbar nach'],
    ['AutoArmor', 'Zieht die beste Rüstung an'],
    ['ChestStealer', 'Räumt Kisten schnell leer'],
    ['CoordSnapper', 'Kopiert deine Koordinaten'],
    ['NameProtect', 'Versteckt deinen Namen auf deinem Bildschirm'],
    ['SkinProtect', 'Versteckt deinen Skin auf deinem Bildschirm'],
    ['PlayerDetection', 'Meldet, wenn Spieler in der Nähe sind'],
  ],
  Macros: [
    ['AutoTpa', 'Schickt oder nimmt TPA-Anfragen an'],
    ['AutoRTP', 'Teleportiert dich zufällig'],
    ['TPMacro', 'Teleport auf Knopfdruck'],
    ['SpawnerProtect', 'Baut Spawner ab, wenn jemand kommt'],
    ['SpawnerOrder', 'Liefert Spawner-Beute an Orders'],
    ['SpawnerDropper', 'Wirft die Beute aus Spawnern'],
    ['AutoSpawnerSell', 'Verkauft die Beute aus Spawnern'],
    ['AutoSell', 'Verkauft ausgewählte Items'],
    ['AHSell', 'Stellt Items ins Auktionshaus'],
    ['AuctionSniper', 'Kauft günstige Auktionen'],
    ['MarketFlipper', 'Kauft günstig und verkauft teurer'],
    ['ShulkerDropper', 'Wirft Shulker aus'],
    ['OrderDropper', 'Wirft Items aus Orders'],
    ['PanicPay', 'Schickt dein Geld im Notfall an einen Freund'],
  ],
  Donut: [
    ['ChunkFinder', 'Markiert auffällige Chunks'],
    ['ChunkFinderBetter', 'Genauere Version vom ChunkFinder'],
    ['PrimeChunkFinder', 'Markiert die besten Chunks'],
    ['SusChunkFinder', 'Markiert verdächtige Chunks'],
    ['SusChunkV2', 'Neuere Version vom SusChunkFinder'],
    ['NoGeodeFinder', 'Lässt Geoden bei der Suche weg'],
    ['BlockEntityDebug', 'Zeigt Infos zu Kisten, Spawnern und Co.'],
    ['RegionMap', 'Karte der Regionen'],
    ['AntiTrap', 'Blendet Fallen wie Rüstungsständer aus'],
    ['OGScoreboard', 'Altes Scoreboard'],
    ['FakeScoreboard', 'Eigene Werte im Scoreboard, nur für dich sichtbar'],
    ['StaffList', 'Zeigt Teammitglieder, die online sind'],
  ],
  Render: [
    ['PlayerESP', 'Zeigt Spieler durch Wände'],
    ['StorageESP', 'Zeigt Kisten und Spawner durch Wände'],
    ['BlockESP', 'Zeigt ausgewählte Blöcke durch Wände'],
    ['HoleESP', 'Markiert sichere Löcher'],
    ['BedrockESP', 'Markiert Bedrock'],
    ['BlockNotifier', 'Meldet gefundene Blöcke'],
    ['SpawnerNotify', 'Meldet gefundene Spawner'],
    ['Tracers', 'Linien zu anderen Spielern'],
    ['BodyTracers', 'Linien bis zum Körper der Spieler'],
    ['NameTags', 'Große Namen mit Leben und Rüstung'],
    ['TargetHUD', 'Infos über deinen Gegner'],
    ['BlockOverlay', 'Eigene Farbe für den anvisierten Block'],
    ['SwingAnimations', 'Eigene Schlag-Animationen'],
    ['CustomTotem', 'Eigenes Totem-Aussehen'],
    ['CustomTools', 'Eigenes Werkzeug-Aussehen'],
    ['CSGOKnives', 'Messer statt Schwerter'],
    ['3DCharacter', 'Deine Figur in 3D auf dem Bildschirm'],
    ['HandAura', 'Leuchten um die Hand'],
    ['SkyShaders', 'Eigener Himmel'],
    ['Halloween', 'Halloween-Aussehen'],
    ['Fullbright', 'Immer hell'],
    ['AntiLag', 'Weniger Effekte für mehr FPS'],
  ],
  Client: [
    ['HUD', 'FPS, Ping, Koordinaten und Modulliste'],
    ['HUDEditor', 'HUD selbst verschieben'],
    ['Friends', 'Freunde, die nicht angegriffen werden'],
    ['Configs', 'Einstellungen speichern und laden'],
    ['Themes', 'Mehrere Farbdesigns'],
    ['ModulSuche', 'Suchfeld im Menü'],
    ['DropdownGUI', 'Menü mit Spalten zum Aufklappen'],
    ['UISounds', 'Töne im Menü'],
    ['MenüMusik', 'Musik im Menü'],
    ['BeatShake', 'Menü wackelt zur Musik'],
    ['GUIAnimationen', 'Bewegtes Menü'],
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
      <input type="search" data-find placeholder="Modul suchen" aria-label="Modul suchen" /><p data-none hidden>Dieses Modul gibt es nicht in der Liste. Schreib es unten bei „Weitere Wünsche“ rein.</p>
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
  $('[data-find]', root).addEventListener('input', (e) => {
    e.stopPropagation();
    const t = e.target.value.toLowerCase().replace(/\s/g, '');
    let any = false;
    $$('[data-cat]', root).forEach((f) => {
      let here = false;
      $$('[data-m]', f).forEach((i) => {
        const hit = i.closest('label').textContent.toLowerCase().replace(/\s/g, '').includes(t);
        i.closest('label').hidden = !hit;
        here ||= hit;
      });
      f.hidden = !here;
      any ||= here;
    });
    $('[data-none]', root).hidden = any;
  });
  $('[data-find]', root).addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });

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
  put(box, html`${hasChat() ? html`<button class="btn main wide" value="chat">Kopieren und Chat öffnen</button>` : ''}${s.discord_url ? html`<button class="btn main wide" value="discord">Kopieren und Discord öffnen</button>` : ''}
    ${s.contact_email ? html`<button class="btn wide ${s.discord_url ? '' : 'main'}" value="mail">Per E-Mail schicken</button>` : ''}
    ${!hasChat() && !s.discord_url && !s.contact_email && gh ? html`<button class="btn main wide" value="github">Über GitHub schicken</button><p class="small soft">Dafür brauchst du ein GitHub-Konto. Die Anfrage ist dort öffentlich.</p>` : ''}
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
    if (how === 'chat') openChat();
    toast(how === 'chat' ? 'Kopiert. Füg den Text im Chat mit Strg+V ein.' : how === 'discord' ? 'Kopiert. Füg den Text auf Discord mit Strg+V ein.' : 'Kopiert');
  });
}
