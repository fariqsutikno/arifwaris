// packages/data/src/memori/konten.ts
// Repository di memori untuk tes dan snapshot build. Menegakkan aturan yang sama dengan Postgres (fungsi transisi + RLS)
// lewat aturan murni di packages/content, supaya tes app tanpa jaringan tetap setia pada perilaku DB.
// Isi disimpan dalam bentuk JSON (keJson) seperti di jsonb, lalu dibaca ulang lewat saringValid.
import {
  bolehPulihkanEntri, bolehSuntingDraf, caraBuangEntri, keJson, periksaRefs, transisiRevisi, bolehAbaikanRevisi, bacaIsi, JUMLAH_BUTIR_CEKLIS,
  type AksiEditorial, type IsiKonten, type JenisKonten, type Peran, type StatusRevisi,
} from '@waris/content';
import type {
  DiksiTerbit, HasilAi, PermintaanAi, RepositoriAi, JejakEntri, PeranPengguna, RepositoriAkun, RepositoriDiksi, RepositoriEditorial, RepositoriKonten, RingkasanEntri,
  RingkasanKunciDiksi, RingkasanRevisi, RingkasanRevisiDiksi, RevisiAntrean, Sesi,
} from '../antarmuka.js';
import { BATAS_AJUAN_SAYA } from '../antarmuka.js';
import { saringValid } from '../saring.js';
import type { RepositoriAturanPengecoh, RepositoriBankSoal } from '../bank.js';
import type { SaklarAmin } from '../amin.js';
import { buatMemoriBank } from './bank.js';

interface EntriMemori {
  id: string; jenis: JenisKonten; slug: string; urutan: number; revisiTerbitId: string | null; versiTerbit: number | null; dibuang: boolean; diarsipkan: boolean;
}
interface KunciDiksiMemori { kunci: string; halaman: string; revisiTerbitId: string | null; versiTerbit: number | null }
interface PenggunaMemori { userId: string; email: string; nama: string | null }

export interface MemoriBersama {
  konten: RepositoriKonten;
  editorial: RepositoriEditorial;
  diksi: RepositoriDiksi;
  akun: RepositoriAkun;
  ai: RepositoriAi;
  /** Bank soal + persetujuan aturan pengecoh; persetujuan menegakkan peran keilmuan/admin seperti RLS. */
  bank: RepositoriBankSoal & RepositoriAturanPengecoh;
  amin: SaklarAmin;
  masukSebagai(sesi: Sesi | null): void;
  aturPeranLangsung(userId: string, peran: Peran | null): void;
  /** Hanya untuk tes: meniru baris jsonb yang disunting manual di DB. */
  isiRevisiMentah(revisiId: string, isi: unknown): void;
  /** Hanya untuk tes: meniru auth.users, supaya aturPeran(email) bisa menemukan userId-nya. */
  daftarkanPengguna(p: { userId: string; email: string; nama?: string }): void;
  sesiSekarang(): Sesi | null;
  peranDari(userId: string): Peran | null;
  daftarPeranSemua(): { userId: string; peran: Peran }[];
}

/** `ai` = jawaban tiruan untuk tes/mode memori; tanpa itu bantuan AI melempar "tidak tersedia". */
export function buatMemori(awal: { refs?: string[]; sesi?: Sesi | null; peran?: Record<string, Peran>; ai?: (p: PermintaanAi) => HasilAi } = {}): MemoriBersama {
  const refsDikenal = new Set(awal.refs ?? []);
  const peran = new Map(Object.entries(awal.peran ?? {}));
  let sesi = awal.sesi ?? null;
  let versi = 0;
  let nomorId = 0;
  const idBaru = () => `m-${++nomorId}`;
  // Jam tiruan yang maju satu detik tiap dipanggil: tetap deterministik, tapi urutan waktu (riwayat) bermakna.
  let detik = 0;
  const sekarang = () => new Date(Date.UTC(2026, 0, 1) + ++detik * 1000).toISOString();
  const entri = new Map<string, EntriMemori>();
  const revisi = new Map<string, RingkasanRevisi>();
  const jejak: JejakEntri[] = [];
  const ceklis = new Map<string, Set<number>>(); // revisiId → nomor butir yang dicentang (tabel ceklis_review)
  const kunciDiksi = new Map<string, KunciDiksiMemori>();
  const revisiDiksi = new Map<string, RingkasanRevisiDiksi>();
  const pengguna = new Map<string, PenggunaMemori>(); // kunci: email lowercase, meniru auth.users

  const pelaku = () => {
    if (!sesi) throw new Error('belum masuk');
    return { pelakuId: sesi.userId, peran: peran.get(sesi.userId) ?? null };
  };
  const teksTerbitDiksi = (kunci: string) => {
    const terbitId = kunciDiksi.get(kunci)?.revisiTerbitId;
    return terbitId ? revisiDiksi.get(terbitId)?.idTeks : undefined;
  };
  const wajibPeran = (...boleh: Peran[]) => {
    const { peran: peranSaya } = pelaku();
    if (!peranSaya || !boleh.includes(peranSaya)) throw new Error(`perlu peran ${boleh.join('/')}`);
  };
  const ambil = <T>(peta: Map<string, T>, id: string, nama: string): T => {
    const nilai = peta.get(id);
    if (!nilai) throw new Error(`${nama} ${id} tidak ditemukan`);
    return nilai;
  };
  const periksaIsi = <J extends JenisKonten>(jenis: J, isi: IsiKonten[J], refs: string[]) => {
    const json = keJson(jenis, isi);
    const hasil = bacaIsi(jenis, json);
    if (!hasil.ok) throw new Error(`isi ${jenis} tidak sah: ${hasil.galat}`);
    const galatRefs = periksaRefs(jenis, json, refs, refsDikenal);
    if (galatRefs) throw new Error(galatRefs);
    return json;
  };
  const jalankanTransisi = (
    target: { status: StatusRevisi; dibuatOleh: string; diperiksaOleh: string | null; catatanReview: string | null; diperiksaPada?: string | null },
    aksi: AksiEditorial, catatan?: string, tambahan: { duaTahap?: boolean; butirDicentang?: Iterable<number> } = {},
  ) => {
    const hasil = transisiRevisi({ ...pelaku(), pembuatId: target.dibuatOleh, status: target.status, aksi, ...(catatan === undefined ? {} : { catatan }), ...tambahan });
    if (!hasil.ok) throw new Error(hasil.galat);
    target.status = hasil.status;
    if (aksi !== 'ajukan' && aksi !== 'tarik' && aksi !== 'perbarui') {
      target.diperiksaOleh = pelaku().pelakuId;
      if ('diperiksaPada' in target) target.diperiksaPada = sekarang();
    }
    if (aksi === 'kembalikan') target.catatanReview = catatan ?? null;
  };
  const wajibPemeriksa = () => wajibPeran('admin', 'reviewer');
  // Soal kuis (selain penanda hapus) lewat dua tahap, cermin butuh_dua_tahap() di database.
  const transisiKonten = (target: RingkasanRevisi, aksi: AksiEditorial, catatan?: string) =>
    jalankanTransisi(target, aksi, catatan, {
      duaTahap: !target.hapus && ambil(entri, target.entriId, 'entri').jenis === 'soal_kuis', butirDicentang: ceklis.get(target.id) ?? [],
    });
  const nomorDari = (id: string) => Number(id.slice(id.lastIndexOf('-') + 1));
  const terakhirDari = <T extends { id: string }>(daftar: T[]): T | null =>
    daftar.reduce<T | null>((teratas, baris) => (!teratas || nomorDari(baris.id) > nomorDari(teratas.id) ? baris : teratas), null);

  // Urutan id (m-1, m-2, …) = urutan dibuat; jam tiruan tidak dipakai supaya perbaruiAjuan tidak mengubah urutan.
  const milikTerbaru = <T extends { id: string; dibuatOleh: string; status: StatusRevisi }>(daftar: T[], userId: string) =>
    daftar.filter(r => r.dibuatOleh === userId && r.status !== 'draf')
      .sort((a, b) => nomorDari(b.id) - nomorDari(a.id)).slice(0, BATAS_AJUAN_SAYA);
  const dihapus = (baris: EntriMemori) => !!baris.revisiTerbitId && revisi.get(baris.revisiTerbitId)!.hapus;
  const keadaanSampah = (baris: EntriMemori) => {
    const milikEntri = [...revisi.values()].filter(r => r.entriId === baris.id);
    return {
      ...pelaku(), pernahTerbit: !!baris.revisiTerbitId, diSampah: baris.dibuang || dihapus(baris),
      buangSedangDiajukan: milikEntri.some(r => r.hapus && r.status === 'diajukan'), pembuatRevisi: milikEntri.map(r => r.dibuatOleh),
    };
  };
  // Entri terbit dapat versi baru supaya web yang menyinkron membuang/mengambil lagi entri itu.
  const aturArsip = (baris: EntriMemori, diarsipkan: boolean) => {
    baris.diarsipkan = diarsipkan;
    if (baris.revisiTerbitId) baris.versiTerbit = ++versi;
  };
  const catatJejak = (entriId: string, aksi: JejakEntri['aksi'], catatan: string | null = null) => {
    jejak.push({ id: idBaru(), entriId, aksi, pelaku: pelaku().pelakuId, pada: sekarang(), catatan });
  };

  const konten: RepositoriKonten = {
    async versiSekarang() { return versi; },
    async bacaTerbit(saring = {}) {
      const mentah = [...entri.values()]
        .filter(baris => baris.revisiTerbitId && !dihapus(baris) && !baris.diarsipkan && (!saring.jenis || baris.jenis === saring.jenis)
          && (saring.sejakVersi === undefined || (baris.versiTerbit ?? 0) > saring.sejakVersi))
        .sort((a, b) => a.urutan - b.urutan)
        .map(baris => {
          const terbit = revisi.get(baris.revisiTerbitId!)!;
          return { entriId: baris.id, jenis: baris.jenis, slug: baris.slug, urutan: baris.urutan, revisiId: terbit.id, isi: terbit.isi, refs: terbit.refs, versiTerbit: baris.versiTerbit! };
        });
      return saringValid(mentah);
    },
    async bacaDihapus(sejakVersi) {
      return [...entri.values()].filter(baris => (dihapus(baris) || baris.diarsipkan) && (baris.versiTerbit ?? 0) > sejakVersi).map(baris => baris.id);
    },
    async daftarRevisi(entriId) { return [...revisi.values()].filter(baris => baris.entriId === entriId); },
    async daftarJejak(entriId) { return jejak.filter(baris => baris.entriId === entriId); },
    // Tidak menyaring baris belum terbit menurut peran: RLS Postgres menyembunyikannya dari pengguna tanpa peran,
    // tapi gerbang portal (Portal.tsx) sudah menolak pengguna tanpa peran sebelum layar ini terpanggil.
    async daftarEntri(jenis) {
      return [...entri.values()].filter(baris => jenis === undefined || baris.jenis === jenis).sort((a, b) => a.urutan - b.urutan || a.slug.localeCompare(b.slug))
        .map((baris): RingkasanEntri => ({
          entriId: baris.id, jenis: baris.jenis, slug: baris.slug, urutan: baris.urutan, revisiTerbitId: baris.revisiTerbitId,
          dihapus: dihapus(baris), dibuang: baris.dibuang, diarsipkan: baris.diarsipkan, revisiTerakhir: terakhirDari([...revisi.values()].filter(r => r.entriId === baris.id)),
        })).map(ringkasan => (ringkasan.revisiTerakhir?.diabaikan
          ? { ...ringkasan, isiTerbit: ringkasan.revisiTerbitId ? revisi.get(ringkasan.revisiTerbitId)?.isi : undefined } : ringkasan));
    },
    async daftarRefs() { return [...refsDikenal].sort().map(kode => ({ kode, bab: Number(kode.slice(1, 3)) })); },
  };

  const editorial: RepositoriEditorial = {
    async buatEntri(jenis, slug, urutan) {
      wajibPeran('admin', 'penulis');
      if ([...entri.values()].some(baris => baris.jenis === jenis && baris.slug === slug)) throw new Error(`${jenis}/${slug} sudah ada`);
      const id = idBaru();
      entri.set(id, { id, jenis, slug, urutan, revisiTerbitId: null, versiTerbit: null, dibuang: false, diarsipkan: false });
      return id;
    },
    // [supabase/migrations/20260927000004_atur_urutan.sql] aturan disamakan dengan fungsi database.
    async aturUrutan(entriIds) {
      wajibPeran('admin', 'penulis');
      if (entriIds.length === 0) throw new Error('daftar entri kosong');
      if (new Set(entriIds).size !== entriIds.length) throw new Error('ada entri ganda');
      const daftar = entriIds.map(id => ambil(entri, id, 'entri'));
      if (new Set(daftar.map(baris => baris.jenis)).size !== 1) throw new Error('urutan hanya untuk entri satu jenis');
      const versiBaru = daftar.some(baris => baris.revisiTerbitId) ? ++versi : null;
      daftar.forEach((baris, indeks) => {
        baris.urutan = (indeks + 1) * 10;
        if (baris.revisiTerbitId) baris.versiTerbit = versiBaru;
      });
    },
    async buatDraf(entriId, jenis, isi, refs) {
      wajibPeran('admin', 'penulis');
      if (ambil(entri, entriId, 'entri').dibuang) throw new Error('entri ada di Sampah; pulihkan dulu');
      const id = idBaru();
      revisi.set(id, {
        id, entriId, status: 'draf', hapus: false, diabaikan: false, refs: [...refs], isi: periksaIsi(jenis, isi, refs), dibuatOleh: pelaku().pelakuId,
        diperiksaOleh: null, catatanReview: null, dibuatPada: sekarang(), diperiksaPada: null,
      });
      return id;
    },
    async ubahDraf(revisiId, jenis, isi, refs) {
      const target = ambil(revisi, revisiId, 'revisi');
      if (!bolehSuntingDraf({ ...pelaku(), pembuatId: target.dibuatOleh, status: target.status })) throw new Error('draf ini tidak bisa disunting');
      target.isi = periksaIsi(jenis, isi, refs);
      target.refs = [...refs];
    },
    async ajukan(revisiId) { jalankanTransisi(ambil(revisi, revisiId, 'revisi'), 'ajukan'); },
    async periksa(revisiId) { transisiKonten(ambil(revisi, revisiId, 'revisi'), 'periksa'); },
    // [supabase/migrations/20261127000003_review_dua_tahap.sql] kebijakan centang/cabut: admin/reviewer, revisi masih diajukan.
    async aturCeklis(revisiId, butir, dicentang) {
      wajibPemeriksa();
      const target = ambil(revisi, revisiId, 'revisi');
      if (!Number.isInteger(butir) || butir < 1 || butir > JUMLAH_BUTIR_CEKLIS) throw new Error(`butir checklist ${butir} tidak ada`);
      if (target.status !== 'diajukan') throw new Error('checklist hanya bisa diubah selagi revisi diajukan');
      const dicentangSekarang = ceklis.get(revisiId) ?? new Set<number>();
      if (dicentang) dicentangSekarang.add(butir); else dicentangSekarang.delete(butir);
      ceklis.set(revisiId, dicentangSekarang);
    },
    async daftarCeklis(revisiId) { return [...(ceklis.get(revisiId) ?? [])].sort((a, b) => a - b); },
    async setujui(revisiId) {
      const target = ambil(revisi, revisiId, 'revisi');
      transisiKonten(target, 'setujui');
      const tujuan = ambil(entri, target.entriId, 'entri');
      tujuan.revisiTerbitId = revisiId;
      tujuan.versiTerbit = ++versi;
    },
    async kembalikan(revisiId, catatan) { transisiKonten(ambil(revisi, revisiId, 'revisi'), 'kembalikan', catatan); },
    async terbitkanUlang(revisiId) {
      wajibPemeriksa();
      const target = ambil(revisi, revisiId, 'revisi');
      if (target.status !== 'disetujui') throw new Error('hanya revisi disetujui yang bisa diterbitkan ulang');
      const tujuan = ambil(entri, target.entriId, 'entri');
      tujuan.revisiTerbitId = revisiId;
      tujuan.versiTerbit = ++versi;
    },
    // Sama seperti daftarEntri: penyaringan peran ditegakkan lewat gerbang portal, bukan diulang di memori.
    async antreanReview(): Promise<RevisiAntrean[]> {
      return [...revisi.values()].filter(baris => baris.status === 'diajukan' || baris.status === 'diperiksa')
        .map(baris => ({ ...baris, jenis: ambil(entri, baris.entriId, 'entri').jenis }));
    },
    async revisiSaya(userId) {
      return milikTerbaru([...revisi.values()], userId).map(r => {
        const { jenis, slug } = ambil(entri, r.entriId, 'entri');
        return { ...r, jenis, slug };
      });
    },
    // [supabase/migrations/20260927000007_sampah_editor.sql] tarik_revisi, terbitkan_langsung, buang_entri, pulihkan_entri.
    async tarik(revisiId) {
      const target = ambil(revisi, revisiId, 'revisi');
      if (!target.hapus) { jalankanTransisi(target, 'tarik'); return; }
      if (!transisiRevisi({ ...pelaku(), pembuatId: target.dibuatOleh, status: target.status, aksi: 'tarik' }).ok) {
        throw new Error(`revisi ${revisiId} tidak bisa ditarik kembali`);
      }
      Object.assign(target, { status: 'dikembalikan', diperiksaOleh: pelaku().pelakuId, diperiksaPada: sekarang(), catatanReview: 'pengajuan ditarik kembali' });
    },
    async abaikan(revisiId) {
      const target = ambil(revisi, revisiId, 'revisi');
      if (!bolehAbaikanRevisi({ ...pelaku(), pembuatId: target.dibuatOleh, status: target.status }) || target.diabaikan) {
        throw new Error(`revisi ${revisiId} tidak bisa dibuang`);
      }
      target.diabaikan = true;
    },
    async terbitkanLangsung(revisiId) {
      const target = ambil(revisi, revisiId, 'revisi');
      const tujuan = ambil(entri, target.entriId, 'entri');
      if (tujuan.dibuang) throw new Error('entri ada di Sampah; pulihkan dulu');
      // [supabase/migrations/20260928000003_ai_bantu.sql] draf AI wajib review sebelum pertama kali tayang.
      if ((target.isi as { dibantuAi?: unknown }).dibantuAi === true && !tujuan.revisiTerbitId) throw new Error('draf yang dibuat dengan AI wajib lewat review');
      transisiKonten(target, 'terbitkan');
      tujuan.revisiTerbitId = revisiId;
      tujuan.versiTerbit = ++versi;
    },
    async perbaruiAjuan(revisiId, jenis, isi, refs) {
      const target = ambil(revisi, revisiId, 'revisi');
      if (target.hapus) throw new Error(`ajuan ${revisiId} tidak bisa diperbarui`);
      jalankanTransisi(target, 'perbarui');
      target.isi = periksaIsi(jenis, isi, refs);
      target.refs = [...refs];
      target.dibuatPada = sekarang();
    },
    async buangEntri(entriId, alasan) {
      const baris = ambil(entri, entriId, 'entri');
      const cara = caraBuangEntri(keadaanSampah(baris));
      if (!cara.ok) throw new Error(cara.galat);
      const catatan = alasan?.trim() || null;
      if (!baris.revisiTerbitId) {
        for (const r of revisi.values()) if (r.entriId === entriId && (r.status === 'diajukan' || r.status === 'diperiksa')) r.status = 'draf';
        baris.dibuang = true;
        catatJejak(entriId, 'dibuang', catatan);
        return 'dibuang';
      }
      const terbit = revisi.get(baris.revisiTerbitId)!;
      const id = idBaru();
      revisi.set(id, {
        ...terbit, id, status: 'diajukan', hapus: true, diabaikan: false, refs: [...terbit.refs], dibuatOleh: pelaku().pelakuId,
        diperiksaOleh: null, catatanReview: null, dibuatPada: sekarang(), diperiksaPada: null,
      });
      if (cara.cara === 'ajukan') { catatJejak(entriId, 'buang_diajukan', catatan); return 'diajukan'; }
      Object.assign(revisi.get(id)!, { status: 'disetujui', diperiksaOleh: pelaku().pelakuId, diperiksaPada: sekarang() });
      baris.revisiTerbitId = id;
      baris.versiTerbit = ++versi;
      catatJejak(entriId, 'dibuang', catatan);
      return 'dibuang';
    },
    async pulihkanEntri(entriId) {
      const baris = ambil(entri, entriId, 'entri');
      const boleh = bolehPulihkanEntri(keadaanSampah(baris));
      if (!boleh.ok) throw new Error(boleh.galat);
      if (baris.dibuang) {
        baris.dibuang = false;
      } else {
        const tayangLagi = [...revisi.values()].filter(r => r.entriId === entriId && r.status === 'disetujui' && !r.hapus)
          .sort((a, b) => (a.diperiksaPada ?? a.dibuatPada).localeCompare(b.diperiksaPada ?? b.dibuatPada)).at(-1);
        if (!tayangLagi) throw new Error('tidak ada revisi disetujui untuk ditayangkan lagi');
        baris.revisiTerbitId = tayangLagi.id;
        baris.versiTerbit = ++versi;
      }
      catatJejak(entriId, 'dipulihkan');
    },
    async arsipkanEntri(entriId, alasan) {
      const baris = ambil(entri, entriId, 'entri');
      if (baris.diarsipkan) throw new Error('entri sudah diarsipkan');
      if (keadaanSampah(baris).diSampah) throw new Error('entri ada di Sampah; pulihkan dulu');
      aturArsip(baris, true);
      catatJejak(entriId, 'diarsipkan', alasan?.trim() || null);
    },
    async keluarkanArsipEntri(entriId) {
      const baris = ambil(entri, entriId, 'entri');
      if (!baris.diarsipkan) throw new Error('entri tidak diarsipkan');
      aturArsip(baris, false);
      catatJejak(entriId, 'dikeluarkan_arsip');
    },
  };

  const diksi: RepositoriDiksi = {
    async bacaTerbit(sejakVersi) {
      return [...kunciDiksi.values()]
        .filter(baris => baris.revisiTerbitId && (sejakVersi === undefined || (baris.versiTerbit ?? 0) > sejakVersi))
        .map((baris): DiksiTerbit => {
          const terbit = revisiDiksi.get(baris.revisiTerbitId!)!;
          return { kunci: baris.kunci, halaman: baris.halaman, id: terbit.idTeks, ar: terbit.arTeks, versiTerbit: baris.versiTerbit! };
        });
    },
    async buatKunci(kunci, halaman) {
      wajibPeran('admin', 'penulis');
      if (!/^[a-z0-9_]+(\.[a-z0-9_]+)+$/.test(kunci)) throw new Error(`kunci diksi tidak sah: ${kunci}`);
      kunciDiksi.set(kunci, { kunci, halaman, revisiTerbitId: null, versiTerbit: null });
    },
    async buatDraf(kunci, idTeks, arTeks, catatan) {
      wajibPeran('admin', 'penulis');
      ambil(kunciDiksi, kunci, 'kunci diksi');
      jagaSisipan(teksTerbitDiksi(kunci), idTeks, arTeks);
      const id = idBaru();
      revisiDiksi.set(id, {
        id, kunci, idTeks, arTeks, catatan, status: 'draf', diabaikan: false, dibuatOleh: pelaku().pelakuId,
        diperiksaOleh: null, catatanReview: null, dibuatPada: sekarang(), diperiksaPada: null,
      });
      return id;
    },
    async ajukan(revisiId) { jalankanTransisi(ambil(revisiDiksi, revisiId, 'revisi diksi'), 'ajukan'); },
    async setujui(revisiId) {
      const target = ambil(revisiDiksi, revisiId, 'revisi diksi');
      jalankanTransisi(target, 'setujui');
      const tujuan = ambil(kunciDiksi, target.kunci, 'kunci diksi');
      tujuan.revisiTerbitId = revisiId;
      tujuan.versiTerbit = ++versi;
    },
    async kembalikan(revisiId, catatan) { jalankanTransisi(ambil(revisiDiksi, revisiId, 'revisi diksi'), 'kembalikan', catatan); },
    async terbitkanUlang(revisiId) {
      wajibPemeriksa();
      const target = ambil(revisiDiksi, revisiId, 'revisi diksi');
      if (target.status !== 'disetujui') throw new Error('hanya revisi disetujui yang bisa diterbitkan ulang');
      const tujuan = ambil(kunciDiksi, target.kunci, 'kunci diksi');
      tujuan.revisiTerbitId = revisiId;
      tujuan.versiTerbit = ++versi;
    },
    async abaikan(revisiId) {
      const target = ambil(revisiDiksi, revisiId, 'revisi diksi');
      if (!bolehAbaikanRevisi({ ...pelaku(), pembuatId: target.dibuatOleh, status: target.status }) || target.diabaikan) {
        throw new Error(`revisi diksi ${revisiId} tidak bisa dibuang`);
      }
      target.diabaikan = true;
    },
    async terbitkanLangsung(revisiId) {
      const target = ambil(revisiDiksi, revisiId, 'revisi diksi');
      jalankanTransisi(target, 'terbitkan');
      const tujuan = ambil(kunciDiksi, target.kunci, 'kunci diksi');
      tujuan.revisiTerbitId = revisiId;
      tujuan.versiTerbit = ++versi;
    },
    async perbaruiAjuan(revisiId, idTeks, arTeks) {
      const target = ambil(revisiDiksi, revisiId, 'revisi diksi');
      jagaSisipan(teksTerbitDiksi(target.kunci), idTeks, arTeks);
      jalankanTransisi(target, 'perbarui');
      Object.assign(target, { idTeks, arTeks, dibuatPada: sekarang() });
    },
    async daftarRevisi(kunci) { return [...revisiDiksi.values()].filter(baris => baris.kunci === kunci); },
    // Sama seperti daftarEntri: penyaringan peran ditegakkan lewat gerbang portal, bukan diulang di memori.
    async daftarKunci() {
      return [...kunciDiksi.values()].sort((a, b) => a.halaman.localeCompare(b.halaman) || a.kunci.localeCompare(b.kunci))
        .map((baris): RingkasanKunciDiksi => {
          const terbit = baris.revisiTerbitId && revisiDiksi.get(baris.revisiTerbitId);
          return {
            kunci: baris.kunci, halaman: baris.halaman,
            terbit: terbit ? { kunci: baris.kunci, halaman: baris.halaman, id: terbit.idTeks, ar: terbit.arTeks, versiTerbit: baris.versiTerbit! } : null,
            revisiTerakhir: terakhirDari([...revisiDiksi.values()].filter(r => r.kunci === baris.kunci)),
          };
        });
    },
    async antreanReview() { return [...revisiDiksi.values()].filter(baris => baris.status === 'diajukan'); },
    async revisiSaya(userId) { return milikTerbaru([...revisiDiksi.values()], userId); },
  };

  const akun: RepositoriAkun = {
    async sesi() { return sesi; },
    async masukGoogle() { throw new Error('masuk Google tidak tersedia di memori'); },
    async keluar() { sesi = null; },
    async peranSaya() { return sesi ? peran.get(sesi.userId) ?? null : null; },
    async aturPeran(email, peranBaru) {
      if (!sesi || peran.get(sesi.userId) !== 'admin') throw new Error('hanya admin yang bisa mengatur peran');
      const target = pengguna.get(email.trim().toLowerCase());
      if (!target) throw new Error(`akun belum pernah masuk: ${email}`);
      // [supabase/migrations/20260927000002_cegah_admin_terkunci.sql] admin tidak bisa mencabut/menurunkan perannya sendiri.
      if (target.userId === sesi.userId && peranBaru !== 'admin') throw new Error('admin tidak bisa mencabut atau menurunkan perannya sendiri');
      if (peranBaru) peran.set(target.userId, peranBaru); else peran.delete(target.userId);
    },
    async daftarPeran(): Promise<PeranPengguna[]> {
      // [supabase/migrations/20260927000001_portal.sql] daftar_peran() menolak selain admin; disamakan di sini.
      if (!sesi || peran.get(sesi.userId) !== 'admin') throw new Error('hanya admin yang bisa melihat daftar peran');
      return [...pengguna.values()].flatMap(p => (peran.has(p.userId) ? [{ ...p, peran: peran.get(p.userId)! }] : []))
        .sort((a, b) => a.email.localeCompare(b.email));
    },
    // [20260927000007_sampah_editor.sql] daftar_nama_tim: full_name, atau bagian depan email.
    async daftarNamaTim() {
      if (!sesi || !peran.get(sesi.userId)) throw new Error('belum punya peran');
      return [...pengguna.values()].filter(p => peran.has(p.userId)).map(p => ({ userId: p.userId, nama: p.nama ?? p.email.split('@')[0]! }));
    },
  };

  const ai: RepositoriAi = {
    async bantu(permintaan) {
      wajibPeran('admin', 'penulis');
      if (!awal.ai) throw new Error('Fitur AI tidak tersedia di mode ini.');
      return { hasil: awal.ai(permintaan), sisaKuota: 49 };
    },
  };

  let aminHidup = false;
  const amin: SaklarAmin = {
    aminAktif: async () => aminHidup,
    async aturAminAktif(aktif) { wajibPeran('admin'); aminHidup = aktif; },
  };
  const bankDasar = buatMemoriBank();
  const bank: MemoriBersama['bank'] = {
    ...bankDasar,
    async setujui(aturan) { wajibPeran('keilmuan', 'admin'); return bankDasar.setujui(aturan); },
    async cabut(aturan) { wajibPeran('keilmuan', 'admin'); return bankDasar.cabut(aturan); },
    async contohSoal(aturan, jumlah, benih) { wajibPeran('keilmuan', 'admin'); return bankDasar.contohSoal(aturan, jumlah, benih); },
  };

  return {
    konten, editorial, diksi, akun, ai, bank, amin,
    masukSebagai(sesiBaru) { sesi = sesiBaru; },
    aturPeranLangsung(userId, peranBaru) { if (peranBaru) peran.set(userId, peranBaru); else peran.delete(userId); },
    isiRevisiMentah(revisiId, isi) { ambil(revisi, revisiId, 'revisi').isi = isi; },
    daftarkanPengguna(p) { pengguna.set(p.email.trim().toLowerCase(), { userId: p.userId, email: p.email.trim().toLowerCase(), nama: p.nama ?? null }); },
    sesiSekarang: () => sesi,
    peranDari: userId => peran.get(userId) ?? null,
    daftarPeranSemua: () => [...peran.entries()].map(([userId, peranPengguna]) => ({ userId, peran: peranPengguna })),
  };
}

/** Cermin trigger jaga_sisipan_diksi: himpunan {sisipan} revisi = himpunan teks terbit (urutan bebas). */
function jagaSisipan(teksTerbit: string | undefined, idTeks: string, arTeks: string | null): void {
  if (teksTerbit === undefined) return;
  const himpunan = (teks: string) => [...new Set([...teks.matchAll(/\{(\w+)\}/g)].map(cocok => cocok[1]!))].sort().join(',');
  const harapan = himpunan(teksTerbit);
  if (himpunan(idTeks) === harapan && (arTeks === null || himpunan(arTeks) === harapan)) return;
  throw new Error(`Teks harus tetap memuat bagian otomatis: ${harapan.split(',').filter(Boolean).map(nama => `{${nama}}`).join(', ')}`);
}
