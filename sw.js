/* مصحف — service worker: كل حاجة محفوظة على الجهاز */
var VER = "moshaf-v7";
var CORE = [
  "./",
  "index.html",
  "styles.css",
  "app.js",
  "adhan.js",
  "quran.json",
  "mushaf.json",
  "uthmanic.woff2",
  "manifest.webmanifest",
  "amiri-quran.woff2",
  "adhan.mp3",
  "s001.mp3",
  "s108.mp3",
  "s112.mp3",
  "s113.mp3",
  "s114.mp3",
  "icon-192.png",
  "icon-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(VER).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return c.add(new Request(u, { cache: "reload" })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== VER && k.indexOf("moshaf-audio") !== 0) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).catch(function () { return caches.match("index.html"); })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(VER).then(function (c) { c.put(req, copy); }).catch(function () {});
        }
        return res;
      }).catch(function () { return caches.match("index.html"); });
    })
  );
});
