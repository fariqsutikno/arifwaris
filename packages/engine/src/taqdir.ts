// Orkestrator taqdir bab 13 (haml, mafqud, khuntsa) di atas pipeline, pola sama dengan munasakhat.ts.
//   Masuk : InputEngine yang grafnya memuat node belum pasti (statusHidup dalamKandungan/mafqud, field khuntsa),
//           opsional urutan wafat munasakhat (13.0b butir 2).
//   Putus : tiap sumber → himpunan taqdir menurut madzhab; dunia = hasil kali kartesius. Sumber setengah/terburuk
//           dilebur di dalam tiap dunia luar, lalu tiap orang diberi aqall atas dunia luar (13.0b butir 5) [R13-4].
//   Keluar: jami'ah, yang diberikan sekarang, mauquf, dan tabel "jika terbukti X" per dunia luar.

import { fpb, kpk } from '@waris/math';
import { hitungDzawilArham } from './dzawilArham.js';
import { adalahKakek, AWALAN_TERTAHAN, berbagiDenganJanin, sahamDari, sahamMunasakhat, totalSaham, type Saham } from './gabung.js';
import { orangDalamKejadian } from './langkahGharqa.js';
import { hitungMunasakhat, tanpaYangBelumDikandung } from './munasakhat.js';
import { bagikanNominal } from './stages/pembagian.js';
import { turunkanPeran } from './stages/derivasi.js';
import { hitungTirkah } from './stages/tirkah.js';
import { ATURAN } from './rulesets/madzhab.js';
import type {
  BarisDunia, DuniaTaqdir, GrafKeluarga, KelompokBersama, HasilEngine, HasilTaqdir, IdOrang, InputEngine, InputMunasakhat, KejadianWafat, LangkahJejak, NilaiTaqdir, Orang, Pertanyaan, Ruleset,
} from './types.js';

type HasilOk = Extract<HasilEngine, { status: 'OK' }>;
type Gagal = Extract<HasilTaqdir, { status: 'PERLU_INPUT' | 'TIDAK_DIDUKUNG' | 'MAUQUF_SEMUA' }>;
type Taqdir = Record<IdOrang, NilaiTaqdir>;
type Pemberian = 'aqall' | 'setengah' | 'terburuk';

interface Sumber { id: IdOrang; jenis: 'haml' | 'mafqud' | 'khuntsa'; taqdir: NilaiTaqdir[]; pemberian: Pemberian }
type DaftarStatus = DuniaTaqdir['daftarStatus'];
interface HasilDunia { saham: Saham; kelompok: KelompokBersama[]; bagian?: BarisDunia[]; masalah: bigint; statusOrang: HasilOk['statusOrang']; daftarStatus: DaftarStatus; mitraAshabahHaml: Set<string>; mitraFardhHaml: Set<string>; mitraArhamHaml: Set<IdOrang>;
  /** [R13-22] saudara kandung yang menghalangi janin sebapak. */
  penghalangHaml: Set<IdOrang>;
  /** [R13-23] kakek yang sebaris dengan janin saudara. */
  kakekBersamaHaml: Set<IdOrang>;
  /** Penerima tiap mas'alah, urut wafat; pasangan mitra ditulis `mayit|orang` (pasanganMitra). */
  daftarPenerima: Array<{ mayit: IdOrang; penerima: IdOrang[] }>;
  /** Yang pasti saja, bila ada mitra haml yang bagiannya bisa berpindah lewat munasakhat. */
  batasBawah?: BatasBawah }
type DuniaMentah = { taqdir: Taqdir } & HasilDunia;
interface BatasBawah { saham: Saham; masalah: bigint }
type HasilMayit = { mayit: IdOrang; hasil: HasilOk };

export interface OpsiTaqdir {
  urutanWafat?: KejadianWafat[];
  dikandungSetelahWafat?: InputMunasakhat['dikandungSetelahWafat'];
  /** Penghitung satu dunia pasti selain pipeline/munasakhat, mis. tilad–tharif gharqa [HNB] (13.0b butir 2). */
  hitungDuniaPasti?: HitungDuniaPasti;
  /** Mayit lain yang hartanya ikut dihitung di tiap dunia (mis. rekan tilad), untuk menyaring sumber yang berpengaruh. */
  mayitTambahan?: IdOrang[];
}
export type HitungDuniaPasti = (input: InputEngine) => { saham: Saham; daftarHasil: HasilMayit[] } | Gagal;

// Batas keras kombinatorik (CLAUDE.md): lewat batas → PERLU_INPUT, bukan macet.
export const BATAS_DUNIA = 256;
const PEMISAH_KEMBAR = '~';
const KUNCI_MAUQUF = 'mauquf:';

// [R13-3] [HNB] enam taqdir operasional (batas dua janin).
const ENAM_TAQDIR_HAML: NilaiTaqdir[] = ['mati', 'lk', 'pr', 'duaLk', 'duaPr', 'lkPr'];
// [R13-20] [SYF] jumlah janin tak dibatasi: 'duaLk' mewakili laki-laki berbilang, 'duaPr' perempuan berbilang (bagian
// pemilik fardh sama untuk dua ke atas); mitra ashabah haml tetap 0 lewat kelas D [R13-15]. 'duaLk' dilepas lagi oleh
// `satukanTaqdirLaki` bila hasilnya sama dengan 'lk', sehingga umumnya tinggal empat taqdir.
// Berapa kepala yang dihitung untuk "berbilang": dua, kecuali 'duaPr' saat kakek mewarisi bersama janin saudara
// (`jumlahPerempuanBerbilang`). Saat itu dua perempuan ikut dihitung sebagai 'tepatDuaPr' (`lepasTepatDuaPr`).
const JUMLAH_KEMBAR = 2;
const TAQDIR_HAML_SYAFII: NilaiTaqdir[] = ['mati', 'lk', 'duaLk', 'pr', 'duaPr'];
const TAQDIR_HAML: Record<Ruleset, NilaiTaqdir[] | undefined> = {
  syafii: TAQDIR_HAML_SYAFII,
  hanbali: ENAM_TAQDIR_HAML,        // [K13a-3] dua lk atau dua pr
  hanafi: ['mati', 'lk', 'pr'],     // [K13a-3] fatwa: bagian satu anak
  maliki: undefined,                // [K13a-2] tidak dibagi sampai lahir
};

export function hitungTaqdir(input: InputEngine, opsi: OpsiTaqdir = {}): HasilTaqdir {
  if (!opsi.urutanWafat?.length) input = tanpaYangBelumDikandung(input, opsi.dikandungSetelahWafat);
  const tidakSah = periksaSumber(input.graf);
  if (tidakSah) return tidakSah;
  const sumber = kumpulkanSumber(input, [input.graf.idPewaris, ...orangDalamKejadian(opsi.urutanWafat ?? []), ...(opsi.mayitTambahan ?? [])]);
  if (!Array.isArray(sumber)) return sumber;
  // 13.0b butir 4: node belum pasti yang bukan kerabat mayit mana pun tidak mengubah mas'alah; ditetapkan pada satu taqdir.
  input = { ...input, graf: grafPasti(input.graf, taqdirTetap(input.graf, sumber)) };

  const daftarMayit = [input.graf.idPewaris, ...orangDalamKejadian(opsi.urutanWafat ?? []), ...(opsi.mayitTambahan ?? [])];
  const perempuanBerbilang = jumlahPerempuanBerbilang(input, daftarMayit);
  // Ditambahkan sesudah batas dunia diperiksa, supaya kasus yang terhitung tidak menjadi PERLU_INPUT karenanya.
  const luar = sumber.filter(sumberIni => sumberIni.pemberian === 'aqall').map(sumberIni => sumberIni.jenis === 'haml' && perempuanBerbilang > JUMLAH_KEMBAR
    ? { ...sumberIni, taqdir: [...sumberIni.taqdir, 'tepatDuaPr' as const] } : sumberIni);
  const dalam = sumber.filter(sumberIni => sumberIni.pemberian !== 'aqall');
  const banyakDunia = sumber.reduce((hasil, sumberIni) => hasil * sumberIni.taqdir.length, 1);
  if (banyakDunia > BATAS_DUNIA) {
    return { status: 'PERLU_INPUT', pertanyaan: sumber.map(sumberIni => ({ idOrang: sumberIni.id, isian: 'statusHidup' as const,
      alasan: `Terlalu banyak kemungkinan (${banyakDunia} > ${BATAS_DUNIA}); pastikan status sebagian orang dulu.` })) };
  }

  const jejak: LangkahJejak[] = [];
  const semuaDunia: DuniaMentah[] = [];
  for (const taqdirLuar of kartesius(luar)) {
    const dunia = leburDalam(input, opsi, taqdirLuar, dalam, perempuanBerbilang, jejak);
    if ('status' in dunia) return dunia;
    semuaDunia.push({ ...dunia, taqdir: taqdirLuar });
  }
  const daftarHaml = sumber.filter(sumberIni => sumberIni.jenis === 'haml').map(sumberIni => sumberIni.id);
  const mentah = input.ruleset === 'syafii' ? satukanTaqdirLaki(lepasTepatDuaPr(semuaDunia, daftarHaml), daftarHaml) : semuaDunia;

  // [R13-15] [SYF] mitra ashabah haml tidak diberi apa pun; mitra fardh sekelompok tidak ada di KB.
  const pasanganAshabah = new Set(mentah.flatMap(dunia => [...dunia.mitraAshabahHaml]));
  const kelasD = input.ruleset === 'syafii' ? new Set([...pasanganAshabah].map(orangPasangan)) : new Set<IdOrang>();
  const mitraFardh = mentah.flatMap(dunia => [...dunia.mitraFardhHaml]).filter(pasangan => !pasanganAshabah.has(pasangan));
  if (input.ruleset === 'syafii' && mitraFardh.length > 0) {
    return { status: 'TIDAK_DIDUKUNG', alasan: "Ada ahli waris yang berbagi satu bagian fardh dengan janin. Pembagian seperti ini belum ada aturannya di aplikasi ini untuk mazhab Syafi'i.", refs: ['R13-4', 'R13-15'] };
  }

  // Batas bawah juga harus bulat di jami'ah, jadi mas'alahnya ikut di-KPK-kan.
  const jamiah = mentah.reduce((hasil, dunia) => kpk(kpk(hasil, dunia.masalah), dunia.batasBawah?.masalah ?? 1n), 1n);
  const daftarDunia: DuniaTaqdir[] = mentah.map(dunia => {
    const juzSahm = jamiah / dunia.masalah;
    jejak.push({ tahap: 'taqdir', refs: ['R13-16'], jenis: 'TAQDIR_DUNIA', taqdir: dunia.taqdir, masalah: dunia.masalah, juzSahm, jamiah });
    return { taqdir: dunia.taqdir, masalah: dunia.masalah, pengali: juzSahm, ...(dunia.bagian ? { bagian: dunia.bagian } : {}), statusOrang: dunia.statusOrang, daftarStatus: dunia.daftarStatus, saham: Object.fromEntries(Object.entries(dunia.saham).map(([id, nilai]) => [id, nilai * juzSahm])),
      kelompok: dunia.kelompok.map(kelompokIni => ({ ...kelompokIni, saham: kelompokIni.saham * juzSahm })) };
  });

  const ditahan = new Set(sumber.filter(sumberIni => sumberIni.jenis !== 'khuntsa').map(sumberIni => sumberIni.id));
  const pasti = mentah.map((dunia, indeks) => dunia.batasBawah ? kalikan(dunia.batasBawah.saham, jamiah / dunia.batasBawah.masalah) : daftarDunia[indeks]!.saham);
  const turunan = opsi.urutanWafat?.length ? turunanMitra(mentah, kelasD) : undefined;
  const refsAqall = (id: IdOrang) => [...refsPemberian(input.ruleset, sumber), ...(input.ruleset !== 'syafii' ? [] : [
    ...(mentah.some(dunia => dunia.penghalangHaml.has(id)) ? ['R13-22'] : []),
    ...(mentah.some(dunia => dunia.kakekBersamaHaml.has(id)) ? ['R13-23'] : []),
  ])];
  const diberikan = beriAqall(daftarDunia, pasti, ditahan, kelasD, turunan, refsAqall, jejak);
  // [R13-3] [SYF] satu perantara dengan janin yang jumlahnya tak terbatas: aqall-nya tak bisa ditentukan dan tidak ada di KB.
  // Perantara yang ikut wafat: bagiannya sudah berpindah, jadi sama tak bisa ditentukannya.
  const mitraArham = input.ruleset === 'syafii'
    ? [...new Set(mentah.flatMap(dunia => [...dunia.mitraArhamHaml]))].filter(id => (diberikan[id] ?? 0n) > 0n || orangDalamKejadian(opsi.urutanWafat ?? []).includes(id)) : [];
  if (mitraArham.length > 0) {
    return { status: 'TIDAK_DIDUKUNG', alasan: "Ada ahli waris dzawil arham yang berbagi bagian dengan janin. Pembagian seperti ini belum ada aturannya di aplikasi ini untuk mazhab Syafi'i.", refs: ['R13-4', 'R13-15'] };
  }
  const mauquf = jamiah - totalSaham(diberikan);
  periksaInvarianTaqdir(diberikan, mauquf, daftarDunia);
  jejak.push({ tahap: 'taqdir', refs: refsPemberian(input.ruleset, sumber), jenis: 'MAUQUF', saham: mauquf, jamiah });

  const tirkah = hitungTirkah(input.tirkah);
  const nominal = bagikanNominal({ ...diberikan, [KUNCI_MAUQUF]: mauquf }, jamiah, tirkah.bersih, input.pembulatan.satuan);
  const { [KUNCI_MAUQUF]: nominalMauquf = 0n, ...nominalOrang } = nominal.nominal;
  return {
    status: 'OK', jamiah, diberikan, mauquf, daftarDunia, nominal: nominalOrang, nominalMauquf,
    pembulatan: { satuan: input.pembulatan.satuan, sisaPembulatan: nominal.sisaPembulatan },
    jejak: [tirkah.jejak, ...jejak, ...nominal.jejak.filter(langkah => langkah.jenis !== 'DISTRIBUSI' || langkah.idOrang !== KUNCI_MAUQUF)],
    ruleset: input.ruleset,
  };
}

// ─── Sumber ketidakpastian ────────────────────────────────────────────────────

/** [R13-9] khuntsa hanya di jihah bunuwwah/ukhuwwah/'umumah/wala': bukan pasangan, bukan orang tua. Haml wajib ber-ibu. */
function periksaSumber(graf: GrafKeluarga): Gagal | undefined {
  const pertanyaan: Pertanyaan[] = [];
  const orangTua = new Set(Object.values(graf.orang).flatMap(orangIni => [orangIni.idAyah, orangIni.idIbu]));
  const pasangan = new Set(graf.pernikahan.flatMap(nikah => [nikah.idSuami, nikah.idIstri]));
  for (const orangIni of Object.values(graf.orang)) {
    if (orangIni.khuntsa && (orangTua.has(orangIni.id) || pasangan.has(orangIni.id))) {
      pertanyaan.push({ idOrang: orangIni.id, isian: 'khuntsa', alasan: 'Khuntsa musykil tidak mungkin menjadi pasangan atau orang tua (13c.1).' });
    }
    if (orangIni.statusHidup === 'dalamKandungan' && !orangIni.idIbu) {
      pertanyaan.push({ idOrang: orangIni.id, isian: 'idIbu', alasan: 'Janin harus punya ibu yang mengandungnya (13a.1).' });
    }
  }
  return pertanyaan.length > 0 ? { status: 'PERLU_INPUT', pertanyaan } : undefined;
}

function kumpulkanSumber(input: InputEngine, daftarMayit: IdOrang[]): Sumber[] | Gagal {
  const sumber: Sumber[] = [];
  const kerabat = kerabatSalahSatu(input, daftarMayit);
  for (const orangIni of Object.values(input.graf.orang)) {
    if (!kerabat.has(orangIni.id)) continue;
    if (orangIni.statusHidup === 'dalamKandungan') {
      const taqdir = TAQDIR_HAML[input.ruleset];
      if (!taqdir) return { status: 'MAUQUF_SEMUA', alasan: 'Tirkah tidak dibagi sampai janin lahir.', refs: ['K13a-2'] };
      sumber.push({ id: orangIni.id, jenis: 'haml', taqdir, pemberian: 'aqall' });
    } else if (orangIni.statusHidup === 'mafqud') {
      sumber.push({ id: orangIni.id, jenis: 'mafqud', taqdir: ['hidup', 'mati'], pemberian: 'aqall' });   // [R13-8] al-aswa'
    } else if (orangIni.khuntsa) {
      sumber.push({ id: orangIni.id, jenis: 'khuntsa', taqdir: ['lk', 'pr'], pemberian: pemberianKhuntsa(input.ruleset, orangIni) });
    }
  }
  // [K13c-1] [HNF] "paling merugikan" hanya dikenal untuk satu khuntsa; gabungan beberapa khuntsa tidak ada di KB.
  if (sumber.filter(sumberIni => sumberIni.pemberian === 'terburuk').length > 1) {
    return { status: 'TIDAK_DIDUKUNG', alasan: 'Lebih dari satu khuntsa dalam mazhab Hanafi belum ada aturannya di aplikasi ini.', refs: ['K13c-1'] };
  }
  return sumber;
}

/** Orang yang punya peran (ahli waris, mahjub, atau dzawil arham) bagi setidaknya satu mayit; selebihnya bukan kerabat. */
function kerabatSalahSatu(input: InputEngine, daftarMayit: IdOrang[]): Set<IdOrang> {
  const kerabat = new Set<IdOrang>();
  for (const mayit of daftarMayit) {
    const { daftarPeran } = turunkanPeran({ ...input.graf, idPewaris: mayit }, input.konfigurasi, ATURAN[input.ruleset]);
    for (const peran of Object.values(daftarPeran)) if (peran.kunci !== 'BUKAN_AHLI_WARIS') kerabat.add(peran.idOrang);
  }
  return kerabat;
}

/** Node belum pasti di luar `sumber` → taqdir pertama yang mungkin (hasilnya sama di taqdir mana pun). */
function taqdirTetap(graf: GrafKeluarga, sumber: Sumber[]): Taqdir {
  const idSumber = new Set(sumber.map(sumberIni => sumberIni.id));
  const taqdir: Taqdir = {};
  for (const orangIni of Object.values(graf.orang)) {
    if (idSumber.has(orangIni.id)) continue;
    if (orangIni.statusHidup === 'dalamKandungan') taqdir[orangIni.id] = 'mati';
    else if (orangIni.statusHidup === 'mafqud') taqdir[orangIni.id] = 'hidup';
    else if (orangIni.khuntsa) taqdir[orangIni.id] = 'lk';
  }
  return taqdir;
}

// [R13-23] [R08-2] empat saudari ke atas membuat 1/3 (atau 1/3 sisa / 1/6) terbaik bagi kakek: bagiannya tidak turun lagi.
const SAUDARI_BATAS_BAWAH_KAKEK = 4;
const KUNCI_SAUDARA_KAKEK = new Set(['SAUDARA_KANDUNG', 'SAUDARI_KANDUNG', 'SAUDARA_SEBAPAK', 'SAUDARI_SEBAPAK']);

/**
 * [SYF] banyaknya janin yang mewakili "perempuan berbilang". Dua cukup untuk pemilik fardh, tetapi bagian kakek masih
 * menyusut sampai empat saudari; harta kakek yang ikut wafat pun mengikuti bagian terkecil itu.
 */
function jumlahPerempuanBerbilang(input: InputEngine, daftarMayit: IdOrang[]): number {
  if (input.ruleset !== 'syafii') return JUMLAH_KEMBAR;
  const kakekBersamaJaninSaudara = daftarMayit.some(mayit => {
    const daftarPeran = Object.values(turunkanPeran({ ...input.graf, idPewaris: mayit }, input.konfigurasi, ATURAN.syafii).daftarPeran);
    const status = (idOrang: IdOrang) => input.graf.orang[idOrang]!.statusHidup;
    return daftarPeran.some(peran => peran.kunci === 'KAKEK' && (status(peran.idOrang) !== 'wafat' || daftarMayit.includes(peran.idOrang)))
      && daftarPeran.some(peran => KUNCI_SAUDARA_KAKEK.has(peran.kunci) && status(peran.idOrang) === 'dalamKandungan');
  });
  return kakekBersamaJaninSaudara ? SAUDARI_BATAS_BAWAH_KAKEK : JUMLAH_KEMBAR;
}

/** [K13c-1] [SYF] aqall; [HNB] aqall bila diharapkan jelas, selain itu setengah; [HNF] terburuk; [MLK] setengah. */
function pemberianKhuntsa(ruleset: Ruleset, orangIni: Orang): Pemberian {
  if (ruleset === 'hanafi') return 'terburuk';
  if (ruleset === 'maliki') return 'setengah';
  if (ruleset === 'hanbali' && orangIni.khuntsa === 'tidakDiharapkanJelas') return 'setengah';
  return 'aqall';
}

function refsPemberian(ruleset: Ruleset, sumber: Sumber[]): string[] {
  const kode: Record<Sumber['jenis'], string> = ruleset === 'syafii'
    ? { haml: 'R13-4', mafqud: 'R13-8', khuntsa: 'R13-9' }
    : { haml: 'K13a-3', mafqud: 'K13b-2', khuntsa: 'K13c-1' };
  return [...new Set(sumber.map(sumberIni => kode[sumberIni.jenis]))];
}

// ─── Satu dunia ───────────────────────────────────────────────────────────────

/** 13.0b butir 5: sumber setengah/terburuk dilebur di dalam dunia luar ini. */
function leburDalam(input: InputEngine, opsi: OpsiTaqdir, taqdirLuar: Taqdir, dalam: Sumber[], perempuanBerbilang: number, jejak: LangkahJejak[]): HasilDunia | Gagal {
  const daftarHasil: Array<{ taqdir: Taqdir } & HasilDunia> = [];
  for (const taqdirDalam of kartesius(dalam)) {
    const hasil = hitungDunia(input, opsi, { ...taqdirLuar, ...taqdirDalam }, perempuanBerbilang);
    if ('status' in hasil) return hasil;
    daftarHasil.push({ ...hasil, taqdir: taqdirDalam });
  }
  if (dalam.length === 0) return daftarHasil[0]!;

  const idDalam = dalam.map(sumberIni => sumberIni.id);
  if (dalam[0]!.pemberian === 'terburuk') {
    // [K13c-1] [HNF] pilih taqdir yang memberi khuntsa paling sedikit; ahli waris lain mengikuti taqdir itu.
    const khuntsa = idDalam[0]!;
    const porsi = (hasil: HasilDunia) => ({ n: hasil.saham[khuntsa] ?? 0n, d: hasil.masalah });
    const terpilih = daftarHasil.reduce((a, b) => (porsi(b).n * porsi(a).d < porsi(a).n * porsi(b).d ? b : a));
    jejak.push({ tahap: 'taqdir', refs: ['K13c-1'], jenis: 'TAQDIR_LEBUR', aturan: 'terburuk', sumber: idDalam, terpilih: terpilih.taqdir });
    return terpilih;
  }

  // [K13c-1] setengah-setengah: jami'ah × banyak taqdir, bagian = jumlah nashib di semua taqdir (13c.3).
  const jamiahDalam = daftarHasil.reduce((hasil, dunia) => kpk(hasil, dunia.masalah), 1n);
  const saham: Saham = {};
  for (const dunia of daftarHasil) {
    for (const [id, nilai] of Object.entries(dunia.saham)) saham[id] = (saham[id] ?? 0n) + nilai * (jamiahDalam / dunia.masalah);
  }
  jejak.push({ tahap: 'taqdir', refs: ['K13c-1'], jenis: 'TAQDIR_LEBUR', aturan: 'setengah', sumber: idDalam });
  return {
    saham, kelompok: [], masalah: jamiahDalam * BigInt(daftarHasil.length), statusOrang: daftarHasil[0]!.statusOrang, daftarStatus: daftarHasil[0]!.daftarStatus,
    mitraAshabahHaml: new Set(daftarHasil.flatMap(dunia => [...dunia.mitraAshabahHaml])),
    mitraFardhHaml: new Set(daftarHasil.flatMap(dunia => [...dunia.mitraFardhHaml])),
    mitraArhamHaml: new Set(daftarHasil.flatMap(dunia => [...dunia.mitraArhamHaml])),
    penghalangHaml: new Set(daftarHasil.flatMap(dunia => [...dunia.penghalangHaml])),
    kakekBersamaHaml: new Set(daftarHasil.flatMap(dunia => [...dunia.kakekBersamaHaml])),
    daftarPenerima: daftarHasil.flatMap(dunia => dunia.daftarPenerima),
  };
}

/** 13.0b butir 2: dunia pasti → pipeline biasa (dengan dzawil arham) atau munasakhat. */
function hitungDunia(input: InputEngine, opsi: OpsiTaqdir, taqdir: Taqdir, perempuanBerbilang: number): HasilDunia | Gagal {
  const graf = grafPasti(input.graf, taqdir, perempuanBerbilang);
  const inputDunia = { ...input, graf };
  const janinDi = (idOrang: IdOrang) => input.graf.orang[idAsalKembar(idOrang)]!.statusHidup === 'dalamKandungan';
  const haml = new Set(Object.keys(graf.orang).filter(janinDi));

  let daftarHasil: HasilMayit[];
  let saham: Saham;
  let kelompok: KelompokBersama[] = [];
  let bagian: BarisDunia[] | undefined;
  let inputRantai: InputMunasakhat | undefined;
  if (opsi.hitungDuniaPasti) {
    const hasil = opsi.hitungDuniaPasti(inputDunia);
    if ('status' in hasil) return hasil;
    ({ saham, daftarHasil } = hasil);
  } else if (opsi.urutanWafat?.length) { // daftar kosong = tanpa munasakhat: jalur pipeline biasa (satu-satunya yang menyusun `bagian`)
    inputRantai = { dasar: inputDunia, urutanWafat: opsi.urutanWafat, ...(opsi.dikandungSetelahWafat ? { dikandungSetelahWafat: denganKembar(opsi.dikandungSetelahWafat, graf) } : {}) };
    const hasil = hitungMunasakhat(inputRantai);
    if (hasil.status !== 'OK') return hasil;
    daftarHasil = hasil.daftarLangkah.map(langkah => ({ mayit: langkah.mayit, hasil: langkah.hasil }));
    saham = sahamMunasakhat(hasil);
  } else {
    const hasil = hitungDzawilArham(inputDunia);
    if (hasil.status !== 'OK') return hasil;
    daftarHasil = [{ mayit: graf.idPewaris, hasil }];
    ({ saham, kelompok } = tanpaTashihJanin(gabungKembar(sahamDari(graf.idPewaris, hasil)), hasil, haml, hamlBersama(input, taqdir, haml)));
    bagian = susunBagian(hasil, saham, kelompok);
  }
  const mitra = mitraHaml(daftarHasil, haml);
  let batasBawah: BatasBawah | undefined;
  if (input.ruleset === 'syafii' && inputRantai && (mitra.mitraAshabahHaml.size > 0 || mitra.mitraFardhHaml.size > 0)) {
    const hasil = hitungBatasBawah(inputRantai, haml);
    if ('status' in hasil) return hasil;
    batasBawah = hasil;
  }
  return {
    ...(batasBawah ? { batasBawah } : {}),
    daftarPenerima: daftarHasil.map(({ mayit, hasil }) => ({ mayit, penerima: Object.keys(gabungKembar(sahamDari(mayit, hasil))) })),
    saham: gabungKembar(saham), kelompok, ...(bagian ? { bagian } : {}), masalah: totalSaham(saham) + kelompok.reduce((jumlah, kelompokIni) => jumlah + kelompokIni.saham, 0n), statusOrang: daftarHasil[0]!.hasil.statusOrang,
    daftarStatus: daftarHasil.map(({ mayit, hasil }) => ({ mayit, statusOrang: hasil.statusOrang })),
    ...mitra,
  };
}

/**
 * [R13-15] + bab 12: rantai dihitung ulang dengan saham mitra haml ditahan di tiap mas'alah, sehingga yang
 * berpindah ke ahli waris mitra hanya yang pasti. Gabungan "mitra ikut wafat" tidak dibahas eksplisit; ini turunan
 * «الميراث لا يستحق بالشك» (ar-Ruyani, Bahr al-Madzhab 7/493) dan harta mayit berikutnya = yang ia terima (bab 12).
 */
function hitungBatasBawah(input: InputMunasakhat, haml: Set<IdOrang>): BatasBawah | Gagal {
  const hasil = hitungMunasakhat(input, haml);
  if (hasil.status !== 'OK') return hasil;
  const saham = gabungKembar(Object.fromEntries(Object.entries(sahamMunasakhat(hasil)).filter(([id]) => !id.startsWith(AWALAN_TERTAHAN))));
  const faktor = Object.values(saham).reduce((a, b) => fpb(a, b), hasil.jamiah);
  return { saham: Object.fromEntries(Object.entries(saham).map(([id, nilai]) => [id, nilai / faktor])), masalah: hasil.jamiah / faktor };
}

const kalikan = (saham: Saham, pengali: bigint): Saham => Object.fromEntries(Object.entries(saham).map(([id, nilai]) => [id, nilai * pengali]));

/** Penerima → mitra ashabah haml yang wafat dan bagiannya (langsung atau bertingkat) turun kepadanya. */
function turunanMitra(daftarDunia: HasilDunia[], kelasD: Set<IdOrang>): Map<IdOrang, Set<IdOrang>> {
  const turunan = new Map<IdOrang, Set<IdOrang>>();
  for (const { mayit, penerima } of daftarDunia.flatMap(dunia => dunia.daftarPenerima)) {
    const asal = kelasD.has(mayit) ? [mayit] : [...turunan.get(mayit) ?? []];
    if (asal.length === 0) continue;
    for (const id of penerima) turunan.set(id, new Set([...turunan.get(id) ?? [], ...asal]));
  }
  return turunan;
}

/**
 * [KH] Kelompok yang tidak ditashih per kepala: (a) anggotanya janin saja, bagiannya ditahan utuh (13a.7 H3, Lahim hlm. 149);
 * (b) [SYF] kelompok ashabah yang memuat janin berkelamin/berjumlah tak tentu (`bersama`), saham kelompok ditulis bersama
 * [R13-20] (13a.5 catatan koreksi). Juz' as-sahm dikecilkan tanpa kelompok itu; pecahan tiap orang tidak berubah, hanya
 * angka mas'alah. Kelompok (b) keluar sebagai `kelompok` karena angka per kepalanya memang tidak ada.
 */
function tanpaTashihJanin(saham: Saham, hasil: HasilOk, haml: Set<IdOrang>, bersama: Set<IdOrang>): { saham: Saham; kelompok: KelompokBersama[] } {
  const { totalKolom, baris } = hasil.tabel;
  const kolomDasar = (['aul', 'radd', 'ashl'] as const).find(kolom => totalKolom[kolom] !== undefined);
  // Tabel dzawil arham [R14-12] tak berkolom dasar: tidak ada tashih janin yang perlu dilepas.
  if (haml.size === 0 || kolomDasar === undefined || totalKolom.tashih === undefined || totalSaham(saham) !== totalKolom.tashih) return { saham, kelompok: [] };
  const kelompokBersama = baris.filter(barisIni => barisIni.ashabah && berbagiDenganJanin(barisIni, bersama));
  // [R13-23] saham kakek tetap atas namanya; yang ditulis bersama hanya janin dan saudara yang benar-benar berbagi [R13-15].
  const kelompok = kelompokBersama.map(barisIni => {
    const anggota = barisIni.anggota.filter(id => !adalahKakek(hasil, id));
    return { anggota: [...new Set(anggota.map(idAsalKembar))], saham: anggota.reduce((jumlah, id) => jumlah + barisIni.perOrang[id]!.saham, 0n) };
  });
  const idBersama = new Set(kelompok.flatMap(kelompokIni => kelompokIni.anggota));
  const perOrang = Object.entries(saham).filter(([id]) => !idBersama.has(id));
  // Tashih dilepas sejauh saham tiap kepala yang jumlahnya diketahui, tiap janin, dan tiap kelompok tetap bulat.
  const perKepala = baris.filter(barisIni => !barisIni.anggota.every(id => haml.has(id)))
    .flatMap(barisIni => Object.entries(barisIni.perOrang).filter(([id]) => !bersama.has(id) && !idBersama.has(id)).map(([, selOrang]) => selOrang.saham));
  const pembagi = [...perKepala, ...perOrang.map(([, nilai]) => nilai), ...kelompok.map(kelompokIni => kelompokIni.saham)]
    .reduce((faktor, nilai) => fpb(faktor, nilai), totalKolom.tashih / totalKolom[kolomDasar]!);
  return {
    saham: Object.fromEntries(perOrang.map(([id, nilai]) => [id, nilai / pembagi])),
    kelompok: kelompok.map(kelompokIni => ({ ...kelompokIni, saham: kelompokIni.saham / pembagi })),
  };
}

/** [R13-4] Tabel dunia: fardh/ashabah dari tabel pipeline, saham sesudah janin dilepas dari tashih (kelompok bersama → satu angka). */
function susunBagian(hasil: HasilOk, saham: Saham, kelompok: KelompokBersama[]): BarisDunia[] {
  const semuaBaris = hasil.tabel.baris.flatMap((barisIni): BarisDunia[] => {
    const anggota = [...new Set(barisIni.anggota.map(idAsalKembar))];
    const bersama = kelompok.find(kelompokIni => kelompokIni.anggota.every(id => anggota.includes(id)));
    const dasar = { anggota, ...(barisIni.fardh ? { fardh: barisIni.fardh } : {}), ...(barisIni.ashabah ? { ashabah: barisIni.ashabah } : {}) };
    const barisPerOrang = (daftarId: IdOrang[]): BarisDunia => {
      const perOrang = Object.fromEntries(daftarId.map(id => [id, saham[id] ?? 0n]));
      return { ...dasar, anggota: daftarId, saham: Object.values(perOrang).reduce((a, b) => a + b, 0n), perOrang };
    };
    if (!bersama) return [barisPerOrang(anggota)];
    const kakek = anggota.filter(id => !bersama.anggota.includes(id)); // [R13-23] punya angkanya sendiri, jadi barisnya terpisah
    return [...(kakek.length > 0 ? [barisPerOrang(kakek)] : []), { ...dasar, anggota: bersama.anggota, saham: bersama.saham, perOrang: {}, bersama: true }];
  });
  // Tabel dzawil arham berbaris per node, jadi janin kembar muncul dua kali padahal sahamnya sudah digabung.
  return [...new Map(semuaBaris.map(barisIni => [barisIni.anggota.join(), barisIni])).values()];
}

/** [R13-20] [SYF] janin yang taqdirnya laki-laki (satu atau berbilang) atau perempuan berbilang: jumlah kepalanya tak diketahui. */
function hamlBersama(input: InputEngine, taqdir: Taqdir, haml: Set<IdOrang>): Set<IdOrang> {
  if (input.ruleset !== 'syafii') return new Set();
  return new Set([...haml].filter(id => ['lk', 'duaLk', 'duaPr', 'tepatDuaPr'].includes(taqdir[idAsalKembar(id)]!)));
}

/** Node belum pasti diganti status pastinya; janin kembar = node klon `id~2` dst. dengan orang tua yang sama. */
function grafPasti(graf: GrafKeluarga, taqdir: Taqdir, perempuanBerbilang = JUMLAH_KEMBAR): GrafKeluarga {
  const orang: Record<IdOrang, Orang> = { ...graf.orang };
  for (const [id, nilai] of Object.entries(taqdir)) {
    const { khuntsa: _abaikan, ...asal } = graf.orang[id]!;
    const sebagai = (jenisKelamin: 'L' | 'P', idBaru = id): Orang => ({ ...asal, id: idBaru, jenisKelamin, statusHidup: 'hidup' });
    if (nilai === 'mati') orang[id] = { ...asal, statusHidup: 'wafat' };
    else if (nilai === 'hidup') orang[id] = { ...asal, statusHidup: 'hidup' };
    else if (nilai === 'lk' || nilai === 'pr') orang[id] = sebagai(nilai === 'lk' ? 'L' : 'P');
    else {
      const kembar: Array<'L' | 'P'> = nilai === 'duaLk' ? ['L', 'L'] : nilai === 'duaPr' ? Array(perempuanBerbilang).fill('P')
        : nilai === 'tepatDuaPr' ? ['P', 'P'] : ['L', 'P'];
      kembar.forEach((jenisKelamin, ke) => {
        const idKembar = ke === 0 ? id : `${id}${PEMISAH_KEMBAR}${ke + 1}`;
        orang[idKembar] = sebagai(jenisKelamin, idKembar);
      });
    }
  }
  return { ...graf, orang };
}

/** [R13-1] syarat 1: kembarannya dikandung bersamaan, jadi juga belum ada saat almarhum itu wafat. */
const denganKembar = (dikandungSetelahWafat: Record<IdOrang, IdOrang>, graf: GrafKeluarga): Record<IdOrang, IdOrang> =>
  Object.fromEntries(Object.keys(graf.orang).flatMap(id => {
    const mayit = dikandungSetelahWafat[idAsalKembar(id)];
    return mayit === undefined ? [] : [[id, mayit]];
  }));

const idAsalKembar = (id: IdOrang): IdOrang => id.split(PEMISAH_KEMBAR)[0]!;

function gabungKembar(saham: Saham): Saham {
  const hasil: Saham = {};
  for (const [id, nilai] of Object.entries(saham)) {
    const idAsal = idAsalKembar(id);
    hasil[idAsal] = (hasil[idAsal] ?? 0n) + nilai;
  }
  return hasil;
}

/**
 * Orang (bukan janin) yang berbagi dengan janin. Satu baris tabel: ashabah → kelas D [R13-15]; fardh → belum diatur.
 * Kakek dikecualikan: bagian terkecilnya dapat ditentukan [R13-23]. Dicatat per mas'alah: ashabah di satu mayit tidak menutup fardh sekelompok di mayit lain.
 * Dzawil arham barisnya per orang, jadi dilihat dari perantara yang sama.
 */
function mitraHaml(daftarHasil: HasilMayit[], haml: Set<IdOrang>): Pick<HasilDunia, 'mitraAshabahHaml' | 'mitraFardhHaml' | 'mitraArhamHaml' | 'penghalangHaml' | 'kakekBersamaHaml'> {
  const mitraAshabahHaml = new Set<string>();
  const mitraFardhHaml = new Set<string>();
  const penghalangHaml = new Set<IdOrang>();
  const kakekBersamaHaml = new Set<IdOrang>();
  for (const { mayit, hasil } of daftarHasil) {
    for (const baris of hasil.tabel.baris) {
      if (!baris.anggota.some(id => haml.has(id))) continue;
      if (!berbagiDenganJanin(baris, haml)) {
        for (const id of baris.anggota) if (baris.perOrang[id]!.saham > 0n) penghalangHaml.add(id);
        continue;
      }
      for (const id of baris.anggota.filter(idAnggota => !haml.has(idAnggota))) {
        if (adalahKakek(hasil, id)) kakekBersamaHaml.add(id);
        else (baris.ashabah ? mitraAshabahHaml : mitraFardhHaml).add(pasanganMitra(mayit, id));
      }
    }
  }
  const mitraArhamHaml = new Set(daftarHasil.flatMap(({ hasil }) => {
    const penerima = (hasil.tanzil?.didudukkan ?? []).filter(rute => rute.lolos && hasil.statusOrang[rute.idOrang]?.jenis === 'ahliWaris');
    const perantaraHaml = new Set(penerima.filter(rute => haml.has(rute.idOrang)).map(rute => rute.perantara));
    return penerima.filter(rute => !haml.has(rute.idOrang) && perantaraHaml.has(rute.perantara)).map(rute => rute.idOrang);
  }));
  return { mitraAshabahHaml, mitraFardhHaml, mitraArhamHaml, penghalangHaml, kakekBersamaHaml };
}

const PEMISAH_PASANGAN = '|';
const pasanganMitra = (mayit: IdOrang, id: IdOrang): string => `${mayit}${PEMISAH_PASANGAN}${id}`;
const orangPasangan = (pasangan: string): IdOrang => pasangan.slice(pasangan.indexOf(PEMISAH_PASANGAN) + 1);

/**
 * [R13-15] Tanpa rantai wafat, mitra haml pasti diberi 0 sehingga sahamnya di satu dunia tidak berarti. Di rantai wafat ia
 * bisa punya bagian pasti dari mas'alah lain (yang tertahan sudah keluar dari batas bawah), jadi tidak boleh diabaikan.
 */
function mitraSelaluNol(daftarDunia: HasilDunia[]): Set<IdOrang> {
  if (daftarDunia.some(dunia => dunia.batasBawah)) return new Set();
  return new Set(daftarDunia.flatMap(dunia => [...dunia.mitraAshabahHaml]).map(orangPasangan));
}

/**
 * [R13-21] Satu laki-laki dan laki-laki berbilang hanya dipisah bila bagian pasti seorang ahli waris berbeda di antara
 * keduanya, mis. ibu mayit yang hamil: seorang saudara tidak menghajbnya, dua saudara menghajbnya ke 1/6 (al-Hawi 8/171).
 * Mitra haml yang pasti diberi 0 tidak dibandingkan (`mitraSelaluNol`).
 */
function satukanTaqdirLaki(daftarDunia: DuniaMentah[], daftarHaml: IdOrang[]): DuniaMentah[] {
  const kunciDunia = (taqdir: Taqdir) => JSON.stringify(Object.entries(taqdir));
  const menurutTaqdir = new Map(daftarDunia.map(dunia => [kunciDunia(dunia.taqdir), dunia]));
  const mitraNol = mitraSelaluNol(daftarDunia);
  const samaDenganSatuLaki = (dunia: DuniaMentah, haml: IdOrang): boolean => {
    const satuLaki = menurutTaqdir.get(kunciDunia({ ...dunia.taqdir, [haml]: 'lk' }))!;
    const pastiA = dunia.batasBawah ?? dunia;
    const pastiB = satuLaki.batasBawah ?? satuLaki;
    return [...new Set([...Object.keys(pastiA.saham), ...Object.keys(pastiB.saham)])]
      .filter(id => !daftarHaml.includes(id) && !mitraNol.has(id))
      .every(id => (pastiA.saham[id] ?? 0n) * pastiB.masalah === (pastiB.saham[id] ?? 0n) * pastiA.masalah);
  };
  const dilepas = daftarHaml.filter(haml => daftarDunia.filter(dunia => dunia.taqdir[haml] === 'duaLk').every(dunia => samaDenganSatuLaki(dunia, haml)));
  return daftarDunia.filter(dunia => !dilepas.some(haml => dunia.taqdir[haml] === 'duaLk'));
}

/**
 * [R13-23] Bagian kakek terkecil di empat perempuan, tetapi ahli waris lain bisa terkecil di tepat dua (mis. ibu saudari
 * yang ikut wafat). Dunia 'tepatDuaPr' dipertahankan hanya bila ada bagian pasti yang lebih kecil daripada di semua dunia
 * lain; selain itu dilepas karena tidak mengubah pemberian siapa pun.
 */
function lepasTepatDuaPr(daftarDunia: DuniaMentah[], daftarHaml: IdOrang[]): DuniaMentah[] {
  const mitraNol = mitraSelaluNol(daftarDunia);
  return daftarHaml.reduce((tersisa, haml) => {
    const lain = tersisa.filter(dunia => dunia.taqdir[haml] !== 'tepatDuaPr');
    const menurunkan = tersisa.some(dunia => {
      if (dunia.taqdir[haml] !== 'tepatDuaPr') return false;
      const pasti = dunia.batasBawah ?? dunia;
      return lain.length > 0 && Object.keys(lain.reduce<Saham>((semua, satu) => ({ ...semua, ...(satu.batasBawah ?? satu).saham }), {}))
        .filter(id => !daftarHaml.includes(id) && !mitraNol.has(id))
        .some(id => lain.every(satu => {
          const pastiLain = satu.batasBawah ?? satu;
          return (pasti.saham[id] ?? 0n) * pastiLain.masalah < (pastiLain.saham[id] ?? 0n) * pasti.masalah;
        }));
    });
    return menurunkan ? tersisa : lain;
  }, daftarDunia);
}

// ─── Pemberian ────────────────────────────────────────────────────────────────

/**
 * [R13-4] tiap orang diberi yang terkecil di semua dunia (dari yang pasti); haml/mafqud ditahan; kelas D [R13-15] → 0,
 * kecuali ia punya bagian pasti dari mayit lain dalam rantai munasakhat.
 */
function beriAqall(daftarDunia: DuniaTaqdir[], pasti: Saham[], ditahan: Set<IdOrang>, kelasD: Set<IdOrang>,
  turunan: Map<IdOrang, Set<IdOrang>> | undefined, refsAqall: (id: IdOrang) => string[], jejak: LangkahJejak[]): Record<IdOrang, bigint> {
  const semuaPenerima = [...new Set(daftarDunia.flatMap(dunia => [...Object.keys(dunia.saham), ...dunia.kelompok.flatMap(kelompok => kelompok.anggota)]))];
  const terkecilDari = (daftarSaham: Saham[], id: IdOrang) =>
    daftarSaham.reduce((terkecil, saham) => (saham[id] ?? 0n) < terkecil ? (saham[id] ?? 0n) : terkecil, daftarSaham[0]![id] ?? 0n);
  const diberikan: Record<IdOrang, bigint> = {};
  for (const id of semuaPenerima) {
    const aqall = terkecilDari(pasti, id);
    // Lebih kecil daripada kolom kemungkinan mana pun hanya terjadi karena ada yang tertahan di rantai: catat asalnya
    // (mitra yang wafat; dirinya sendiri bila ia mitra yang juga punya bagian pasti dari mayit lain).
    const kurangDariKolom = aqall < terkecilDari(daftarDunia.map(dunia => dunia.saham), id);
    const mitra = !kurangDariKolom ? [] : kelasD.has(id) ? [id] : [...turunan?.get(id) ?? []];
    const alasan = ditahan.has(id) ? 'ditahan' : kelasD.has(id) && (!turunan || aqall === 0n) ? 'kelasD' : aqall === 0n && mitra.length > 0 ? 'lewatMitra' : 'aqall';
    diberikan[id] = alasan === 'aqall' ? aqall : 0n;
    jejak.push({ tahap: 'taqdir', refs: alasan === 'kelasD' || alasan === 'lewatMitra' ? ['R13-15'] : refsAqall(id), jenis: 'TAQDIR_PEMBERIAN', idOrang: id, alasan,
      saham: diberikan[id]!, ...(alasan === 'lewatMitra' || (alasan === 'aqall' && mitra.length > 0) ? { mitra } : {}) });
  }
  return diberikan;
}

function periksaInvarianTaqdir(diberikan: Record<IdOrang, bigint>, mauquf: bigint, daftarDunia: DuniaTaqdir[]): void {
  if (mauquf < 0n) throw new Error(`invariant taqdir: mauquf ${mauquf} < 0`);
  for (const dunia of daftarDunia) {
    // [R13-20] anggota kelompok bersama tidak punya angka sendiri di dunia ini; mereka kelas D / ditahan, jadi 0.
    const bersama = new Set(dunia.kelompok.flatMap(kelompok => kelompok.anggota));
    for (const [id, nilai] of Object.entries(diberikan)) {
      if (bersama.has(id) && nilai !== 0n) throw new Error(`invariant taqdir: ${id} di kelompok bersama diberi ${nilai}`);
      if (nilai > (dunia.saham[id] ?? 0n)) throw new Error(`invariant taqdir: ${id} diberi ${nilai} > haknya di satu taqdir`);
    }
  }
}

/** Semua kombinasi taqdir sumber (hasil kali kartesius, 13.0b butir 1). Tanpa sumber → satu kombinasi kosong. */
function kartesius(sumber: Sumber[]): Taqdir[] {
  return sumber.reduce<Taqdir[]>(
    (kombinasi, sumberIni) => kombinasi.flatMap(taqdir => sumberIni.taqdir.map(nilai => ({ ...taqdir, [sumberIni.id]: nilai }))),
    [{}],
  );
}
