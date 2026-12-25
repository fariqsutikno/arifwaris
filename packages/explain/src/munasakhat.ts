// Penjelasan munasakhat (bab 12), disusun dari penjelasan biasa:
//   1. pembukaan + batas cakupan
//   2. per mayit: penjelasan pembagiannya (memakai `jelaskan`) + penggabungan ke jami'ah
//   3. hasil akhir per orang

import type { GrafKeluarga, HasilMunasakhat, IdOrang, LangkahJejak } from '@waris/engine';
import { teksTujuanSisa } from './cerita.js';
import { rupiah } from './format.js';
import { jelaskan, type BabPenjelasan } from './narasi.js';
import { labelPeran, urutanKe, type SebutanOrang } from './people.js';
import {
  gabungDan, kalimatSelisihPembulatan, buatBaris, kalimat, susun, tekankan, teksKamus, type BarisPenjelasan, type Kamus, type Penyusun, type Potongan, type Sisipan,
} from './segments.js';
import { istilahNarasi } from './terms.js';

export type HasilMunasakhatOk = Extract<HasilMunasakhat, { status: 'OK' }>;
type HasilOk = HasilMunasakhatOk;
export type LangkahGabungan = Extract<LangkahJejak, { jenis: 'MUNASAKHAT' }>;

export interface BagianMunasakhat { judul: string; daftarBab: BabPenjelasan[] }
export interface PenjelasanMunasakhat { daftarBagian: BagianMunasakhat[] }

export const AWALAN_SISA = 'sisaKeluar:';

export function jelaskanMunasakhat(hasil: HasilOk, graf: GrafKeluarga, opsi: { gaya?: 'cerita' | 'ringkas' | undefined; kamus: Kamus; sebutanOrang?: SebutanOrang }): PenjelasanMunasakhat {
  const penyusun: Penyusun = { kamus: opsi.kamus, bahasa: 'id' };
  const sebut = buatSebut(hasil, graf, penyusun, opsi.sebutanOrang);
  const daftarKelompok = kelompokWafat(hasil);

  const daftarBagian: BagianMunasakhat[] = [pembukaan(hasil, sebut, penyusun)];
  const judulMayit = (kunci: string, mayit: IdOrang) => teksKamus(penyusun, `narasi.munasakhat.judul.${kunci}`, { mayit: sebut(mayit).teks });
  for (const [urutanBabak, babak] of babakRantai(hasil).entries()) {
    for (const [dalam, langkah] of babak.daftarLangkah.entries()) {
      const pertama = urutanBabak === 0;
      // Mayit berikutnya disebut dengan perannya ("anak perempuan"), bukan "almarhumah", supaya jelas siapa yang wafat.
      const bernama = pertama ? graf
        : { ...graf, orang: { ...graf.orang, [langkah.mayit]: { ...graf.orang[langkah.mayit]!, nama: sebut(langkah.mayit).teks } } };
      const daftarBab = jelaskan(langkah.hasil, { ...bernama, idPewaris: langkah.mayit }, { gaya: opsi.gaya, kamus: opsi.kamus, sebutanOrang: opsi.sebutanOrang }).daftarBab;
      const tharif = babak.tharif[dalam - 1];
      if (tharif) daftarBab.push(penggabungan(tharif, sebut, penyusun));
      if (babak.gabung && dalam === babak.daftarLangkah.length - 1) daftarBab.push(penggabungan(babak.gabung, sebut, penyusun));
      daftarBagian.push({
        judul: judulMasalah(babak, dalam, daftarKelompok, sebut(langkah.mayit).teks, penyusun)
          ?? judulMayit(pertama ? 'pembagian_pertama' : 'diteruskan', langkah.mayit),
        daftarBab,
      });
    }
  }
  daftarBagian.push(hasilAkhir(hasil, sebut, penyusun));
  return { daftarBagian };
}

// ─── Sebutan orang lintas mayit ───────────────────────────────────────────────

/**
 * Tanpa nama, peran disebut terhadap mayit pertama yang ia warisi: "istri", "anak laki-laki dari istri".
 * Sebutan yang sama untuk dua orang diberi urutan ("anak perempuan pertama").
 */
export function buatSebut(hasil: HasilOk, graf: GrafKeluarga, penyusun: Penyusun, sebutanOrang?: SebutanOrang): (id: IdOrang) => Potongan {
  const idPewaris = hasil.daftarLangkah[0]!.mayit;
  const ahliWarisDari = (id: IdOrang) => {
    for (const langkah of hasil.daftarLangkah) {
      const status = langkah.hasil.statusOrang[id];
      if (status?.jenis === 'ahliWaris' || status?.jenis === 'mahjub') return { mayit: langkah.mayit, peran: status.peran };
    }
    return undefined;
  };
  const labelDasar = (id: IdOrang): string => {
    const orangIni = graf.orang[id];
    if (orangIni?.nama) return orangIni.nama;
    if (id === idPewaris) return teksKamus(penyusun, orangIni?.jenisKelamin === 'P' ? 'narasi.umum.pewaris.p' : 'narasi.umum.pewaris.l');
    const peran = ahliWarisDari(id);
    // Sama dengan kartu hasil akhir, yang menyebut mereka terhadap pewaris pertama.
    if (!peran || peran.peran.kunci === 'DZAWIL_ARHAM') return sebutanOrang?.(id, idPewaris) ?? teksKamus(penyusun, 'narasi.umum.kerabat');
    const label = labelPeran(penyusun, peran.peran);
    return peran.mayit === idPewaris ? label : teksKamus(penyusun, 'narasi.munasakhat.label_dari', { label, mayit: labelDasar(peran.mayit) });
  };

  const sePeran = new Map<string, IdOrang[]>();
  for (const id of Object.keys(graf.orang)) {
    if (id !== idPewaris && !ahliWarisDari(id)) continue;
    const label = labelDasar(id);
    sePeran.set(label, [...(sePeran.get(label) ?? []), id]);
  }
  return id => {
    const label = labelDasar(id);
    const samaDengan = sePeran.get(label) ?? [id];
    const teks = samaDengan.length > 1 && !graf.orang[id]?.nama ? `${label} ${urutanKe(penyusun, samaDengan.indexOf(id), samaDengan.length)}` : label;
    return { jenis: 'orang', daftarIdOrang: [id], teks };
  };
}

/** Penerima di jami'ah: orang, atau baris sisa harta seorang mayit (kunci `sisaKeluar:<mayit>`, IdSisaKeluar engine). */
export function sebutPenerima(penyusun: Penyusun, id: string, sebut: (id: IdOrang) => Potongan): Potongan[] {
  return id.startsWith(AWALAN_SISA) ? munasakhat(penyusun, 'sisa_harta', { mayit: sebut(id.slice(AWALAN_SISA.length)) }) : [sebut(id)];
}

const munasakhat = (penyusun: Penyusun, kunci: string, sisipan: Record<string, Sisipan> = {}): Potongan[] =>
  susun(penyusun, `narasi.munasakhat.${kunci}`, sisipan);
const judulMunasakhat = (penyusun: Penyusun, kunci: string): string => teksKamus(penyusun, `narasi.munasakhat.${kunci}`);

// ─── Bagian ───────────────────────────────────────────────────────────────────

export function pembukaan(hasil: HasilOk, sebut: (id: IdOrang) => Potongan, penyusun: Penyusun): BagianMunasakhat {
  const [pertama, ...berikutnya] = [hasil.daftarLangkah[0]!.mayit, ...urutanWafatSebenarnya(hasil)];
  const pewaris = sebut(pertama!);
  const daftarKelompok = kelompokWafat(hasil);
  const daftarBaris: BarisPenjelasan[] = [
    buatBaris(munasakhat(penyusun, daftarKelompok.length ? 'pembukaan.wafat_berantai_bersamaan' : 'pembukaan.wafat_berantai', {
      pewaris, berikutnya: gabungDan(penyusun, berikutnya.map(id => [sebut(id)])), munasakhat: istilahNarasi(penyusun, 'munasakhat'),
    }), ['R12-1']),
    ...daftarKelompok.map(({ anggota, keterangan }) => buatBaris(susun(penyusun, `narasi.langkah.munasakhat.pembukaan.kelompok_${keterangan}.narasi`,
      { anggota: gabungDan(penyusun, anggota.map(id => [sebut(id)])) }), ['R12-6', keterangan === 'saling_mewarisi' ? 'R13-19' : 'R13-10'])),
    buatBaris(munasakhat(penyusun, `pembukaan.keadaan.${hasil.keadaan}`, hasil.keadaan === 3 ? {} : { pewaris }), ['R12-2', 'R12-3']),
    buatBaris(munasakhat(penyusun, 'pembukaan.hanya_bagian', { pewaris })),
  ];
  for (const skip of hasil.jejak.filter(langkahIni => langkahIni.jenis === 'MUNASAKHAT_DILEWATI')) {
    daftarBaris.push(buatBaris(munasakhat(penyusun, 'pembukaan.dilewati', { siapa: sebut(skip.mayit), pewaris }), skip.refs));
  }
  return { judul: judulMunasakhat(penyusun, 'judul.kematian_berantai'), daftarBab: [{ judul: judulMunasakhat(penyusun, 'judul.apa_yang_terjadi'), daftarBaris }] };
}

export interface KelompokWafat { anggota: IdOrang[]; keterangan: 'serentak' | 'tak_diketahui' | 'saling_mewarisi' }

/**
 * Kelompok yang wafat bersamaan di rantai, untuk keterangan bahwa urutan penyebutannya bukan urutan wafat.
 * Engine hanya memberi mani' istibham pada kelompok yang tidak saling mewarisi [R13-10]; tanpa itu berarti tilad–tharif [R13-19].
 */
export function kelompokWafat(hasil: HasilMunasakhatOk): KelompokWafat[] {
  const terhalang = new Set(hasil.jejak.flatMap(satu => (satu.jenis === 'MANI' && satu.mani === 'istibham' ? [satu.idOrang] : [])));
  return hasil.urutanWafat.flatMap((kejadian): KelompokWafat[] => {
    if (typeof kejadian === 'string') return [];
    const { anggota, keadaan } = kejadian;
    return [{ anggota, keterangan: keadaan === 'serentak' ? 'serentak' : anggota.some(id => terhalang.has(id)) ? 'tak_diketahui' : 'saling_mewarisi' }];
  });
}

export interface BabakRantai {
  mayit: IdOrang;
  /** Mas'alah babak ini. Tilad–tharif [HNB]: mas'alah tilad lalu satu mas'alah tharif per rekan yang mendapat bagian. */
  daftarLangkah: HasilMunasakhatOk['daftarLangkah'];
  /** Penggabungan tharif ke mas'alah tilad, sejajar dengan `daftarLangkah` mulai indeks 1. */
  tharif: LangkahGabungan[];
  /** Penggabungan babak ini ke jami'ah rantai; tidak ada untuk mayit pertama. */
  gabung: LangkahGabungan | undefined;
}

// [R13-19] penggabungan tharif terjadi di dalam mas'alah tilad, bukan langkah rantai tersendiri.
const adalahGabunganTharif = (gabungan: LangkahGabungan) => gabungan.refs.includes('R13-19');

/** Satu babak per mayit rantai: `daftarLangkah` engine dikelompokkan menurut penggabungan di jejak. */
export function babakRantai(hasil: HasilMunasakhatOk): BabakRantai[] {
  const [pertama, ...sisa] = hasil.daftarLangkah;
  const babak: BabakRantai[] = [{ mayit: pertama!.mayit, daftarLangkah: [pertama!], tharif: [], gabung: undefined }];
  let tharif: LangkahGabungan[] = [];
  for (const langkahIni of hasil.jejak) {
    if (langkahIni.jenis !== 'MUNASAKHAT') continue;
    if (adalahGabunganTharif(langkahIni)) { tharif.push(langkahIni); continue; }
    const daftarLangkah = sisa.splice(0, 1 + tharif.length);
    const urutanMayit = [langkahIni.mayit, ...tharif.map(gabungan => gabungan.mayit)];
    if (urutanMayit.some((mayit, indeks) => daftarLangkah[indeks]?.mayit !== mayit)) {
      throw new Error(`invarian munasakhat: mas'alah ${urutanMayit.join(', ')} tidak sejalan dengan jejak`);
    }
    babak.push({ mayit: langkahIni.mayit, daftarLangkah, tharif, gabung: langkahIni });
    tharif = [];
  }
  if (sisa.length) throw new Error(`invarian munasakhat: mas'alah ${sisa.map(satu => satu.mayit).join(', ')} tanpa penggabungan di jejak`);
  return babak;
}

/** Dua orang yang wafat bersamaan: urutan penyebutannya bukan urutan wafat [R13-10]. */
export const isSekelompok = (daftarKelompok: KelompokWafat[], satu: IdOrang, lain: IdOrang): boolean =>
  daftarKelompok.some(({ anggota }) => anggota.includes(satu) && anggota.includes(lain));

/** [R13-19] judul mas'alah tilad/tharif; `undefined` = mas'alah biasa. `dalam` = indeks di `babak.daftarLangkah`. */
export function judulMasalah(babak: BabakRantai, dalam: number, daftarKelompok: KelompokWafat[], nama: string, penyusun: Penyusun): string | undefined {
  // Rekan dihidupkan di mas'alah tilad walau tidak kebagian (jadi tanpa tharif).
  const isTilad = babak.tharif.length > 0
    || daftarKelompok.some(({ anggota, keterangan }) => keterangan === 'saling_mewarisi' && anggota.includes(babak.mayit));
  if (!isTilad) return undefined;
  return teksKamus(penyusun, `narasi.munasakhat.judul.${dalam ? 'tharif' : 'tilad'}`, { nama });
}

/** Urutan wafat setelah mayit pertama, termasuk yang diabaikan karena tidak mendapat bagian. */
export function urutanWafatSebenarnya(hasil: HasilOk): IdOrang[] {
  return hasil.jejak.flatMap(langkahIni => ((langkahIni.jenis === 'MUNASAKHAT' && !adalahGabunganTharif(langkahIni)) || langkahIni.jenis === 'MUNASAKHAT_DILEWATI' ? [langkahIni.mayit] : []));
}

export function penggabungan(langkahIni: LangkahGabungan, sebut: (id: IdOrang) => Potongan, penyusun: Penyusun): BabPenjelasan {
  const siapa = sebut(langkahIni.mayit);
  const sebelum = langkahIni.jamiah / langkahIni.wafqMasalah;
  const daftarBaris: BarisPenjelasan[] = [
    buatBaris(munasakhat(penyusun, 'penggabungan.bagian_mayit', { siapa, saham: langkahIni.saham, sebelum, masalah: langkahIni.masalah }), ['R12-2']),
    buatBaris(teksHubungan(penyusun, langkahIni, siapa), ['R12-2']),
    buatBaris(munasakhat(penyusun, 'penggabungan.jamiah', { jamiah: istilahNarasi(penyusun, 'jamiah'), nilai: langkahIni.jamiah }), ['R12-2']),
    ...Object.entries(langkahIni.rincian).map(([id, rincianOrang]) => {
      const istilahIstilah = [
        ...(rincianOrang.sebelum > 0n ? [`${rincianOrang.sebelum} × ${langkahIni.wafqMasalah}`] : []),
        ...(rincianOrang.dariMayit > 0n ? [`${rincianOrang.dariMayit} × ${langkahIni.wafqSaham}`] : []),
      ];
      return buatBaris(kalimat`${sebutPenerima(penyusun, id, sebut)}: ${istilahIstilah.join(' + ')} = ${rincianOrang.sesudah}.`);
    }),
  ];
  return { judul: judulMunasakhat(penyusun, 'judul.penggabungan'), daftarBaris };
}

function teksHubungan(penyusun: Penyusun, langkahIni: LangkahGabungan, siapa: Potongan): Potongan[] {
  const { saham, masalah, fpb, wafqMasalah, wafqSaham } = langkahIni;
  switch (langkahIni.hubungan) {
    case 'habis':
      return saham === masalah
        ? munasakhat(penyusun, 'hubungan.tamatsul', { saham, masalah, tamatsul: istilahNarasi(penyusun, 'tamatsul') })
        : munasakhat(penyusun, 'hubungan.habis', { saham, masalah, siapa, wafq_saham: wafqSaham });
    case 'tawafuq':
      return munasakhat(penyusun, 'hubungan.tawafuq', {
        saham, masalah, fpb, tawafuq: istilahNarasi(penyusun, 'tawafuq'), wafq_masalah: wafqMasalah, wafq: istilahNarasi(penyusun, 'wafq'), siapa, wafq_saham: wafqSaham,
      });
    case 'tabayun':
      return munasakhat(penyusun, 'hubungan.tabayun', { saham, masalah, tabayun: istilahNarasi(penyusun, 'tabayun'), siapa });
  }
}

export function hasilAkhir(hasil: HasilOk, sebut: (id: IdOrang) => Potongan, penyusun: Penyusun): BagianMunasakhat {
  const { ikhtishar, nominal, pembulatan } = hasil;
  const tampilkanNominal = hasil.jejak.some(langkahIni => langkahIni.jenis === 'TIRKAH' && langkahIni.kotor > 0n);
  const daftarBaris: BarisPenjelasan[] = [];
  const diringkas = ikhtishar.jamiah !== hasil.jamiah;
  if (diringkas) {
    const faktor = hasil.jamiah / ikhtishar.jamiah;
    daftarBaris.push(buatBaris(munasakhat(penyusun, 'hasil.diringkas_semua', { faktor, jamiah: hasil.jamiah, ringkas: ikhtishar.jamiah }), ['R12-2']));
  }
  const teksRingkas = (id: string): Potongan[] => (diringkas
    ? kalimat` (${munasakhat(penyusun, 'hasil.diringkas', { saham: ikhtishar.saham[id]!, jamiah: ikhtishar.jamiah })})` : []);
  const teksNominal = (uang: bigint): string => (tampilkanNominal ? ` = ${rupiah(uang)}` : '');
  for (const [id, saham] of Object.entries(hasil.saham)) {
    const ringkas = teksRingkas(id);
    daftarBaris.push(buatBaris(kalimat`${sebut(id)}: ${saham}/${hasil.jamiah}${ringkas}${teksNominal(nominal[id]!)}.`, ['R11-1']));
  }
  for (const sisa of hasil.sisaKeluar) {
    const id = `${AWALAN_SISA}${sisa.mayit}`;
    const ringkas = teksRingkas(id);
    daftarBaris.push(tekankan(buatBaris(kalimat`${sebutPenerima(penyusun, id, sebut)}: ${sisa.saham}/${hasil.jamiah}${ringkas}${teksNominal(sisa.nominal)}, `
      .concat(kalimat`${teksTujuanSisa(penyusun, sisa.tujuan)}.`), ['R09-9']), 'perhatian'));
  }
  if (tampilkanNominal && pembulatan.sisaPembulatan > 0n) {
    daftarBaris.push(buatBaris(kalimatSelisihPembulatan(penyusun, pembulatan)));
  }
  return { judul: judulMunasakhat(penyusun, 'judul.hasil_akhir'), daftarBab: [{ judul: judulMunasakhat(penyusun, 'judul.bagian_akhir'), daftarBaris }] };
}
