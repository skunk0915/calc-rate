const CACHE_NAME = 'currency-calculator-v1';
const urlsToCache = [
  './',
  './index.php',
  './public/assets/css/styles.css',
  './public/assets/js/app.js',
  './public/manifest.json',
  './data/currencies.json',
  './data/default_rates.json',
  'https://cdn.jsdelivr.net/npm/decimal.js@10.4.3/decimal.min.js'
];

// インストール時にキャッシュを作成
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('キャッシュを開いています');
        return cache.addAll(urlsToCache);
      })
  );
});

// フェッチ時にキャッシュから返す
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // キャッシュにある場合はキャッシュから返す
        if (response) {
          return response;
        }

        // キャッシュにない場合はネットワークから取得
        return fetch(event.request).then(
          response => {
            // レスポンスが無効の場合はそのまま返す
            if(!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // レスポンスをクローンしてキャッシュに保存
            const responseToCache = response.clone();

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

// アクティベート時に古いキャッシュを削除
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('古いキャッシュを削除:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// プッシュ通知のサポート（将来の拡張用）
self.addEventListener('push', event => {
  if (event.data) {
    const options = {
      body: event.data.text(),
      icon: '/public/assets/icons/icon-192.png',
      badge: '/public/assets/icons/favicon-32.png'
    };

    event.waitUntil(
      self.registration.showNotification('通貨換算電卓', options)
    );
  }
});