/* Madinati service worker: lets the game open and play offline.
   - The page itself is fetched from the network first, so a new version arrives as soon as the
     device is online, and the saved copy is used only when offline.
   - Phaser (vendor/phaser.min.js), icons, the manifest and Google Fonts are served from the cache first.
   - The recorded narrator clips (voice/) are kept once played, in their own cache (VOICE) that new versions keep.
   - Nothing is tracked or sent anywhere. Progress stays in localStorage.
   Change CACHE when this file or the list of app files changes. */
const CACHE = 'madinati-2026-12-28.5';
const VOICE = 'madinati-voice-1';
const APP = ['./', './index.html', './vendor/phaser.min.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('madinati-') && k !== CACHE && k !== VOICE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const FONTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // The game's own "is there a new version?" check always goes to the network
  if (req.cache === 'no-store') return;
  const url = new URL(req.url);

  // The page: network first (asking the server, not the browser's own cache), saved copy when offline
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req.url, { cache: 'no-cache', redirect: 'manual', credentials: 'same-origin' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); }
      return res;
    }).catch(() => caches.match('./index.html').then(r => r || caches.match('./'))));
    return;
  }

  // Narrator clips: cache first, kept across versions (a clip's name changes whenever its words change)
  if (url.origin === location.origin && url.pathname.includes('/voice/')) {
    e.respondWith(caches.open(VOICE).then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) c.put(req, res.clone());
      return res;
    }))));
    return;
  }

  // Our own files and Google Fonts: cache first, then network (and keep a copy)
  if (url.origin === location.origin || FONTS.test(req.url)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    })));
  }
});
