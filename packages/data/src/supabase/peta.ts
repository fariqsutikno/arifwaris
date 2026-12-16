// packages/data/src/supabase/peta.ts
// Peta baris tabel (snake_case) ↔ tipe antarmuka (camelCase). Satu tempat supaya nama kolom SQL tidak tersebar.
import type { JenisKonten } from '@waris/content';
import type { BarisTerbitMentah } from '../saring.js';
import type {
  BarisPercobaanServer, BarisRiwayatServer, DiksiTerbit, JejakEntri, ProgresBelajar, ProgresLatihan, RingkasanEntri, RingkasanKunciDiksi, RingkasanRevisi, RingkasanRevisiDiksi, RiwayatTersimpan, RekapLatihanServer, RekapProfilSaya, ProfilPublik, LencanaServer, PorsiLencanaServer,
} from '../antarmuka.js';

type Baris = Record<string, any>;

export const keRevisi = (baris: Baris): RingkasanRevisi => ({
  id: baris.id, entriId: baris.entri_id, status: baris.status, hapus: baris.hapus ?? false, diabaikan: baris.diabaikan ?? false, refs: baris.refs, isi: baris.isi, dibuatOleh: baris.dibuat_oleh,
  diperiksaOleh: baris.diperiksa_oleh, catatanReview: baris.catatan_review, dibuatPada: baris.dibuat_pada, diperiksaPada: baris.diperiksa_pada,
});

export const keRevisiDiksi = (baris: Baris): RingkasanRevisiDiksi => ({
  id: baris.id, kunci: baris.kunci, idTeks: baris.id_teks, arTeks: baris.ar_teks, catatan: baris.catatan, status: baris.status, diabaikan: baris.diabaikan ?? false,
  dibuatOleh: baris.dibuat_oleh, diperiksaOleh: baris.diperiksa_oleh, catatanReview: baris.catatan_review, dibuatPada: baris.dibuat_pada,
  diperiksaPada: baris.diperiksa_pada,
});

/** Baris entri_konten dengan relasi `revisi_terbit:revisi!entri_konten_revisi_terbit_id_fkey(*)`. */
export const keTerbitMentah = (baris: Baris): BarisTerbitMentah => ({
  entriId: baris.id, jenis: baris.jenis as JenisKonten, slug: baris.slug, urutan: baris.urutan,
  revisiId: baris.revisi_terbit.id, isi: baris.revisi_terbit.isi, refs: baris.revisi_terbit.refs, versiTerbit: Number(baris.versi_terbit),
});

export const keJejak = (baris: Baris): JejakEntri => ({
  id: baris.id, entriId: baris.entri_id, aksi: baris.aksi, pelaku: baris.pelaku, pada: baris.pada, catatan: baris.catatan,
});

export const keDiksiTerbit = (baris: Baris): DiksiTerbit => ({
  kunci: baris.kunci, halaman: baris.halaman, id: baris.revisi_terbit.id_teks, ar: baris.revisi_terbit.ar_teks, versiTerbit: Number(baris.versi_terbit),
});

const terakhirDari = <T extends { dibuatPada: string }>(daftar: T[]): T | null =>
  daftar.reduce<T | null>((teratas, r) => (!teratas || r.dibuatPada > teratas.dibuatPada ? r : teratas), null);

/** Baris entri_konten dengan relasi `revisi!revisi_entri_id_fkey(*)` (semua revisi entri itu). */
export const keRingkasanEntri = (baris: Baris): RingkasanEntri => {
  const semuaRevisi = (baris.revisi as Baris[]).map(keRevisi);
  const terakhir = terakhirDari(semuaRevisi);
  return {
    entriId: baris.id, jenis: baris.jenis as JenisKonten, slug: baris.slug, urutan: baris.urutan,
    revisiTerbitId: baris.revisi_terbit_id, dihapus: semuaRevisi.some(r => r.id === baris.revisi_terbit_id && r.hapus),
    dibuang: baris.dibuang_pada != null, diarsipkan: baris.diarsipkan_pada != null,
    revisiTerakhir: terakhir,
    ...(terakhir?.diabaikan ? { isiTerbit: semuaRevisi.find(r => r.id === baris.revisi_terbit_id)?.isi } : {}),
  };
};

/** Baris diksi dengan relasi terbit (`RELASI_TERBIT_DIKSI`) & relasi `revisi_diksi!revisi_diksi_kunci_fkey(*)` (semua revisi). */
export const keRingkasanKunciDiksi = (baris: Baris): RingkasanKunciDiksi => ({
  kunci: baris.kunci, halaman: baris.halaman,
  terbit: baris.revisi_terbit
    ? { kunci: baris.kunci, halaman: baris.halaman, id: baris.revisi_terbit.id_teks, ar: baris.revisi_terbit.ar_teks, versiTerbit: Number(baris.versi_terbit) }
    : null,
  revisiTerakhir: terakhirDari((baris.semua_revisi as Baris[]).map(keRevisiDiksi)),
});

export const keRiwayat = (baris: Baris): RiwayatTersimpan => ({ id: baris.id, kasus: baris.kasus, judul: baris.judul, disimpanPada: baris.disimpan_pada });
export const keProgresBelajar = (baris: Baris): ProgresBelajar => ({ pelajaranSlug: baris.pelajaran_slug, selesai: baris.selesai, diubahPada: baris.diubah_pada });
export const keProgresLatihan = (baris: Baris): ProgresLatihan => ({
  soalSlug: baris.soal_slug, jenis: baris.jenis, jawabanTerakhir: baris.jawaban_terakhir, benar: baris.benar, jumlahCoba: baris.jumlah_coba, diubahPada: baris.diubah_pada,
});

export const keBarisPercobaan = (baris: Baris): BarisPercobaanServer => ({
  id: baris.id, idSesiSoal: baris.id_sesi_soal, soalId: baris.soal_id, revisiSoal: baris.revisi_soal, jenisSoal: baris.jenis_soal, mode: baris.mode,
  aksi: baris.aksi, isian: baris.isian, jangkar: baris.jangkar, hasilKolom: baris.hasil_kolom, benarSemua: baris.benar_semua,
  dimulaiPadaKlien: baris.dimulai_pada_klien, diterimaPada: baris.diterima_pada, versi: baris.versi,
});

/** `rekap_latihan_saya` (jsonb): kunci snake_case → bentuk antarmuka. */
export const keRekapLatihan = (baris: Baris): RekapLatihanServer => ({
  perModul: (baris.per_modul ?? []).map((m: Baris) => ({
    modul: m.modul, selesai: m.selesai, mandiri: m.mandiri, dicoba: m.dicoba, kuisTerbaik: m.kuis_terbaik ?? null, kuisJumlah: m.kuis_jumlah ?? 0, terakhirPada: m.terakhir_pada ?? null,
  })),
  rekor: (baris.rekor ?? []).map((r: Baris) => ({ modul: r.modul, tingkat: r.tingkat, rekor: r.rekor, rata: r.rata, dari: r.dari })),
  perTingkat: baris.per_tingkat ?? [],
  perHari: baris.per_hari ?? [],
  capaianBab: (baris.capaian_bab ?? []).map((c: Baris) => ({ modul: c.modul, tingkat: c.tingkat, dicapaiPada: c.dicapai_pada })),
});

export const keBarisRiwayatLatihan = (baris: Baris): BarisRiwayatServer => ({
  jenis: baris.jenis, soalId: baris.soal_id, modul: baris.modul ?? [], tingkat: baris.tingkat ?? null, predikat: baris.predikat ?? null,
  detikAktif: baris.detik_aktif ?? null, waktu: baris.waktu, jumlahSoal: baris.jumlah_soal ?? null, persen: baris.persen ?? null,
});

export const keLencana = (baris: Baris | undefined): LencanaServer => ({
  didapat: (baris?.didapat ?? []).map((l: Baris) => ({ kunci: l.kunci, tingkat: l.tingkat, didapatPada: l.didapat_pada })),
  kemajuan: (baris?.kemajuan ?? []).map((l: Baris) => ({ kunci: l.kunci, nilai: l.nilai })),
});
export const kePorsiLencana = (baris: Baris | null): PorsiLencanaServer => ({ pelajar: baris?.pelajar ?? 0, porsi: baris?.porsi ?? [] });

/** `rekap_profil_saya` (jsonb) → bentuk antarmuka. */
export const keRekapProfil = (baris: Baris): RekapProfilSaya => ({
  rekap: keRekapLatihan(baris.rekap ?? {}),
  kecakapan: (baris.kecakapan ?? []).map((k: Baris) => ({ dimensi: k.dimensi, status: k.status, jumlahSoal: k.jumlah_soal })),
  mingguIni: {
    soal: baris.minggu_ini.soal, soalLalu: baris.minggu_ini.soal_lalu, persenMandiri: baris.minggu_ini.persen_mandiri ?? null,
    persenMandiriLalu: baris.minggu_ini.persen_mandiri_lalu ?? null, xp: baris.minggu_ini.xp ?? 0, xpLalu: baris.minggu_ini.xp_lalu ?? 0,
    hari: baris.minggu_ini.hari ?? [], hariLalu: baris.minggu_ini.hari_lalu ?? 0, hariIni: baris.minggu_ini.hari_ini,
  },
  kolomTersulit: baris.kolom_tersulit ?? null,
  lencana: keLencana(baris.lencana),
  rekorPribadi: {
    streakTerpanjang: baris.rekor_pribadi.streak_terpanjang ?? 0, kuisPenuh: baris.rekor_pribadi.kuis_penuh ?? 0,
    sulitTercepat: baris.rekor_pribadi.sulit_tercepat ?? null,
  },
});

/** `profil_publik` (jsonb) → bentuk antarmuka. */
export const keProfilPublik = (baris: Baris): ProfilPublik => ({
  namaLengkap: baris.nama_lengkap ?? null, namaPengguna: baris.nama_pengguna, peran: baris.peran ?? null, institusi: baris.institusi ?? null,
  bio: baris.bio ?? null, foto: baris.foto ?? null, bergabung: baris.bergabung,
  rekap: keRekapLatihan(baris.rekap ?? {}),
  lencana: keLencana(baris.lencana),
  kecakapan: (baris.kecakapan ?? []).map((k: Baris) => ({ dimensi: k.dimensi, status: k.status, jumlahSoal: k.jumlah_soal })),
  rekorPribadi: {
    streakTerpanjang: baris.rekor_pribadi.streak_terpanjang ?? 0, kuisPenuh: baris.rekor_pribadi.kuis_penuh ?? 0,
    sulitTercepat: baris.rekor_pribadi.sulit_tercepat ?? null,
  },
});
