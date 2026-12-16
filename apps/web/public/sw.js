// Service worker Arif Waris: aplikasi tetap terbuka tanpa internet (berkas /assets bernama hash disimpan, halaman
// diambil dari jaringan dulu lalu cadangan), dan menampilkan notifikasi (push dari server kelak, atau lokal dari halaman).
// Naikkan angkanya tiap ada perubahan perilaku cache: activate membuang cache bernama lain (PWA-006, PWA-013).
const CACHE = 'arif-waris-v2';
const BATAS_JARINGAN_MS = 8000;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', kejadian => {
  kejadian.waitUntil(caches.keys()
    .then(nama => Promise.all(nama.filter(isi => isi !== CACHE).map(isi => caches.delete(isi))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', kejadian => {
  const { request } = kejadian;
  const alamat = new URL(request.url);
  if (request.method !== 'GET' || alamat.origin !== self.location.origin) return;
  const berkasHash = alamat.pathname.includes('/assets/');
  kejadian.respondWith(berkasHash ? cacheDulu(request) : jaringanDulu(request));
});

async function cacheDulu(request) {
  const cache = await caches.open(CACHE);
  const simpanan = await cache.match(request);
  if (simpanan) return simpanan;
  const respons = await fetch(request);
  // Host yang menjawab 200 HTML untuk aset hilang jangan dikunci sebagai "JS" selamanya (PWA-011).
  return (respons.headers.get('content-type') ?? '').includes('text/html') ? respons : simpanDari(respons, request, cache);
}

async function jaringanDulu(request) {
  const cache = await caches.open(CACHE);
  try {
    return simpanDari(await jaringanDenganBatas(request), request, cache);
  } catch (galat) {
    const cadangan = (await cache.match(request)) ?? (request.mode === 'navigate' ? await cache.match('./', { ignoreSearch: true }) : undefined);
    if (cadangan) return cadangan;
    throw galat;
  }
}

/** Jaringan yang menggantung (sinyal lemah) jatuh ke cache setelah batas, bukan menahan halaman tanpa akhir. */
function jaringanDenganBatas(request) {
  return Promise.race([fetch(request), new Promise((_, tolak) => setTimeout(() => tolak(new Error('jaringan lambat')), BATAS_JARINGAN_MS))]);
}

function simpanDari(respons, request, cache) {
  if (respons.ok) void cache.put(request, respons.clone());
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
