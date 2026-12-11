// Нужен браузеру, чтобы предложить «Установить приложение» в один клик.
// Ничего не кэширует: всегда берёт свежую версию сайта из сети.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  e.respondWith(fetch(e.request))
})
