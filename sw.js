// Importa la librería Workbox
importScripts('https://storage.googleapis.com/workbox-cdn/releases/6.4.1/workbox-sw.js');

if (workbox) {
    console.log(`Workbox está cargado y el Service Worker activo`);

    // 1. Precaching de los assets del shell de la aplicación
    workbox.precaching.precacheAndRoute([
        { url: '/', revision: '1.0' },
        { url: '/index.html', revision: '1.0' },
        { url: '/styles.css', revision: '1.0' },
        { url: '/app.js', revision: '1.0' },
        { url: '/device.js', revision: '1.0' },
        { url: '/manifest.json', revision: '1.0' },
        // SOLAMENTE precacheamos el ícono que existe:
        { url: '/assets/icon-512x512.png', revision: '1.0' } 
    ]);

    // 2. Estrategia Network-First para datos remotos (Leaderboard simulado)
    workbox.routing.registerRoute(
        ({ url }) => url.pathname.startsWith('/api/leaderboard'),
        new workbox.strategies.NetworkFirst({
            cacheName: 'api-cache',
            plugins: [
                new workbox.expiration.ExpirationPlugin({
                    maxEntries: 50,
                    maxAgeSeconds: 5 * 60,
                }),
            ],
        })
    );

    // 3. Manejo de Notificaciones
    self.addEventListener('message', event => {
        if (event.data && event.data.type === 'SHOW_NOTIFICATION') {
            const title = event.data.title || 'Alerta PWA';
            const options = {
                body: event.data.body || 'Mensaje de la aplicación.',
                // Apuntamos al ícono que sí existe:
                icon: '/assets/icon-512x512.png', 
            };
            event.waitUntil(self.registration.showNotification(title, options));
        }
    });

} else {
    console.log(`Workbox falló al cargar.`);
}