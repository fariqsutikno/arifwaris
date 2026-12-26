// Satu pintu dari jawaban pengguna ke data keluarga. Menerima Kasus + pertanyaan + jawaban; menyerahkan Kasus baru (tidak
// pernah diubah di tempat). Pemanggil meneruskannya ke `rapikanOrang` untuk membuang yang kehilangan tempat dan
// memberitahukan apa saja yang ikut hilang. Aturan fikih tidak ada di sini.

import { orangDalamKejadian, type GrafKeluarga, type IdOrang, type KunciAhliWaris, type Orang } from '@waris/engine';
import { MAKS_ORANG } from '@waris/latihan';
import { batasJumlah, tambahAhliWaris, tambahOrangBaru, ubahNama, ubahOrang } from '../checklist';
import { aturPenyebabWafat, rapikanKeadaan, saringUrutanWafat, type Kasus } from '../kasus';
import { keadaanTerpilih, pilihKeadaan, tandaiBelumDiisi, type PilihanKeadaan } from '../keadaanBaris';
import { berhartaBersamaan, daftarAlmarhum, daftarPemilikHarta, keadaanOrang } from '../keadaanDasar';
import { bolehKhuntsa, nikahkan, tambahJanin, terapkanKeadaan } from '../keadaanOrang';
import { t } from '../terjemah';
import { selaraskanKandungan } from './kandungan';
import { ditanyaDiKartuSendiri, idKehamilan, janinLainDari, kartuPenyebut, orangDenganKunci, orangNyata, orangTetap, pasanganBerlaku, pasanganDari, tandaCalonAyahDicatat, tandaDisebut, tandaHamil, tandaJaninLain, tandaKehamilanSama, tanpaOrang, tentangKehamilan } from './kerabat';
import { tandaLewatDzawil } from './bentukPertanyaan';
import { hapusOrangDariKasus } from './hapus';
import { daftarKartu, dicentang, type Pertanyaan } from './pertanyaan';
import { calonIbuDiKartu, perluJanin } from './siapaDitanya';
import { alasanWaktu, gabungKejadian, kelompokBersama, pisahkanKejadian, waktuTerpilih, type Waktu } from './waktuWafat';

type KeadaanDipilih = Extract<PilihanKeadaan, 'hidup' | 'wafat' | 'belumTahu'>;

// ─── Orang ────────────────────────────────────────────────────────────────────

export function tambahOrang(kasus: Kasus, p: Pertanyaan, kunci: KunciAhliWaris): Kasus {
  if (alasanPenuh(kasus, p, kunci)) return kasus;
  const graf = tambahKeGraf(kasus, p.milik, kunci);
  const id = Object.keys(graf.orang).find(satu => !kasus.graf.orang[satu] && !graf.orang[satu]!.penghubung)!;
  return catat(tandaiBelumDiisi(rapikanKeadaan({ ...kasus, graf }), id, true), { [p.id]: 'ya', [`tempat:${id}`]: p.id });
}

/** Anak baru dengan nama (boleh kosong), dicatat di pertanyaan anak orang tuanya; keadaannya masih ditanya seperti baris baru lain. */
export function tambahAnakBernama(kasus: Kasus, p: Pertanyaan, jenisKelamin: 'L' | 'P', nama: string): Kasus {
  const hasil = tambahOrang(kasus, p, jenisKelamin === 'L' ? 'ANAK_LK' : 'ANAK_PR');
  const id = Object.keys(hasil.graf.orang).find(satu => !kasus.graf.orang[satu] && !hasil.graf.orang[satu]!.penghubung);
  return id ? { ...hasil, graf: ubahNama(hasil.graf, id, nama.trim()) } : hasil;
}

/** Kerabat yang dipilih lewat nama hubungan (dzawil arham): `graf` = hasil `selesaikanJalur`, bisa membawa penghubung. */
export function tambahKerabat(kasus: Kasus, p: Pick<Pertanyaan, 'id'>, graf: GrafKeluarga): Kasus {
  if (alasanKerabatPenuh(graf)) return kasus;
  const id = Object.keys(graf.orang).find(satu => !graf.orang[satu]!.penghubung && (!kasus.graf.orang[satu] || kasus.graf.orang[satu]!.penghubung));
  if (!id) return kasus;
  return catat(tandaiBelumDiisi(rapikanKeadaan({ ...kasus, graf }), id, true), { [p.id]: 'ya', [tandaLewatDzawil(id)]: 'ya' });
}
export const alasanKerabatPenuh = (graf: GrafKeluarga): string | null => (melebihiBatasOrang(graf) ? pesanKasusPenuh() : null);

/** Kenapa jenis ini tidak bisa ditambah lagi; null = masih bisa. Suami atau istri yang wafat sebelum `p.milik` tidak mengurangi jatah: ia boleh menikah lagi. */
export function alasanPenuh(kasus: Kasus, p: Pick<Pertanyaan, 'milik'>, kunci: KunciAhliWaris): string | null {
  if (Object.keys(kasus.graf.orang).length >= MAKS_ORANG) return pesanKasusPenuh();
  const batas = batasJumlah(kunci) ?? Infinity;
  const pasangan = kunci === 'ISTRI' || kunci === 'SUAMI';
  if ((pasangan ? pasanganBerlaku(kasus, p.milik) : orangDenganKunci(kasus, p.milik, kunci)).length >= batas) {
    if (!pasangan) return t('hitung.isian.penuh.orang', { batas });
    return kunci === 'ISTRI' ? t('hitung.isian.penuh.istri', { batas }) : t('hitung.isian.penuh.suami', { batas });
  }
  // Satu penambahan bisa membawa penghubung ikut, jadi yang dihitung graf sesudahnya; lewat batas, berkasnya tidak terbaca lagi.
  return melebihiBatasOrang(tambahKeGraf(kasus, p.milik, kunci)) ? pesanKasusPenuh() : null;
}
const melebihiBatasOrang = (graf: GrafKeluarga): boolean => Object.keys(graf.orang).length > MAKS_ORANG;
const pesanKasusPenuh = (): string => t('hitung.isian.penuh.kasus', { jumlah: MAKS_ORANG });

/** Orang tetap hanya dijaga batas satu kasus: jatahnya sudah dijaga nasab, dan buyut yang tercatat memegang peran yang sama dengan kakek yang masih kosong. */
export function alasanTetapPenuh(kasus: Kasus, p: Pick<Pertanyaan, 'milik'>, kunci: KunciAhliWaris): string | null {
  if (orangTetap(kasus, p.milik, kunci)) return null;
  return melebihiBatasOrang(tambahAhliWaris(kasus.graf, p.milik, kunci, { tebakOrangTua: false })) ? pesanKasusPenuh() : null;
}

/** Janin baru menambah satu orang; dari perempuan yang belum tercatat (`calon` = ayahnya), dua. Yang sudah tercatat tidak menambah. */
export function alasanKehamilanPenuh(kasus: Kasus, calon: IdOrang): string | null {
  const lewatAyah = kasus.graf.orang[calon]!.jenisKelamin === 'L';
  if (lewatAyah ? janinLainDari(kasus, calon) : daftarJanin(kasus).some(janin => janin.idIbu === calon)) return null;
  return Object.keys(kasus.graf.orang).length + (lewatAyah ? 2 : 1) > MAKS_ORANG ? pesanKasusPenuh() : null;
}
const daftarJanin = (kasus: Kasus) => Object.values(kasus.graf.orang).filter(orang => orang.statusHidup === 'dalamKandungan');

function tambahKeGraf(kasus: Kasus, milik: IdOrang, kunci: KunciAhliWaris): GrafKeluarga {
  // Pernikahan yang berakhir karena wafat disembunyikan dulu; tambahAhliWaris hanya menerima satu suami tercatat dan tidak melihat wafatnya.
  const berlaku = new Set(pasanganBerlaku(kasus, milik));
  const berakhir = kasus.graf.pernikahan.filter(n => (n.idSuami === milik && !berlaku.has(n.idIstri)) || (n.idIstri === milik && !berlaku.has(n.idSuami)));
  const graf = tambahAhliWaris({ ...kasus.graf, pernikahan: kasus.graf.pernikahan.filter(n => !berakhir.includes(n)) }, milik, kunci,
    { tebakOrangTua: false });
  // Urutannya dijaga: nomor "Istri ke-1, ke-2" diambil dari urutan pernikahan.
  return { ...graf, pernikahan: [...kasus.graf.pernikahan, ...graf.pernikahan.filter(n => !kasus.graf.pernikahan.includes(n))] };
}

export function hapusOrang(kasus: Kasus, p: Pertanyaan, id: IdOrang): Kasus {
  const sesudah = rapikanJawaban(tanpaOrang(kasus, p.id, id));
  return p.orang.length > 1 ? sesudah : tanpaJawaban(sesudah, p.id);
}

/** Orang tetap (ayah, ibu, …) baru dicatat saat pertama kali diisi: keadaannya atau namanya, mana saja yang lebih dulu.
 * Id `undefined` = ditolak, alasannya di `alasanTetapPenuh`. */
export function adakanTetap(kasus: Kasus, p: Pertanyaan, kunci: KunciAhliWaris): [Kasus, IdOrang | undefined] {
  const ada = orangTetap(kasus, p.milik, kunci);
  if (ada) return [kasus, ada];
  if (alasanTetapPenuh(kasus, p, kunci)) return [kasus, undefined];
  const denganOrang = { ...kasus, graf: tambahAhliWaris(kasus.graf, p.milik, kunci, { tebakOrangTua: false }) };
  const id = orangTetap(denganOrang, p.milik, kunci)!;
  return [catat(tandaiBelumDiisi(denganOrang, id, true), { [`tempat:${id}`]: p.id }), id];
}

/** "Ada" atau "Tidak ada" untuk pertanyaan berisi orang. */
export function jawabAda(kasus: Kasus, p: Pertanyaan, ada: boolean): Kasus {
  const dasar = ada ? kasus : p.orang.reduce((hasil, id) => (hasil.graf.orang[id] ? hapusOrang(hasil, p, id) : hasil), kasus);
  return catat(dasar, { [p.id]: ada ? 'ya' : 'tidak' });
}

// ─── Harta yang wafat bersamaan ───────────────────────────────────────────────

/** `undefined` = belum diisi, berbeda dari Rp 0 yang dinyatakan sendiri. */
export function aturHartaBersamaan(kasus: Kasus, id: IdOrang, kotor: bigint | undefined): Kasus {
  const { [id]: lama, ...lain } = kasus.gharqa!.tirkah;
  const tirkah = kotor === undefined ? lain : { ...lain, [id]: { tajhiz: 0n, hutang: 0n, wasiat: 0n, ...lama, kotor } };
  return { ...kasus, gharqa: { ...kasus.gharqa!, tirkah } };
}

/** Yang hanya ditanyakan di kartu `id` dan sedang tak tampil karena hartanya tidak lebih dari Rp 0; datanya tetap disimpan. */
export function tersimpanDiKartu(kasus: Kasus, id: IdOrang): IdOrang[] {
  if (berhartaBersamaan(kasus).includes(id)) return [];
  const bertempat = new Set(orangDiKartu(kasus));
  const kartu = daftarKartu(aturHartaBersamaan(kasus, id, 1n)).find(satu => satu.milik === id)!;
  return kartu.daftar.flatMap(p => p.orang).filter(orang => !bertempat.has(orang));
}

const orangDiKartu = (kasus: Kasus): IdOrang[] => daftarKartu(kasus).flatMap(kartu => kartu.daftar.flatMap(p => p.orang));

const anggotaBersamaan = (kasus: Kasus): IdOrang[] => (kasus.gharqa?.anggota ?? []).filter(id => id !== kasus.graf.idPewaris);

/** Termasuk kartu anggota `anggota` walau sedang tak tampil karena hartanya tidak lebih dari Rp 0. */
const orangDiKartuSemuaAnggota = (kasus: Kasus, anggota: IdOrang[]): IdOrang[] =>
  orangDiKartu(anggota.reduce((hasil, id) => aturHartaBersamaan(hasil, id, 1n), kasus));

// ─── Keadaan dan waktu wafat ──────────────────────────────────────────────────

export function aturKeadaan(kasus: Kasus, p: Pertanyaan, id: IdOrang, pilihan: KeadaanDipilih): Kasus {
  // Khuntsa tampil sebagai "masih hidup"; menekannya lagi tidak boleh membuang keterangan kelaminnya.
  if (pilihan === 'hidup' && keadaanTerpilih(kasus, id) === 'khuntsa') return tanpaJawaban(kasus, `khuntsaDariKosong:${id}`);
  const bersih = [`hilang:${id}`, `baligh:${id}`, `khuntsaDariKosong:${id}`].reduce(tanpaJawaban, kasus);
  return rapikanJawaban(pilihKeadaan(bersih, id, pilihan, p.milik));
}

/** [R13-9] Menandai atau (null) membatalkan khuntsa; jenis kelamin yang tercatat tidak disentuh, jadi pembatalan mengembalikannya. */
export function aturKhuntsa(kasus: Kasus, id: IdOrang, keadaan: Orang['khuntsa'] | null): Kasus {
  if (keadaan ? !bolehKhuntsa(kasus, id) : !kasus.graf.orang[id]!.khuntsa) return kasus;
  const hasil = terapkanKeadaan(kasus, id, keadaan ? { jenis: 'khuntsa', keadaan } : { jenis: 'hidup' });
  // Dibatalkan: baris yang tadinya belum diisi kembali belum diisi, bukan diam-diam "masih hidup".
  const dariKosong = !keadaan && !!kasus.jawaban?.[`khuntsaDariKosong:${id}`];
  const usang = [`hilang:${id}`, `baligh:${id}`, ...(keadaan ? [] : [`khuntsaDariKosong:${id}`])];
  return rapikanJawaban(tandaiBelumDiisi(usang.reduce(tanpaJawaban, hasil), id, dariKosong));
}

/** Tanda khuntsa dari isian. [K13c-1] baligh tidak ditebak: nilai di graf hanya pengisi sampai pengguna menjawab. */
export function tandaiKhuntsa(kasus: Kasus, id: IdOrang): Kasus {
  const hasil = aturKhuntsa(kasus, id, 'diharapkanJelas');
  if (hasil === kasus) return kasus;
  return catat(hasil, { [`baligh:${id}`]: 'tanya', ...(kasus.belumDiisi?.includes(id) ? { [`khuntsaDariKosong:${id}`]: 'ya' } : {}) });
}

export function aturTetap(kasus: Kasus, p: Pertanyaan, kunci: KunciAhliWaris, pilihan: KeadaanDipilih): Kasus {
  const [adanya, id] = adakanTetap(kasus, p, kunci);
  return id ? aturKeadaan(adanya, p, id, pilihan) : kasus;
}

/**
 * Tidak lewat `terapkanKeadaan`: ia mencabut dulu status almarhumnya, sehingga catatan orang lain yang bergantung padanya
 * (dikandung sesudah wafatnya, peristiwa, urutan belum pasti) ikut terbuang walau ia tetap almarhum.
 */
export function aturWaktu(kasus: Kasus, p: Pertanyaan, id: IdOrang, waktu: Waktu): Kasus {
  const mayit = almarhumPembanding(kasus, p);
  if (waktuTerpilih(kasus, id, mayit) === waktu || alasanWaktu(kasus, id, mayit, waktu)) return kasus;
  if (waktu === 'sebelum') return rapikanJawaban(wafatLebihDulu(kasus, id));
  if (waktu === 'sesudah') return rapikanJawaban(wafatBelakangan(kasus, mayit, id));
  if (waktu === 'sesudahDibagi') return rapikanJawaban(wafatSesudahDibagi(kasus, id));
  return rapikanJawaban(gabungKejadian(kasus, mayit, id, waktu));
}

/** "Sebelum/sesudah" di pertanyaan susulan (anak dari yang bukan almarhum) dibandingkan dengan almarhum pemilik kartunya. */
const almarhumPembanding = (kasus: Kasus, p: Pertanyaan): IdOrang => (daftarPemilikHarta(kasus).includes(p.milik) ? p.milik
  : daftarKartu(kasus).find(kartu => kartu.daftar.some(satu => satu.id === p.id))!.milik);

function wafatLebihDulu(kasus: Kasus, id: IdOrang): Kasus {
  const dasar = tandaiBelumDiisi(lepasDariDaftarWafat(kasus, id), id, false);
  return rapikanKeadaan({ ...dasar, graf: ubahOrang(dasar.graf, id, { statusHidup: 'wafat' }) });
}

function wafatBelakangan(kasus: Kasus, mayit: IdOrang, id: IdOrang): Kasus {
  // Yang sekelompok dengan almarhum pertama dikeluarkan dulu; sesudahnya ia orang biasa di rantai.
  const keluar = kasus.gharqa?.anggota.includes(id) ? pisahkanKejadian(kasus, kasus.graf.idPewaris, id) : kasus;
  // Sudah di rantai: kalau sekelompok dengan `mayit` atau tercatat sebelum dia, dipindah ke sesudahnya.
  if (orangDalamKejadian(keluar.urutanWafat).includes(id)) return tandaiBelumDiisi(pisahkanKejadian(keluar, mayit, id), id, false);
  const dasar = tandaiBelumDiisi(lepasDariDaftarWafat(keluar, id), id, false);
  return rapikanKeadaan({ ...dasar, graf: ubahOrang(dasar.graf, id, { statusHidup: 'hidup' }), urutanWafat: [...dasar.urutanWafat, id] });
}

/** Hartanya sudah dibagi sebelum ia wafat: tetap menerima bagian, tidak masuk urutan wafat (bab 12.7). */
function wafatSesudahDibagi(kasus: Kasus, id: IdOrang): Kasus {
  const dasar = tandaiBelumDiisi(lepasDariDaftarWafat(kasus, id), id, false);
  return rapikanKeadaan({ ...dasar, graf: ubahOrang(dasar.graf, id, { statusHidup: 'hidup' }), wafatSesudahDibagi: [...(dasar.wafatSesudahDibagi ?? []), id] });
}

function lepasDariDaftarWafat(kasus: Kasus, id: IdOrang): Kasus {
  const lain = (satu: IdOrang) => satu !== id;
  return { ...kasus, urutanWafat: saringUrutanWafat(kasus.urutanWafat, lain),
    ...(kasus.wafatSesudahDibagi ? { wafatSesudahDibagi: kasus.wafatSesudahDibagi.filter(lain) } : {}),
    ...(kasus.gharqa ? { gharqa: { ...kasus.gharqa, anggota: kasus.gharqa.anggota.filter(lain) } } : {}) };
}

export function aturHilang(kasus: Kasus, id: IdOrang, hilang: boolean): Kasus {
  return catat(terapkanKeadaan(kasus, id, { jenis: hilang ? 'hilang' : 'belumTahu' }), { [`hilang:${id}`]: hilang ? 'ya' : 'tidak' });
}

// ─── Jawaban pilihan dan centang ──────────────────────────────────────────────

export function jawabPilihan(kasus: Kasus, p: Pertanyaan, nilai: string): Kasus {
  const [jenis, milik = '', lain = ''] = p.id.split(':');
  if (p.terkunci?.[nilai]) return kasus;
  if (p.id === 'kamu') return catat({ ...kasus, saya: nilai === 'lain' ? null : nilai }, { kamu: nilai });
  if (jenis === 'kehamilanSama' && nilai === 'sama') return samakanKehamilan(kasus, milik, lain);
  if (tentangKehamilan(p.id)) return nilai === 'ada' ? bukaKehamilan(kasus, p) : tanpaKehamilan(kasus, p);
  if (jenis === 'urutan') return jawabUrutan(kasus, milik, lain, nilai);
  const terapkan: Record<string, () => Kasus> = {
    nikah: () => jawabNikah(kasus, milik, lain, nilai === 'ya'),
    ibu: () => jawabOrangTua(kasus, milik, 'idIbu', p.id, nilai),
    ayah: () => jawabOrangTua(kasus, milik, 'idAyah', p.id, nilai),
    agama: () => (nilai === 'ya' ? (p.calon ?? []).reduce((hasil, id) => aturAgama(hasil, id, false), kasus) : kasus),
    sebab: () => aturPenyebab(kasus, p.milik, nilai === 'tidak' ? [] : kasus.penyebabWafat?.[p.milik] ?? []),
  };
  return catat(terapkan[jenis!]?.() ?? kasus, { [p.id]: nilai });
}

/** Pertanyaan yang tidak wajib ditutup tanpa jawaban. */
export const lewati = (kasus: Kasus, p: Pick<Pertanyaan, 'id'>): Kasus => catat(kasus, { [p.id]: 'lewati' });

export function centang(kasus: Kasus, p: Pertanyaan, id: IdOrang, ya: boolean): Kasus {
  if (p.id.startsWith('agama:')) return aturAgama(kasus, id, ya);
  if (tentangKehamilan(p.id)) return centangHamil(kasus, p, id, ya);
  const lain = (kasus.penyebabWafat?.[p.milik] ?? []).filter(satu => satu !== id);
  return aturPenyebab(kasus, p.milik, ya ? [...lain, id] : lain);
}

const aturAgama = (kasus: Kasus, id: IdOrang, bukanIslam: boolean): Kasus =>
  ({ ...kasus, graf: ubahOrang(kasus.graf, id, { agama: bukanIslam ? 'nonIslam' : 'islam' }) });

/** Penanda "dipindahkan dari berkas lama" hilang begitu penyebab almarhum lain dijawab sendiri. */
function aturPenyebab(kasus: Kasus, mayit: IdOrang, penyebab: IdOrang[]): Kasus {
  const hasil = aturPenyebabWafat(kasus, mayit, penyebab);
  if (mayit === kasus.graf.idPewaris) return hasil;
  const { penyebabDipindah: _ditinjau, ...sisa } = hasil;
  return sisa;
}

function jawabNikah(kasus: Kasus, milik: IdOrang, pasangan: IdOrang, ya: boolean): Kasus {
  if (!ya) {
    const antara = (n: { idSuami: IdOrang; idIstri: IdOrang }) => [n.idSuami, n.idIstri].includes(milik) && [n.idSuami, n.idIstri].includes(pasangan);
    return { ...kasus, graf: { ...kasus.graf, pernikahan: kasus.graf.pernikahan.filter(n => !antara(n)) } };
  }
  if (pasanganDari(kasus, milik).includes(pasangan)) return kasus;
  // Perempuan hanya punya satu suami: yang tercatat sebelumnya diganti (rapikanOrang memberitahukannya).
  const diganti = kasus.graf.orang[milik]!.jenisKelamin === 'P' ? pasanganBerlaku(kasus, milik).filter(id => id !== kasus.graf.idPewaris) : [];
  return nikahkan(diganti.reduce(hapusOrangDariKasus, kasus), milik, pasangan);
}

const adalahPerempuan = (kasus: Kasus, id: IdOrang): boolean => kasus.graf.orang[id]!.jenisKelamin === 'P';

/** Laki-laki di `calon` yang belum pernah ditawarkan di kartu itu, tercatat tidak dicentang. */
const tawarkanLakiLaki = (kasus: Kasus, milik: IdOrang, calon: IdOrang[]): Record<string, string> => ({ [tandaCalonAyahDicatat(milik)]: 'ya',
  ...Object.fromEntries(calon.filter(id => !adalahPerempuan(kasus, id) && !kasus.jawaban?.[tandaDisebut(milik, id)]).map(id => [tandaDisebut(milik, id), 'tidak'])) });

/** Kartu yang dijawab sebelum tawarannya dicatat: yang sekarang ditawarkan dianggap sudah dijawab, supaya hanya yang muncul sesudah ini yang ditanyakan. */
export function catatTawaranLama(kasus: Kasus): Kasus {
  if (!daftarPemilikHarta(kasus).some(milik => kasus.jawaban?.[idKehamilan(milik)] && !kasus.jawaban[tandaCalonAyahDicatat(milik)])) return kasus;
  const lama = daftarKartu(kasus).flatMap(kartu => kartu.daftar)
    // Istri almarhum ini dulu disebut di kartu berikutnya: "tidak" di kartunya sendiri akan menghapus janin itu.
    .filter(p => tentangKehamilan(p.id) && kasus.jawaban?.[p.id] && !kasus.jawaban[tandaCalonAyahDicatat(p.milik)] && !janinLainDari(kasus, p.milik));
  return lama.length ? catat(kasus, Object.assign({}, ...lama.map(p => tawarkanLakiLaki(kasus, p.milik, p.calon!)))) : kasus;
}

/** "Ada": semua orang di daftar tercatat sudah ditawarkan. Janin dari berkas lama yang belum diakui kartu mana pun langsung tercentang. */
function bukaKehamilan(kasus: Kasus, { id, milik, calon = [] }: Pertanyaan): Kasus {
  const almarhum = daftarPemilikHarta(kasus);
  const baru = calon.filter(satu => adalahPerempuan(kasus, satu) && !kasus.jawaban?.[tandaHamil(milik, satu)]);
  const belumDiakui = (idIbu: IdOrang) => daftarJanin(kasus).some(janin => janin.idIbu === idIbu) && !almarhum.some(mayit => kasus.jawaban?.[tandaHamil(mayit, idIbu)] === 'ya');
  return catat(kasus, { [id]: 'ada', ...tawarkanLakiLaki(kasus, milik, calon), ...Object.fromEntries(baru.flatMap(idIbu => [[tandaHamil(milik, idIbu), belumDiakui(idIbu) ? 'ya' : 'tidak'],
    ...(mungkinSudahDisebut(kasus, milik, idIbu) ? [[tandaKehamilanSama(milik, idIbu), 'tanya']] : [])])) });
}

/** "Istri lain" suaminya sudah dicentang sebelum istri ini tercatat. Tidak mungkin dia bila kartu yang menyebutnya menjawab ia tidak hamil. */
function mungkinSudahDisebut(kasus: Kasus, milik: IdOrang, idIbu: IdOrang): boolean {
  const idSuami = calonIbuDiKartu(kasus, milik).find(calon => calon.idIbu === idIbu)?.idAyahSah;
  return !!idSuami && !!janinLainDari(kasus, idSuami) && !kartuPenyebut(kasus, idSuami).some(mayit => mayit !== milik && kasus.jawaban?.[tandaHamil(mayit, idIbu)] === 'tidak');
}

/** "Tidak ada": semua centang di kartu ini dilepas, termasuk yang tersembunyi karena sudah disebut di kartu sebelumnya. */
function tanpaKehamilan(kasus: Kasus, { id, milik, calon = [] }: Pertanyaan): Kasus {
  const perempuan = calon.filter(satu => adalahPerempuan(kasus, satu));
  const tanpaSebutan = sebutanDi(kasus, milik).reduce(tanpaJawaban, kasus);
  const hasil = perempuan.reduce((satu, idIbu) => jawabHamil(satu, milik, idIbu, false), tanpaJaninTakDisebut(tanpaSebutan));
  return catat(hasil, { [id]: 'tidak', ...tawarkanLakiLaki(hasil, milik, calon) });
}

/** Kunci laki-laki yang dicentang di kartu itu. */
const sebutanDi = ({ jawaban = {} }: Pick<Kasus, 'jawaban'>, milik: IdOrang): string[] =>
  Object.keys(jawaban).filter(kunci => kunci.startsWith(tandaDisebut(milik, '')) && jawaban[kunci] === 'ya');

function centangHamil(kasus: Kasus, p: Pertanyaan, id: IdOrang, ya: boolean): Kasus {
  // Ditolak batas: tidak dicatat, supaya tidak terbaca hamil tanpa janin.
  if (ya && alasanKehamilanPenuh(kasus, id)) return kasus;
  const dibuka = bukaKehamilan(kasus, p);
  return (adalahPerempuan(kasus, id) ? jawabHamil : aturJaninLain)(dibuka, p.milik, id, ya);
}

/** [R13-1] Satu node janin per ibu; yang sudah tercatat dipertahankan. */
function jawabHamil(kasus: Kasus, milik: IdOrang, idIbu: IdOrang, hamil: boolean): Kasus {
  const dijawab = catat(kasus, { [tandaHamil(milik, idIbu)]: hamil ? 'ya' : 'tidak' });
  const lama = daftarJanin(kasus).find(janin => janin.idIbu === idIbu);
  if (hamil) return lama ? dijawab : tambahJanin(dijawab, idIbu);
  const diakuiKartuLain = daftarPemilikHarta(kasus).some(mayit => dijawab.jawaban![tandaHamil(mayit, idIbu)] === 'ya');
  return lama && !diakuiKartuLain ? tanpaJaninItu(dijawab, lama.id) : dijawab;
}

/** Janin yang tadinya disebut lewat ayahnya ternyata janin `idIbu`: semua kartu yang menyebutnya kini mengakui kehamilan `idIbu`. */
function samakanKehamilan(kasus: Kasus, milik: IdOrang, idIbu: IdOrang): Kasus {
  const { idAyahSah } = calonIbuDiKartu(kasus, milik).find(satu => satu.idIbu === idIbu) ?? {};
  const janin = idAyahSah && janinLainDari(kasus, idAyahSah);
  if (!janin) return kasus;
  const penyebut = kartuPenyebut(kasus, idAyahSah);
  const tercatatDua = daftarJanin(kasus).find(satu => satu.idIbu === idIbu);
  const satuJanin = tercatatDua ? tanpaJaninItu(kasus, tercatatDua.id) : kasus;
  const dipindah = tanpaIbuJanin({ ...satuJanin, graf: ubahOrang(satuJanin.graf, janin.id, { idIbu }) }, janin.idIbu!);
  // Bukan istri lain, melainkan dia: di kartu-kartu ini istri lain sudah terjawab "tidak".
  const terjawab = [...penyebut, milik].map(mayit => [tandaDisebut(mayit, idAyahSah), 'tidak']);
  const tanpaCentang = catat(tanpaJawaban(dipindah, tandaJaninLain(janin.id)), Object.fromEntries(terjawab));
  // Satu-satunya centang di kartu itu kini diakui di kartu lebih awal: tidak ada kehamilan lain di sana, jadi tidak ditanyakan ulang.
  const tanpaPerempuanLain = penyebut.filter(mayit => !sebutanDi(tanpaCentang, mayit).length
    && !Object.entries(tanpaCentang.jawaban!).some(([kunci, jawaban]) => kunci.startsWith(tandaHamil(mayit, '')) && jawaban === 'ya'));
  return catat(tanpaJawaban(tanpaCentang, tandaKehamilanSama(milik, idIbu)), Object.fromEntries([
    ...tanpaPerempuanLain.map(mayit => [idKehamilan(mayit), 'tidak']), ...[...penyebut, milik].map(mayit => [tandaHamil(mayit, idIbu), 'ya'])]));
}

const tanpaJaninItu = (kasus: Kasus, id: IdOrang): Kasus =>
  ({ ...kasus, graf: { ...kasus.graf, orang: Object.fromEntries(Object.entries(kasus.graf.orang).filter(([satu]) => satu !== id)) } });

/** Janin `idAyah` dari perempuan yang tidak tercatat, disebut di kartu `milik`. Engine butuh ibunya [R13-3], jadi ia dibuat sebagai penghubung. */
function aturJaninLain(kasus: Kasus, milik: IdOrang, idAyah: IdOrang, hamil: boolean): Kasus {
  if (!hamil) return tanpaJaninTakDisebut(catat(kasus, { [tandaDisebut(milik, idAyah)]: 'tidak' }));
  if (janinLainDari(kasus, idAyah)) return catat(kasus, { [tandaDisebut(milik, idAyah)]: 'ya' });
  const { graf, idOrang } = tambahOrangBaru(kasus.graf, { jenisKelamin: 'P', penghubung: true });
  const hasil = tambahJanin({ ...kasus, graf }, idOrang, idAyah);
  const { id } = daftarJanin(hasil).find(janin => janin.idIbu === idOrang)!;
  return catat(hasil, { [tandaJaninLain(id)]: 'ya', [tandaDisebut(milik, idAyah)]: 'ya' });
}

/** Janin lewat ayahnya hanya ada selama satu kartu almarhum menyebutnya. */
const tanpaJaninTakDisebut = (kasus: Kasus): Kasus => daftarJanin(kasus)
  .filter(janin => kasus.jawaban?.[tandaJaninLain(janin.id)] === 'ya' && !kartuPenyebut(kasus, janin.idAyah ?? '').length)
  .reduce((hasil, janin) => tanpaIbuJanin(tanpaJaninItu(hasil, janin.id), janin.idIbu!), kasus);

/** Ibu penghubung bisa sudah dipakai saudara sebapak yang dicatat sesudahnya; ia tetap ada, hanya bukan lagi "perempuan yang hamil". */
function tanpaIbuJanin(kasus: Kasus, idIbu: IdOrang): Kasus {
  if (!Object.values(kasus.graf.orang).some(orang => orang.idIbu === idIbu)) return tanpaJaninItu(kasus, idIbu);
  const { nama: _sebutan, ...ibu } = kasus.graf.orang[idIbu]!;
  return { ...kasus, graf: { ...kasus.graf, orang: { ...kasus.graf.orang, [idIbu]: ibu } } };
}

/** `a` dan `b` berurutan di daftar almarhum; `nilai` = siapa yang lebih dulu, atau cara keduanya bersamaan. */
function jawabUrutan(kasus: Kasus, a: IdOrang, b: IdOrang, nilai: string): Kasus {
  const urutan = daftarAlmarhum(kasus);
  const [dulu, kemudian] = [a, b].sort((x, y) => urutan.indexOf(x) - urutan.indexOf(y)) as [IdOrang, IdOrang];
  const idTanya = `urutan:${a}:${b}`;
  if (nilai === 'serentak' || nilai === 'tidakDiketahui') return catat(gabungKejadian(kasus, dulu, kemudian, nilai), { [idTanya]: nilai });
  const belakangan = nilai === a ? b : a;
  return catat(catatBersebelahan(pisahkanKejadian(kasus, nilai, belakangan), nilai, belakangan), { [idTanya]: nilai });
}

/**
 * Bertukar tempat mengubah siapa yang bersebelahan di daftar almarhum, jadi pertanyaannya pindah ke pasangan lain. Urutan
 * pasangan baru itu sudah terjawab oleh pilihan ini; tanpa dicatat, ia ditanyakan lagi seolah tombolnya tidak bekerja.
 */
function catatBersebelahan(kasus: Kasus, pertama: IdOrang, kedua: IdOrang): Kasus {
  const urutan = daftarAlmarhum(kasus);
  const sekelompok = (satu: IdOrang, lain: IdOrang) => satu === lain || !!kelompokBersama(kasus, satu, lain);
  const batas = urutan.findIndex((satu, i) => i > 0 && sekelompok(urutan[i - 1]!, pertama) && sekelompok(satu, kedua));
  if (batas < 0) return kasus;
  const [sebelum, sesudah] = [urutan[batas - 1]!, urutan[batas]!];
  return catat(kasus, { [`urutan:${[sebelum, sesudah].sort().join(':')}`]: sebelum });
}

function jawabOrangTua(kasus: Kasus, anak: IdOrang, slot: 'idAyah' | 'idIbu', idTanya: string, nilai: string): Kasus {
  const { [slot]: lama, ...sisa } = kasus.graf.orang[anak]!;
  // "Orang lain" ditekan lagi: orang lain yang sudah dicatat dipertahankan.
  // Penghubungnya juga: itu yang menandai ia saudara sebapak atau seibu, dan diisi begitu orang tuanya ditanyakan.
  const dipertahankan = nilai === 'lain' && lama && (kasus.jawaban?.[idTanya] === 'lain' || kasus.graf.orang[lama]!.penghubung) ? { [slot]: lama } : {};
  const orang: GrafKeluarga['orang'][string] = nilai === 'lain' ? { ...sisa, ...dipertahankan } : { ...sisa, [slot]: nilai };
  const hasil = { ...kasus, graf: { ...kasus.graf, orang: { ...kasus.graf.orang, [anak]: orang } } };
  const dipilih = hasil.graf.orang[anak]![slot];
  return selaraskanAnakSiapa(lama && lama !== dipilih ? tanpaPenghubungLama(lepaskanSaudara(hasil, anak, slot, lama), lama) : hasil, anak, slot, dipilih);
}

/** Penghubung yang digantikan orang sungguhan dibuang, kecuali masih dipakai saudaranya. */
const tanpaPenghubungLama = (kasus: Kasus, lama: IdOrang): Kasus => (kasus.graf.orang[lama]?.penghubung ? hapusOrangDariKasus(kasus, lama) : kasus);

/**
 * Jawaban "orang tuanya sama" berlaku untuk orang tua yang lama; begitu diganti, tautan yang dibuatnya dilepas supaya
 * ditanyakan ulang. Dibiarkan: jawaban dari kartu orang tua itu sendiri, dan saudara yang memilih orang tua itu di kartunya sendiri.
 */
function lepaskanSaudara(kasus: Kasus, anak: IdOrang, slot: 'idAyah' | 'idIbu', lama: IdOrang): Kasus {
  const ortuLain = kasus.graf.orang[anak]![slot === 'idAyah' ? 'idIbu' : 'idAyah'];
  if (!ortuLain || ditanyaDiKartuSendiri(kasus, lama, ortuLain)) return kasus;
  // Jawaban "anak siapa" dibuat di kartu almarhum pertama dari pasangan itu; koreksi di kartu sesudahnya hanya mengenai dirinya.
  const slotLain = slot === 'idAyah' ? 'idIbu' : 'idAyah';
  const penanya = daftarAlmarhum(kasus).find(id => id === anak
    || (kasus.graf.orang[id]![slot] === lama && kasus.graf.orang[id]![slotLain] === ortuLain));
  if (penanya !== anak) return kasus;
  const jenis = slot === 'idAyah' ? 'ayah' : 'ibu';
  const awalan = `anakSiapa:${lama}:`;
  const jawaban = Object.entries(kasus.jawaban ?? {});
  const dilepas = new Set(jawaban.filter(([kunci, nilai]) => kunci.startsWith(awalan) && nilai === 'ya').map(([kunci]) => kunci.slice(awalan.length)));
  const orang = Object.fromEntries(Object.entries(kasus.graf.orang).map(([id, satu]) => {
    if (!dilepas.has(id) || satu[slot] !== lama || kasus.jawaban?.[`${jenis}:${id}`] === lama) return [id, satu];
    const { [slot]: _lama, ...sisa } = satu;
    return [id, sisa];
  }));
  return { ...kasus, graf: { ...kasus.graf, orang }, jawaban: Object.fromEntries(jawaban.filter(([kunci]) => !kunci.startsWith(awalan))) };
}

/** Jawaban "anak siapa" di kartu lain tentang `anak` mengikuti orang tua yang baru dipilih di kartunya sendiri. */
function selaraskanAnakSiapa(kasus: Kasus, anak: IdOrang, slot: 'idAyah' | 'idIbu', dipilih: IdOrang | undefined): Kasus {
  const kelamin = slot === 'idAyah' ? 'L' : 'P';
  const baru = Object.keys(kasus.jawaban ?? {}).flatMap((kunci): Array<[string, string]> => {
    const [jenis, ortu = '', siapa] = kunci.split(':');
    if (jenis !== 'anakSiapa' || siapa !== anak || kasus.graf.orang[ortu]?.jenisKelamin !== kelamin) return [];
    return [[kunci, ortu === dipilih ? 'ya' : 'tidak']];
  });
  return catat(kasus, Object.fromEntries(baru));
}

export function jawabAnakSiapa(kasus: Kasus, p: Pertanyaan, id: IdOrang, ya: boolean): Kasus {
  const slot = kasus.graf.orang[p.milik]!.jenisKelamin === 'L' ? 'idAyah' : 'idIbu';
  const { [slot]: tercatat, ...sisa } = kasus.graf.orang[id]!;
  // "Bukan" tidak memutus penghubung: ia tetap saudara sebapak atau seibu yang orang tuanya belum disebut.
  const penghubung = tercatat && kasus.graf.orang[tercatat]!.penghubung ? tercatat : undefined;
  const orang = { ...kasus.graf.orang, [id]: ya ? { ...sisa, [slot]: p.milik } : penghubung ? kasus.graf.orang[id]! : sisa };
  // Pilihan ibu atau ayah di kartu orang itu sendiri ikut, supaya kedua kartu tidak bertentangan.
  const pilihan = `${slot === 'idAyah' ? 'ayah' : 'ibu'}:${id}`;
  const lama = kasus.jawaban?.[pilihan];
  const hasil = { ...kasus, graf: { ...kasus.graf, orang } };
  return catat(ya && penghubung ? tanpaPenghubungLama(hasil, penghubung) : hasil, { [`anakSiapa:${p.milik}:${id}`]: ya ? 'ya' : 'tidak',
    ...(lama !== undefined && (ya || lama === p.milik) ? { [pilihan]: ya ? p.milik : 'lain' } : {}) });
}

// ─── Merapikan ────────────────────────────────────────────────────────────────

/**
 * Orang yang sesudah perubahan tidak punya tempat di pertanyaan mana pun dihapus, bukan dibiarkan ikut terhitung tanpa
 * terlihat; `lenyap` = semua yang hilang akibat perubahan ini, untuk diberitahukan sebelum dipakai.
 */
export function rapikanOrang(sebelum: Kasus, diubah: Kasus): { kasus: Kasus; lenyap: IdOrang[] } {
  const sesudah = selaraskanKandungan(tanpaKehamilanBasi(lengkapiAyahJanin(sebelum, rapikanJawaban(diubah))));
  const semua = daftarKartu(sesudah).flatMap(kartu => kartu.daftar);
  // "Ya" yang orangnya sudah tidak ada lagi bukan jawaban; dibiarkan, layarnya menampilkan Ya terpilih tanpa isian apa pun.
  const yaKosong = semua.find(p => p.id.startsWith('pasangan:') && !p.orang.length && sesudah.jawaban?.[p.id] === 'ya');
  if (yaKosong) return rapikanOrang(sebelum, tanpaJawaban(sesudah, yaKosong.id));
  const bertempat = new Set(orangDiKartu(sesudah));
  // Yang sejak awal tidak punya pertanyaan (mertua, ipar, buyut dari berkas lama) bukan kehilangan tempat: biarkan.
  const dulu = new Set(orangDiKartuSemuaAnggota(sebelum, anggotaBersamaan(sebelum)));
  // Keluarga yang tersimpan (kartunya tak tampil) bertahan selama anggotanya tetap di kelompok; keluar berarti hilang dan disebut.
  const tampilDulu = new Set(orangDiKartu(sebelum));
  const masihBersamaan = anggotaBersamaan(sesudah).filter(id => anggotaBersamaan(sebelum).includes(id));
  for (const id of orangDiKartuSemuaAnggota(sesudah, masihBersamaan)) if (dulu.has(id) && !tampilDulu.has(id)) bertempat.add(id);
  // Kecuali yang perubahan ini putuskan dari keluarga (mertua sesudah istri dihapus): ia ikut hilang dan disebut.
  const [tadinya, kini] = [terhubungKeAlmarhum(sebelum), terhubungKeAlmarhum(sesudah)];
  const takPernahBertempat = new Set(orangNyata(sebelum).filter(id => !dulu.has(id) && (kini.has(id) || !tadinya.has(id))));
  const tanpaTempat = orangNyata(sesudah).filter(id => !bertempat.has(id) && !takPernahBertempat.has(id)).reverse();
  if (tanpaTempat.length) {
    return rapikanOrang(sebelum, rapikanJawaban(tanpaTempat.reduce((kasus, id) => (kasus.graf.orang[id] ? hapusOrangDariKasus(kasus, id) : kasus), sesudah)));
  }
  const tercatat = [...orangNyata(sebelum), ...daftarJanin(sebelum).map(janin => janin.id)];
  const masih = new Set([...orangNyata(sesudah), ...daftarJanin(sesudah).map(janin => janin.id)]);
  return { kasus: sesudah, lenyap: tercatat.filter(id => !masih.has(id)) };
}

/** Yang tersambung ke seorang almarhum lewat orang tua, anak, atau pernikahan. */
function terhubungKeAlmarhum(kasus: Kasus): Set<IdOrang> {
  const { orang, pernikahan } = kasus.graf;
  const sisi = [...pernikahan.map(n => [n.idSuami, n.idIstri]),
    ...Object.values(orang).flatMap(o => [o.idAyah, o.idIbu].flatMap(induk => (induk ? [[o.id, induk]] : [])))] as Array<[IdOrang, IdOrang]>;
  const hasil = new Set(daftarAlmarhum(kasus));
  for (const id of hasil) for (const [a, b] of sisi) { if (a === id) hasil.add(b); if (b === id) hasil.add(a); }
  return hasil;
}

/**
 * Pernikahan ibunya bisa baru diketahui di kartu berikutnya, sesudah kehamilannya diakui. Ayah yang dipilih sendiri tidak diganti,
 * begitu juga janin tanpa ayah yang suami ibunya memang sudah tercatat: di isian lama itu berarti "dari laki-laki lain".
 */
function lengkapiAyahJanin(sebelum: Kasus, kasus: Kasus): Kasus {
  const suami = (saat: Kasus, idIbu: IdOrang) => daftarPemilikHarta(saat).flatMap(mayit => calonIbuDiKartu(saat, mayit)).find(calon => calon.idIbu === idIbu && calon.idAyahSah)?.idAyahSah;
  return daftarJanin(kasus).filter(janin => !janin.idAyah && !kasus.jawaban?.[`ayah:${janin.id}`]).reduce((hasil, { id, idIbu }) => {
    const idAyah = suami(kasus, idIbu!);
    return !idAyah || (sebelum.graf.orang[id] && suami(sebelum, idIbu!)) ? hasil : { ...hasil, graf: ubahOrang(hasil.graf, id, { idAyah }) };
  }, kasus);
}

/**
 * [R13-1] Janin bertahan selama ibunya masih calon ibu bagi seorang almarhum yang kehamilannya dijawab "ya" atau perlu
 * ditanya. Bukan "pertanyaannya sedang tampil": pertanyaan hamil disembunyikan sementara selagi ada yang belum terisi.
 */
function tanpaKehamilanBasi(semula: Kasus): Kasus {
  const kasus = tanpaJaninTakDisebut(tanpaJawabanHamilBasi(semula));
  const basi = daftarJanin(kasus).filter(janin => kasus.jawaban?.[tandaJaninLain(janin.id)] !== 'ya' && !daftarPemilikHarta(kasus).some(mayit =>
    calonIbuDiKartu(kasus, mayit).some(({ idIbu }) => {
      const jawaban = kasus.jawaban?.[tandaHamil(mayit, idIbu)];
      return idIbu === janin.idIbu && (jawaban === 'ya' || (!jawaban && perluJanin(kasus, mayit, idIbu, janin.idAyah)));
    })));
  if (!basi.length) return kasus === semula ? kasus : rapikanKeadaan(kasus);
  const orang = Object.fromEntries(Object.entries(kasus.graf.orang).filter(([id]) => !basi.some(janin => janin.id === id)));
  return rapikanKeadaan({ ...kasus, graf: { ...kasus.graf, orang } });
}

/** Kehamilan yang sudah diakui di kartu lebih awal tidak ditanyakan lagi; jawaban di kartu berikutnya dibuang, begitu juga "ya" untuk yang bukan calon ibu lagi. */
function tanpaJawabanHamilBasi(kasus: Kasus): Kasus {
  const jawaban = { ...kasus.jawaban };
  const kunciBerawalan = (awalan: string) => Object.keys(jawaban).filter(kunci => kunci.startsWith(awalan));
  const semula = Object.keys(jawaban).length;
  const [ibuDiakui, ayahDisebut] = [new Set<IdOrang>(), new Set<IdOrang>()];
  for (const milik of daftarPemilikHarta(kasus)) {
    const tercentang = () => [...kunciBerawalan(tandaHamil(milik, '')).filter(kunci => jawaban[kunci] === 'ya'), ...sebutanDi({ jawaban }, milik)];
    const centangSemula = tercentang().length;
    const terjawab = kunciBerawalan(tandaHamil(milik, ''));
    const calon = new Set(terjawab.length ? calonIbuDiKartu(kasus, milik).map(({ idIbu }) => idIbu) : []);
    for (const kunci of terjawab) {
      const idIbu = kunci.split(':')[2]!;
      if (ibuDiakui.has(idIbu) || (jawaban[kunci] === 'ya' && !calon.has(idIbu))) delete jawaban[kunci];
      else if (jawaban[kunci] === 'ya') ibuDiakui.add(idIbu);
    }
    for (const kunci of kunciBerawalan(tandaDisebut(milik, ''))) {
      const idAyah = kunci.split(':')[2]!;
      if (ayahDisebut.has(idAyah)) delete jawaban[kunci];
      // Jawaban tentang mantan istrinya di kartunya sendiri berlaku juga di kartu sesudahnya, "tidak" sekalipun.
      else if (jawaban[kunci] === 'ya' || idAyah === milik) ayahDisebut.add(idAyah);
    }
    // "Ada" yang semua centangnya terbuang bukan lagi jawaban: ditanyakan ulang.
    if (jawaban[idKehamilan(milik)] === 'ada' && centangSemula && !tercentang().length) delete jawaban[idKehamilan(milik)];
  }
  return Object.keys(jawaban).length === semula ? kasus : { ...kasus, jawaban };
}

const catat = (kasus: Kasus, jawaban: Record<string, string>): Kasus => ({ ...kasus, jawaban: { ...kasus.jawaban, ...jawaban } });

function tanpaJawaban(kasus: Kasus, id: string): Kasus {
  if (kasus.jawaban?.[id] === undefined) return kasus;
  const { [id]: _lama, ...jawaban } = kasus.jawaban;
  return { ...kasus, jawaban };
}

/**
 * Jawaban tentang orang yang sudah tidak ada (atau tinggal penghubung) dibuang, supaya tidak menempel ke orang baru.
 * Pilihan ibu atau ayah juga dibuang bila tidak lagi sama dengan nasab di graf, supaya ditanyakan ulang.
 */
function rapikanJawaban(kasus: Kasus): Kasus {
  const ada = (id: string) => !!kasus.graf.orang[id] && !kasus.graf.orang[id]!.penghubung;
  const berlaku = ([kunci, nilai]: [string, string]) => {
    const [jenis, ...ids] = kunci.split(':');
    if (!ids.every(ada)) return false;
    if ((jenis !== 'ibu' && jenis !== 'ayah') || nilai === 'lain') return true;
    return kasus.graf.orang[ids[0]!]![jenis === 'ibu' ? 'idIbu' : 'idAyah'] === nilai;
  };
  return tanpaSayaBasi({ ...kasus, jawaban: Object.fromEntries(Object.entries(kasus.jawaban ?? {}).filter(berlaku)) });
}

/** Yang dipilih sebagai "saya" lalu dihapus atau tak lagi hidup: jawabannya dibuang, supaya boleh ditanya lagi. */
function tanpaSayaBasi(kasus: Kasus): Kasus {
  const dipilih = kasus.saya === undefined ? kasus.jawaban?.['kamu'] : kasus.saya;
  if (!dipilih || dipilih === 'lain' || dipilih === 'lewati') return kasus;
  if (kasus.graf.orang[dipilih] && ['hidup', 'khuntsa'].includes(keadaanOrang(kasus, dipilih))) return kasus;
  const { saya: _lama, ...inti } = kasus;
  return tanpaJawaban(inti, 'kamu');
}
