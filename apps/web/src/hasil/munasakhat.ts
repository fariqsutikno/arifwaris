// Rantai munasakhat untuk tampilan (bab 12): berapa bagian harta mayit pertama yang sampai ke tiap mayit, diteruskan ke siapa,
// dan kolom penggabungan jami'ah (KB 12.3). Angka dari engine: tabel tiap mayit (daftarLangkah) dan jejak MUNASAKHAT;
// di sini hanya dirangkai. Jami'ah akhir dicocokkan ke hasil engine; beda = throw (invarian), bukan lanjut diam-diam.

import type { IdOrang, LangkahJejak, StatusOrang } from '@waris/engine';
import { babakRantai, isSekelompok, kelompokWafat, type BabakRantai } from '@waris/explain';
import { penyebutAkhir } from '../format';
import type { HasilMunasakhatOk } from '@waris/latihan';

export type JejakGabung = Extract<LangkahJejak, { jenis: 'MUNASAKHAT' }>;

export interface BagianLangkah {
  id: IdOrang;
  /** Saham orang ini di mas'alah mayit langkah ini. */
  saham: bigint;
  fardh: { n: bigint; d: bigint } | undefined;
  /** Kedudukannya terhadap mayit langkah ini; bisa beda dari kedudukannya terhadap mayit lain (ashabah di satu, dzawil arham di lain). */
  status: StatusOrang | undefined;
  /** Rupiah dari langkah ini saja (dibulatkan ke bawah ke satuan pembulatan). */
  nominal: bigint;
  /** Orang ini juga wafat sebelum pembagian: bagiannya dibagi lagi di langkah ke-n (mulai 1). */
  diteruskanDiLangkah: number | undefined;
  /** Menerima lewat bagian rekan ini di mas'alah tharif [R13-19]; kosong bila hanya ahli waris langsung. */
  lewat: IdOrang[];
  /** Ahli waris langsung mayit langkah ini (bukan hanya lewat tharif). */
  isLangsung: boolean;
}

export interface LangkahRantai {
  mayit: IdOrang;
  /** Nomor langkah yang tampil; anggota yang wafat bersamaan berbagi satu nomor [R13-10]. */
  nomor: number;
  masalah: bigint;
  /** Rupiah dari harta mayit pertama yang sampai ke mayit ini (mayit pertama: seluruh harta bersih). */
  nominalMasuk: bigint;
  /** Mayit sebelumnya yang meneruskan bagian kepadanya. */
  dari: IdOrang[];
  daftarBagian: BagianLangkah[];
  /** Penggabungan ke jami'ah; tidak ada untuk mayit pertama. */
  gabung: JejakGabung | undefined;
}

export function rantaiMunasakhat(hasil: HasilMunasakhatOk, hartaBersih: bigint, satuan: bigint): LangkahRantai[] {
  const babakIni = babakRantai(hasil);
  const nomorDari = nomorBabak(hasil, babakIni);
  const indeksDari = new Map(babakIni.map(({ mayit }, indeks) => [mayit, indeks]));
  const rupiah = (pembilang: bigint, penyebut: bigint) => hartaBersih * pembilang / penyebut / satuan * satuan;

  const rantai = babakIni.map((babak, indeks): LangkahRantai => {
    const { mayit, gabung } = babak;
    const { masalah, bagian } = masalahBabak(babak);
    // [R12-2] bagian mayit di jami'ah sebelum digabung: saham ÷ (jami'ah sesudah ÷ pengali jami'ah lama).
    const masuk = gabung ? { n: gabung.saham, d: gabung.jamiah / gabung.wafqMasalah } : { n: 1n, d: 1n };
    const daftarBagian = bagian.map((satu): BagianLangkah => {
      const ke = indeksDari.get(satu.id);
      return { ...satu, nominal: rupiah(masuk.n * satu.saham, masuk.d * masalah), diteruskanDiLangkah: ke !== undefined && ke > indeks ? nomorDari[ke] : undefined };
    });
    return { mayit, nomor: nomorDari[indeks]!, masalah, nominalMasuk: rupiah(masuk.n, masuk.d), dari: [], daftarBagian, gabung };
  });
  for (const langkah of rantai) {
    langkah.dari = rantai.filter(lain => lain.daftarBagian.some(bagian => bagian.id === langkah.mayit && bagian.diteruskanDiLangkah)).map(lain => lain.mayit);
  }
  cocokkanJamiah(hasil, rantai);
  return rantai;
}

/** Nomor langkah yang tampil untuk tiap babak; anggota yang wafat bersamaan berbagi satu nomor [R13-10]. */
export function nomorBabak(hasil: HasilMunasakhatOk, daftarBabak: BabakRantai[]): number[] {
  const daftarKelompok = kelompokWafat(hasil);
  let nomor = 0;
  return daftarBabak.map(({ mayit }, indeks) => (indeks && isSekelompok(daftarKelompok, daftarBabak[indeks - 1]!.mayit, mayit) ? nomor : ++nomor));
}

type BagianMasalah = Omit<BagianLangkah, 'nominal' | 'diteruskanDiLangkah'>;

/** Mas'alah satu babak dan bagian tiap penerimanya, sebelum dirupiahkan. */
function masalahBabak({ mayit, daftarLangkah, tharif, gabung }: BabakRantai): { masalah: bigint; bagian: BagianMasalah[] } {
  const penerima = daftarLangkah.map(langkah => langkah.hasil.tabel.baris.flatMap(baris => Object.entries(baris.perOrang)
    .filter(([, orang]) => orang.saham > 0n).map(([id, orang]) => ({ id, saham: orang.saham, fardh: baris.fardh, status: langkah.hasil.statusOrang[id] }))));
  const sendiri = penyebutAkhir(daftarLangkah[0]!.hasil.tabel);
  // Tilad yang punya tharif diperbesar dulu: penggabungan tharif pertama berangkat dari mas'alah tilad-nya.
  const diJejak = tharif[0] ? tharif[0].jamiah / tharif[0].wafqMasalah : gabung?.masalah ?? sendiri;
  if (sendiri !== diJejak) throw new Error(`invarian munasakhat: mas'alah ${mayit} ${sendiri} ≠ jejak ${diJejak}`);
  if (!tharif.length || !gabung) return { masalah: sendiri, bagian: penerima[0]!.map(satu => ({ ...satu, lewat: [], isLangsung: true })) };

  // [R13-19] mas'alah mayit ini = tilad + tharif; bagian akhirnya = `dariMayit` di penggabungan ke rantai.
  const id = [...new Set(penerima.flat().map(satu => satu.id))];
  const bagian = id.flatMap((idOrang): BagianMasalah[] => {
    const saham = gabung.rincian[idOrang]?.dariMayit ?? 0n;
    if (saham === 0n) return [];
    const langsung = penerima[0]!.find(satu => satu.id === idOrang);
    const lewat = daftarLangkah.slice(1).filter((_, urutan) => penerima[urutan + 1]!.some(satu => satu.id === idOrang)).map(langkah => langkah.mayit);
    return [{ id: idOrang, saham, fardh: langsung?.fardh, status: langsung?.status, lewat, isLangsung: !!langsung }];
  });
  const total = Object.values(gabung.rincian).reduce((jumlah, rincian) => jumlah + rincian.dariMayit, 0n);
  if (total !== gabung.masalah) throw new Error(`invarian munasakhat: Σ saham mas'alah ${mayit} ${total} ≠ ${gabung.masalah}`);
  return { masalah: gabung.masalah, bagian };
}

/** Kolom jami'ah terakhir harus sama persis dengan jami'ah dan saham akhir engine. */
function cocokkanJamiah(hasil: HasilMunasakhatOk, rantai: LangkahRantai[]): void {
  const akhir = rantai.filter(langkah => langkah.gabung).at(-1)?.gabung;
  const jamiah = akhir?.jamiah ?? rantai[0]!.masalah;
  if (jamiah !== hasil.jamiah) throw new Error(`invarian munasakhat: jami'ah tabel ${jamiah} ≠ engine ${hasil.jamiah}`);
  for (const [id, saham] of Object.entries(hasil.saham)) {
    const diTabel = akhir ? akhir.rincian[id]?.sesudah ?? 0n : rantai[0]!.daftarBagian.find(bagian => bagian.id === id)?.saham ?? 0n;
    if (diTabel !== saham) throw new Error(`invarian munasakhat: saham ${id} di tabel ${diTabel} ≠ engine ${saham}`);
  }
}
