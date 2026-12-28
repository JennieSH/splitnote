// 離線用的 service worker。建置時由 vite.config.ts 填入版本與檔案清單，輸出為 dist/sw.js
const PREFIX = 'splitnote-'
const CACHE = PREFIX + '__VERSION__'
const FILES = __FILES__
const PAGE = './'
const NETWORK_TIMEOUT = 3000

// 主機可能回傳 Vary: Origin，內容其實相同，比對時忽略
const fromCache = async (request) =>
  (await caches.open(CACHE)).match(request, {
    ignoreVary: true,
    ignoreSearch: true,
  })

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })))
      )
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        // 同網域可能有其他網站的快取，只清自己的舊版本
        Promise.all(
          keys
            .filter((key) => key.startsWith(PREFIX) && key !== CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

/** 頁面優先用網路上的新版；離線或網路太慢時改用快取。 */
const loadPage = async (request) => {
  const network = fetch(request)
  try {
    const response = await Promise.race([
      network,
      new Promise((_, reject) => setTimeout(reject, NETWORK_TIMEOUT)),
    ])
    if (response.ok) return response
  } catch {
    // 改用下方的快取
  }
  return (await fromCache(PAGE)) ?? network
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  if (new URL(request.url).origin !== self.location.origin) return

  event.respondWith(
    request.mode === 'navigate'
      ? loadPage(request)
      : fromCache(request).then((cached) => cached ?? fetch(request))
  )
})
