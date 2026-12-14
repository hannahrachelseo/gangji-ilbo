/* 강지일보: 열 때마다 최신 파일을 먼저 받고, 인터넷이 없을 때만 저장본으로 연다. 아침 알림을 받아서 띄운다. */
const CACHE = 'gangji-ilbo-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(url.href, { cache: 'no-cache' })
      .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(url.href, copy)); } return res; })
      .catch(() => caches.match(url.href, { ignoreSearch: true }).then(hit => hit || caches.match(new URL('./', self.registration.scope).href)))
  );
});
async function settings() {
  try { const c = await caches.open('gj-settings'); const r = await c.match('settings'); return r ? await r.json() : {}; } catch (e) { return {}; }
}
self.addEventListener('push', event => {
  event.waitUntil((async () => {
    let d = {};
    try { d = event.data.json(); } catch (e) { d = { title: '강지일보', body: event.data ? event.data.text() : '' }; }
    const s = await settings();
    const base = { icon: 'icons/icon-192.png', badge: 'icons/badge.png', data: { url: d.url || self.registration.scope } };
    if (s.spoiler && d.hiddenTitle) return self.registration.showNotification(d.hiddenTitle, { ...base, body: d.hiddenBody, tag: 'gj-hidden-' + (d.date || '') });
    const opt = { ...base, body: d.body || '', tag: d.tag };
    if (d.image) opt.image = d.image;
    return self.registration.showNotification(d.title || '강지일보', opt);
  })());
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = event.notification.data?.url || self.registration.scope;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) if (c.url.startsWith(self.registration.scope) && 'focus' in c) return c.focus();
    return self.clients.openWindow(url);
  })());
});
