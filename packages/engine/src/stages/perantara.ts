// Tahap mas'alah perantara (bab 14.5 langkah 3) — harta dibagi di antara para perantara seolah mayit meninggalkan
// mereka. Pipeline yang sama dijalankan pada "graf posisi": hanya perantara yang hidup, sehingga hajb antar-perantara,
// furudh, 'aul, dan radd tidak ditulis ulang.
//   Keluar: saham per perantara → turun ke penerima (dzawilArham.ts).

import { hitungDenganTercakup } from '../pipeline.js';
import { sahamDari, totalSaham, type Saham } from '../gabung.js';
import type { GrafKeluarga, HasilEngine, IdOrang, InputEngine, LangkahJejak, Ruleset, TabelMasalah, TanzilArham } from '../types.js';
import type { RuteTanzil } from './tanzil.js';

type HasilOk = Extract<HasilEngine, { status: 'OK' }>;
type BukanOk = Exclude<HasilEngine, { status: 'OK' }>;

export const TANPA_TIRKAH = { kotor: 0n, tajhiz: 0n, hutang: 0n, wasiat: 0n };

// [R14-9] di dalam tanzil, radd pada mas'alah perantara/penerima ditetapkan R14-9 ("fardh + radd", berlaku [HNB]).
// [K09-1] khilaf radd antar-madzhab hanya soal kapan radd terjadi (syarat baitul mal), bukan cara menghitungnya.
// R09-9 (pasangan) tidak ikut: graf posisi tanpa pasangan [R14-12]. Di luar tanzil tetap digerbang.
export const RADD_TERCAKUP_TANZIL: ReadonlySet<string> = new Set(['R09-7', 'R09-8']);
const hitungTanzil = (masukan: InputEngine): HasilEngine => hitungDenganTercakup(masukan, RADD_TERCAKUP_TANZIL);

export interface MasalahPerantara {
  saham: Saham;
  masalah: bigint;
  /** Perantara yang terhijab → penghijabnya. */
  mahjub: Record<IdOrang, IdOrang[]>;
  tabel: TanzilArham['tabelPerantara'];
  jejak: LangkahJejak;
}

export function bagiAntarPerantara(input: InputEngine, lolos: RuteTanzil[]): MasalahPerantara | BukanOk {
  const daftarPerantara = [...new Set(lolos.map(rute => rute.perantara))].sort();
  const hasil = hitungPosisi(input, input.graf.idPewaris, daftarPerantara);
  if (hasil.status !== 'OK') return hasil;
  periksaAulDzawilArham(hasil.tabel.totalKolom);

  const saham = sahamDari(input.graf.idPewaris, hasil);
  const masalah = totalSaham(saham);
  const mahjub = Object.fromEntries(daftarPerantara.flatMap(id => {
    const status = hasil.statusOrang[id];
    return status?.jenis === 'mahjub' ? [[id, status.oleh]] : [];
  }));
  const { ashl, aul } = hasil.tabel.totalKolom;
  const tabel = {
    ashl: ashl!, ...(aul !== undefined ? { aul } : {}), masalah,
    baris: daftarPerantara.map(perantara => {
      const barisIni = hasil.tabel.baris.find(baris => baris.anggota.includes(perantara));
      return { perantara, sebagai: lolos.find(rute => rute.perantara === perantara)!.kunciPerantara,
        ...(barisIni?.fardh ? { fardh: barisIni.fardh } : {}), ...(barisIni?.ashabah ? { ashabah: barisIni.ashabah } : {}),
        saham: saham[perantara] ?? 0n, terhalang: !saham[perantara] };
    }),
  };
  return {
    saham, masalah, mahjub, tabel,
    jejak: { tahap: 'dzawilArham', refs: ['R14-9', 'R14-13'], jenis: 'DZAWIL_ARHAM_MASALAH_PERANTARA',
      ashl: ashl!, ...(aul !== undefined ? { aul } : {}), saham, masalah, mahjub: Object.keys(mahjub) },
  };
}

/** Pipeline pada graf posisi: `hidup` = ahli waris, pewaris = `idPewaris`; tanpa harta (hanya mas'alah), radd. */
export function hitungPosisi(input: InputEngine, idPewaris: IdOrang, hidup: IdOrang[], hitungFn: (masukan: InputEngine) => HasilEngine = hitungTanzil): HasilEngine {
  // Penyebab wafat dibuang: di graf posisi yang dinilai posisinya, bukan orangnya.
  const { penyebabWafat: _, ...tanpaPenyebabWafat } = input;
  return hitungFn({ ...tanpaPenyebabWafat, graf: grafPosisi(input.graf, idPewaris, hidup), tirkah: TANPA_TIRKAH,
    konfigurasi: { ...input.konfigurasi, kebijakanSisa: 'radd' } });
}

/**
 * Graf virtual: `hidup` menempati posisi ahli waris (posisi, bukan orangnya: agama netral, qatl dinetralkan di
 * `hitungPosisi` — penghalang orang asli sudah disaring sebelum tanzil), pewaris muslim, yang lain penghubung. Pernikahan dibuang: pasangan diurus
 * di mas'alah zaujiyyah tersendiri [R14-12].
 */
export function grafPosisi(graf: GrafKeluarga, idPewaris: IdOrang, hidup: IdOrang[]): GrafKeluarga {
  const setHidup = new Set(hidup);
  const orang = Object.fromEntries(Object.entries(graf.orang).map(([id, orangIni]) => [id,
    id === idPewaris ? { ...orangIni, statusHidup: 'wafat' as const, agama: 'islam' as const, penghubung: false }
      : setHidup.has(id) ? { ...orangIni, statusHidup: 'hidup' as const, agama: 'islam' as const, penghubung: false }
      : { ...orangIni, statusHidup: 'wafat' as const, penghubung: true }]));
  return { idPewaris, orang, pernikahan: [] };
}

/** [R14-13] 'aul dalam bab dzawil arham hanya 6 → 7: 12, 24, dan 'aul di atas 7 selalu melibatkan pasangan. */
export function periksaAulDzawilArham(totalKolom: TabelMasalah['totalKolom']): void {
  if (totalKolom.aul === undefined) return;
  if (totalKolom.ashl !== 6n || totalKolom.aul !== 7n) {
    throw new Error(`invariant: 'aul dzawil arham ${totalKolom.ashl} → ${totalKolom.aul} [R14-13]`);
  }
}

/**
 * Satu saham per kepala bila sama rata sah menurut KB; selain itu undefined (rinciannya belum ada di KB).
 * [K14-3] [HNB] "sama rata bila ayah dan ibunya sama" (bab 18).
 * [R14-8] [SYF] anak-anak cabang seibu: satu kelompok di mas'alah perantara, atau satu ayah-ibu — turun rekursif
 * (penerima dzawil arham bagi perantara) menyusun satu baris per orang, jadi kelompoknya dibaca dari orang tuanya.
 */
export function samakanPenerima(hasil: HasilOk, graf: GrafKeluarga, ruleset: Ruleset): { saham: Saham; masalah: bigint } | undefined {
  const penerima = hasil.tabel.baris.flatMap(baris => Object.entries(baris.perOrang).filter(([, sel]) => sel.saham > 0n).map(([id]) => id));
  const pertama = graf.orang[penerima[0]!]!;
  const satuAyahIbu = penerima.every(id => graf.orang[id]!.idAyah === pertama.idAyah && graf.orang[id]!.idIbu === pertama.idIbu);
  const sah = ruleset === 'hanbali' ? satuAyahIbu : satuAyahIbu || penerimaSatuKelompok(hasil) !== undefined;
  if (!sah) return undefined;
  return { saham: Object.fromEntries(penerima.map(id => [id, 1n])), masalah: BigInt(penerima.length) };
}

/** Id penerima bersaham bila semuanya satu baris (kelompok) tabel; selain itu undefined. */
export function penerimaSatuKelompok(hasil: HasilOk): IdOrang[] | undefined {
  const barisBerisi = hasil.tabel.baris.filter(baris => Object.values(baris.perOrang).some(sel => sel.saham > 0n));
  if (barisBerisi.length !== 1) return undefined;
  return Object.entries(barisBerisi[0]!.perOrang).filter(([, sel]) => sel.saham > 0n).map(([id]) => id);
}
