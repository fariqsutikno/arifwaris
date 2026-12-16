// Service worker Arif Waris: aplikasi tetap terbuka tanpa internet (berkas /assets bernama hash disimpan, halaman
// diambil dari jaringan dulu lalu cadangan), dan menampilkan notifikasi (push dari server kelak, atau lokal dari halaman).
// Naikkan angkanya tiap ada perubahan perilaku cache: activate membuang cache bernama lain (PWA-006, PWA-013).
const CACHE = 'arif-waris-v3';
// Berkas tetap yang dicache sejak install; berkas /assets/ bernama hash dikirim halaman setelah selesai dimuat (PWA-002).
const BERKAS_INTI = ['./', './manifest.webmanifest', './ikon.svg', './ikon-192.png', './ikon-512.png'];
// Font Noto Kufi (mode Arab) dari Google: disajikan dari cache bila ada supaya tetap tampil luring (PWA-004).
const HOST_FONT = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const BATAS_JARINGAN_MS = 8000;

// Satu berkas gagal diambil tidak menggagalkan install.
self.addEventListener('install', kejadian => {
  kejadian.waitUntil(caches.open(CACHE).then(cache => Promise.allSettled(BERKAS_INTI.map(alamat => cache.add(alamat)))).then(() => self.skipWaiting()));
});

self.addEventListener('message', kejadian => {
  if (kejadian.data?.jenis !== 'simpanBerkas' || !Array.isArray(kejadian.data.alamat)) return;
  const sah = kejadian.data.alamat.filter(alamat => typeof alamat === 'string' && (u => u.origin === self.location.origin && u.pathname.includes('/assets/'))(new URL(alamat, self.location.href)));
  kejadian.waitUntil(caches.open(CACHE).then(cache => Promise.allSettled(sah.map(alamat => cache.add(alamat)))));
});
self.addEventListener('activate', kejadian => {
  kejadian.waitUntil(caches.keys()
    .then(nama => Promise.all(nama.filter(isi => isi !== CACHE).map(isi => caches.delete(isi))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', kejadian => {
  const { request } = kejadian;
  const alamat = new URL(request.url);
  if (request.method === 'GET' && HOST_FONT.includes(alamat.hostname)) { kejadian.respondWith(segarkanDiLatar(request)); return; }
  if (request.method !== 'GET' || alamat.origin !== self.location.origin) return;
  const berkasHash = alamat.pathname.includes('/assets/');
  kejadian.respondWith(berkasHash ? cacheDulu(request) : jaringanDulu(request));
});

/** Font: jawaban dari cache bila ada, sambil memperbaruinya dari jaringan; respons opaque (lintas origin) boleh disimpan. */
async function segarkanDiLatar(request) {
  const cache = await caches.open(CACHE);
  const simpanan = await cache.match(request);
  const dariJaringan = fetch(request).then(respons => {
    if (respons.ok || respons.type === 'opaque') void cache.put(request, respons.clone());
    return respons;
  });
  if (simpanan) { void dariJaringan.catch(() => undefined); return simpanan; }
  return dariJaringan;
}

async function cacheDulu(request) {
  const cache = await caches.open(CACHE);
  const simpanan = await cache.match(request);
  if (simpanan) return simpanan;
  const respons = await fetch(request);
  // Host yang menjawab 200 HTML untuk aset hilang jangan dikunci sebagai "JS" selamanya (PWA-011).
  return (respons.headers.get('content-type') ?? '').includes('text/html') ? respons : simpanDari(respons, request, cache);
}

// Hanya navigasi dan berkas statis yang dikenal disimpan; URL lain (mis. API same-origin atau query acak) lewat tanpa dicache (T236f).
const BERKAS_STATIS = /\.(?:webmanifest|png|svg|ico|json|woff2?)$/;

async function jaringanDulu(request) {
  const cache = await caches.open(CACHE);
  const bolehSimpan = request.mode === 'navigate' || BERKAS_STATIS.test(new URL(request.url).pathname);
  try {
    const respons = await jaringanDenganBatas(request);
    return bolehSimpan ? simpanDari(respons, request, cache) : respons;
  } catch (galat) {
    const cadangan = (await cache.match(request, { ignoreSearch: true })) ?? (request.mode === 'navigate' ? await cache.match('./', { ignoreSearch: true }) : undefined);
    if (cadangan) return cadangan;
    throw galat;
  }
}

/** Jaringan yang menggantung (sinyal lemah) dibatalkan setelah batas dan jatuh ke cache, bukan menahan halaman tanpa akhir. */
async function jaringanDenganBatas(request) {
  const pembatal = new AbortController();
  const pewaktu = setTimeout(() => pembatal.abort(), BATAS_JARINGAN_MS);
  try {
    return await fetch(request, { signal: pembatal.signal });
  } finally {
    clearTimeout(pewaktu);
  }
}

// Navigasi disimpan tanpa query supaya tiap ?param tidak menambah satu entri baru.
function simpanDari(respons, request, cache) {
  if (respons.ok) {
    const alamat = new URL(request.url);
    const kunci = request.mode === 'navigate' ? alamat.origin + alamat.pathname : request;
    void cache.put(kunci, respons.clone());
  }
  return respons;
}

self.addEventListener('push', kejadian => {
  let data = {};
  try { data = kejadian.data ? kejadian.data.json() : {}; } catch { /* isi push rusak: tetap tampilkan notifikasi kosong */ }
  kejadian.waitUntil(self.registration.showNotification(data.judul ?? 'LabWaris', {
    body: data.isi ?? '', icon: './ikon-192.png', badge: './ikon-192.png', data: { tautan: data.tautan ?? './' },
  }));
});

self.addEventListener('notificationclick', kejadian => {
  kejadian.notification.close();
  const diminta = new URL(kejadian.notification.data?.tautan ?? './', self.location.href);
  // Tautan dari push hanya boleh ke origin sendiri (PWA-006).
  const tujuan = (diminta.origin === self.location.origin ? diminta : new URL('./', self.location.href)).href;
  kejadian.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(daftar => {
    const terbuka = daftar.find(klien => 'focus' in klien);
    return terbuka ? terbuka.focus().then(klien => klien.navigate(tujuan)) : self.clients.openWindow(tujuan);
  }));
});
