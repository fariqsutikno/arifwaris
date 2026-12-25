// Uji hipotetis (spec kanvas silsilah 9.3): UI bertanya ke engine "kalau ada orang di posisi ini / kalau urutannya begini,
// apakah hasilnya berubah?" supaya hanya pertanyaan yang berpengaruh yang ditanyakan. Aturan hajb tetap di engine.
// Hasil engine yang tidak OK, galat, atau kasus yang memuat orang belum pasti = "tetap tanya" (aman).

import { hitung, hitungDzawilArham, hitungMunasakhat, orangDalamKejadian, type HasilEngine, type IdOrang, type KunciAhliWaris, type Orang } from '@waris/engine';
import { tambahAhliWaris, ubahOrang } from './checklist';
import { adaBelumPasti, keInputEngine, type OpsiTambah } from '@waris/latihan';
import { saringUrutanWafat, type Kasus } from './kasus';

type HasilMunasakhatOk = Extract<ReturnType<typeof hitungMunasakhat>, { status: 'OK' }>;

// Engine diam-diam menganggap orang `tidakDiketahui` bukan ahli waris, jadi ujinya tidak boleh dipercaya (tetap tanya).
const tidakBisaDiuji = (kasus: Kasus) => adaBelumPasti(kasus)
  || Object.values(kasus.graf.orang).some(orang => !orang.penghubung && orang.statusHidup === 'tidakDiketahui');

/** Lebih dari ini, kombinasi taqdir tidak diuji satu per satu (tetap tanya, aman). Cukup untuk tiga mafqud atau dua janin. */
const BATAS_DUNIA_DIUJI = 9;

/** [R13-8] mafqud: hidup atau wafat. [R13-3] janin: lahir tidak hidup, laki-laki, atau perempuan. */
const TAQDIR: Partial<Record<Orang['statusHidup'], Array<Partial<Orang>>>> = {
  mafqud: [{ statusHidup: 'hidup' }, { statusHidup: 'wafat' }],
  dalamKandungan: [{ statusHidup: 'wafat' }, { statusHidup: 'hidup', jenisKelamin: 'L' }, { statusHidup: 'hidup', jenisKelamin: 'P' }],
};

/**
 * Yang belum pasti dihitung menurut tiap taqdirnya: posisi berpengaruh bila menerima di salah satunya. Jadi kerabat yang hanya
 * naik saat si mafqud wafat atau janin lahir tidak hidup tetap ditanya, dan yang tidak menerima di taqdir mana pun tidak (LAB-044). Hajb tetap diputuskan engine.
 */
function duniaTaqdir(kasus: Kasus): Kasus[] | null {
  const semua = Object.values(kasus.graf.orang);
  const belumPasti = semua.filter(orang => TAQDIR[orang.statusHidup]);
  const jumlahDunia = belumPasti.reduce((jumlah, orang) => jumlah * TAQDIR[orang.statusHidup]!.length, 1);
  if (belumPasti.length === 0 || semua.some(orang => !!orang.khuntsa) || jumlahDunia > BATAS_DUNIA_DIUJI) return null;
  return belumPasti.reduce<Kasus[]>((daftar, orang) => daftar.flatMap(dunia => TAQDIR[orang.statusHidup]!.map(taqdir =>
    ({ ...dunia, graf: ubahOrang(dunia.graf, orang.id, taqdir) }))), [kasus]);
}

/** Apakah `id` menerima saham. Bila `mayitKonteks` punya sisa yang keluar ke dzawil arham, kerabat jauhnya dianggap berpengaruh. */
export function menerima(kasus: Kasus, id: IdOrang, mayitKonteks?: IdOrang): boolean {
  const dunia = duniaTaqdir(kasus);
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

/** Apakah menambah orang di semua posisi `daftarKunci` sekaligus mengubah bagian siapa pun, termasuk bila yang ditambah tidak menerima apa pun. */
export function penambahanMengubah(kasus: Kasus, idMayit: IdOrang, daftarKunci: KunciAhliWaris[]): boolean {
  let graf = kasus.graf;
  try { for (const kunci of daftarKunci) graf = tambahAhliWaris(graf, idMayit, kunci); } catch { return false; }
  const dunia = duniaTaqdir(kasus) ?? [kasus];
  const duniaBertambah = duniaTaqdir({ ...kasus, graf }) ?? [{ ...kasus, graf }];
  return dunia.some((satu, urutan) => {
    const sebelum = sidikSaham(satu);
    const sesudah = sidikSaham(duniaBertambah[urutan]!);
    return sebelum === null || sesudah === null || sebelum !== sesudah;
  });
}

/** [R14-5] Ada sisa (atau seluruh) harta pewaris yang jatuh ke dzawil arham, atau ke baitul mal hanya karena mereka tak tercatat. */
export function adaJatahDzawilArham(kasus: Kasus): boolean {
  try {
    const dasar = keInputEngine(kasus);
    const orang = Object.fromEntries(Object.entries(dasar.graf.orang).map(([id, satu]) => [id, saatPewarisWafat(kasus, satu)]));
    const hasil = hitung({ ...dasar, graf: { ...dasar.graf, orang } });
    if (hasil.status === 'OK') return !!hasil.sisaKeluar && hasil.sisaKeluar.tujuan !== 'baitulMalTeratur';
    return true;   // tanpa ahli waris (FASE_DZAWIL_ARHAM) atau tak bisa diuji: tetap tanya
  } catch {
    return true;
  }
}

/** Keadaan terburuk bagi harta pewaris: yang wafat belakangan masih hidup, yang belum pasti (mafqud, janin, khuntsa) tidak mendapat apa pun. */
function saatPewarisWafat(kasus: Kasus, orang: Orang): Orang {
  if (orangDalamKejadian(kasus.urutanWafat).includes(orang.id)) return { ...orang, statusHidup: 'hidup' };
  const belumPasti = !!orang.khuntsa || (orang.statusHidup !== 'hidup' && orang.statusHidup !== 'wafat');
  if (!belumPasti) return orang;
  const { khuntsa: _khuntsa, ...tanpaKhuntsa } = orang;
  return { ...tanpaKhuntsa, statusHidup: 'wafat' };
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
