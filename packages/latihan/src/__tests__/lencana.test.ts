import { describe, expect, it } from 'vitest';
import { evaluasiLencana, KATALOG_LENCANA, rekapLencanaDariBahan, tulisanLencana, type RekapLencana } from '../lencana/index.js';
import type { HasilSoal } from '../penguasaan/tipe.js';

const WIB = 'Asia/Jakarta';
const kosong: RekapLencana = { hasil: [], kuisPenuh: 0, hariAktif: [], streakTerpanjang: 0, capaian: [], zonaWaktu: WIB };
// Waktu dibuat dari jam WIB supaya uji momen langka jelas: jam 01.00 WIB = 18.00 UTC hari sebelumnya.
const wib = (tanggal: string, jam = 12, menit = 0) => new Date(Date.parse(`${tanggal}T00:00:00Z`) + (jam - 7) * 3_600_000 + menit * 60_000).toISOString();
let urut = 0;
const soal = (bagian: Partial<HasilSoal> = {}): HasilSoal => {
  urut += 1;
  return { soalId: `s${urut}`, modul: [3], tingkat: 'dasar', label: [], predikat: 'mandiri', detikAktif: 60, selesaiPada: new Date(Date.parse(wib('2026-12-01', 12)) + urut * 60_000).toISOString(),
    terakhirDisentuh: wib('2026-12-01'), periksaPertamaBenar: false, adaPeriksaSalah: false, ...bagian };
};
const banyak = (n: number, bagian: Partial<HasilSoal> | ((i: number) => Partial<HasilSoal>) = {}) =>
  Array.from({ length: n }, (_, i) => soal(typeof bagian === 'function' ? bagian(i) : bagian));
const tingkatDari = (kunci: string, rekap: Partial<RekapLencana>) =>
  evaluasiLencana({ ...kosong, ...rekap }).find(isi => isi.kunci === kunci)?.tingkat;
const nilaiDari = (kunci: string, rekap: Partial<RekapLencana>) =>
  evaluasiLencana({ ...kosong, ...rekap }).find(isi => isi.kunci === kunci)?.nilai;
const hari = (mulai: string, jumlah: number, langkah = 1) =>
  Array.from({ length: jumlah }, (_, i) => new Date(Date.parse(`${mulai}T00:00:00Z`) + i * langkah * 86_400_000).toISOString().slice(0, 10));

describe('katalog', () => {
  it('22 lencana dikurangi Juara Tantangan, Ramadhan, dan Ahli Tashih (terhalang) = 19, kunci unik', () => {
    const kunci = KATALOG_LENCANA.map(isi => isi.kunci);
    expect(new Set(kunci).size).toBe(kunci.length);
    expect(kunci).toHaveLength(19);
    for (const hilang of ['juara-tantangan', 'ramadhan', 'ahli-tashih']) expect(kunci).not.toContain(hilang);
    for (const isi of KATALOG_LENCANA) expect([1, 3]).toContain(isi.batas.length);
  });
  it('tanpa data, tak ada yang didapat', () => {
    expect(evaluasiLencana(kosong).every(isi => isi.tingkat === 0)).toBe(true);
  });
});

describe('tingkat = jumlah ambang yang terlewati', () => {
  it.each([
    ['pembuka', banyak(1), 1], ['pembuka', [soal({ predikat: 'dibuka' })], 1], ['pembuka', [soal({ predikat: null })], 0],
    ['berdikari', banyak(10), 1], ['berdikari', banyak(9), 0], ['berdikari', banyak(50), 2], ['berdikari', banyak(200), 3],
    ['berdikari', [...banyak(9), soal({ predikat: 'petunjuk' })], 0],
    ['penjinak-aul', banyak(5, { label: ['aul:6>7'] }), 1], ['penjinak-aul', banyak(4, { label: ['aul:6>7'] }), 0],
    ['penjinak-aul', banyak(5, { label: ['aul'] }), 1], ['penjinak-aul', banyak(5, { label: ['aul:6>7'], predikat: 'petunjuk' }), 0],
    ['ahli-radd', banyak(5, { label: ['radd'] }), 1], ['ahli-radd', banyak(4, { label: ['radd'] }), 0],
    ['lintas-generasi', banyak(1, { label: ['munasakhat:2'] }), 1], ['lintas-generasi', banyak(10, { label: ['munasakhat'] }), 2],
    ['lintas-generasi', banyak(1, { label: ['radd'] }), 0],
  ] as const)('%s dari %#', (kunci, hasil, tingkat) => {
    expect(tingkatDari(kunci, { hasil })).toBe(tingkat);
  });
});

describe('Tak Putus, Perfeksionis: nilai dari server', () => {
  it('Tak Putus 7 → I, 6 → belum, 30 → II', () => {
    expect(tingkatDari('tak-putus', { streakTerpanjang: 7 })).toBe(1);
    expect(tingkatDari('tak-putus', { streakTerpanjang: 6 })).toBe(0);
    expect(tingkatDari('tak-putus', { streakTerpanjang: 30 })).toBe(2);
  });
  it('Perfeksionis', () => {
    expect(tingkatDari('perfeksionis', { kuisPenuh: 1 })).toBe(1);
    expect(tingkatDari('perfeksionis', { kuisPenuh: 0 })).toBe(0);
    expect(tingkatDari('perfeksionis', { kuisPenuh: 5 })).toBe(2);
  });
});

describe('Pengembara dan Penguasa Bab dari capaian_bab', () => {
  const modul = (...daftar: number[]) => daftar.flatMap(m => [{ modul: m, tingkat: 1 }, { modul: m, tingkat: 2 }]);
  it('Pengembara: bab berbeda, bukan jumlah baris', () => {
    expect(tingkatDari('pengembara', { capaian: modul(3, 4, 5) })).toBe(1);
    expect(tingkatDari('pengembara', { capaian: modul(3, 4) })).toBe(0);
    expect(tingkatDari('pengembara', { capaian: modul(1, 2, 3, 4, 5, 6, 7) })).toBe(2);
  });
  it('Penguasa Bab: hanya tingkat 4', () => {
    expect(tingkatDari('penguasa-bab', { capaian: [{ modul: 3, tingkat: 4 }] })).toBe(1);
    expect(tingkatDari('penguasa-bab', { capaian: [{ modul: 3, tingkat: 3 }] })).toBe(0);
    expect(tingkatDari('penguasa-bab', { capaian: [3, 4, 5, 6, 7].map(m => ({ modul: m, tingkat: 4 })) })).toBe(2);
  });
});

describe('Pulang Kampung', () => {
  it('jeda tepat 30 hari = dapat; 29 = belum', () => {
    expect(tingkatDari('pulang-kampung', { hariAktif: ['2026-10-01', '2026-10-31'] })).toBe(1);
    expect(tingkatDari('pulang-kampung', { hariAktif: ['2026-10-01', '2026-10-30'] })).toBe(0);
    expect(tingkatDari('pulang-kampung', { hariAktif: [] })).toBe(0);
  });
});

describe('Tangan Dingin: runtun soal selesai yang Periksa pertamanya benar dan mandiri', () => {
  const lurus = (n: number) => banyak(n, { periksaPertamaBenar: true });
  it('10 beruntun = I, 9 = belum', () => {
    expect(tingkatDari('tangan-dingin', { hasil: lurus(10) })).toBe(1);
    expect(tingkatDari('tangan-dingin', { hasil: lurus(9) })).toBe(0);
  });
  it('soal selesai yang gagal memutus runtun', () => {
    const hasil = [...lurus(6), soal({ periksaPertamaBenar: false }), ...lurus(4)];
    expect(nilaiDari('tangan-dingin', { hasil })).toBe(6);
  });
  it('predikat petunjuk dan dibuka memutus; soal yang ditinggal (belum selesai) tidak', () => {
    expect(nilaiDari('tangan-dingin', { hasil: [...lurus(5), soal({ predikat: 'petunjuk', periksaPertamaBenar: true }), ...lurus(5)] })).toBe(5);
    expect(nilaiDari('tangan-dingin', { hasil: [...lurus(5), soal({ predikat: null }), ...lurus(5)] })).toBe(10);
  });
});

describe('Penembak Jitu', () => {
  it('hanya soal Sulit yang Periksa pertamanya benar', () => {
    expect(tingkatDari('penembak-jitu', { hasil: banyak(1, { tingkat: 'sulit', periksaPertamaBenar: true }) })).toBe(1);
    expect(tingkatDari('penembak-jitu', { hasil: banyak(1, { tingkat: 'sulit' }) })).toBe(0);
    expect(tingkatDari('penembak-jitu', { hasil: banyak(1, { tingkat: 'menengah', periksaPertamaBenar: true }) })).toBe(0);
    expect(tingkatDari('penembak-jitu', { hasil: banyak(10, { tingkat: 'sulit', periksaPertamaBenar: true }) })).toBe(2);
  });
});

describe('Pantang Menyerah: soal dibuka lalu soal serupa diselesaikan mandiri sesudahnya', () => {
  const dibuka = (selesaiPada: string, bagian: Partial<HasilSoal> = {}) => soal({ predikat: 'dibuka', selesaiPada, label: ['radd'], ...bagian });
  const pulih = (selesaiPada: string, bagian: Partial<HasilSoal> = {}) => soal({ predikat: 'mandiri', selesaiPada, label: ['radd'], ...bagian });
  it('satu dibuka yang dipulihkan = 1', () => {
    expect(tingkatDari('pantang-menyerah', { hasil: [dibuka(wib('2026-12-01')), pulih(wib('2026-12-02'))] })).toBe(1);
  });
  it('pemulihan sebelum dibuka, bab lain, atau label lain tidak dihitung', () => {
    expect(tingkatDari('pantang-menyerah', { hasil: [pulih(wib('2026-12-01')), dibuka(wib('2026-12-02'))] })).toBe(0);
    expect(tingkatDari('pantang-menyerah', { hasil: [dibuka(wib('2026-12-01')), pulih(wib('2026-12-02'), { modul: [4] })] })).toBe(0);
    expect(tingkatDari('pantang-menyerah', { hasil: [dibuka(wib('2026-12-01')), pulih(wib('2026-12-02'), { label: ['aul'] })] })).toBe(0);
  });
  it('satu soal dibuka dihitung paling banyak sekali meski dipulihkan berkali-kali', () => {
    expect(nilaiDari('pantang-menyerah', { hasil: [dibuka(wib('2026-12-01')), pulih(wib('2026-12-02')), pulih(wib('2026-12-03'))] })).toBe(1);
  });
});

describe('Kilat: memecahkan rekor sendiri per bab dan tingkat', () => {
  const urutan = (...detik: number[]) => detik.map((d, i) => soal({ detikAktif: d, selesaiPada: wib('2026-12-01', 8 + i) }));
  it('soal pertama tidak dihitung; setiap yang lebih cepat dari semua sebelumnya dihitung', () => {
    expect(nilaiDari('kilat', { hasil: urutan(100) })).toBe(0);
    expect(nilaiDari('kilat', { hasil: urutan(100, 90, 95, 80) })).toBe(2);
    expect(tingkatDari('kilat', { hasil: urutan(100, 90) })).toBe(1);
  });
  it('sama dengan rekor tidak memecahkan; soal bertingkat lain terpisah; non-mandiri diabaikan', () => {
    expect(nilaiDari('kilat', { hasil: urutan(100, 100) })).toBe(0);
    expect(nilaiDari('kilat', { hasil: [soal({ detikAktif: 100 }), soal({ detikAktif: 50, tingkat: 'sulit' })] })).toBe(0);
    expect(nilaiDari('kilat', { hasil: [soal({ detikAktif: 100 }), soal({ detikAktif: 50, predikat: 'petunjuk' })] })).toBe(0);
  });
});

describe('Kolektor Kasus Masyhur: kasus bernama berbeda (ambang 1·3·4, P15: bank hanya punya 4 nama)', () => {
  const nama = (...daftar: string[]) => daftar.map(n => soal({ label: [`bernama:${n}`] }));
  it('nama berbeda, bukan jumlah soal', () => {
    expect(tingkatDari('kolektor-kasus', { hasil: nama('umariyyatain', 'umariyyatain') })).toBe(1);
    expect(nilaiDari('kolektor-kasus', { hasil: nama('umariyyatain', 'umariyyatain') })).toBe(1);
    expect(tingkatDari('kolektor-kasus', { hasil: nama('umariyyatain', 'muaddah', 'akdariyyah') })).toBe(2);
    expect(tingkatDari('kolektor-kasus', { hasil: nama('umariyyatain', 'muaddah', 'akdariyyah', 'musyarrakah') })).toBe(3);
  });
  it('soal yang jawabannya dilihat tidak dihitung', () => {
    expect(tingkatDari('kolektor-kasus', { hasil: [soal({ label: ['bernama:muaddah'], predikat: 'dibuka' })] })).toBe(0);
  });
});

describe('Momen langka memakai jam lokal zona profil', () => {
  it('Burung Hantu: 00.00–02.59 = dapat; 03.00 = belum', () => {
    expect(tingkatDari('burung-hantu', { hasil: [soal({ selesaiPada: wib('2026-12-02', 0, 0) })] })).toBe(1);
    expect(tingkatDari('burung-hantu', { hasil: [soal({ selesaiPada: wib('2026-12-02', 2, 59) })] })).toBe(1);
    expect(tingkatDari('burung-hantu', { hasil: [soal({ selesaiPada: wib('2026-12-02', 3, 0) })] })).toBe(0);
  });
  it('Ayam Jago: 04.00–05.59 = dapat; 03.59 dan 06.00 = belum', () => {
    expect(tingkatDari('ayam-jago', { hasil: [soal({ selesaiPada: wib('2026-12-02', 4, 0) })] })).toBe(1);
    expect(tingkatDari('ayam-jago', { hasil: [soal({ selesaiPada: wib('2026-12-02', 5, 59) })] })).toBe(1);
    expect(tingkatDari('ayam-jago', { hasil: [soal({ selesaiPada: wib('2026-12-02', 3, 59) })] })).toBe(0);
    expect(tingkatDari('ayam-jago', { hasil: [soal({ selesaiPada: wib('2026-12-02', 6, 0) })] })).toBe(0);
  });
  it('mengikuti zona profil, bukan UTC; soal dibuka tidak dihitung', () => {
    const pukul = wib('2026-12-02', 1, 0); // 18.00 UTC hari sebelumnya
    expect(tingkatDari('burung-hantu', { hasil: [soal({ selesaiPada: pukul })], zonaWaktu: 'UTC' })).toBe(0);
    expect(tingkatDari('burung-hantu', { hasil: [soal({ selesaiPada: pukul, predikat: 'dibuka' })] })).toBe(0);
    expect(tingkatDari('burung-hantu', { hasil: [soal({ selesaiPada: pukul, predikat: 'petunjuk' })] })).toBe(1);
  });
});

describe('Pelari Maraton: 5 soal Sulit mandiri dalam satu tanggal lokal', () => {
  const sulit = (tanggal: string, n: number) => banyak(n, i => ({ tingkat: 'sulit', selesaiPada: wib(tanggal, 9 + i) }));
  it('5 sehari = dapat; 4 = belum; 3 + 2 di hari berbeda = belum', () => {
    expect(tingkatDari('pelari-maraton', { hasil: sulit('2026-12-01', 5) })).toBe(1);
    expect(tingkatDari('pelari-maraton', { hasil: sulit('2026-12-01', 4) })).toBe(0);
    expect(tingkatDari('pelari-maraton', { hasil: [...sulit('2026-12-01', 3), ...sulit('2026-12-02', 2)] })).toBe(0);
  });
  it('batas hari mengikuti zona lokal: 23.30 dan 00.30 WIB beda tanggal', () => {
    const hasil = [...banyak(3, i => ({ tingkat: 'sulit', selesaiPada: wib('2026-12-01', 23, 30 + i) })), ...banyak(2, i => ({ tingkat: 'sulit', selesaiPada: wib('2026-12-02', 0, 30 + i) }))];
    expect(tingkatDari('pelari-maraton', { hasil })).toBe(0);
  });
});

describe('Pejuang Akhir Pekan: 4 pekan berturut-turut Sabtu dan Minggu', () => {
  // 2026-12-05 = Sabtu.
  const akhirPekan = (jumlah: number, lewat: number[] = []) =>
    Array.from({ length: jumlah }, (_, p) => p).filter(p => !lewat.includes(p)).flatMap(p => [hari('2026-12-05', 1, 1)[0]!, hari('2026-12-06', 1, 1)[0]!]
      .map(t => new Date(Date.parse(`${t}T00:00:00Z`) + p * 7 * 86_400_000).toISOString().slice(0, 10)));
  it('4 pekan lengkap = dapat; 3 = belum; 4 pekan dengan satu bolong = belum', () => {
    expect(tingkatDari('pejuang-akhir-pekan', { hariAktif: akhirPekan(4) })).toBe(1);
    expect(tingkatDari('pejuang-akhir-pekan', { hariAktif: akhirPekan(3) })).toBe(0);
    expect(tingkatDari('pejuang-akhir-pekan', { hariAktif: akhirPekan(5, [2]) })).toBe(0);
  });
  it('hanya Sabtu tanpa Minggu tidak cukup', () => {
    expect(tingkatDari('pejuang-akhir-pekan', { hariAktif: ['2026-12-05', '2026-12-12', '2026-12-19', '2026-12-26'] })).toBe(0);
  });
});

describe('dariServer: bahan_lencana (snake_case) → RekapLencana', () => {
  it('memetakan semua bidang', () => {
    const rekap = rekapLencanaDariBahan({
      zona: 'Asia/Makassar', kuis_penuh: 2, streak_terpanjang: 9, hari_aktif: ['2026-12-01'], capaian: [{ modul: 3, tingkat: 2 }],
      hasil: [{ soal_id: 'Q1', modul: [3], tingkat: 'dasar', label: ['radd'], predikat: 'mandiri', detik_aktif: 20, selesai_pada: '2026-12-01T03:00:00+00:00',
        periksa_pertama_benar: true, terakhir_disentuh: '2026-12-01T03:00:00+00:00' }],
    });
    expect(rekap).toEqual({ zonaWaktu: 'Asia/Makassar', kuisPenuh: 2, streakTerpanjang: 9, hariAktif: ['2026-12-01'], capaian: [{ modul: 3, tingkat: 2 }],
      hasil: [{ soalId: 'Q1', modul: [3], tingkat: 'dasar', label: ['radd'], predikat: 'mandiri', detikAktif: 20, selesaiPada: '2026-12-01T03:00:00+00:00',
        terakhirDisentuh: '2026-12-01T03:00:00+00:00', periksaPertamaBenar: true, adaPeriksaSalah: false }] });
  });
});

describe('tulisanLencana: yang ditulis ke tabel', () => {
  it('tingkat 2 menulis tingkat 1 dan 2; kemajuan semua lencana', () => {
    const tulisan = tulisanLencana([{ kunci: 'berdikari', tingkat: 2, nilai: 55 }, { kunci: 'kilat', tingkat: 0, nilai: 0 }, { kunci: 'pembuka', tingkat: 1, nilai: 1 }]);
    expect(tulisan.didapat).toEqual([{ kunci: 'berdikari', tingkat: 1 }, { kunci: 'berdikari', tingkat: 2 }, { kunci: 'pembuka', tingkat: 1 }]);
    expect(tulisan.kemajuan).toEqual([{ kunci: 'berdikari', nilai: 55 }, { kunci: 'pembuka', nilai: 1 }]);
  });
});
