/* v63 (12/24 LUX "다음 파일에 넣어줘"): 크롬 "앱 설치"로 따로 된 창처럼 쓰기 위한 서비스 워커.
   파일을 저장해 두지 않고 늘 서버에서 새로 받아요. 그래서 업데이트는 지금처럼 바로 반영되고, 예전 화면이 남지 않아요. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  const keys = await caches.keys(); await Promise.all(keys.map(k => caches.delete(k))); // 혹시 남은 저장본은 지워요
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return; // 화면 주소만 다뤄요. 나머지는 브라우저가 그대로 받아요
  e.respondWith(fetch(e.request).catch(() => new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>업무 보드</title><body style="font-family:sans-serif;padding:40px;color:#3F3F46">인터넷에 연결되지 않았어요. 연결되면 다시 열어 주세요.</body>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});
