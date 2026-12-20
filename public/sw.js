/* INSTAR service worker. Offline school. Kill switch at top. */
const KILL = false;
const CACHE = "instar-1.3.0";
const PRECACHE = [
  "/",
  "/workbench/",
  "/manual/",
  "/husk/",
  "/brood/",
  "/nymph/",
  "/soil/",
  "/tunnel/",
  "/song/",
  "/prime/",
  "/liber/",
  "/emerge/",
  "/css/instar.css",
  "/js/core.js",
  "/js/pages.js",
  "/js/puzzle.js",
  "/js/ciphers.js",
  "/js/stego.js",
  "/js/spec.js",
  "/js/rsa.js",
  "/js/runes.js",
  "/js/workbench.js",
  "/js/page56.js",
  "/fonts/fontshare/fonts.css",
  "/fonts/fontshare/tokens.css",
  "/fonts/fontshare/clash-display/woff2/ClashDisplay-Semibold.woff2",
  "/fonts/fontshare/satoshi/woff2/Satoshi-Regular.woff2",
  "/fonts/fontshare/satoshi/woff2/Satoshi-Medium.woff2",
  "/fonts/fontshare/satoshi/woff2/Satoshi-Bold.woff2",
  "/media/seal.jpg",
  "/media/seal-384.jpg",
  "/media/grain.png",
  "/media/hero-soil.jpg",
  "/media/wing.png",
  "/media/emergence.wav",
  "/library/soil-journal.txt",
  "/static/clutch.txt",
  "/favicon.ico",
  "/icons/icon-192.png",
  "/manifest.webmanifest",
];

const VERSION = CACHE.slice("instar-".length);
/* Pages ask for styles and scripts as /path?v=<version>. Store them the same way. */
const VERSIONED = /^\/(?:css|js)\//;
const PAGE_WAIT_MS = 4000;

function storeKey(path) {
  return VERSIONED.test(path) ? path + "?v=" + VERSION : path;
}

self.addEventListener("install", function (event) {
  if (KILL) {
    self.skipWaiting();
    return;
  }
  event.waitUntil(
    caches
      .open(CACHE)
      .then(function (cache) {
        return Promise.all(
          PRECACHE.map(function (path) {
            return fetch(new Request(path, { cache: "reload" })).then(function (res) {
              if (!res.ok) throw new Error("precache " + path + " " + res.status);
              return cache.put(storeKey(path), res);
            });
          })
        );
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (k) {
              return k !== CACHE;
            })
            .map(function (k) {
              return caches.delete(k);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener("fetch", function (event) {
  if (KILL) {
    event.waitUntil(
      caches.keys().then(function (keys) {
        return Promise.all(keys.map(function (k) { return caches.delete(k); }));
      }).then(function () {
        return self.registration.unregister();
      })
    );
    return;
  }
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf("/cdn-cgi/") === 0) return;

  if (request.headers.has("range")) {
    event.respondWith(ranged(request, url));
    return;
  }

  const accept = request.headers.get("accept") || "";
  const isDoc = request.mode === "navigate" || accept.indexOf("text/html") !== -1;

  if (isDoc) {
    event.respondWith(pageFirst(event, request, url));
  } else {
    event.respondWith(cacheFirst(event, request, url));
  }
});

function remember(event, key, res) {
  if (!res || res.status !== 200 || res.type !== "basic") return;
  const copy = res.clone();
  event.waitUntil(
    caches
      .open(CACHE)
      .then(function (cache) {
        return cache.put(key, copy);
      })
      .catch(function () {})
  );
}

function lookup(key, loose) {
  return caches.open(CACHE).then(function (cache) {
    return cache.match(key, { ignoreVary: true, ignoreSearch: !!loose });
  });
}

/* A saved page for this address, with or without the trailing slash. */
function savedPage(path) {
  return lookup(path).then(function (hit) {
    if (hit) return hit;
    if (path.slice(-1) === "/") return undefined;
    return lookup(path + "/");
  });
}

function offlinePage() {
  const html =
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    "<title>Offline - INSTAR</title>" +
    '<meta name="robots" content="noindex"><meta name="theme-color" content="#080705">' +
    '<link rel="stylesheet" href="/fonts/fontshare/fonts.css">' +
    '<link rel="stylesheet" href="/fonts/fontshare/tokens.css">' +
    '<link rel="stylesheet" href="/css/instar.css?v=' + VERSION + '">' +
    '</head><body><main class="hello miss" id="main"><div class="hello-inner">' +
    '<p class="kicker">Offline</p><h1>The soil is quiet.</h1>' +
    '<p class="disclaimer">This page is not saved on this device yet. Reconnect, then try again.</p>' +
    '<p class="row miss-doors"><a class="btn" href="/">Hello</a>' +
    '<a class="btn quiet" href="/workbench/">Workbench</a>' +
    '<a class="btn quiet" href="/manual/">Field manual</a></p>' +
    "</div></main></body></html>";
  return new Response(html, {
    status: 503,
    statusText: "Offline",
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

/* Pages: fresh from the network. A saved copy answers when the network is slow or gone. */
function pageFirst(event, request, url) {
  const path = url.pathname;
  return new Promise(function (resolve) {
    let done = false;
    function settle(res) {
      if (done || !res) return;
      done = true;
      resolve(res);
    }
    const timer = setTimeout(function () {
      savedPage(path).then(settle);
    }, PAGE_WAIT_MS);
    fetch(request)
      .then(function (res) {
        clearTimeout(timer);
        remember(event, path, res);
        settle(res);
      })
      .catch(function () {
        clearTimeout(timer);
        savedPage(path).then(function (hit) {
          settle(hit || offlinePage());
        });
      });
  });
}

/* Files: the saved copy for this exact address, else the network, else any saved version. */
function cacheFirst(event, request, url) {
  const key = url.pathname + url.search;
  return lookup(key).then(function (hit) {
    if (hit) return hit;
    return fetch(request)
      .then(function (res) {
        remember(event, key, res);
        return res;
      })
      .catch(function (err) {
        return lookup(url.pathname, true).then(function (any) {
          if (any) return any;
          throw err;
        });
      });
  });
}

/* Media players ask for byte ranges. Answer them from the saved file when there is one. */
function ranged(request, url) {
  return lookup(url.pathname, true).then(function (hit) {
    if (!hit) return fetch(request);
    return hit.arrayBuffer().then(function (buf) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
      const size = buf.byteLength;
      let start = 0;
      let end = size - 1;
      if (m && m[1] === "" && m[2] !== "") {
        start = Math.max(0, size - Number(m[2]));
      } else if (m) {
        if (m[1] !== "") start = Number(m[1]);
        if (m[2] !== "") end = Math.min(size - 1, Number(m[2]));
      }
      if (!m || start > end || start >= size) {
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": "bytes */" + size },
        });
      }
      const headers = new Headers(hit.headers);
      headers.set("Content-Range", "bytes " + start + "-" + end + "/" + size);
      headers.set("Content-Length", String(end - start + 1));
      headers.set("Accept-Ranges", "bytes");
      headers.delete("Content-Encoding");
      return new Response(buf.slice(start, end + 1), {
        status: 206,
        statusText: "Partial Content",
        headers: headers,
      });
    });
  });
}
