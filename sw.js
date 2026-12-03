// 画面の部品を端末に控え、開くときは控えからすぐ出す。新しい版は裏で取り、次に開いたときに使う
// 記録のデータは app.js が別の控え（kansui-app-data）に残す
const CACHE = 'kansui-app-v27';
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'favicon.png', 'icon-192.png', 'apple-touch-icon.png'];
// Pagesは max-age=600 なので、控えを作るときは必ず取り直す（古いHTMLが混ざらないように）
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
// 同じオリジンにほかの自作アプリがあるので、消すのはこのアプリの古い画面の控えだけ
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kansui-app-v') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request);
    const net = fetch(e.request, { cache: 'no-cache' }).then(res => {
      if (res.ok) c.put(e.request, res.clone());
      return res;
    });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net.catch(() => c.match('index.html'));
  }));
});
