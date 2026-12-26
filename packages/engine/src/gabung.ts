// Penggabungan mas'alah bertingkat (bab 12.3): saham seorang "mayit" di jami'ah dibandingkan dengan mas'alah-nya
// (habis / tawafuq / tabayun), lalu jami'ah diperbesar. Dipakai munasakhat dan dzawil arham (bagian perantara →
// penerimanya; sisa pasangan → mas'alah dzawil arham [R14-12]).

import { fpb } from '@waris/math';
import type { HasilEngine, HasilMunasakhat, HubunganInkisar, IdOrang, IdSisaKeluar } from './types.js';

type HasilOk = Extract<HasilEngine, { status: 'OK' }>;
type BarisTabel = HasilOk['tabel']['baris'][number];
export type Saham = Record<string, bigint>;

export const AWALAN_SISA = 'sisaKeluar:';
export const idSisaKeluar = (mayit: IdOrang): IdSisaKeluar => `${AWALAN_SISA}${mayit}`;

export const AWALAN_TERTAHAN = 'tertahan:';

/**
 * [R13-15] Anggota lain di baris ini berbagi bagian dengan janin. Kecuali [R13-22]: janin sebapak yang terhalang saudara
 * kandung (mu'addah [R08-4]) ikut tertulis di baris saudara tanpa saham, jadi bagian saudara kandung tidak bergantung padanya.
 */
export function berbagiDenganJanin({ anggota, perOrang }: BarisTabel, haml: ReadonlySet<IdOrang>): boolean {
  const adaSaham = (id: IdOrang) => (perOrang[id]?.saham ?? 0n) > 0n;
  const janin = anggota.filter(id => haml.has(id));
  return janin.length > 0 && (janin.some(adaSaham) || !anggota.some(adaSaham));
}

/**
 * [R13-23] [SYF] Kakek sebaris dengan janin saudara (muqasamah, akdariyyah) bukan mitra yang ditahan: berapa pun jumlah
 * saudara, bagiannya tidak turun di bawah 1/3, atau yang terbaik dari 1/3 sisa dan 1/6 bila ada furudh [R08-2, R08-3].
 */
export function adalahKakek(hasil: HasilOk, idOrang: IdOrang): boolean {
  const status = hasil.statusOrang[idOrang];
  return status?.jenis === 'ahliWaris' && status.peran.kunci === 'KAKEK';
}

/**
 * Saham mas'alah seorang mayit, termasuk sisa yang keluar [R09-9] supaya jumlahnya = tashih.
 * `tahanMitra` (janin [SYF]): saham bukan-janin (selain kakek [R13-23]) yang berbagi baris dengan janin [R13-15] belum pasti, jadi tidak atas nama
 * orangnya (tidak bisa diteruskan bab 12) melainkan masuk pos tertahan mayit ini. Termasuk baris fardh: fardh sekelompok
 * hanya lolos ke sini bila orang yang sama berbagi ashabah dengan janin di taqdir lain, dan bagian per kepalanya ikut
 * menyusut bila janinnya lebih banyak daripada yang ditaqdirkan.
 */
export function sahamDari(mayit: IdOrang, hasil: HasilOk, tahanMitra?: ReadonlySet<IdOrang>): Saham {
  const saham: Saham = {};
  for (const barisTabel of hasil.tabel.baris) {
    const ditahan = tahanMitra !== undefined && berbagiDenganJanin(barisTabel, tahanMitra);
    for (const [idOrang, selOrang] of Object.entries(barisTabel.perOrang)) {
      if (selOrang.saham === 0n) continue;
      if (ditahan && !tahanMitra.has(idOrang) && !adalahKakek(hasil, idOrang)) saham[AWALAN_TERTAHAN + mayit] = (saham[AWALAN_TERTAHAN + mayit] ?? 0n) + selOrang.saham;
      else saham[idOrang] = selOrang.saham;
    }
  }
  if (hasil.sisaKeluar) saham[idSisaKeluar(mayit)] = hasil.sisaKeluar.saham;
  return saham;
}

/** Saham akhir munasakhat, termasuk sisa tiap mayit yang keluar [R09-9] supaya jumlahnya = jami'ah. */
export const sahamMunasakhat = (hasil: Extract<HasilMunasakhat, { status: 'OK' }>): Saham =>
  ({ ...hasil.saham, ...Object.fromEntries(hasil.sisaKeluar.map(sisa => [idSisaKeluar(sisa.mayit), sisa.saham])) });

export const totalSaham = (saham: Saham): bigint => Object.values(saham).reduce((a, b) => a + b, 0n);

export interface HasilGabung {
  saham: Saham;
  sahamMayit: bigint;
  masalah: bigint;
  hubungan: HubunganInkisar;
  fpb: bigint;
  wafqMasalah: bigint;
  wafqSaham: bigint;
  jamiah: bigint;
  /** Per orang: saham sebelum × wafqMasalah + saham dari mayit × wafqSaham = sesudah. */
  rincian: Record<string, { sebelum: bigint; dariMayit: bigint; sesudah: bigint }>;
}

/**
 * [R12-2] Saham mayit di jami'ah sejauh ini vs mas'alah-nya: habis / tawafuq / tabayun, tanpa tadakhul.
 * Jami'ah baru = jami'ah × wafq mas'alah; saham mas'alah mayit × wafq saham.
 */
export function gabungkan(saham: Saham, jamiah: bigint, mayit: string, sahamMasalah: Saham, masalah: bigint): HasilGabung {
  const sahamMayit = saham[mayit]!;
  const faktor = fpb(sahamMayit, masalah);
  const wafqMasalah = masalah / faktor;
  const wafqSaham = sahamMayit / faktor;
  const hubungan: HubunganInkisar = sahamMayit % masalah === 0n ? 'habis' : faktor === 1n ? 'tabayun' : 'tawafuq';

  const rincian: HasilGabung['rincian'] = {};
  for (const [idOrang, nilai] of Object.entries(saham)) {
    if (idOrang !== mayit) rincian[idOrang] = { sebelum: nilai, dariMayit: 0n, sesudah: nilai * wafqMasalah };
  }
  for (const [idOrang, nilai] of Object.entries(sahamMasalah)) {
    const rincianOrang = rincian[idOrang] ?? { sebelum: 0n, dariMayit: 0n, sesudah: 0n };
    rincian[idOrang] = { ...rincianOrang, dariMayit: nilai, sesudah: rincianOrang.sesudah + nilai * wafqSaham };
  }
  const sahamBaru: Saham = Object.fromEntries(Object.entries(rincian).map(([idOrang, rincianOrang]) => [idOrang, rincianOrang.sesudah]));
  return { saham: sahamBaru, sahamMayit, masalah, hubungan, fpb: faktor, wafqMasalah, wafqSaham, jamiah: jamiah * wafqMasalah, rincian };
}

export function periksaInvarian(saham: Saham, jamiah: bigint, konteks: string): void {
  if (totalSaham(saham) !== jamiah) throw new Error(`invariant ${konteks}: Σ saham ${totalSaham(saham)} ≠ jami'ah ${jamiah}`);
  if (Object.values(saham).some(nilai => nilai <= 0n)) throw new Error(`invariant ${konteks}: ada saham ≤ 0`);
}
