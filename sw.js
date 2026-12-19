// Keeps the whole app on the device, so it opens and speaks without internet.
importScripts("js/words.js", "js/connectors.js", "js/content.js", "js/logic.js"); // for allAudio(), the list of voice files
const APP = "wordtrail-app", VOICES = "wordtrail-voices";
const FILES = ["./", "style.css", "manifest.webmanifest", "icons/180.png", "icons/192.png", "icons/512.png",
  ...["icons", "words", "connectors", "pictures", "content", "logic", "core", "pet", "games", "skills", "pages"].map(f => `js/${f}.js`)];

self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(APP).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); });
self.addEventListener("activate", e => e.waitUntil(clients.claim()));

// The page asks for this after it has loaded, so the voices never slow down the first screen.
self.addEventListener("message", e => e.waitUntil((async () => {
  const cache = await caches.open(VOICES), have = new Set((await cache.keys()).map(r => r.url));
  const want = allAudio().map(c => new URL(audioFile(c.who, c.text), registration.scope).href), need = want.filter(u => !have.has(u));
  await Promise.all([...have].filter(u => !want.includes(u)).map(u => cache.delete(u)));
  await Promise.all([0, 1, 2, 3].map(async () => { for (let u; (u = need.pop());) await cache.add(u).catch(() => {}); })); // a missed one is fetched next time
})()));

// Phones ask for sound in pieces, and iPhones refuse a whole file in reply.
async function piece(response, range) {
  const all = await response.arrayBuffer(), [, from, to] = /bytes=(\d+)-(\d*)/.exec(range) || [0, 0, ""];
  const start = +from, end = to ? Math.min(+to, all.byteLength - 1) : all.byteLength - 1;
  return new Response(all.slice(start, end + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Content-Range": `bytes ${start}-${end}/${all.byteLength}`, "Content-Length": end - start + 1 } });
}
const keep = async (cacheName, request, response) => { if (response.ok) (await caches.open(cacheName)).put(request, response.clone()); return response; };

self.addEventListener("fetch", e => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== "GET") return;
  if (url.pathname.endsWith(".mp3")) {
    const range = request.headers.get("range");
    e.respondWith((async () => {
      const saved = await caches.match(url.href) || await keep(VOICES, url.href, await fetch(url.href));
      return range && saved.ok ? piece(saved, range) : saved;
    })());
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith((async () => await caches.match(request) || keep(APP, request, await fetch(url.href, { mode: "cors", credentials: "omit" })))());
  } else if (url.origin === location.origin) { // newest version when online, the saved one when not
    e.respondWith(fetch(request.url, { cache: "no-cache" }).then(r => keep(APP, request, r)).catch(async () => await caches.match(request, { ignoreSearch: true }) || caches.match("./")));
  }
});
