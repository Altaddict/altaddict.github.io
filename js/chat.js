/* Live-Chat über tawk.to. Wird erst nach einem Klick geladen, vorher geht nichts an tawk.to. */
import { html, put, state, toast, isStatic } from './lib.js';

const ids = () => /tawk\.to\/(?:chat\/)?([a-z0-9]+)\/([a-z0-9]+)/i.exec(state.config?.store.chat_url || '');
export const hasChat = () => !!ids();

let loading = false;
export function openChat() {
  const m = ids();
  if (!m) return;
  if (!isStatic) { window.open(`https://tawk.to/chat/${m[1]}/${m[2]}`, '_blank', 'noopener'); return; }
  if (window.Tawk_API?.maximize) { window.Tawk_API.maximize(); return; }
  if (loading) return;
  loading = true;
  window.Tawk_LoadStart = new Date();
  window.Tawk_API = { onLoad() { document.getElementById('chat')?.remove(); window.Tawk_API.maximize(); } };
  const s = document.createElement('script');
  s.async = true;
  s.crossOrigin = '*';
  s.src = `https://embed.tawk.to/${m[1]}/${m[2]}`;
  s.onerror = () => { loading = false; s.remove(); toast('Der Chat lädt nicht. Vielleicht blockiert ihn ein Werbeblocker.', true); };
  document.head.append(s);
  toast('Chat wird geöffnet ...');
}

/** Knopf unten rechts. */
export function chatButton() {
  if (!hasChat() || loading || document.getElementById('chat')) return;
  const b = document.createElement('button');
  b.id = 'chat';
  b.type = 'button';
  b.className = 'btn main';
  put(b, html`Live-Chat`);
  b.addEventListener('click', openChat);
  document.body.append(b);
}
