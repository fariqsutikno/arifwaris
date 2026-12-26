// Menyusun keluarga, menjawab pertanyaan, dan membaca angka engine; dipakai uji daftar pertanyaan dan uji acak.
import type { IdOrang, KunciAhliWaris, Orang } from '@waris/engine';
import { jalankan } from '@waris/latihan';
import { tambahAhliWaris, ubahOrang } from '../../checklist';
import type { Kasus } from '../../kasus';
import { daftarAlmarhum } from '../../keadaanDasar';
import { idKehamilan, orangTetap, tentangKehamilan } from '../kerabat';
import { centang, jawabPilihan } from '../perubahan';
import { daftarKartu, kurangOrang, type Pertanyaan } from '../pertanyaan';
import { beriNama } from './alat';

// ─── Menyusun keluarga ────────────────────────────────────────────────────────

/** `wafat` = sudah dipilih wafat tetapi kapannya belum. */
type Keadaan = 'hidup' | 'wafat' | 'sebelum' | 'sesudah' | 'belumTahu';
interface Opsi { nama?: string; ubah?: Partial<Orang> }

export function isi(kasus: Kasus, milik: IdOrang, kunci: KunciAhliWaris, keadaan: Keadaan = 'hidup', { nama, ubah }: Opsi = {}): { kasus: Kasus; id: IdOrang } {
  const graf = tambahAhliWaris(kasus.graf, milik, kunci, { tebakOrangTua: false });
  // Bisa orang baru, bisa penghubung yang kini diisi (mis. ayah sesudah saudara).
  const id = Object.keys(graf.orang).find(satu => !graf.orang[satu]!.penghubung && (!kasus.graf.orang[satu] || !!kasus.graf.orang[satu]!.penghubung))!;
  const status = keadaan === 'sebelum' || keadaan === 'wafat' ? { statusHidup: 'wafat' as const }
    : keadaan === 'belumTahu' ? { statusHidup: 'tidakDiketahui' as const } : {};
  const dasar: Kasus = { ...kasus, graf: ubahOrang(graf, id, { ...status, ...ubah }),
    ...(keadaan === 'sesudah' ? { urutanWafat: [...kasus.urutanWafat, id] } : {}),
    ...(keadaan === 'wafat' ? { belumDiisi: [...(kasus.belumDiisi ?? []), id] } : {}) };
  return { kasus: nama ? beriNama(dasar, id, nama) : dasar, id };
}

/** Beberapa orang sekaligus di bawah satu `milik`; menyerahkan id-nya menurut urutan. */
export function susun(awal: Kasus, ...daftar: Array<[milik: IdOrang, kunci: KunciAhliWaris, keadaan?: Keadaan, opsi?: Opsi]>): { kasus: Kasus; id: IdOrang[] } {
  return daftar.reduce<{ kasus: Kasus; id: IdOrang[] }>((hasil, [milik, kunci, keadaan, opsi]) => {
    const satu = isi(hasil.kasus, milik, kunci, keadaan, opsi);
    return { kasus: satu.kasus, id: [...hasil.id, satu.id] };
  }, { kasus: awal, id: [] });
}

export const jawab = (kasus: Kasus, ...pasangan: Array<[string, string]>): Kasus => ({ ...kasus, jawaban: { ...kasus.jawaban, ...Object.fromEntries(pasangan) } });
export const semua = (kasus: Kasus): Pertanyaan[] => daftarKartu(kasus).flatMap(kartu => kartu.daftar);
export const cari = (kasus: Kasus, id: string) => semua(kasus).find(p => p.id === id);
export const diKartu = (kasus: Kasus, milik: IdOrang) => daftarKartu(kasus).find(kartu => kartu.milik === milik)!.daftar.map(p => p.id);

/** Menjawab semua yang kurang dengan jawaban paling pendek: tidak ada, wafat lebih dulu, Islam semua, tidak ada penyebab. */
export function lengkapi(awal: Kasus): Kasus {
  const MAKS_LANGKAH = 200;
  let kasus = awal;
  for (let langkah = 0; langkah < MAKS_LANGKAH; langkah++) {
    const p = semua(kasus).find(satu => satu.kurang !== null);
    if (!p) return kasus;
    kasus = jawabSatu(kasus, p);
  }
  throw new Error(`buntu di ${JSON.stringify(semua(kasus).find(satu => satu.kurang !== null))}`);
}
export function jawabSatu(kasus: Kasus, p: Pertanyaan): Kasus {
  const kabar = p.orang.find(id => kurangOrang(kasus, id) === 'kabar');
  if (kabar) return jawab(kasus, [`hilang:${kabar}`, 'tidak']);
  if (p.bentuk === 'tetap') {
    return p.kunci.filter(kunci => !orangTetap(kasus, p.milik, kunci)).reduce((hasil, kunci) => isi(hasil, p.milik, kunci, 'sebelum').kasus, kasus);
  }
  if (tentangKehamilan(p.id)) return jawabPilihan(kasus, p, 'tidak');
  if (p.bentuk === 'anakSiapa') return jawab(kasus, ...p.calon!.map((id): [string, string] => [`anakSiapa:${p.milik}:${id}`, 'tidak']));
  if (p.id.startsWith('urutan:')) {
    const urutan = daftarAlmarhum(kasus);
    return jawab(kasus, [p.id, p.id.split(':').slice(1).sort((a, b) => urutan.indexOf(a) - urutan.indexOf(b))[0]!]);
  }
  return jawab(kasus, [p.id, p.id.startsWith('agama:') ? 'ya' : 'tidak']);
}
/** Mencentang atau melepas `calon` di pertanyaan kehamilan kartu `milik`; laki-laki = istrinya yang tidak tercatat. */
export const centangHamil = (kasus: Kasus, milik: IdOrang, calon: IdOrang, ya = true): Kasus => centang(kasus, cari(kasus, idKehamilan(milik))!, calon, ya);
/** Bagian akhir tiap penerima atas harta almarhum pertama. */
const fpb = (a: bigint, b: bigint): bigint => (b === 0n ? a : fpb(b, a % b));
export const pecahan = (atas: bigint, bawah: bigint): string => `${atas / fpb(atas, bawah)}/${bawah / fpb(atas, bawah)}`;
export function bagian(kasus: Kasus): Record<IdOrang, string> {
  const tampil = jalankan(kasus);
  if ((tampil.jenis !== 'biasa' && tampil.jenis !== 'munasakhat') || tampil.hasil.status !== 'OK') throw new Error(JSON.stringify(tampil, (_, v) => (typeof v === 'bigint' ? `${v}` : v)));
  let saham: Array<[IdOrang, bigint]>; let jamiah: bigint;
  if (tampil.jenis === 'munasakhat') {
    const hasil = tampil.hasil as Extract<typeof tampil.hasil, { status: 'OK' }>;
    [saham, jamiah] = [Object.entries(hasil.saham), hasil.jamiah];
  } else {
    const { tabel } = tampil.hasil as Extract<typeof tampil.hasil, { status: 'OK' }>;
    const { tashih, radd, aul, ashl } = tabel.totalKolom;
    saham = tabel.baris.flatMap(baris => Object.entries(baris.perOrang).map(([id, satu]): [IdOrang, bigint] => [id, satu.saham]));
    jamiah = (tashih ?? radd ?? aul ?? ashl)!;
  }
  return Object.fromEntries(saham.filter(([, n]) => n > 0n).map(([id, n]) => [id, pecahan(n, jamiah)]));
}
