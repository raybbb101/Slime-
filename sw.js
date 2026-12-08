// スライムのへや：オフラインでも開けるように、読みこんだものをとっておく
const CACHE = "slime-v6";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/favicon-32.png"];
// バージョンが URL に入っている外部のもの（three.js・cannon-es・MediaPipe・フォント）は、一度とったら使いまわす
const LONG = ["cdn.jsdelivr.net", "storage.googleapis.com", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate", e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch", e=>{
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin){
    // 自分のページ：まずネットから（新しい版がすぐ届く）、だめならとっておいた物
    e.respondWith(fetch(req).then(res=>{
      if (res.ok){ const copy = res.clone(); caches.open(CACHE).then(c=>c.put(req, copy)); }
      return res;
    }).catch(()=>caches.match(req).then(r=>r || caches.match("./index.html"))));
  } else if (LONG.includes(url.hostname)){
    e.respondWith(caches.match(req).then(hit=>hit || fetch(req).then(res=>{
      if (res.ok || res.type === "opaque"){ const copy = res.clone(); caches.open(CACHE).then(c=>c.put(req, copy)); }
      return res;
    })));
  }
});
