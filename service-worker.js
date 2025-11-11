// Define um nome e versão para o cache
const CACHE_NAME = 'gastos-app-v1';

// Lista de todos os arquivos que seu app precisa para funcionar offline
// Eu peguei todos os links que você usou no seu <head>
const urlsToCache = [
  '/',
  './index.html',
  './manifest.json',
  './icone-192.png',
  './icone-512.png',
  'https://cdn.tailwindcss.com',
  'https://cdn.jsdelivr.net/npm/chart.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.25/jspdf.plugin.autotable.min.js',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'
];

// Evento 'install': Salva tudo da lista 'urlsToCache'
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Cache aberto');
        return cache.addAll(urlsToCache);
      })
  );
});

// Evento 'fetch': Intercepta as requisições
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Se o arquivo existir no cache, retorna ele.
        if (response) {
          return response;
        }
        // Se não, busca na internet (e salva no cache para a próxima vez)
        return fetch(event.request).then(
          response => {
            // Verifica se a resposta é válida
            if(!response || response.status !== 200 || response.type !== 'basic') {
              // Se for de outro site (CDN), não podemos salvar, só retornamos
              if (response.type !== 'opaque') {
                 console.warn('Resposta de rede não foi armazenada:', event.request.url);
              }
              return response;
            }

            // Clona a resposta para salvar no cache
            let responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });

            return response;
          }
        );
      })
  );
});

// Evento 'activate': Limpa caches antigos se a versão (v1) mudar
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});