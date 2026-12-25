// Layar yang tidak ikut unduhan pertama (T269b). Layar yang sedang dibuka dimuat lebih dulu; sisanya menyusul lewat
// muatSemuaLayar() supaya perpindahan berikutnya langsung tampil dan tetap bisa dibuka saat luring.
// Bukan React.lazy: lazy selalu menunda satu gambar walau berkasnya sudah ada, sehingga layar sempat kosong.
import { createElement, type ComponentType } from 'react';

const daftarPemuat: Array<() => Promise<void>> = [];
let semuaSiap = false;

/** `ambil` = pemilih layar dari modulnya. Belum siap → komponen menunda (Suspense di main.tsx, transisi di useRute). */
function layarMalas<Modul, Prop extends object>(muat: () => Promise<Modul>, ambil: (modul: Modul) => ComponentType<Prop>) {
  let Layar: ComponentType<Prop> | undefined;
  let janji: Promise<void> | undefined;
  let gagal: { galat: unknown } | undefined;
  const siapkan = () => (janji ??= muat().then(modul => { Layar = ambil(modul); }, galat => { gagal = { galat }; }));
  // Gagal muat (luring, versi lama di server sudah diganti) ditangani BatasGalat; pindah halaman mencoba lagi.
  window.addEventListener('hashchange', () => { if (gagal) { gagal = undefined; janji = undefined; } });
  daftarPemuat.push(siapkan);
  return function LayarMalas(prop: Prop) {
    if (Layar) return createElement(Layar, prop);
    if (gagal) throw gagal.galat;
    throw siapkan();
  };
}

export async function muatSemuaLayar(): Promise<void> {
  await Promise.all(daftarPemuat.map(siapkan => siapkan()));
  semuaSiap = true;
}
export const semuaLayarSiap = (): boolean => semuaSiap;

// Layar Lab berganti lewat keadaan, bukan alamat (tanpa transisi), jadi dimuat sebagai satu berkas: siap satu = siap semua.
const muatLab = () => import('./lab/layarLab');
export const AwalHitung = layarMalas(muatLab, modul => modul.AwalHitung);
export const PintuLab = layarMalas(muatLab, modul => modul.PintuLab);
export const Wizard = layarMalas(muatLab, modul => modul.Wizard);
export const PilihanMenunggu = layarMalas(muatLab, modul => modul.PilihanMenunggu);
export const Hasil = layarMalas(muatLab, modul => modul.Hasil);

export const Belajar = layarMalas(() => import('./belajar/Belajar'), modul => modul.Belajar);
export const Materi = layarMalas(() => import('./belajar/Materi'), modul => modul.Materi);
export const BlokMateri = layarMalas(() => import('./belajar/Materi'), modul => modul.BlokMateri);
export const ContohJadi = layarMalas(() => import('./belajar/ContohJadi'), modul => modul.ContohJadi);
export const Latihan = layarMalas(() => import('./belajar/Latihan'), modul => modul.Latihan);
export const Faq = layarMalas(() => import('./belajar/Faq'), modul => modul.Faq);
export const TanyaJawab = layarMalas(() => import('./belajar/TanyaJawab'), modul => modul.TanyaJawab);
export const Glosarium = layarMalas(() => import('./belajar/Glosarium'), modul => modul.Glosarium);
export const Rujukan = layarMalas(() => import('./rujukan/Rujukan'), modul => modul.Rujukan);
export const HalamanRiwayat = layarMalas(() => import('./Riwayat'), modul => modul.HalamanRiwayat);
export const Peringkat = layarMalas(() => import('./Peringkat'), modul => modul.Peringkat);
export const HalamanProfil = layarMalas(() => import('./profil/HalamanProfil'), modul => modul.HalamanProfil);
export const HalamanPengaturan = layarMalas(() => import('./profil/HalamanPengaturan'), modul => modul.HalamanPengaturan);
export const HalamanProfilPublik = layarMalas(() => import('./profil/HalamanProfilPublik'), modul => modul.HalamanProfilPublik);
export const KasusDibagikan = layarMalas(() => import('./KasusDibagikan'), modul => modul.KasusDibagikan);
export const PercakapanAmin = layarMalas(() => import('./PercakapanAmin'), modul => modul.PercakapanAmin);
export const Tentang = layarMalas(() => import('./Tentang'), modul => modul.Tentang);
export const Privasi = layarMalas(() => import('./Privasi'), modul => modul.Privasi);
export const Syarat = layarMalas(() => import('./Syarat'), modul => modul.Syarat);
