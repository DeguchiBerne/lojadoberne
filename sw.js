// Rede primeiro, cache como reserva (funciona offline com o que já foi visto). Só mesma origem: a API e as fotos externas passam direto.
const C = 'loja-v14';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'style.css?v=2', 'favicon.jpg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'og-image.jpg', 'berninho.css', 'loja.css', 'locadora.css', 'janela.css', 'loja.js', 'abertura.js', 'berninho.js', 'berninho-vendedor.webp', 'colecao-do-berne.png']))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r)));
});
