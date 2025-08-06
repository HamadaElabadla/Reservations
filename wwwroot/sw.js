const CACHE_NAME = 'booking-cache-v1';
const urlsToCache = [
    '/',
    '/offline.html',
    '/Home/Privacy',
    '/Home/Edit/',
    '/Home/Edit',
    '/Home/Create',
    '/css/site.css',
    '/js/site.js',
    '/assets/css/select2.css',
    '/assets/js/datepicker/datepicker.css',
    '/assets/js/select2.min.js',
    '/icons/icon.png',
    'https://cdn.jsdelivr.net/npm/bulma-toast@2.4.2/dist/bulma-toast.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/easy-autocomplete/1.3.5/jquery.easy-autocomplete.min.js'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.filter(name => name !== CACHE_NAME)
                    .map(name => caches.delete(name))
            );
        }).then(() => self.clients.claim())
    );
});


self.addEventListener('fetch', event => {
    // معالجة طلبات POST للحجز
    if (event.request.method === 'POST' && event.request.url.includes('/Home/CreateSync')) {
        //event.respondWith(
        //    fetch(event.request).catch(async () => {
        //        const response = await storeBookingRequest(event.request.clone());
        //        return response;
        //    })
        //);
    }
    else {
        // معالجة طلبات GET: جلب من الإنترنت وتحديث الكاش مع حذف النسخة القديمة
        event.respondWith(
            fetch(event.request)
                .then(networkResponse => {
                    return caches.open(CACHE_NAME).then(cache => {
                        // حذف الطلب القديم إذا وجد
                        caches.match(event.request).then(cachedResponse => {
                            if (cachedResponse) {
                                cache.delete(event.request);
                            }
                        });
                        // إضافة الإصدار الجديد
                        cache.put(event.request, networkResponse.clone());
                        return networkResponse;
                    });
                })
                .catch(() => {
                    return caches.match(event.request).then(response => {
                        return response || caches.match('/');
                    });
                })
        );
    }

});