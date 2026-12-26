const CACHE_NAME = 'libertag-v56-github-pages-20261226-video100mb';;
// Kullanıcının seçtiği uygulama simgesi burada saklanır (sayfa yazar, service worker okur).
// Uygulama önbelleğinden ayrı tutulur ve yeni sürümlerde korunur.
const PREFS_CACHE = 'libertag-prefs';
const ICON_PREF_PATH = './__app-icon-preset';
const APP_SHELL = [
  './',
  './index.html',
  './supabase-config.js',
  './assets/css/room-experience.css',
  './assets/js/room-experience.js',
  './assets/css/bedeo.css',
  './assets/js/bedeo.js',
  './manifest.json',
  './manifest-violet.json',
  './icons/libertag-violet.svg',
  './icons/libertag-violet-192.png'
];


function safeNotificationTarget(value) {
  const scopeUrl = new URL(self.registration.scope);
  try {
    const target = new URL(typeof value === 'string' ? value : './', scopeUrl);
    if (target.origin !== scopeUrl.origin || !target.pathname.startsWith(scopeUrl.pathname)) {
      return new URL('./', scopeUrl);
    }
    return target;
  } catch (_) {
    return new URL('./', scopeUrl);
  }
}

self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) {
    data = { body: event.data ? event.data.text() : '' };
  }
  const title = data.title || 'LIBERTAG';
  const body = data.body || data.text || 'Yeni bildirim';
  const tag = data.tag || ('libertag-' + Date.now());
  const targetUrl = safeNotificationTarget(data.url).href;
  event.waitUntil((async () => {
    // Uygulama ekranda görünürken Web Push penceresi gösterme:
    // açık sekme uygulama içi bildirimi gösterecek; arka planda ise sistem bildirimi gösterilir.
    const openWindows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const appIsVisible = openWindows.some(client => client.visibilityState === 'visible');
    if (appIsVisible) return;

    await self.registration.showNotification(title, {
      body: String(body).slice(0, 240),
      icon: './icons/libertag-violet-192.png',
      badge: './icons/libertag-violet-192.png',
      tag,
      // Aynı bildirim tekrar ulaşırsa ikinci kez ses/titreşim üretmesin.
      renotify: false,
      requireInteraction: false,
      data: { targetUrl, roomId: data.roomId || null, postId: data.postId || null, notificationId: data.notificationId || null }
    });
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const data = event.notification?.data || {};
  const target = safeNotificationTarget(data.targetUrl);
  if (data.roomId) target.searchParams.set('room', data.roomId);
  if (data.postId) target.searchParams.set('post', data.postId);
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const existing = list.find(c => 'focus' in c);
    if (existing) {
      existing.focus();
      existing.postMessage({ type: 'AURA_NOTIFICATION_CLICK', roomId: data.roomId || null, postId: data.postId || null, notificationId: data.notificationId || null });
      return;
    }
    if (clients.openWindow) return clients.openWindow(target.href);
  }));
});

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // Kullanıcı simgesi/tercihleri PREFS_CACHE içinde kalır. Eski sürümde bu
    // önbellek adı yanlışlıkla hem eski hem yeni ad olarak kullanılıyordu;
    // eski önbelleği silmek tercihi de siliyordu. Artık yalnızca uygulama cache'i temizlenir.
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key !== CACHE_NAME && key !== PREFS_CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

// Tek ve sabit bir manifest adresi (./manifest.json) kullanılır; içeriği kullanıcının seçtiği
// simgeye göre burada üretilir. Böylece kurulu uygulama (Android/Chrome) sayfa açılır açılmaz,
// giriş yapılmasını beklemeden doğru simgeli manifest'i görür ve simgesini kendiliğinden günceller.
async function serveAppManifest() {
  const scope = self.registration.scope;
  let preset = 'violet';
  try {
    const prefs = await caches.open(PREFS_CACHE);
    const saved = await prefs.match(new URL(ICON_PREF_PATH, scope).href);
    if (saved) preset = (await saved.text()).trim();
  } catch (_) {}
  if (!/^[a-z]{2,20}$/.test(preset)) preset = 'violet';
  const candidates = preset === 'violet' ? ['./manifest.json'] : [`./manifest-${preset}.json`, './manifest.json'];
  for (const file of candidates) {
    try {
      const res = await fetch(new URL(file, scope).href, { cache: 'no-store' });
      if (res && res.ok) {
        return new Response(await res.text(), {
          status: 200,
          headers: { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'no-store' }
        });
      }
    } catch (_) {}
  }
  return (await caches.match('./manifest.json')) || Response.error();
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === new URL('./manifest.json', self.registration.scope).pathname) {
    event.respondWith(serveAppManifest());
    return;
  }
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request, { cache: 'no-store' }).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(c => c.put('./index.html', copy));
      return response;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => {
    const network = fetch(event.request, { cache: 'no-store' }).then(response => {
      if (response && response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(c => c.put(event.request, copy)); }
      return response;
    }).catch(() => cached);
    return cached || network;
  }));
});
