import { describe, expect, it } from 'vitest';
import { keRekapProfil } from '../supabase/peta.js';

describe('keRekapProfil: jsonb rekap_profil_saya → RekapProfilSaya', () => {
  it('memetakan Minggu ini, kecakapan, rekor pribadi, dan rekap latihan', () => {
    const hasil = keRekapProfil({
      rekap: { per_modul: [], rekor: [], per_tingkat: [{ tingkat: 'dasar', mandiri: 2, petunjuk: 1, dibuka: 0 }], per_hari: [{ tanggal: '2026-12-12', jumlah: 3 }], capaian_bab: [] },
      kecakapan: [{ dimensi: 'kaidah', status: 2, jumlah_soal: 5 }],
      minggu_ini: { soal: 3, soal_lalu: 1, persen_mandiri: 67, persen_mandiri_lalu: null, xp: 40, xp_lalu: 10, hari: ['2026-12-12'], hari_lalu: 1, hari_ini: '2026-12-16' },
      kolom_tersulit: 'pengali',
      rekor_pribadi: { streak_terpanjang: 4, sulit_tercepat: { detik: 90, modul: 4 }, kuis_penuh: 2 },
    });
    expect(hasil.rekap.perTingkat).toEqual([{ tingkat: 'dasar', mandiri: 2, petunjuk: 1, dibuka: 0 }]);
    expect(hasil.rekap.perHari).toEqual([{ tanggal: '2026-12-12', jumlah: 3 }]);
    expect(hasil.kecakapan).toEqual([{ dimensi: 'kaidah', status: 2, jumlahSoal: 5 }]);
    expect(hasil.mingguIni).toEqual({ soal: 3, soalLalu: 1, persenMandiri: 67, persenMandiriLalu: null, xp: 40, xpLalu: 10, hari: ['2026-12-12'], hariLalu: 1, hariIni: '2026-12-16' });
    expect(hasil.kolomTersulit).toBe('pengali');
    expect(hasil.rekorPribadi).toEqual({ streakTerpanjang: 4, sulitTercepat: { detik: 90, modul: 4 }, kuisPenuh: 2 });
  });
});
