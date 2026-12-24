// Uji hipotetis (spec kanvas silsilah 9.3): UI bertanya ke engine "kalau ada orang di posisi ini / kalau urutannya begini,
// apakah hasilnya berubah?" supaya hanya pertanyaan yang berpengaruh yang ditanyakan. Aturan hajb tetap di engine.
// Hasil engine yang tidak OK, galat, atau kasus yang memuat orang belum pasti = "tetap tanya" (aman).

import { hitungDzawilArham, hitungMunasakhat, type HasilEngine, type IdOrang, type KunciAhliWaris } from '@waris/engine';
import { tambahAhliWaris } from './checklist';
import { adaBelumPasti, keInputEngine, type OpsiTambah } from '@waris/latihan';
import { saringUrutanWafat, type Kasus } from './kasus';

type HasilMunasakhatOk = Extract<ReturnType<typeof hitungMunasakhat>, { status: 'OK' }>;

// Engine diam-diam menganggap orang `tidakDiketahui` bukan ahli waris, jadi ujinya tidak boleh dipercaya (tetap tanya).
const tidakBisaDiuji = (kasus: Kasus) => adaBelumPasti(kasus)
  || Object.values(kasus.graf.orang).some(orang => !orang.penghubung && orang.statusHidup === 'tidakDiketahui');

/** Lebih dari ini, kombinasi taqdir mafqud tidak diuji satu per satu (tetap tanya, aman). */
const BATAS_MAFQUD_DIUJI = 3;

/**
 * [R13-8] mafqud dihitung dalam dua taqdir (hidup, wafat): posisi berpengaruh bila menerima di salah satunya. Jadi kerabat yang hanya
 * naik saat si mafqud wafat tetap ditanya, dan yang tidak menerima di taqdir mana pun tidak (LAB-044). Hajb tetap diputuskan engine.
 */
function duniaMafqud(kasus: Kasus): Kasus[] | null {
  const mafqud = Object.values(kasus.graf.orang).filter(orang => orang.statusHidup === 'mafqud').map(orang => orang.id);
  const lainBelumPasti = Object.values(kasus.graf.orang).some(orang => orang.statusHidup === 'dalamKandungan' || !!orang.khuntsa);
  if (mafqud.length === 0 || lainBelumPasti || mafqud.length > BATAS_MAFQUD_DIUJI) return null;
  return mafqud.reduce<Kasus[]>((daftar, idMafqud) => daftar.flatMap(dunia => (['hidup', 'wafat'] as const).map(statusHidup =>
    ({ ...dunia, graf: { ...dunia.graf, orang: { ...dunia.graf.orang, [idMafqud]: { ...dunia.graf.orang[idMafqud]!, statusHidup } } } }))), [kasus]);
}

/** Apakah `id` menerima saham. Bila `mayitKonteks` punya sisa yang keluar ke dzawil arham, kerabat jauhnya dianggap berpengaruh. */
export function menerima(kasus: Kasus, id: IdOrang, mayitKonteks?: IdOrang): boolean {
  const dunia = duniaMafqud(kasus);
  if (dunia) return dunia.some(satu => menerima(satu, id, mayitKonteks));
  if (tidakBisaDiuji(kasus)) return true;
  try {
    if (kasus.urutanWafat.length === 0) {
      const hasil = hitungDzawilArham(keInputEngine(kasus));
      return hasil.status !== 'OK' || adaSahamDi(hasil, id);
    }
    const hasil = hitungMunasakhatKasus(kasus);
    if (hasil.status !== 'OK') return true;
    return (hasil.saham[id] ?? 0n) > 0n
      || hasil.daftarLangkah.some(langkah => adaSahamDi(langkah.hasil, id))
      || (mayitKonteks !== undefined && hasil.sisaKeluar.some(sisa => sisa.mayit === mayitKonteks));
  } catch {
    return true;
  }
}

/** Posisi `kunci` (dari sisi `idMayit`) perlu ditanyakan bila orang hipotetis di posisi itu akan menerima sesuatu. */
export function posisiPerluDitanya(kasus: Kasus, idMayit: IdOrang, kunci: KunciAhliWaris, opsi: OpsiTambah = {}): boolean {
  let graf;
  try { graf = tambahAhliWaris(kasus.graf, idMayit, kunci, opsi); } catch { return false; }   // posisi sudah penuh = sudah diisi
  const idBaru = Object.keys(graf.orang).find(id => !kasus.graf.orang[id] && !graf.orang[id]!.penghubung);
  if (!idBaru) return true;
  return menerima({ ...kasus, graf }, idBaru, idMayit);
}

/** Apakah posisi `id` di urutan wafat mengubah saham akhir. Semua posisi dicoba (urutan wafat biasanya pendek). */
export function urutanBerpengaruh(kasus: Kasus, id: IdOrang): boolean {
  const tanpa = saringUrutanWafat(kasus.urutanWafat, lain => lain !== id);
  const sidikSemua = new Set<string>();
  for (let posisi = 0; posisi <= tanpa.length; posisi++) {
    const sidik = sidikSaham({ ...kasus, urutanWafat: [...tanpa.slice(0, posisi), id, ...tanpa.slice(posisi)] });
    if (sidik === null) return true;
    sidikSemua.add(sidik);
    if (sidikSemua.size > 1) return true;
  }
  return false;
}

const hitungMunasakhatKasus = (kasus: Kasus) => hitungMunasakhat({
  dasar: keInputEngine(kasus),
  urutanWafat: kasus.urutanWafat,
  ...(kasus.dikandungSetelahWafat ? { dikandungSetelahWafat: kasus.dikandungSetelahWafat } : {}),
});

const adaSahamDi = (hasil: Extract<HasilEngine, { status: 'OK' }>, id: IdOrang) =>
  hasil.tabel.baris.some(baris => (baris.perOrang[id]?.saham ?? 0n) > 0n);

const fpb = (a: bigint, b: bigint): bigint => (b === 0n ? a : fpb(b, a % b));

/** Bagian tiap penerima sebagai pecahan tersederhana (dibandingkan antar jami'ah berbeda); null = tidak bisa dihitung. */
export function bagianPerOrang(kasus: Kasus): Map<IdOrang, readonly [bigint, bigint]> | null {
  if (tidakBisaDiuji(kasus)) return null;
  try {
    const hasil: HasilMunasakhatOk | { status: string } = hitungMunasakhatKasus(kasus);
    if (hasil.status !== 'OK') return null;
    const { saham, jamiah } = hasil as HasilMunasakhatOk;
    return new Map(Object.entries(saham).filter(([, nilai]) => nilai > 0n)
      .map(([orang, nilai]) => { const pembagi = fpb(nilai, jamiah); return [orang, [nilai / pembagi, jamiah / pembagi] as const]; }));
  } catch {
    return null;
  }
}

function sidikSaham(kasus: Kasus): string | null {
  const bagian = bagianPerOrang(kasus);
  return bagian && JSON.stringify([...bagian].sort(([a], [b]) => a.localeCompare(b)).map(([orang, [atas, bawah]]) => [orang, `${atas}/${bawah}`]));
}
