// 每次部署把 CACHE_NAME 的版本號 +1；換圖示時用新檔名並更新下方清單。
const CACHE_NAME = 'site-{{VERSION}}';
const PRECACHE = ['/manifest.webmanifest', '/favicon-{{ICON}}.png', '/icon-192-{{ICON}}.png', '/apple-touch-icon-{{ICON}}.png'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((c) => c.addAll(PRECACHE))
      .catch(() => {}),
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
// 不攔網路請求：避免網頁卡在舊快取。只負責「加入主畫面」與「有新版本」提示。
