import { describe, expect, it } from 'vitest';
import { keLencana, keProfilPublik, kePorsiLencana, keRekapProfil } from '../supabase/peta.js';

describe('keRekapProfil: jsonb rekap_profil_saya → RekapProfilSaya', () => {
  it('memetakan Minggu ini, kecakapan, rekor pribadi, dan rekap latihan', () => {
    const hasil = keRekapProfil({
      rekap: { per_modul: [], rekor: [], per_tingkat: [{ tingkat: 'dasar', mandiri: 2, petunjuk: 1, dibuka: 0 }], per_hari: [{ tanggal: '2026-12-12', jumlah: 3 }], capaian_bab: [] },
      kecakapan: [{ dimensi: 'kaidah', status: 2, jumlah_soal: 5 }],
      minggu_ini: { soal: 3, soal_lalu: 1, persen_mandiri: 67, persen_mandiri_lalu: null, xp: 40, xp_lalu: 10, hari: ['2026-12-12'], hari_lalu: 1, hari_ini: '2026-12-16' },
      kolom_tersulit: 'pengali',
      rekor_pribadi: { streak_terpanjang: 4, sulit_tercepat: { detik: 90, modul: 4 }, kuis_penuh: 2 },
      lencana: { didapat: [{ kunci: 'pembuka', tingkat: 1, didapat_pada: '2026-12-01T00:00:00Z' }], kemajuan: [{ kunci: 'berdikari', nilai: 4 }] },
    });
    expect(hasil.lencana).toEqual({ didapat: [{ kunci: 'pembuka', tingkat: 1, didapatPada: '2026-12-01T00:00:00Z' }], kemajuan: [{ kunci: 'berdikari', nilai: 4 }] });
    expect(hasil.rekap.perTingkat).toEqual([{ tingkat: 'dasar', mandiri: 2, petunjuk: 1, dibuka: 0 }]);
    expect(hasil.rekap.perHari).toEqual([{ tanggal: '2026-12-12', jumlah: 3 }]);
    expect(hasil.kecakapan).toEqual([{ dimensi: 'kaidah', status: 2, jumlahSoal: 5 }]);
    expect(hasil.mingguIni).toEqual({ soal: 3, soalLalu: 1, persenMandiri: 67, persenMandiriLalu: null, xp: 40, xpLalu: 10, hari: ['2026-12-12'], hariLalu: 1, hariIni: '2026-12-16' });
    expect(hasil.kolomTersulit).toBe('pengali');
    expect(hasil.rekorPribadi).toEqual({ streakTerpanjang: 4, sulitTercepat: { detik: 90, modul: 4 }, kuisPenuh: 2 });
  });
});

describe('keProfilPublik: jsonb profil_publik → ProfilPublik', () => {
  it('memetakan identitas, foto, rekap, kecakapan, rekor pribadi; tanpa Minggu ini dan tips', () => {
    const hasil = keProfilPublik({
      nama_lengkap: 'Siti Aminah', nama_pengguna: 'siti.aminah', peran: 'mahasiswa', institusi: 'UIN', bio: null, foto: null, bergabung: '2026-01-05T00:00:00Z',
      rekap: { per_modul: [], rekor: [], per_tingkat: [], per_hari: [], capaian_bab: [{ modul: 3, tingkat: 2, dicapai_pada: '2026-12-01T00:00:00Z' }] },
      kecakapan: [{ dimensi: 'hisab', status: 1, jumlah_soal: 4 }],
      rekor_pribadi: { streak_terpanjang: 2, sulit_tercepat: null, kuis_penuh: 0 },
    });
    expect(hasil).toMatchObject({ namaLengkap: 'Siti Aminah', namaPengguna: 'siti.aminah', bio: null, foto: null, institusi: 'UIN' });
    expect(hasil.rekap.capaianBab).toEqual([{ modul: 3, tingkat: 2, dicapaiPada: '2026-12-01T00:00:00Z' }]);
    expect(hasil.kecakapan).toEqual([{ dimensi: 'hisab', status: 1, jumlahSoal: 4 }]);
    expect(Object.keys(hasil).sort()).toEqual(['bergabung', 'bio', 'foto', 'institusi', 'kecakapan', 'lencana', 'namaLengkap', 'namaPengguna', 'peran', 'rekap', 'rekorPribadi']);
  });
});

describe('lencana', () => {
  it('keLencana: tanpa data = kosong', () => { expect(keLencana(undefined)).toEqual({ didapat: [], kemajuan: [] }); });
  it('kePorsiLencana', () => {
    expect(kePorsiLencana({ pelajar: 60, porsi: [{ kunci: 'pembuka', tingkat: 1, persen: 92 }] })).toEqual({ pelajar: 60, porsi: [{ kunci: 'pembuka', tingkat: 1, persen: 92 }] });
    expect(kePorsiLencana(null)).toEqual({ pelajar: 0, porsi: [] });
  });
});
