// Alligator Games – service worker
// Virtual file server for games at /__g/<gameId>/<path>, plus PWA app shell.

const SHELL = 'ag-shell-v6';
const CDN = ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

const PRE = [
  './',
  'index.html',
  'catalog.txt',
  'account.js',
  'achievements.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Inter:wght@400;500;600&display=swap'
];

self.addEventListener('install', e => {
  self.skipWaiting();

  e.waitUntil(
    caches.open(SHELL).then(c =>
      Promise.all(
        PRE.map(u =>
          fetch(u, {
            cache: 'reload',
            mode: u.startsWith('http') ? 'no-cors' : 'same-origin'
          })
          .then(r => {
            if (r.ok || r.type === 'opaque') {
              return cacheResponse(c, u, r);
            }
          })
          .catch(() => {})
        )
      )
    )
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    Promise.all([
      clients.claim(),
      caches.keys().then(ks =>
        Promise.all(
          ks.filter(k => k.startsWith('ag-shell-') && k !== SHELL)
            .map(k => caches.delete(k))
        )
      )
    ])
  );
});

const race = (p, ms) => Promise.race([
  p,
  new Promise((_, no) => setTimeout(() => no(Error('timeout')), ms))
]);

// Cache without ever allowing a failed clone or cache write to break a request.
function cacheResponse(cache, request, response) {
  if (
    !response ||
    !(response.ok || response.type === 'opaque') ||
    response.bodyUsed
  ) {
    return Promise.resolve();
  }

  try {
    const copy = response.clone();

    return Promise.resolve(cache.put(request, copy))
      .catch(() => {});
  } catch {
    return Promise.resolve();
  }
}

// App-shell requests.
async function shellFetch(q) {
  const c = await caches.open(SHELL);
  const u = new URL(q.url);
  const nav = q.mode === 'navigate';
  const fresh = nav || /catalog|account\.js/.test(u.pathname);

  const hit = await c.match(q, { ignoreSearch: nav });

  const net = fetch(q).then(r => {
    void cacheResponse(c, q, r);
    return r;
  });

  net.catch(() => {});

  if (fresh) {
    try {
      return await race(net, 3000);
    } catch {
      return hit ||
        (nav && (
          (await c.match('index.html')) ||
          (await c.match('./'))
        )) ||
        Response.error();
    }
  }

  if (hit) return hit;

  try {
    return await net;
  } catch {
    return Response.error();
  }
}

// External game assets.
async function extFetch(e) {
  const q = e.request;
  const c = await caches.open('ag-ext');

  const hit = await c.match(q, { ignoreVary: true });

  if (hit) {
    fetch(q)
      .then(r => cacheResponse(c, q, r))
      .catch(() => {});

    return hit;
  }

  let g = (q.referrer || '').includes('/__g/');

  try {
    if (!g && e.clientId) {
      g = ((await clients.get(e.clientId))?.url || '')
        .includes('/__g/');
    }
  } catch {}

  try {
    const r = await fetch(q);

    if (g) void cacheResponse(c, q, r);

    return r;
  } catch {
    return Response.error();
  }
}

// ===== Game file serving =====

const IMG = /\.(png|jpe?g|gif|webp|avif|bmp|ico|svg)$/i;
const AUD = /\.(mp3|ogg|wav|m4a|aac|flac|opus)$/i;

function wav() {
  const b = new Uint8Array(46);
  const d = new DataView(b.buffer);

  const s = (o, t) =>
    [...t].forEach((c, i) => b[o + i] = c.charCodeAt(0));

  s(0, 'RIFF');
  d.setUint32(4, 38, true);
  s(8, 'WAVEfmt ');
  d.setUint32(16, 16, true);
  d.setUint16(20, 1, true);
  d.setUint16(22, 1, true);
  d.setUint32(24, 8000, true);
  d.setUint32(28, 8000, true);
  d.setUint16(32, 1, true);
  d.setUint16(34, 8, true);
  s(36, 'data');
  d.setUint32(40, 2, true);
  b[44] = b[45] = 128;

  return b;
}

function ghost(p) {
  const h = {
    'Cache-Control': 'no-store',
    'X-AG-Ghost': '1'
  };

  if (IMG.test(p)) {
    return new Response(
      '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
      {
        headers: {
          ...h,
          'Content-Type': 'image/svg+xml'
        }
      }
    );
  }

  if (AUD.test(p)) {
    return new Response(wav(), {
      headers: {
        ...h,
        'Content-Type': 'audio/wav'
      }
    });
  }

  return null;
}

// Case-insensitive game cache index.
const IDX = new Map();

async function norm(id) {
  const m = IDX.get(id);

  if (m && Date.now() - m.t < 5000) {
    return m.map;
  }

  const c = await caches.open('g-' + id);
  const map = new Map();

  for (const k of await c.keys()) {
    let p = new URL(k.url).pathname;

    try {
      p = decodeURIComponent(p);
    } catch {}

    map.set(p.toLowerCase(), k);
  }

  IDX.set(id, {
    t: Date.now(),
    map
  });

  return map;
}

// Read uncached files from the parent launcher.
async function liveRead(id, p) {
  for (const c of await clients.matchAll({ type: 'window' })) {
    if (c.url.includes('/__g/')) continue;

    for (let t = 0; t < 2; t++) {
      const r = await new Promise(ok => {
        const ch = new MessageChannel();
        let settled = false;

        const finish = value => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          ok(value);
        };

        const timer = setTimeout(() => finish(null), 10000);

        ch.port1.onmessage = m => finish(m.data);

        try {
          c.postMessage(
            { id, p },
            [ch.port2]
          );
        } catch {
          finish(null);
        }
      });

      if (r) {
        return new Response(r.b, {
          headers: {
            'Content-Type': r.t,
            'Cache-Control': 'no-store'
          }
        });
      }
    }
  }

  return null;
}

async function serve2(u, id, p) {
  const c = await caches.open('g-' + id);

  let hit = await c.match(u.origin + u.pathname);

  if (!hit && (p === '' || p.endsWith('/'))) {
    hit = await c.match(u.origin + u.pathname + 'index.html');
  }

  if (!hit) {
    let d = u.pathname;

    try {
      d = decodeURIComponent(d);
    } catch {}

    const k = (await norm(id)).get(d.toLowerCase());

    if (k) {
      hit = await c.match(k);
    }
  }

  if (hit) return hit;

  return (
    (await liveRead(id, p)) ||
    ghost(p) ||
    new Response('Not found: ' + p, { status: 404 })
  );
}

// ===== Fetch routing =====

self.addEventListener('fetch', e => {
  const q = e.request;
  const u = new URL(q.url);

  // Explicit raw network requests bypass the service worker cache.
  if (q.headers.has('x-ag-raw')) {
    e.respondWith(fetch(q));
    return;
  }

  const m = u.pathname.match(/\/__g\/([^/]+)\/(.*)$/);

  if (m) {
    let p = m[2];

    try {
      p = decodeURIComponent(p);
    } catch {}

    e.respondWith(
      serve2(u, m[1], p).then(r => inj(r, q.destination))
    );

    return;
  }

  // Supabase requests always go directly to the network.
  if (u.hostname.endsWith('.supabase.co')) return;

  if (
    q.method !== 'GET' ||
    q.headers.has('range') ||
    !/^https?:$/.test(u.protocol)
  ) {
    return;
  }

  if (u.origin === location.origin) {
    e.respondWith(shellFetch(q));
  } else if (CDN.includes(u.hostname)) {
    e.respondWith(shellFetch(q));
  } else {
    e.respondWith(extFetch(e));
  }
});

// ===== Game injection =====

function inject() {
  if (window.__ag) return;

  const ag = window.__ag = {
    mute: false,
    vol: 1,
    speed: 1,
    paused: false,
    frames: 0,
    gains: new Map(),
    ans: new Map(),
    hap: 0,
    rv: navigator.vibrate
      ? navigator.vibrate.bind(navigator)
      : null,
    ht: 0,
    els: new Set(),
    om: new Map(),
    pe: new Set(),
    held: [],
    mx: null,
    my: null
  };

  try {
    ag.mute = parent.localStorage.agmute === '1';

    ag.vol =
      (JSON.parse(parent.localStorage.agopts || '{}').vol ?? 100) / 100;
  } catch {}

  const orig = {
    now: performance.now.bind(performance),
    dnow: Date.now.bind(Date),
    st: window.setTimeout.bind(window),
    si: window.setInterval.bind(window)
  };

  let vt = 0;
  let last = 0;
  let patched = false;

  const adv = () => {
    const r = orig.now();

    vt += (r - last) * (ag.paused ? 0 : ag.speed);
    last = r;

    return vt;
  };

  const install = () => {
    if (patched) return;

    patched = true;

    vt = last = orig.now();

    const d0 = orig.dnow() - vt;

    performance.now = () => adv();
    Date.now = () => d0 + adv();

    window.setTimeout = (f, d, ...a) =>
      orig.st(f, (d || 0) / (ag.speed || 1), ...a);

    window.setInterval = (f, d, ...a) =>
      orig.si(f, (d || 0) / (ag.speed || 1), ...a);
  };

  const raf = window.requestAnimationFrame.bind(window);

  window.requestAnimationFrame = cb =>
    raf(t => {
      if (ag.paused) {
        ag.held.push(cb);
        return;
      }

      ag.frames++;

      cb(patched ? adv() : t);
    });

  document.addEventListener('pointermove', e => {
    ag.mx = e.clientX;
    ag.my = e.clientY;
  }, true);

  // Master audio gain.
  const oc = AudioNode.prototype.connect;

  AudioNode.prototype.connect = function(d, ...a) {
    if (
      typeof AudioDestinationNode !== 'undefined' &&
      d instanceof AudioDestinationNode
    ) {
      const c = this.context;

      let g = ag.gains.get(c);

      if (!g) {
        g = c.createGain();
        g.gain.value = ag.mute ? 0 : ag.vol;

        oc.call(g, d);

        ag.gains.set(c, g);
      }

      if (this !== g) {
        let an = ag.ans.get(c);

        if (!an) {
          an = c.createAnalyser();
          an.fftSize = 512;

          const z = c.createGain();
          z.gain.value = 0;

          oc.call(an, z);
          oc.call(z, c.destination);

          ag.ans.set(c, an);
        }

        oc.call(this, an);
        oc.call(this, g, ...a);

        return d;
      }
    }

    return oc.call(this, d, ...a);
  };

  const pl = HTMLMediaElement.prototype.play;

  HTMLMediaElement.prototype.play = function() {
    ag.els.add(this);

    if (ag.vol !== 1) {
      try {
        this.volume = ag.vol;
      } catch {}
    }

    if (ag.mute) {
      if (!ag.om.has(this)) {
        ag.om.set(this, this.muted);
      }

      this.muted = true;
    }

    return pl.apply(this, arguments);
  };

  const media = () => {
    document.querySelectorAll('audio,video').forEach(e => ag.els.add(e));
    return ag.els;
  };

  ag.setMute = m => {
    ag.mute = m;

    ag.gains.forEach(g => {
      g.gain.value = m ? 0 : ag.vol;
    });

    media().forEach(e => {
      if (m) {
        if (!ag.om.has(e)) ag.om.set(e, e.muted);
        e.muted = true;
      } else {
        e.muted = ag.om.get(e) ?? false;
        ag.om.delete(e);
      }
    });
  };

  ag.setVol = v => {
    ag.vol = v;

    ag.gains.forEach(g => {
      g.gain.value = ag.mute ? 0 : v;
    });

    media().forEach(e => {
      try {
        e.volume = v;
      } catch {}
    });
  };

  ag.setSpeed = s => {
    if (patched) adv();

    ag.speed = s;

    if (s !== 1) install();
  };

  ag.setPause = p => {
    if (p === ag.paused) return;

    if (p) {
      install();
      adv();

      ag.paused = true;

      ag.gains.forEach((g, c) => {
        if (c.suspend) c.suspend().catch(() => {});
      });

      media().forEach(e => {
        if (!e.paused) {
          e.pause();
          ag.pe.add(e);
        }
      });
    } else {
      last = orig.now();
      ag.paused = false;

      ag.gains.forEach((g, c) => {
        if (c.resume) c.resume().catch(() => {});
      });

      ag.pe.forEach(e => {
        e.play().catch(() => {});
      });

      ag.pe.clear();

      ag.held.splice(0).forEach(cb => {
        window.requestAnimationFrame(cb);
      });
    }
  };

  // Audio haptics.
  if (ag.rv) {
    navigator.vibrate = p => ag.hap ? true : ag.rv(p);
  }

  ag.setHaptic = on => {
    on = !!on;

    if (on === ag.hap && (ag.ht || !on)) return;

    ag.hap = on;

    clearInterval(ag.ht);
    ag.ht = 0;

    if (!on) {
      ag.rv && ag.rv(0);
      return;
    }

    const buf = new Float32Array(512);
    const T = 50;

    ag.ht = orig.si(() => {
      if (ag.paused || document.hidden) return;

      let pk = 0;

      ag.ans.forEach(an => {
        an.getFloatTimeDomainData(buf);

        let s = 0;

        for (let i = 0; i < buf.length; i++) {
          s += buf[i] * buf[i];
        }

        pk = Math.max(pk, Math.sqrt(s / buf.length));
      });

      const lv = Math.min(1, Math.sqrt(pk) * 1.6);

      if (lv < 0.04) {
        ag.rv(0);
      } else {
        ag.rv(Math.max(4, Math.round(T * lv)));
      }
    }, T);
  };

  // Auto-click.
  let ai = 0;

  ag.setAuto = n => {
    clearInterval(ai);
    ai = 0;

    if (!n) return;

    ai = orig.si(() => {
      if (ag.paused) return;

      const x = ag.mx ?? innerWidth / 2;
      const y = ag.my ?? innerHeight / 2;

      const el = document.elementFromPoint(x, y) || document.body;

      const o = {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
        button: 0,
        view: window
      };

      for (const t of [
        'pointerdown',
        'mousedown',
        'pointerup',
        'mouseup',
        'click'
      ]) {
        el.dispatchEvent(
          t[0] === 'p'
            ? new PointerEvent(t, {
                ...o,
                pointerType: 'mouse',
                isPrimary: true
              })
            : new MouseEvent(t, o)
        );
      }
    }, 1000 / n);
  };
}

// ===== Per-game storage namespacing =====

function shim(idArg) {
  const W = typeof window !== 'undefined' ? window : self;

  const m = idArg
    ? [0, idArg]
    : location.pathname.match(/\/__g\/([^/]+)\//);

  if (!m || W.__gs) return;

  W.__gs = 1;

  const id = idArg || decodeURIComponent(m[1]);
  const P = 'g:' + id + ':';
  const own = Object.hasOwn;

  const store = name => {
    try {
      const real = W[name];

      if (!real) return;

      const mine = () => {
        const o = [];

        for (let i = 0; i < real.length; i++) {
          const k = real.key(i);

          if (k.startsWith(P)) {
            o.push(k.slice(P.length));
          }
        }

        return o;
      };

      const api = {
        getItem: k => real.getItem(P + k),
        setItem: (k, v) => real.setItem(P + k, v),
        removeItem: k => real.removeItem(P + k),
        clear: () => mine().forEach(k => real.removeItem(P + k)),
        key: i => mine()[i] ?? null
      };

      const px = new Proxy({}, {
        get: (t, k) =>
          k === 'length'
            ? mine().length
            : typeof k !== 'string'
              ? undefined
              : own(api, k)
                ? api[k]
                : (real.getItem(P + k) ?? undefined),

        set: (t, k, v) => {
          real.setItem(P + k, v);
          return true;
        },

        deleteProperty: (t, k) => {
          real.removeItem(P + k);
          return true;
        },

        has: (t, k) =>
          typeof k === 'string' &&
          (own(api, k) || real.getItem(P + k) !== null),

        ownKeys: () => mine(),

        getOwnPropertyDescriptor: (t, k) =>
          typeof k === 'string' && real.getItem(P + k) !== null
            ? {
                value: real.getItem(P + k),
                enumerable: true,
                configurable: true,
                writable: true
              }
            : undefined
      });

      Object.defineProperty(W, name, {
        get: () => px,
        configurable: true
      });
    } catch {}
  };

  store('localStorage');
  store('sessionStorage');

  // IndexedDB namespace.
  try {
    const idb = W.indexedDB;

    const w = {
      open: (n, v) =>
        v === undefined
          ? idb.open(P + n)
          : idb.open(P + n, v),

      deleteDatabase: n => idb.deleteDatabase(P + n),

      cmp: (a, b) => idb.cmp(a, b),

      databases: async () =>
        (await idb.databases())
          .filter(d => d.name.startsWith(P))
          .map(d => ({
            ...d,
            name: d.name.slice(P.length)
          }))
    };

    Object.defineProperty(W, 'indexedDB', {
      get: () => w,
      configurable: true
    });
  } catch {}

  // Cache Storage namespace.
  try {
    const cs = W.caches;

    if (cs) {
      const w = {
        open: n => cs.open(P + n),

        has: n => cs.has(P + n),

        delete: n => cs.delete(P + n),

        keys: async () =>
          (await cs.keys())
            .filter(k => k.startsWith(P))
            .map(k => k.slice(P.length)),

        match: async (rq, o) => {
          for (const k of await w.keys()) {
            const r = await (await cs.open(P + k)).match(rq, o);

            if (r) return r;
          }
        }
      };

      Object.defineProperty(W, 'caches', {
        get: () => w,
        configurable: true
      });
    }
  } catch {}

  // Origin Private File System namespace.
  try {
    const s = W.navigator.storage;

    if (s && s.getDirectory) {
      const od = s.getDirectory.bind(s);

      s.getDirectory = async () =>
        (await od()).getDirectoryHandle('g_' + id, {
          create: true
        });
    }
  } catch {}

  // Blob workers.
  try {
    const OW = W.Worker;

    if (OW && typeof window !== 'undefined') {
      W.Worker = function(url, o) {
        let u = String(url);

        if (u.startsWith('blob:')) {
          const src =
            '(' + shim + ')(' + JSON.stringify(id) + ');' +
            (
              o && o.type === 'module'
                ? 'await import(' + JSON.stringify(u) + ');'
                : 'importScripts(' + JSON.stringify(u) + ');'
            );

          u = URL.createObjectURL(
            new Blob([src], {
              type: 'text/javascript'
            })
          );
        }

        return new OW(u, o);
      };

      W.Worker.prototype = OW.prototype;
    }
  } catch {}
}

// ===== Injection =====

const INJ =
  '<script>(' + shim + ')();(' + inject + ')()</script>';

async function inj(r, dest) {
  const ct = r.headers.get('Content-Type') || '';

  // Worker scripts.
  if (/worker/.test(dest || '')) {
    if (!/javascript|ecmascript/i.test(ct)) {
      return r;
    }

    return new Response(
      '(' + shim + ')();' + await r.text(),
      {
        status: r.status,
        headers: {
          'Content-Type': ct,
          'Cache-Control': 'no-store'
        }
      }
    );
  }

  // Only inject into HTML documents.
  if (!/text\/html/i.test(ct)) {
    return r;
  }

  let t = await r.text();

  const re = [
    /<head[^>]*>/i,
    /<html[^>]*>/i,
    /<!doctype[^>]*>/i
  ].find(x => x.test(t));

  t = re
    ? t.replace(re, m => m + INJ)
    : INJ + t;

  return new Response(t, {
    status: r.status,
    headers: {
      'Content-Type': ct,
      'Cache-Control': 'no-store'
    }
  });
}
