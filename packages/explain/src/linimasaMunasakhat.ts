// Linimasa mode "Langkah demi langkah" untuk munasakhat (bab 12; rencana bagian 3): urutan tahap =
//   pembukaan → [pembagian tiap mayit (pipeline biasa, satu babak tabel per mayit) → "menyambung bagian" ke jami'ah] → hasil akhir.
// Kalimat dari bab munasakhat (munasakhat.ts, templat diksi `narasi.munasakhat.*`); visual penyambungan dan hasil akhir = kotak
// wakil berpenyebut jami'ah, isinya `rincian.sesudah` dari jejak MUNASAKHAT atau saham akhir engine. Tidak ada hitungan fikih di sini.

import { jelaskanIstilahPertama } from './istilahPertama.js';
import type { GrafKeluarga, IdOrang } from '@waris/engine';
import type { Bab } from './cerita.js';
import { buatKonteks } from './context.js';
import { kolomTabel, kotakWakil, tahapBiasa, type IsiKotak, type Langkah, type Linimasa, type Tahap, type Visual } from './linimasa.js';
import { AWALAN_SISA, babakRantai, buatSebut, isSekelompok, judulMasalah, kelompokWafat, sebutPenerima, type HasilMunasakhatOk, type LangkahGabungan } from './munasakhat.js';
import type { SebutanOrang } from './people.js';
import { babAkhirSkrip, babPembukaanSkrip, babSambungSkrip } from './skripMunasakhat.js';
import { papanDari, type Kamus, type Penyusun } from './segments.js';

export function susunLinimasaMunasakhat(hasil: HasilMunasakhatOk, graf: GrafKeluarga, opsi: { kamus: Kamus; sebutanOrang?: SebutanOrang }): Linimasa {
  const penyusun: Penyusun = { kamus: opsi.kamus, bahasa: 'id' };
  const sebut = buatSebut(hasil, graf, penyusun, opsi.sebutanOrang);
  const daftarGabungan = hasil.jejak.filter((langkah): langkah is LangkahGabungan => langkah.jenis === 'MUNASAKHAT');
  const tahap: Tahap[] = [tahapDariBab('berantai', babPembukaanSkrip(hasil, sebut, penyusun))];

  const rantai = babakRantai(hasil);
  const daftarKelompok = kelompokWafat(hasil);
  let urutan = 0; // indeks mas'alah, sejajar dengan `tabel` di bawah
  for (const [urutanBabak, babak] of rantai.entries()) {
    for (const [dalam, langkah] of babak.daftarLangkah.entries()) {
      // Mayit berikutnya disebut dengan perannya ("anak perempuan"), bukan "almarhumah" (sama dengan jelaskanMunasakhat).
      const grafMayit: GrafKeluarga = {
        ...graf, idPewaris: langkah.mayit,
        orang: urutan === 0 ? graf.orang : { ...graf.orang, [langkah.mayit]: { ...graf.orang[langkah.mayit]!, nama: sebut(langkah.mayit).teks } },
      };
      const konteks = buatKonteks(langkah.hasil, grafMayit, { kamus: opsi.kamus, bahasa: 'id' }, opsi.sebutanOrang);
      const nama = sebut(langkah.mayit).teks;
      // [R13-19] satu mayit bisa punya dua mas'alah: mas'alahnya sendiri (tilad) dan tharif di dalam tilad rekannya.
      const awalan = judulMasalah(babak, dalam, daftarKelompok, nama, penyusun) ?? nama;
      // Hanya mayit pertama yang membawa harta; mayit berikutnya membagi saham, jadi kolom rupiahnya (Rp 0) tidak ditampilkan.
      const tanpaNominal = (kode: string) => urutan > 0 && kode.startsWith('nominal:');
      tahap.push(...tahapBiasa(konteks, urutan).map(satu => ({
        ...satu, judul: `${awalan}: ${satu.judul}`,
        langkah: satu.langkah.map(isi => (isi.sel ? { ...isi, sel: isi.sel.filter(kode => !tanpaNominal(kode)) } : isi)),
      })));
      const tharif = babak.tharif[dalam - 1];
      if (tharif) tahap.push(tahapPenyambung(babSambungSkrip(tharif, sebut, penyusun, undefined, { mayitTilad: babak.mayit }), tharif));
      urutan++;
    }
    const berikut = rantai[urutanBabak + 1]?.mayit;
    const bersama = !!berikut && isSekelompok(daftarKelompok, babak.mayit, berikut);
    if (babak.gabung) tahap.push(tahapPenyambung(babSambungSkrip(babak.gabung, sebut, penyusun, berikut, { bersama }), babak.gabung));
  }
  tahap.push(tahapAkhir(babAkhirSkrip(hasil, sebut, penyusun), hasil));

  const idDalamRantai = new Set<string>([...Object.keys(hasil.saham), ...daftarGabungan.flatMap(satu => Object.keys(satu.rincian)), ...hasil.daftarLangkah.map(satu => satu.mayit)]);
  const nama = Object.fromEntries([...idDalamRantai].map(id => [id, id.startsWith(AWALAN_SISA)
    ? sebutPenerima(penyusun, id, sebut).map(potongan => potongan.teks).join('') : sebut(id).teks]));
  return { tahap: jelaskanIstilahPertama(tahap, penyusun), tabel: hasil.daftarLangkah.map((langkah, urutan) => kolomTabel(langkah.hasil).filter(kolom => urutan === 0 || kolom.kolom !== 'nominal')), nama };
}

// ─── Tahap ────────────────────────────────────────────────────────────────────

const langkahDariBaris = (baris: Bab['daftarBaris'][number]): Langkah => ({
  bagian: 'hitung', ...(baris.jenis ? { jenis: baris.jenis } : {}), ...(baris.hitungan ? { hitungan: baris.hitungan } : {}), narasi: baris, papan: papanDari(baris), refs: baris.refs,
});

function tahapDariBab(id: Tahap['id'], bab: Bab): Tahap {
  return { id, judul: bab.judul, langkah: bab.daftarBaris.map(langkahDariBaris) };
}

/**
 * "Menyambung bagian": kotak jami'ah mulai kosong dan terisi satu orang per baris hasil gabungan (T287/HSL-057), isinya `sesudah` tiap orang
 * (jami'ah sebelumnya × wafq mas'alah + saham mayit × wafq saham). Baris orang = baris tepat sebelum jembatan, sebanyak penerima.
 */
function tahapPenyambung(bab: Bab, gabungan: LangkahGabungan): Tahap {
  const langkah = bab.daftarBaris.map(langkahDariBaris);
  const isi = Object.entries(gabungan.rincian).map(([id, rincian]): IsiKotak => ({ kelompok: id, anggota: [id], jumlah: rincian.sesudah }));
  const awalOrang = langkah.length - 1 - isi.length;
  langkah[0] = { ...langkah[0]!, visual: { jenis: 'kotak', ...kotakWakil(gabungan.jamiah), isi: [] } };
  isi.forEach((_, urut) => {
    const sampai = isi.slice(0, urut + 1);
    langkah[awalOrang + urut] = { ...langkah[awalOrang + urut]!, visual: urut === isi.length - 1 ? kotakJamiah(gabungan.jamiah, sampai) : { jenis: 'kotak', ...kotakWakil(gabungan.jamiah), isi: sampai } };
  });
  return { id: 'menyambung', judul: bab.judul, langkah };
}

function tahapAkhir(bab: Bab, hasil: HasilMunasakhatOk): Tahap {
  const tahap = tahapDariBab('hasilAkhir', bab);
  // Ikhtishar = saham yang sudah disederhanakan (sama dengan narasi "diringkas"); baris sisa memakai kunci `sisaKeluar:<mayit>`.
  const isi: IsiKotak[] = Object.entries(hasil.ikhtishar.saham).filter(([, saham]) => saham > 0n).map(([id, saham]) => ({ kelompok: id, anggota: [id], jumlah: saham }));
  return { ...tahap, langkah: [{ ...tahap.langkah[0]!, visual: kotakJamiah(hasil.ikhtishar.jamiah, isi) }, ...tahap.langkah.slice(1)] };
}

function kotakJamiah(jamiah: bigint, isi: IsiKotak[]): Visual {
  const jumlahIsi = isi.reduce((total, satu) => total + satu.jumlah, 0n);
  if (jumlahIsi !== jamiah) throw new Error(`kotak jami'ah tidak pas: Σ isi ${jumlahIsi} ≠ ${jamiah}`);
  return { jenis: 'kotak', ...kotakWakil(jamiah), isi };
}
