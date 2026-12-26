// Robot pencari tombol yang diam: di tiap keadaan keluarga, SEMUA tombol yang tampil ditekan satu per satu lewat fungsi
// perubahan dan `rapikanOrang`, seperti layar. Tiap tombol harus terpilih, punya alasan tertulis, atau melaporkan orang yang
// ikut hilang. Benih tetap; `BENIH` dan `PUTARAN` memperpanjang pemeriksaan sekali jalan.
import { expect, test } from 'vitest';
import type { IdOrang } from '@waris/engine';
import { ubahNama } from '../../checklist';
import { kasusBaru, type Kasus } from '../../kasus';
import { keadaanTerpilih } from '../../keadaanBaris';
import { bolehKhuntsa } from '../../keadaanOrang';
import { daftarAlmarhum } from '../../keadaanDasar';
import { t } from '../../terjemah';
import { orangNyata, orangTetap, tentangKehamilan } from '../kerabat';
import { daftarKartu, dicentang, kurangOrang, nilaiPilihan, type Pertanyaan } from '../pertanyaan';
import {
  adakanTetap, alasanKehamilanPenuh, alasanPenuh, alasanTetapPenuh, aturHilang, aturKeadaan, aturKhuntsa, aturTetap, aturWaktu, centang, hapusOrang, jawabAda,
  jawabAnakSiapa, jawabPilihan, lewati, rapikanOrang, tambahOrang,
} from '../perubahan';
import { sebutan } from '../sebutan';
import { alasanWaktu, kelompokBersama, waktuTerpilih, type Waktu } from '../waktuWafat';
import { cari, semua, susun } from './keluargaUji';

const BENIH = Number(process.env['BENIH'] ?? 1);
const PUTARAN = Number(process.env['PUTARAN'] ?? 8);
const LANGKAH_ROBOT = 60;
const MAKS_LANGKAH_MAJU = 400;
/** Keluarga dibuat kecil supaya robot sampai ke kartu almarhum kedua dan ketiga. */
const MAKS_ORANG_ROBOT = 10;
const MAKS_ALMARHUM_SUSULAN = 2;

const KEADAAN = ['hidup', 'wafat', 'belumTahu'] as const;
const WAKTU: Waktu[] = ['sebelum', 'sesudah', 'serentak', 'tidakDiketahui'];

type Acak = (n: number) => number;
/** mulberry32: acak yang bisa diulang. */
function acakDari(benih: number): Acak {
  let a = benih;
  return n => {
    a = (a + 0x6D2B79F5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return (((x ^ (x >>> 14)) >>> 0) / 4294967296 * n) | 0;
  };
}

interface Tombol {
  nama: string;
  tekan: () => Kasus;
  terpilih: (sesudah: Kasus) => boolean;
  /** Kalimat di layar yang menjelaskan kenapa tombol ini tidak bisa dipakai. */
  alasan?: string | null | undefined;
  /** Orang yang barisnya ditekan atau dicentang. */
  siapa?: IdOrang;
  /** Nilai pilihan yang ditekan, untuk pertanyaan yang bisa pindah. */
  nilai?: string;
}

const keadaanDipilih = (kasus: Kasus, id: IdOrang) => {
  const satu = keadaanTerpilih(kasus, id);
  return satu === 'hilang' ? 'belumTahu' : satu === 'khuntsa' ? 'hidup' : satu;
};
const orangDi = (kasus: Kasus, idTanya: string) => semua(kasus).find(p => p.id === idTanya)?.orang ?? [];

/** "Sebelum/sesudah" dibaca terhadap almarhum: pemilik pertanyaannya, atau pemilik kartunya untuk pertanyaan susulan. */
const mayitPembanding = (kasus: Kasus, p: Pertanyaan): IdOrang => (daftarAlmarhum(kasus).includes(p.milik) ? p.milik
  : daftarKartu(kasus).find(kartu => kartu.daftar.some(satu => satu.id === p.id))!.milik);

function tombolOrang(kasus: Kasus, p: Pertanyaan, id: IdOrang): Tombol[] {
  const daftar: Tombol[] = KEADAAN.map(nilai => ({ nama: `keadaan ${nilai}`, tekan: () => aturKeadaan(kasus, p, id, nilai),
    terpilih: s => keadaanDipilih(s, id) === nilai }));
  const terpilih = keadaanDipilih(kasus, id);
  if (terpilih === 'wafat') {
    const mayit = mayitPembanding(kasus, p);
    for (const waktu of kasus.pintu === 'sudah' ? [...WAKTU, 'sesudahDibagi' as const] : WAKTU) daftar.push({ nama: `waktu ${waktu}`, tekan: () => aturWaktu(kasus, p, id, waktu),
      alasan: alasanWaktu(kasus, id, mayit, waktu), terpilih: s => waktuTerpilih(s, id, mayit) === waktu });
  }
  if (terpilih === 'belumTahu') for (const hilang of [true, false]) {
    daftar.push({ nama: `hilang ${hilang}`, tekan: () => aturHilang(kasus, id, hilang),
      terpilih: s => s.jawaban?.[`hilang:${id}`] === (hilang ? 'ya' : 'tidak') && (keadaanTerpilih(s, id) === 'hilang') === hilang });
  }
  if ((terpilih === null || terpilih === 'hidup') && bolehKhuntsa(kasus, id)) daftar.push({ nama: 'khuntsa', tekan: () => aturKhuntsa(kasus, id, 'diharapkanJelas'),
    terpilih: s => !!s.graf.orang[id]?.khuntsa });
  if (kasus.graf.orang[id]!.khuntsa) daftar.push({ nama: 'batal khuntsa', tekan: () => aturKhuntsa(kasus, id, null), terpilih: s => !s.graf.orang[id]?.khuntsa });
  daftar.push({ nama: 'nama', tekan: () => ({ ...kasus, graf: ubahNama(kasus.graf, id, `Orang ${id}`) }),
    terpilih: s => s.graf.orang[id]?.nama === `Orang ${id}` });
  return daftar.map(tombol => ({ ...tombol, siapa: id }));
}

/** Semua yang bisa ditekan pada satu pertanyaan, sama dengan yang digambar kartunya. */
function tombolDi(kasus: Kasus, p: Pertanyaan): Tombol[] {
  const jawaban = kasus.jawaban?.[p.id];
  const daftar: Tombol[] = [];
  if (p.bentuk === 'orang') {
    const langsungTambah = p.kunci.length === 1 && !p.orang.length;
    daftar.push({ nama: 'Ya', tekan: () => (langsungTambah ? tambahOrang(kasus, p, p.kunci[0]!) : jawabAda(kasus, p, true)),
      alasan: langsungTambah ? alasanPenuh(kasus, p, p.kunci[0]!) : null, terpilih: s => s.jawaban?.[p.id] === 'ya' });
    daftar.push({ nama: 'Tidak', tekan: () => jawabAda(kasus, p, false), terpilih: s => s.jawaban?.[p.id] === 'tidak' });
    // Suami cukup satu: tidak ada tombol tambah.
    if (p.orang.length > 0 || jawaban === 'ya') for (const kunci of p.kunci) {
      if (kunci === 'SUAMI') continue;
      daftar.push({ nama: `tambah ${kunci}`, tekan: () => tambahOrang(kasus, p, kunci), alasan: alasanPenuh(kasus, p, kunci),
        terpilih: s => orangDi(s, p.id).length === p.orang.length + 1 });
    }
    for (const id of p.orang) {
      daftar.push(...tombolOrang(kasus, p, id));
      daftar.push({ nama: 'hapus', siapa: id, tekan: () => hapusOrang(kasus, p, id), terpilih: s => !orangNyata(s).includes(id) });
    }
  }
  if (p.bentuk === 'tetap') for (const kunci of p.kunci) {
    const id = orangTetap(kasus, p.milik, kunci);
    if (id) { daftar.push(...tombolOrang(kasus, p, id)); continue; }
    const alasan = alasanTetapPenuh(kasus, p, kunci);
    const orangBaru = (s: Kasus) => orangTetap(s, p.milik, kunci);
    for (const nilai of KEADAAN) daftar.push({ nama: `keadaan ${nilai} (baru)`, tekan: () => aturTetap(kasus, p, kunci, nilai), alasan,
      terpilih: s => !!orangBaru(s) && keadaanDipilih(s, orangBaru(s)!) === nilai });
    daftar.push({ nama: 'nama (baru)', alasan, terpilih: s => !!orangBaru(s) && s.graf.orang[orangBaru(s)!]!.nama === 'Orang baru',
      tekan: () => { const [adanya, baru] = adakanTetap(kasus, p, kunci); return baru ? { ...adanya, graf: ubahNama(adanya.graf, baru, 'Orang baru') } : adanya; } });
  }
  if (p.menunggu) daftar.push({ nama: 'lewati', tekan: () => lewati(kasus, p), terpilih: s => s.jawaban?.[p.id] === 'lewati' });
  for (const [nilai] of p.pilihan ?? []) {
    daftar.push({ nama: p.bentuk === 'pilih' ? `pilih ${p.id.startsWith('urutan:') ? (nilai in kasus.graf.orang ? 'orang' : nilai) : ''}` : `jawab ${nilai}`,
      nilai, tekan: () => jawabPilihan(kasus, p, nilai), alasan: p.terkunci?.[nilai],
      terpilih: s => nilaiPilihan(s, p) === nilai });
  }
  if (p.bentuk === 'centang' && nilaiPilihan(kasus, p) === p.pilihan![1]![0]) for (const id of p.calon!) for (const ya of [true, false]) {
    daftar.push({ nama: `centang ${ya}`, siapa: id, tekan: () => centang(kasus, p, id, ya), alasan: ya && tentangKehamilan(p.id) ? alasanKehamilanPenuh(kasus, id) : null, terpilih: s => dicentang(s, p).includes(id) === ya });
  }
  if (p.bentuk === 'anakSiapa') for (const id of p.calon!) for (const ya of [true, false]) {
    daftar.push({ nama: `anakSiapa ${ya}`, siapa: id, tekan: () => jawabAnakSiapa(kasus, p, id, ya),
      terpilih: s => s.jawaban?.[`anakSiapa:${p.milik}:${id}`] === (ya ? 'ya' : 'tidak') });
  }
  return daftar;
}

/** Janji kedua: orang yang tercatat = gabungan orang di semua pertanyaan, masing-masing tepat sekali. */
function selisihTempat(kasus: Kasus): string | null {
  const bertempat = semua(kasus).flatMap(p => p.orang).sort();
  const nyata = orangNyata(kasus).sort();
  return bertempat.join() === nyata.join() ? null : `bertempat [${bertempat.join()}] ≠ orang [${nyata.join()}]`;
}

/** Jawaban per orang pada satu pertanyaan, untuk memastikan pertanyaan lain tidak berubah tanpa disentuh. */
const sidikJawaban = (kasus: Kasus, p: Pertanyaan) =>
  p.orang.map(id => `${id}:${keadaanDipilih(kasus, id)}:${waktuTerpilih(kasus, id, mayitPembanding(kasus, p))}`).join();

/** Semua yang bisa diubah satu ketukan; harta yang wafat bersamaan berupa bigint. */
const sidikKasus = (kasus: Kasus) => JSON.stringify([kasus.graf, kasus.urutanWafat, kasus.gharqa, kasus.jawaban, kasus.penyebabWafat, kasus.wafatSesudahDibagi, kasus.saya],
  (_, nilai: unknown) => (typeof nilai === 'bigint' ? String(nilai) : nilai));

/** Keluhan atas satu ketukan; null = ketukan itu jujur. */
function periksaKetukan(kasus: Kasus, p: Pertanyaan, tombol: Tombol, lama: Pertanyaan[]): string | null {
  const { kasus: sesudah, lenyap } = rapikanOrang(kasus, tombol.tekan());
  if (tombol.alasan) {
    if (tombol.terpilih(sesudah)) return `ADA ALASAN TAPI DITERIMA (${tombol.alasan})`;
    return sidikKasus(sesudah) === sidikKasus(kasus) && !lenyap.length ? null : 'DITOLAK TAPI MENGUBAH';
  }
  if (!tombol.terpilih(sesudah) && !lenyap.length) return 'DITOLAK DIAM-DIAM';
  const masih = new Set(orangNyata(sesudah));
  if (orangNyata(kasus).some(id => !masih.has(id) && !lenyap.includes(id))) return 'MENGHAPUS DIAM-DIAM';
  // Menambah orang atau memberi nama tidak pantas menghapus siapa pun.
  if (lenyap.length && /^(tambah|nama|waktu sesudah$)/.test(tombol.nama)) return `MENGHAPUS TANPA ALASAN ${lenyap.join()}`;
  const selisih = selisihTempat(sesudah);
  if (selisih) return `TANPA TEMPAT ${selisih}`;
  const kini = semua(sesudah);
  // Urutan yang dibalik memindahkan pertanyaannya ke pasangan lain; pilihannya, atau yang wafat bersamaannya, harus terbaca di sana.
  const pindah = tombol.nama === 'pilih orang' && kini.some(q => {
    const terbaca = q.id.startsWith('urutan:') ? nilaiPilihan(sesudah, q) : undefined;
    return !!terbaca && (terbaca === tombol.nilai || !!kelompokBersama(sesudah, terbaca, tombol.nilai!));
  });
  if (!lenyap.length && !pindah && !kini.some(q => q.id === p.id)) return 'PERTANYAAN LENYAP';
  const disebut = (kini.find(q => q.id === p.id)?.orang ?? []).map(id => sebutan(sesudah, id));
  if (new Set(disebut).size < disebut.length || disebut.includes(t('hitung.kerabat'))) return `SEBUTAN KEMBAR ${disebut.join(', ')}`;
  // Yang berubah mengikuti orang yang ditekan (dua orang pada pertanyaan urutan) dan siapa pun yang sekelompok dengannya,
  // sebelum atau sesudah ketukan: satu kelompok dibagi dengan satu keadaan [R13-10].
  const disentuh = p.id.startsWith('urutan:') ? p.id.split(':').slice(1) : tombol.siapa ? [tombol.siapa] : [];
  const ditanyakan = Object.keys({ ...kasus.graf.orang, ...sesudah.graf.orang }).filter(id => disentuh.some(satu =>
    satu === id || kelompokBersama(kasus, satu, id) || kelompokBersama(sesudah, satu, id)));
  if (!lenyap.length) for (const satu of lama) {
    const baru = kini.find(q => q.id === satu.id);
    if (satu.id === p.id || !baru || ditanyakan.some(id => satu.orang.includes(id) || satu.milik === id)) continue;
    const berubah = kasus.jawaban?.[satu.id] !== sesudah.jawaban?.[satu.id]
      || (baru.orang.length === satu.orang.length && sidikJawaban(kasus, satu) !== sidikJawaban(sesudah, baru));
    if (berubah) return `JAWABAN LAIN BERUBAH ${satu.id}: ${tombol.siapa} ${kasus.jawaban?.[satu.id]} [${sidikJawaban(kasus, satu)}] ${JSON.stringify([kasus.urutanWafat, kasus.gharqa?.anggota])} → ${sesudah.jawaban?.[satu.id]} [${sidikJawaban(sesudah, baru)}] ${JSON.stringify([sesudah.urutanWafat, sesudah.gharqa?.anggota])}`;
  }
  return null;
}

function sebutKartu(kasus: Kasus, p: Pertanyaan): string {
  const giliran = daftarAlmarhum(kasus).indexOf(p.milik);
  return giliran < 0 ? 'cabang' : `almarhum ${Math.min(giliran + 1, 3)}`;
}

test(`semua tombol (benih ${BENIH}, ${PUTARAN} keluarga): terpilih, beralasan, atau melaporkan yang hilang`, () => {
  const temuan = new Map<string, string>();
  const cakupan = new Map<string, number>();
  const diuji = new Set<string>();
  let ketukan = 0;
  for (let benih = BENIH; benih < BENIH + PUTARAN; benih++) {
    const acak = acakDari(benih);
    const pilih = <T,>(daftar: readonly T[]) => daftar[acak(daftar.length)]!;
    let kasus: Kasus = { ...kasusBaru(benih % 2 ? 'L' : 'P'), ...(benih % 4 < 2 ? { pintu: 'sudah' as const } : {}) };
    const jalan: string[] = [];
    for (let langkah = 0; langkah < LANGKAH_ROBOT; langkah++) {
      const daftar = semua(kasus);
      const terbuka = daftar.find(p => p.kurang !== null);
      const lama = daftar.filter(p => p.kurang === null);
      // Yang terbuka diuji lengkap; yang sudah dijawab bisa dibuka lagi lewat "Ubah", jadi satu di antaranya ikut diuji.
      const sasaran = [...(terbuka ? [terbuka] : []), ...(lama.length ? [pilih(lama)] : [])];
      for (const p of sasaran) {
        const sidik = JSON.stringify([p.id, kasus.graf, kasus.urutanWafat, kasus.gharqa?.anggota, kasus.penyebabWafat, kasus.jawaban]);
        if (diuji.has(sidik)) continue;
        diuji.add(sidik);
        const kartu = sebutKartu(kasus, p);
        for (const tombol of tombolDi(kasus, p)) {
          ketukan++;
          const dicoba = `${kartu} | ${tombol.nama}`;
          cakupan.set(dicoba, (cakupan.get(dicoba) ?? 0) + 1);
          let keluhan: string | null;
          try { keluhan = periksaKetukan(kasus, p, tombol, lama); } catch (galat) { keluhan = `GALAT ${String(galat)}`; }
          if (!keluhan) continue;
          const jenis = `${keluhan.split(' ').slice(0, 2).join(' ')} | ${p.id.split(':')[0]} | ${kartu} | ${tombol.nama}`;
          if (!temuan.has(jenis)) temuan.set(jenis, `benih ${benih}: ${jalan.join(' > ')} >> ${p.id} [${keluhan}]`);
        }
      }
      if (!terbuka) break;
      // Melangkah: hanya tombol yang mengubah sesuatu yang kurang, supaya tidak berputar di tempat.
      const maju = tombolDi(kasus, terbuka).filter(tombol => {
        if (tombol.alasan || /^(hapus|nama|centang false)/.test(tombol.nama)) return false;
        const penuh = orangNyata(kasus).length >= MAKS_ORANG_ROBOT;
        if ((tombol.nama === 'Ya' || tombol.nama.startsWith('tambah')) && (penuh || (terbuka.orang.length > 0 && acak(5) > 0))) return false;
        if (tombol.nama === 'waktu sesudah' && kasus.urutanWafat.length >= MAKS_ALMARHUM_SUSULAN && acak(5) > 0) return false;
        const sesudah = semua(rapikanOrang(kasus, tombol.tekan()).kasus).find(q => q.id === terbuka.id);
        return sesudah?.kurang !== terbuka.kurang;
      });
      if (!maju.length) { temuan.set(`BUNTU | ${terbuka.id}`, `benih ${benih}: ${jalan.join(' > ')} [${terbuka.kurang}]`); break; }
      // Dua dari tiga keluarga diarahkan: cepat ada yang wafat belakangan, supaya sampai ke kartu kedua dan ketiga.
      const arah = kasus.urutanWafat.length < MAKS_ALMARHUM_SUSULAN ? /^(waktu sesudah|keadaan wafat|Ya|tambah)/ : /^(jawab tidak|Tidak|keadaan hidup|jawab ya)/;
      const terarah = benih % 3 === 0 ? [] : maju.filter(tombol => arah.test(tombol.nama));
      const langkahnya = pilih(terarah.length && acak(4) > 0 ? terarah : maju);
      jalan.push(`${terbuka.id}: ${langkahnya.nama}`);
      kasus = rapikanOrang(kasus, langkahnya.tekan()).kasus;
    }
  }
  console.log(`keadaan ${diuji.size}, ketukan ${ketukan}`);
  if (temuan.size) console.log([...temuan].map(([jenis, contoh]) => `${jenis}\n     ${contoh.slice(-900)}`).join('\n'));
  expect([...temuan.keys()]).toEqual([]);
  // Robotnya sendiri dijaga: pilihan bersamaan benar-benar dicoba sampai kartu almarhum kedua dan ketiga.
  for (const kartu of ['almarhum 1', 'almarhum 2', 'almarhum 3']) expect(cakupan.get(`${kartu} | waktu serentak`), kartu).toBeGreaterThan(0);
}, 3_600_000);

// ─── Mengisi maju ─────────────────────────────────────────────────────────────

/** Satu jawaban untuk kekurangan pertama pertanyaan ini. */
function jawabSatu(kasus: Kasus, p: Pertanyaan, acak: Acak, sederhana: boolean): Kasus {
  const pilih = <T,>(daftar: readonly T[]) => daftar[acak(daftar.length)]!;
  const keadaan = () => pilih(sederhana ? ['hidup', 'wafat'] as const : ['hidup', 'hidup', 'wafat', 'wafat', 'belumTahu'] as const);
  const kurang = p.orang.find(id => kurangOrang(kasus, id) !== null);
  if (kurang) {
    const apa = kurangOrang(kasus, kurang);
    if (apa === 'kabar') return aturHilang(kasus, kurang, acak(2) === 0);
    if (apa === 'keadaan') return aturKeadaan(kasus, p, kurang, keadaan());
    const mayit = mayitPembanding(kasus, p);
    const waktu: Waktu[] = kasus.urutanWafat.length >= 3 || sederhana ? ['sebelum'] : WAKTU.filter(satu => !alasanWaktu(kasus, kurang, mayit, satu));
    return aturWaktu(kasus, p, kurang, pilih(waktu));
  }
  if (p.bentuk === 'tetap') return aturTetap(kasus, p, p.kunci.find(kunci => !orangTetap(kasus, p.milik, kunci))!, keadaan());
  if (p.bentuk === 'orang') {
    const mauTambah = acak(10) < (Object.keys(kasus.graf.orang).length > 14 ? 1 : 4);
    // Dzawil arham tidak punya jenis di penghitung: hanya bisa dijawab "Tidak" di sini.
    return p.kunci.length && (kasus.jawaban?.[p.id] === 'ya' || mauTambah) ? tambahOrang(kasus, p, pilih(p.kunci)) : jawabAda(kasus, p, false);
  }
  if (p.bentuk === 'anakSiapa') return jawabAnakSiapa(kasus, p, p.calon!.find(id => !kasus.jawaban?.[`anakSiapa:${p.milik}:${id}`])!, acak(10) < 7);
  if (p.bentuk === 'centang' && nilaiPilihan(kasus, p) === p.pilihan![1]![0]) return centang(kasus, p, pilih(p.calon!), true);
  return jawabPilihan(kasus, p, pilih(p.pilihan!.filter(([nilai]) => !p.terkunci?.[nilai]))[0]);
}

/** Sesekali kembali mengubah yang sudah dijawab. */
function ubahJawabanLama(kasus: Kasus, p: Pertanyaan, acak: Acak): Kasus {
  return acak(2) && p.bentuk === 'orang' ? hapusOrang(kasus, p, p.orang[0]!) : aturKeadaan(kasus, p, p.orang[0]!, 'wafat');
}

test.each([['L', true], ['P', true], ['L', false], ['P', false]] as const)('mengisi maju selalu selesai: pewaris %s, sederhana %s', (kelamin, sederhana) => {
  for (let benih = BENIH; benih < BENIH + Math.ceil(PUTARAN / 10); benih++) {
    const acak = acakDari(benih);
    let kasus = kasusBaru(kelamin);
    let langkah = 0;
    for (; langkah < MAKS_LANGKAH_MAJU; langkah++) {
      const jejak = `benih ${benih} langkah ${langkah}`;
      const daftar = semua(kasus);
      expect(selisihTempat(kasus), jejak).toBeNull();
      expect(new Set(daftar.map(p => p.id)).size, jejak).toBe(daftar.length);
      const p = daftar.find(satu => satu.kurang !== null);
      if (!p) break;
      const lama = langkah < 60 && acak(12) === 0 ? daftar.find(satu => satu.orang.length) : undefined;
      kasus = rapikanOrang(kasus, lama ? ubahJawabanLama(kasus, lama, acak) : jawabSatu(kasus, p, acak, sederhana)).kasus;
    }
    expect(langkah, `benih ${benih} buntu`).toBeLessThan(MAKS_LANGKAH_MAJU);
  }
}, 3_600_000);

// ─── Dua keadaan yang jarang dicapai robot ────────────────────────────────────

/** Almarhum pertama dan anak-anaknya yang wafat sesudahnya, menurut urutan dicatat. */
const anakWafatSesudah = (banyak: number) => susun(kasusBaru('L'), ...Array.from({ length: banyak }, () => ['PEWARIS', 'ANAK_LK', 'sesudah'] as ['PEWARIS', 'ANAK_LK', 'sesudah']));
const urutanAntara = (kasus: Kasus, a: IdOrang, b: IdOrang) => cari(kasus, `urutan:${[a, b].sort().join(':')}`)!;

test('pilihan urutan yang terkunci tidak mengubah apa pun', () => {
  const { kasus: awal, id: [a, b, c] } = anakWafatSesudah(3);
  const kasus = jawabPilihan(awal, urutanAntara(awal, a!, b!), 'serentak');
  const p = urutanAntara(kasus, b!, c!);
  expect(p.terkunci?.['tidakDiketahui']).toBeTruthy();
  expect(jawabPilihan(kasus, p, 'tidakDiketahui')).toBe(kasus);
});

test('urutan dibalik di sebelah kelompok: pasangan bersebelahan yang baru terbaca terjawab', () => {
  const { kasus: awal, id: [a, b, c] } = anakWafatSesudah(3);
  const serentak = jawabPilihan(awal, urutanAntara(awal, b!, c!), 'serentak');
  const kasus = jawabPilihan(serentak, urutanAntara(serentak, a!, b!), b!);
  expect(nilaiPilihan(kasus, urutanAntara(kasus, c!, a!))).toBe(c);
});
