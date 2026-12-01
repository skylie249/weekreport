// 설치 가능한 PWA를 위한 최소 서비스워커.
// /api, /agent는 세션 쿠키 기반의 동적 데이터라 절대 캐시하지 않고 그대로 네트워크로 보낸다.
// 그 외 정적 자원(JS/CSS/아이콘/매니페스트)은 "캐시 우선 + 백그라운드 갱신"으로 처리해
// 재방문 시 빠르게 뜨고 오프라인에서도 마지막으로 받은 화면이 열리게 한다.
const CACHE_NAME = 'weekreport-cache-v1';
const PRECACHE_URLS = ['/', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
	);
	self.skipWaiting();
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches.keys().then((keys) =>
			Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
		)
	);
	self.clients.claim();
});

self.addEventListener('fetch', (event) => {
	const { request } = event;
	if (request.method !== 'GET') return;

	const url = new URL(request.url);
	if (url.origin !== self.location.origin) return;
	if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/agent/')) return;

	event.respondWith(
		caches.match(request).then((cached) => {
			const network = fetch(request)
				.then((response) => {
					if (response.ok) {
						const copy = response.clone();
						caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
					}
					return response;
				})
				.catch(() => cached);
			return cached || network;
		})
	);
});
