// Orkestrator gharqa (bab 13d): sekelompok orang yang saling mewarisi wafat dengan urutan samar.
//   Masuk : graf berisi semua anggota (wafat), keadaan 13d.2, dan tirkah tiap anggota.
//   Putus : serentak → tidak saling mewarisi (ijma'); keadaan 3–5 menurut madzhab (K13d-1):
//           jumhur tidak saling mewarisi, [SYF] keadaan 3 ditahan, [HNB] tilad–tharif.
//   Keluar: pembagian harta tiap anggota; atau MAUQUF dengan skenario tiap urutan wafat.
// 13.0b: bila ahli waris memuat haml/mafqud/khuntsa, tiap harta dihitung lewat hitungTaqdir (aqall + mauquf).
// Bila sesudah kelompok itu ada lagi yang wafat (`wafatSesudahnya`), tiap harta diteruskan lewat munasakhat [R12-6].
// Keadaan 2 (yang terakhir diketahui pasti) bukan urusan file ini: itu munasakhat biasa (bab 12).

import { sahamDari, sahamMunasakhat, totalSaham, type Saham } from './gabung.js';
import { hitungDzawilArham } from './dzawilArham.js';
import { hitungMunasakhat } from './munasakhat.js';
import { hitungTaqdir, type HitungDuniaPasti } from './taqdir.js';
import { bagikanNominal } from './stages/pembagian.js';
import { hitungTirkah } from './stages/tirkah.js';
import { MAKS_SKENARIO_URUTAN, TANPA_TIRKAH, grafSebagaiPewaris, jumlahUrutan, metodeGharqa, orangDalamKejadian, permutasi, tiladSatuMayit, type Gagal, type MetodeGharqa } from './langkahGharqa.js';
import type { HartaGharqa, HasilGharqa, IdOrang, InputEngine, InputGharqa, InputTirkah, KejadianWafat, LangkahJejak } from './types.js';


export function hitungGharqa(input: InputGharqa): HasilGharqa {
  const tidakSah = periksaAnggota(input);
  if (tidakSah) return tidakSah;
  const { ruleset } = input.dasar;

  const metode = metodeGharqa(ruleset, input.keadaan);
  const tidakDidukung = periksaWafatSesudahnya(input, metode) ?? periksaKandungan(input);
  if (tidakDidukung) return tidakDidukung;
  if (metode.metode === 'tilad') return tilad(input);
  if (metode.metode === 'skenario') return skenarioUrutan(input);
  return terpisah(input, metode.rujukan);
}

function periksaAnggota(input: InputGharqa): Gagal | undefined {
  const pertanyaan = input.anggota
    .filter(id => input.dasar.graf.orang[id]?.statusHidup !== 'wafat')
    .map(id => ({ idOrang: id, isian: 'statusHidup' as const, alasan: 'Anggota gharqa harus berstatus wafat (13d.1).' }));
  if (input.anggota.length < 2) pertanyaan.push({ idOrang: input.anggota[0]!, isian: 'statusHidup', alasan: 'Gharqa butuh minimal dua orang yang wafat bersamaan.' });
  return pertanyaan.length > 0 ? { status: 'PERLU_INPUT', pertanyaan } : undefined;
}

/** Batas dukungan rantai sesudah kelompok; isi tiap kejadiannya sendiri diperiksa munasakhat. */
function periksaWafatSesudahnya(input: InputGharqa, { metode }: MetodeGharqa): Gagal | undefined {
  if (!input.wafatSesudahnya?.length) return undefined;
  const yangWafat = [...input.anggota, ...orangDalamKejadian(input.wafatSesudahnya)];
  if (new Set(yangWafat).size !== yangWafat.length) throw new Error('gharqa: seseorang tercatat wafat dua kali');
  if (metode === 'tilad') {
    return { status: 'TIDAK_DIDUKUNG', refs: ['R13-19'],
      alasan: 'Saling mewarisi antar korban (mazhab Hanbali) lalu ada ahli waris yang wafat sesudahnya belum didukung di aplikasi ini.' };
  }
  // Lebih ketat dari perlu (MG7): orang hilang atau janin yang bukan kerabat siapa pun di kelompok ini juga ikut menolak.
  if (adaTaqdir(input)) {
    return { status: 'TIDAK_DIDUKUNG', refs: ['R12-6', 'R13-4'],
      alasan: 'Wafat bersamaan lalu ada yang wafat sesudahnya belum didukung bila ada janin, orang hilang, atau khuntsa.' };
  }
  return undefined;
}

/** Tanpa ini anak yang belum dikandung saat seorang almarhum wafat ikut mewarisinya. */
function periksaKandungan(input: InputGharqa): Gagal | undefined {
  if (Object.keys(input.dikandungSetelahWafat ?? {}).length === 0) return undefined;
  return { status: 'TIDAK_DIDUKUNG', refs: ['R13-1'],
    alasan: 'Wafat bersamaan belum didukung bila ada anak yang baru dikandung sesudah salah satu almarhum wafat.' };
}

// ─── Tidak saling mewarisi ────────────────────────────────────────────────────

/** Tiap anggota jadi pewaris; anggota lain wafat sehingga tidak mewarisi (mani' istibham, bab 02). */
function terpisah(input: InputGharqa, rujukan: string): HasilGharqa {
  const harta: HartaGharqa[] = [];
  let dilewati: Gagal | undefined;
  for (const mayit of input.anggota) {
    const hasil = hartaTerpisah(input, mayit, rujukan);
    if (!('status' in hasil)) harta.push(hasil);
    // Tanpa harta tidak ada yang dibagi, jadi ketiadaan ahli warisnya tidak boleh menggagalkan harta anggota lain.
    else if (tanpaYangDibagi(input, mayit, hasil)) dilewati = hasil;
    else return hasil;
  }
  if (harta.length === 0 && dilewati) return dilewati;
  return { status: 'OK', metode: 'terpisah', harta };
}

const tanpaYangDibagi = (input: InputGharqa, mayit: IdOrang, gagal: Gagal): boolean =>
  gagal.status === 'TIDAK_DIDUKUNG' && gagal.kode === 'TANPA_AHLI_WARIS' && hitungTirkah(tirkahDari(input, mayit)).bersih === 0n;

function hartaTerpisah(input: InputGharqa, mayit: IdOrang, rujukan: string): HartaGharqa | Gagal {
  const istibham: LangkahJejak[] = input.anggota.filter(id => id !== mayit)
    .map(id => ({ tahap: 'mawani', refs: [rujukan], jenis: 'MANI', idOrang: id, mani: 'istibham' }));
  const inputMayit = inputSebagaiPewaris(input, mayit);
  if (adaTaqdir(input)) return hartaTaqdir(input, mayit, inputMayit, {}, istibham);
  if (input.wafatSesudahnya?.length) return hartaMunasakhat(input, mayit, input.wafatSesudahnya, istibham);
  const hasil = hitungDzawilArham(inputMayit);
  if (hasil.status !== 'OK') return { ...hasil, mayit };
  return { ...susunHarta(input, mayit, sahamDari(mayit, hasil), [...istibham, ...hasil.jejak], [{ mayit, statusOrang: hasil.statusOrang }]), hasilBiasa: hasil };
}

// ─── [HNB] tilad–tharif ───────────────────────────────────────────────────────

/**
 * [R13-19] Tiap anggota bergiliran dianggap wafat lebih dulu. Mas'alah tilad: ahli waris hidup + rekan musibah.
 * Bagian tiap rekan (tharif) hanya untuk ahli warisnya yang hidup (semua anggota wafat), digabung seperti munasakhat.
 */
function tilad(input: InputGharqa): HasilGharqa {
  const harta: HartaGharqa[] = [];
  for (const mayit of input.anggota) {
    const rekan = input.anggota.filter(id => id !== mayit);
    const inputMayit = inputSebagaiPewaris(input, mayit);
    if (adaTaqdir(input)) {
      // 13.0b butir 2: di tiap dunia pasti, tilad–tharif dihitung penuh; aqall atas dunia oleh hitungTaqdir.
      const hitungDuniaPasti: HitungDuniaPasti = inputDunia => {
        const hasil = tiladSatuMayit(inputDunia, mayit, rekan);
        if ('status' in hasil) return hasil;
        const urutanMayit = [mayit, ...hasil.urutanTharif];
        return { saham: hasil.saham, daftarHasil: hasil.daftarHasil.map((hasilIni, indeks) => ({ mayit: urutanMayit[indeks]!, hasil: hasilIni })) };
      };
      const hasil = hartaTaqdir(input, mayit, inputMayit, { hitungDuniaPasti, mayitTambahan: rekan });
      if ('status' in hasil) return hasil;
      harta.push(hasil);
      continue;
    }
    const hasil = tiladSatuMayit(inputMayit, mayit, rekan);
    if ('status' in hasil) return hasil;
    harta.push(susunHarta(input, mayit, hasil.saham, hasil.jejak,
      hasil.daftarHasil.map((hasilIni, indeks) => ({ mayit: indeks === 0 ? mayit : hasil.urutanTharif[indeks - 1]!, statusOrang: hasilIni.statusOrang }))));
  }
  return { status: 'OK', metode: 'tilad', harta };
}

// ─── [SYF] keadaan 3: skenario urutan ─────────────────────────────────────────

/** Tiap urutan yang mungkin: harta anggota ke-i dibagi dengan munasakhat, anggota sesudahnya mewarisi lalu wafat, disusul `wafatSesudahnya`. */
function skenarioUrutan(input: InputGharqa): HasilGharqa {
  if (jumlahUrutan(input.anggota.length) > MAKS_SKENARIO_URUTAN) {
    return { status: 'PERLU_INPUT', pertanyaan: input.anggota.map(id => ({ idOrang: id, isian: 'statusHidup' as const,
      alasan: `Lebih dari ${MAKS_SKENARIO_URUTAN} kemungkinan urutan wafat dengan urutan terlupakan; pastikan sebagian urutan dulu.` })) };
  }
  const skenario: Array<{ urutan: IdOrang[]; harta: HartaGharqa[] }> = [];
  for (const urutan of permutasi(input.anggota)) {
    const harta: HartaGharqa[] = [];
    for (const [posisi, mayit] of urutan.entries()) {
      const istibham: LangkahJejak[] = [{ tahap: 'mawani', refs: ['R13-10'], jenis: 'MANI', idOrang: mayit, mani: 'istibham' }];
      const urutanWafat = [...urutan.slice(posisi + 1), ...(input.wafatSesudahnya ?? [])];
      const hartaIni = adaTaqdir(input)
        ? hartaTaqdir(input, mayit, inputSebagaiPewaris(input, mayit), { urutanWafat }, istibham)
        : hartaMunasakhat(input, mayit, urutanWafat, istibham);
      if ('status' in hartaIni) return hartaIni;
      harta.push(hartaIni);
    }
    skenario.push({ urutan, harta });
  }
  return { status: 'MAUQUF', skenario };
}

// ─── Pembantu ─────────────────────────────────────────────────────────────────

function susunHarta(input: InputGharqa, mayit: IdOrang, saham: Saham, jejak: LangkahJejak[], daftarStatus: HartaGharqa['daftarStatus']): HartaGharqa {
  const jamiah = totalSaham(saham);
  const bersih = hitungTirkah(tirkahDari(input, mayit)).bersih;
  const nominal = bagikanNominal(saham, jamiah, bersih, input.dasar.pembulatan.satuan);
  return { mayit, jamiah, saham, nominal: nominal.nominal, jejak, daftarStatus, mauquf: 0n, nominalMauquf: 0n };
}

/** [R12-6] Harta satu anggota yang sebagian ahli warisnya wafat sesudahnya: diteruskan lewat munasakhat (bab 12). */
function hartaMunasakhat(input: InputGharqa, mayit: IdOrang, urutanWafat: KejadianWafat[], jejakAwal: LangkahJejak[]): HartaGharqa | Gagal {
  const hasil = hitungMunasakhat({ dasar: inputSebagaiPewaris(input, mayit), urutanWafat });
  if (hasil.status !== 'OK') return { ...hasil, mayit };
  return susunHarta(input, mayit, sahamMunasakhat(hasil), [...jejakAwal, ...hasil.jejak],
    hasil.daftarLangkah.map(langkah => ({ mayit: langkah.mayit, statusOrang: langkah.hasil.statusOrang })));
}

/** 13.0b: harta satu anggota yang ahli warisnya memuat taqdir → yang diberikan sekarang + mauquf. */
function hartaTaqdir(input: InputGharqa, mayit: IdOrang, inputMayit: InputEngine, opsi: Parameters<typeof hitungTaqdir>[1], jejakAwal: LangkahJejak[] = []): HartaGharqa | Gagal {
  const hasil = hitungTaqdir(inputMayit, opsi);
  if (hasil.status === 'MAUQUF_SEMUA') {
    // [K13a-2] [MLK] hanya harta ini yang ditahan; harta anggota lain tetap dibagi.
    return { mayit, jamiah: 0n, saham: {}, nominal: {}, jejak: jejakAwal, daftarStatus: [], mauquf: 0n,
      nominalMauquf: hitungTirkah(tirkahDari(input, mayit)).bersih, mauqufSemua: { alasan: hasil.alasan, refs: hasil.refs, ruleset: inputMayit.ruleset } };
  }
  if (hasil.status !== 'OK') return { ...hasil, mayit };
  return {
    mayit, jamiah: hasil.jamiah, saham: hasil.diberikan, nominal: hasil.nominal, jejak: [...jejakAwal, ...hasil.jejak],
    daftarStatus: hasil.daftarDunia.flatMap(dunia => dunia.daftarStatus),
    mauquf: hasil.mauquf, nominalMauquf: hasil.nominalMauquf, daftarDunia: hasil.daftarDunia,
  };
}

const adaTaqdir = (input: InputGharqa): boolean => Object.values(input.dasar.graf.orang)
  .some(orang => orang.statusHidup === 'dalamKandungan' || orang.statusHidup === 'mafqud' || orang.khuntsa !== undefined);
const inputSebagaiPewaris = (input: InputGharqa, mayit: IdOrang): InputEngine =>
  ({ ...input.dasar, graf: grafSebagaiPewaris(input.dasar.graf, mayit), tirkah: tirkahDari(input, mayit) });

const tirkahDari = (input: InputGharqa, mayit: IdOrang): InputTirkah => input.tirkah?.[mayit] ?? TANPA_TIRKAH;
