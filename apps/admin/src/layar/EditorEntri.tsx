// Editor entri: memuat entri beserta semua revisinya, menampilkan isi sebagai form per jenis (FormKonten; admin juga
// punya tab JSON hanya di build pengembangan, KODE_MENTAH_TERSEDIA) + PemilihRefs. Keadaan layar (bisa disunting, menunggu review, terkunci
// beserta alasannya, atau di Sampah) diputuskan keadaanSunting; di sini hanya ditampilkan sebagai banner dua jalur
// ("tayang di web" & "perubahan Anda") dan satu tombol utama per peran: penulis "Kirim untuk review", admin
// "Terbitkan sekarang", dengan "Simpan draf" sebagai tombol kedua dan satu baris keterangan beda keduanya. Suntingan pertama membuat salinan kerja, berikutnya memperbaruinya.
// Tombol mati bila tidak ada perubahan, dan meninggalkan halaman dengan perubahan belum disimpan diperingatkan.
// Tata letak dua kolom: isi (tab Bahasa Indonesia / Bahasa Arab / Riwayat / Kode mentah) di kiri, panel Info (Kelengkapan,
// identitas & metadata, rujukan) di kanan. Galat bidang tampil begitu bidangnya ditinggalkan (validasi langsung);
// "Batalkan perubahan" mengembalikan form ke versi tersimpan terakhir.
// Identitas entri (kode soal, slug, id) diisi otomatis bila kosong dan terkunci setelah terbit (admin bisa membuka).
// Database tetap penjaga sebenarnya; galat validasi (dariNilaiForm) maupun galat repo ditampilkan, tidak ditelan.
// Perubahan terhadap versi tayang bisa dilihat kapan saja ("Lihat perubahan") dan selalu diringkas di dialog konfirmasi
// Terbitkan/Kirim. Entri yang menunggu review menampilkan perubahan yang diajukan; reviewer menyetujui/mengembalikan
// langsung di sini (AksiReview, sama dengan Antrean review).
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { CircleAlert, CircleCheck, CircleDashed, Globe, PencilLine } from 'lucide-react';
import { bacaIsi, bolehAbaikanRevisi, DAFTAR_KITAB, GLOSARIUM, ID_TUJUAN, JENIS_FIKIH, JUDUL_BAB, keJson, periksaRefs, type IdTujuan, type IsiKonten, type JenisKonten } from '@waris/content';
import { KUNCI_CONTOH } from '@waris/web/contoh';
import type { DrafKuisAi, RingkasanRevisi } from '@waris/data';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { LABEL_ISI } from '../navigasi';
import { dariNilaiForm, keNilaiForm, nilaiFormKosong, samaForm, type HasilForm, type NilaiForm } from '../editor/nilaiForm';
import { caraBuang, keadaanSunting, revisiBasis, teksTayang, type EntriSunting, type KeadaanSunting } from '../editor/keadaanSunting';
import { useNamaTim } from '../hooks/useNamaTim';
import { judulEntri, waktuRelatif } from '../ringkas';
import { bidangIdentitas, punyaVersiArab } from '../editor/formulir';
import { kodeBerikutnya, lengkapiIdentitas, slugEntri } from '../editor/identitas';
import { opsiRujukan } from '../editor/rujukan';
import { daftarKelengkapan, type ButirKelengkapan } from '../editor/kelengkapan';
import { KonteksKode } from './EditorBlok';
import { FormKonten, type OpsiRuntime, type PotonganForm } from './FormKonten';
import { usePortal } from '../repo';
import { tulisRute, type Kueri } from '../rute';
import { PemilihRefs } from './PemilihRujukan';
import { PanelSaranAi, TautanDrafKuis } from './BantuanAi';
import { Pratinjau } from './Pratinjau';
import { galatSimpanMateri } from '../editor/periksaIsiMateri';
import { AksiReview } from './AksiReview';
import { Perbandingan } from './Perbandingan';
import { bidangBanding, daftarPerubahan, type PerubahanBidang } from '../editor/banding';
import { RiwayatRevisi } from './RiwayatRevisi';
import { tanya } from '../konfirmasi';
import { lepasPenjaga, usePenjagaPerubahan } from '../penjaga';
import { pesanGalat } from '../pesanGalat';

const JARAK_URUTAN = 10;
type Tab = 'form' | 'arab' | 'json' | 'riwayat';
// Nama halaman tujuan AMIN dalam bahasa pengguna; kuncinya ID_TUJUAN, jadi tujuan baru memaksa label baru di sini.
const LABEL_TUJUAN: Record<IdTujuan, string> = {
  beranda: 'Beranda', lab: 'Lab Hitung', riwayat: 'Riwayat hitung', latihan: 'Latihan', materi: 'Satu pelajaran',
  glosarium: 'Satu istilah glosarium', rujukan: 'Satu dalil', faq: 'Pertanyaan yang sering ditanyakan (boleh satu pertanyaan)',
  'tanya-jawab': 'Kasus tanya jawab (boleh satu kasus)', privasi: 'Kebijakan privasi', amin: 'Percakapan AMIN', 'izin-konteks': 'Izin AMIN melihat isi halaman',
};
// Opsi dropdown yang tetap (dari KB & daftar ahli waris engine); yang bergantung isi database dimuat muatOpsi.
const OPSI_STATIS: OpsiRuntime = {
  istilah: GLOSARIUM.map(entri => ({ nilai: entri.id, label: `${entri.istilah} (${entri.id})` })),
  bab: Object.entries(JUDUL_BAB).map(([bab, judul]) => ({ nilai: bab, label: `${bab}. ${judul}` })).sort((a, b) => Number(a.nilai) - Number(b.nilai)),
  kunciAhliWaris: KUNCI_CONTOH.map(({ kunci, label }) => ({ nilai: kunci, label })),
  kitab: DAFTAR_KITAB.map(({ judul }) => ({ nilai: judul, label: judul })),
  tujuanAmin: [{ nilai: '', label: 'Tanpa tujuan' }, ...ID_TUJUAN.map(id => ({ nilai: id, label: LABEL_TUJUAN[id] }))],
};
const PESAN_BUKA_KUNCI = 'Identitas ini dipakai di tautan yang sudah dibagikan dan progres belajar pengguna. Mengubahnya bisa memutus keduanya.';
const ENTRI_BARU: EntriSunting = { revisiTerbitId: null, dihapus: false, dibuang: false, diarsipkan: false, semuaRevisi: [] };

// basis = revisi yang isinya dimuat ke form (revisiBasis). entriId null = entri baru yang belum pernah disimpan.
interface Muatan { jenis: JenisKonten; slug: string | null; entriId: string | null; entri: EntriSunting; basis: RingkasanRevisi | null }

// Tab JSON memperlihatkan bentuk data mentah (slug, id video, dst): bukan bahasa penulis, jadi hanya untuk pengembang.
const KODE_MENTAH_TERSEDIA = import.meta.env.DEV;

export function EditorEntri(props: { entriId: string; saatJenisDiketahui?: (jenis: JenisKonten) => void } | { jenis: JenisKonten; awal?: Kueri | undefined }) {
  const { repo, sesi, peran } = usePortal();
  const namaDari = useNamaTim();
  const [muatan, setMuatan] = useState<Muatan | null>(null);
  const [bentuk, setBentuk] = useState<NilaiForm | null>(null);
  const [bentukAwal, setBentukAwal] = useState<NilaiForm | null>(null);
  const [refs, setRefs] = useState<string[]>([]);
  const [refsAwal, setRefsAwal] = useState<string[]>([]);
  const [tab, setTab] = useState<Tab>('form');
  const [teksJson, setTeksJson] = useState('');
  const [teksJsonAwal, setTeksJsonAwal] = useState('');
  // Galat bidang tampil setelah bidangnya ditinggalkan (disentuh), atau semuanya setelah gagal simpan.
  const [disentuh, setDisentuh] = useState<ReadonlySet<string>>(new Set());
  const [tampilSemuaGalat, setTampilSemuaGalat] = useState(false);
  const [opsi, setOpsi] = useState<OpsiRuntime>(OPSI_STATIS);
  const [bukaKunci, setBukaKunci] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [muatUlang, setMuatUlang] = useState(0);
  const [pratinjau, setPratinjau] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [disimpanPada, setDisimpanPada] = useState<Date | null>(null);
  const [lihatPerubahan, setLihatPerubahan] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState<'terbitkan' | 'kirim' | null>(null);
  const entriIdProp = 'entriId' in props ? props.entriId : null;
  const jenisProp = 'jenis' in props ? props.jenis : null;

  useEffect(() => {
    let dibatalkan = false;
    setGalat(null);
    (async () => {
      const hasil = entriIdProp ? await muatEntri(entriIdProp) : await muatBaru(repo, jenisProp!, 'awal' in props ? props.awal : undefined);
      if (dibatalkan) return;
      if ('saatJenisDiketahui' in props) props.saatJenisDiketahui?.(hasil.muatan.jenis);
      setMuatan(hasil.muatan);
      setBentuk(hasil.bentuk);
      setBentukAwal(hasil.bentuk);
      setTab('form');
      setDisentuh(new Set());
      setTampilSemuaGalat(false);
      setBukaKunci(false);
      setRefs(hasil.muatan.basis?.refs ?? []);
      setRefsAwal(hasil.muatan.basis?.refs ?? []);
    })().catch(e => { if (!dibatalkan) setGalat(pesanGalat(e)); });
    return () => { dibatalkan = true; };
  }, [repo, entriIdProp, jenisProp, muatUlang]);

  useEffect(() => {
    let dibatalkan = false;
    muatOpsi(repo).then(o => { if (!dibatalkan) setOpsi(o); }).catch(() => { /* opsi kosong: dropdown tetap memuat nilai sekarang */ });
    return () => { dibatalkan = true; };
  }, [repo]);

  const keadaan: KeadaanSunting | null = muatan
    ? (muatan.entriId ? keadaanSunting(muatan.entri, { peran, userId: sesi.userId, namaDari }) : { jenis: 'sunting', salinanKerjaId: null })
    : null;
  const bisaSunting = keadaan?.jenis === 'sunting';
  const kotor = bisaSunting && (
    (tab === 'json' ? teksJson !== teksJsonAwal : !samaForm(bentuk, bentukAwal))
    || JSON.stringify(refs) !== JSON.stringify(refsAwal));

  usePenjagaPerubahan(kotor);

  const pratinjauKunci = useMemo(() => [bentuk, teksJson, tab], [bentuk, teksJson, tab]);
  const validasi = useMemo(
    () => (muatan && bentuk && tab !== 'json' ? dariNilaiForm(muatan.jenis, muatan.slug ?? 'baru', lengkapiIdentitas(muatan.jenis, bentuk)) : null),
    [muatan, bentuk, tab],
  );
  const semuaGalatBidang = validasi && !validasi.ok ? validasi.galatBidang : {};
  const galatBidang = tampilSemuaGalat ? semuaGalatBidang : Object.fromEntries(Object.entries(semuaGalatBidang).filter(([jalur]) => disentuh.has(jalur)));

  async function muatEntri(entriId: string) {
    // ponytail: memuat semua entri untuk menemukan jenis/slug satu entri; ganti dengan repo.konten.bacaEntri(entriId) bila jumlah entri besar.
    const semua = await repo.konten.daftarEntri();
    const ringkasan = semua.find(e => e.entriId === entriId);
    if (!ringkasan) throw new Error('Entri ini tidak ditemukan. Mungkin sudah dihapus atau alamatnya keliru.');
    const entri: EntriSunting = {
      revisiTerbitId: ringkasan.revisiTerbitId, dihapus: ringkasan.dihapus, dibuang: ringkasan.dibuang, diarsipkan: ringkasan.diarsipkan,
      semuaRevisi: await repo.konten.daftarRevisi(entriId),
    };
    const basis = revisiBasis(entri);
    const muatan: Muatan = { jenis: ringkasan.jenis, slug: ringkasan.slug, entriId, entri, basis };
    return { muatan, bentuk: basis ? bentukDariRevisi(ringkasan.jenis, basis) : nilaiFormKosong(ringkasan.jenis) };
  }

  // Isi dari tab aktif: form lewat dariNilaiForm, JSON lewat bacaIsi. Keduanya berakhir di Zod.
  function isiSekarang(): HasilForm<JenisKonten> {
    if (!muatan || !bentuk) return { ok: false, galat: 'belum dimuat', galatBidang: {} };
    return tab === 'json'
      ? bacaJson(muatan.jenis, teksJson)
      : dariNilaiForm(muatan.jenis, muatan.slug ?? 'baru', lengkapiIdentitas(muatan.jenis, bentuk));
  }

  // Isi ↔ Arab = form yang sama, tanpa konversi. Ke/dari JSON dikonversi lewat Zod.
  function gantiTab(tujuanMentah: string) {
    const tujuan = tujuanMentah as Tab;
    if (!muatan || !bentuk || tujuan === tab) return;
    if (tab !== 'json' && tujuan !== 'json') { setTab(tujuan); return; }
    // JSON yang tidak diubah tidak dikonversi balik, supaya form tetap sama persis (tidak tampak berubah).
    if (tujuan !== 'json' && teksJson === teksJsonAwal) { setGalat(null); setTab(tujuan); return; }
    const hasil = isiSekarang();
    const formKotor = !samaForm(bentuk, bentukAwal);
    if (!hasil.ok && tujuan === 'json' && hasil.mentah !== undefined) {
      // Form belum sah tetap boleh dibuka sebagai JSON (bidang yang gagal dibaca memakai nilai asal); galat tetap tampil.
      setGalat(hasil.galat);
      bukaJson(JSON.stringify(hasil.mentah, null, 2), formKotor);
      return;
    }
    if (!hasil.ok) { setGalat(hasil.galat); setTampilSemuaGalat(true); return; }
    setGalat(null);
    if (tujuan === 'json') { bukaJson(JSON.stringify(keJson(muatan.jenis, hasil.isi), null, 2), formKotor); return; }
    setBentuk(keNilaiForm(muatan.jenis, hasil.isi));
    setTab(tujuan);
  }

  // Perubahan form yang belum disimpan tetap terhitung setelah pindah ke JSON (awal dibuat berbeda).
  function bukaJson(teks: string, formKotor: boolean) {
    setTeksJson(teks);
    setTeksJsonAwal(formKotor ? '' : teks);
    setTab('json');
  }

  /** Menyimpan isi ke salinan kerja (membuatnya bila belum ada, juga entrinya bila entri baru); mengembalikan id
   * revisi & entrinya, atau null bila isi belum sah. */
  async function simpanSalinan(): Promise<{ revisiId: string; entriId: string } | null> {
    if (!muatan || keadaan?.jenis !== 'sunting') return null;
    const hasil = isiSekarang();
    if (!hasil.ok) { setGalat(hasil.galat); setTampilSemuaGalat(true); return null; }
    const galatPemeriksa = muatan.jenis === 'materi' ? galatSimpanMateri(muatan.slug ?? 'baru', (hasil.isi as IsiKonten['materi']).blok) : null;
    if (galatPemeriksa) { setGalat(galatPemeriksa); return null; }
    if (keadaan.salinanKerjaId) {
      await (keadaan.ajuan
        ? repo.editorial.perbaruiAjuan(keadaan.salinanKerjaId, muatan.jenis, hasil.isi, refs)
        : repo.editorial.ubahDraf(keadaan.salinanKerjaId, muatan.jenis, hasil.isi, refs));
      return { revisiId: keadaan.salinanKerjaId, entriId: muatan.entriId! };
    }
    if (muatan.entriId) return { revisiId: await repo.editorial.buatDraf(muatan.entriId, muatan.jenis, hasil.isi, refs), entriId: muatan.entriId };
    const slugBaru = slugEntri(muatan.jenis, hasil.isi);
    if (!slugBaru) { setGalat('Isi judul dulu: alamat entri dibentuk dari judul.'); return null; }
    // Periksa refs di klien sebelum buatEntri supaya entri kosong tidak tertinggal; database tetap penjaga.
    const refsDikenal = new Set((await repo.konten.daftarRefs()).map(ref => ref.kode));
    const galatRefs = periksaRefs(muatan.jenis, hasil.isi, refs, refsDikenal);
    if (galatRefs) { setGalat(galatRefs); return null; }
    const daftar = await repo.konten.daftarEntri(muatan.jenis);
    const maksUrutan = Math.max(0, ...daftar.map(e => e.urutan));
    // ponytail: entri & salinan kerja dua panggilan, tidak atomik. entriId disimpan dulu supaya bila buatDraf gagal,
    // simpan ulang memakai entri yang sama (cabang di atas). RPC atomik bila perlu.
    const entriId = await repo.editorial.buatEntri(muatan.jenis, slugBaru, maksUrutan + JARAK_URUTAN);
    setMuatan({ ...muatan, entriId, slug: slugBaru });
    return { revisiId: await repo.editorial.buatDraf(entriId, muatan.jenis, hasil.isi, refs), entriId };
  }

  /** Salinan kerja yang siap dikirim/diterbitkan: disimpan dulu bila ada perubahan. */
  async function salinanSiap() {
    if (keadaan?.jenis === 'sunting' && keadaan.salinanKerjaId && !kotor) return { revisiId: keadaan.salinanKerjaId, entriId: muatan!.entriId! };
    return simpanSalinan();
  }

  /** `aksi` mengembalikan entriId yang disentuh, atau null bila batal (isi belum sah). */
  async function jalankan(aksi: () => Promise<string | null | void>) {
    setGalat(null);
    setSibuk(true);
    try {
      const entriId = await aksi();
      if (entriId === null) return;
      // Entri baru pindah ke rutenya sendiri (layar dipasang ulang); entri lama cukup dimuat ulang.
      lepasPenjaga();
      if (entriId && !entriIdProp) location.hash = tulisRute({ layar: 'entri', entriId });
      else setMuatUlang(n => n + 1);
    } catch (e) {
      setGalat(pesanGalat(e));
    } finally {
      setSibuk(false);
    }
  }

  const simpanDulu = () => jalankan(async () => {
    const hasil = await simpanSalinan();
    if (hasil) setDisimpanPada(new Date());
    return hasil?.entriId ?? null;
  });
  const kirim = () => jalankan(async () => {
    const hasil = await salinanSiap();
    if (hasil) await repo.editorial.ajukan(hasil.revisiId);
    return hasil?.entriId ?? null;
  });
  const terbitkan = () => jalankan(async () => {
    const hasil = await salinanSiap();
    if (hasil) await repo.editorial.terbitkanLangsung(hasil.revisiId);
    return hasil?.entriId ?? null;
  });
  const tarik = (revisiId: string) => jalankan(() => repo.editorial.tarik(revisiId));
  const abaikan = (revisiId: string) => jalankan(() => repo.editorial.abaikan(revisiId));
  const pulihkan = () => jalankan(() => repo.editorial.pulihkanEntri(muatan!.entriId!));
  async function buang(cara: 'langsung' | 'ajukan') {
    const jawaban = await tanya(cara === 'ajukan'
      ? { judul: 'Ajukan pemindahan ke Sampah?', isi: 'Entri tetap tampil di web sampai reviewer menyetujui.', labelLanjut: 'Ajukan', bahaya: true, alasan: { label: 'Alasan' } }
      : { judul: 'Pindahkan entri ini ke Sampah?', isi: 'Entri tidak tampil di web dan bisa dipulihkan kapan saja.', labelLanjut: 'Pindahkan ke Sampah', bahaya: true, alasan: { label: 'Alasan' } });
    if (!jawaban) return;
    void jalankan(async () => { await repo.editorial.buangEntri(muatan!.entriId!, jawaban.alasan); });
  }

  if (!muatan || !bentuk || !keadaan) {
    return galat ? (
      <div className="grid max-w-md gap-2">
        <Alert variant="destructive" role="alert"><AlertDescription>{galat}</AlertDescription></Alert>
        <a className="text-sm text-primary underline-offset-4 hover:underline" href={tulisRute({ layar: 'beranda' })}>Kembali ke Beranda</a>
      </div>
    ) : null;
  }
  const sekarang = new Date();
  const relatif = (iso: string) => waktuRelatif(iso, sekarang);
  const terakhir = muatan.entri.semuaRevisi.at(-1) ?? null;
  const salinanKerjaId = keadaan.jenis === 'sunting' ? keadaan.salinanKerjaId : null;
  const ajuanSaya = keadaan.jenis === 'sunting' && !!keadaan.ajuan;
  // [C7] draf yang dibuat dengan AI wajib lewat review sebelum pertama kali tayang, termasuk bila penulisnya admin.
  const dibantuAi = bentuk.dasar.dibantuAi === true;
  const wajibReview = dibantuAi && !muatan.entri.revisiTerbitId;
  const terbitLangsung = peran === 'admin' && !wajibReview;
  const bolehKirim = !sibuk && (kotor || !!salinanKerjaId || !muatan.entriId);
  const cara = muatan.entriId && keadaan.jenis !== 'sampah' ? caraBuang(muatan.entri, { peran, userId: sesi.userId, namaDari }) : null;
  const adaArab = punyaVersiArab(muatan.jenis);
  const adaJson = peran === 'admin' && KODE_MENTAH_TERSEDIA;
  const judul = muatan.slug ? judulEntri({ slug: muatan.slug, revisiTerakhir: muatan.basis }) : `${LABEL_ISI[muatan.jenis]} baru`;
  const revisiTayang = muatan.entri.semuaRevisi.find(r => r.id === muatan.entri.revisiTerbitId) ?? null;
  const dikembalikan = keadaan.jenis === 'sunting' && !salinanKerjaId && terakhir?.status === 'dikembalikan' && !terakhir.hapus && !terakhir.diabaikan ? terakhir : null;
  // Entri yang belum pernah tayang tidak punya versi tayang untuk kembali; drafnya cukup disunting atau entrinya dibuang ke Sampah.
  const bolehBuangPerubahan = !!dikembalikan && !!muatan.entri.revisiTerbitId
    && bolehAbaikanRevisi({ peran, pelakuId: sesi.userId, pembuatId: dikembalikan.dibuatOleh, status: dikembalikan.status });

  // Bantuan AI menyatu dengan isi: draf soal di atas form kuis, saran di bawah isi materi/FAQ; dengan atau tanpa tab.
  const isiUtama = (
    <>
      {bisaSunting && muatan.jenis === 'soal_kuis'
        ? <TautanDrafKuis babAwal={Number(bentuk.nilai.bab) || null} saatDraf={terapkanDrafAi} /> : null}
      {formKonten('utama')}
      {bisaSunting && (muatan.jenis === 'materi' || muatan.jenis === 'faq') ? (
        <PanelSaranAi jenis={muatan.jenis} judul={String(bentuk.nilai.judul ?? bentuk.nilai.pertanyaan ?? '')}
          tujuan={typeof bentuk.nilai.tujuan === 'string' ? bentuk.nilai.tujuan : undefined}
          teks={String(bentuk.nilai.blok ?? bentuk.nilai.jawaban ?? '')} />
      ) : null}
    </>
  );

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-muted-foreground">{LABEL_ISI[muatan.jenis]}</p>
        <h1 className="text-2xl font-bold break-words">{judul}</h1>
      </div>
      <section aria-label="Status entri" className="grid gap-1.5 rounded-lg border bg-muted/40 p-3 text-sm">
        <p className="flex items-center gap-2"><Globe className="size-4 shrink-0" aria-hidden />{teksTayang(muatan.entri, relatif)}</p>
        <p className="flex items-center gap-2"><PencilLine className="size-4 shrink-0" aria-hidden />{teksPerubahan()}</p>
      </section>
      {dikembalikan ? (
        <Alert>
          <AlertTitle>Dikembalikan oleh {dikembalikan.diperiksaOleh ? namaDari(dikembalikan.diperiksaOleh) : 'reviewer'}</AlertTitle>
          <AlertDescription>{dikembalikan.catatanReview} · Perbaiki di bawah lalu kirim lagi.
            {bolehBuangPerubahan ? (
              <span className="mt-2 flex flex-wrap items-center gap-2">
                <Button variant="link" size="sm" disabled={sibuk} onClick={() => void abaikan(dikembalikan.id)}>Buang perubahan ini</Button>
                <span className="text-muted-foreground">Kembali ke versi tayang tanpa menyunting.</span>
              </span>
            ) : null}
          </AlertDescription>
        </Alert>
      ) : null}
      {ajuanSaya ? (
        <Alert>
          <AlertTitle>Menunggu review</AlertTitle>
          <AlertDescription>Anda masih bisa menyunting. Perubahan yang disimpan menggantikan ajuan ini dan tetap menunggu review.</AlertDescription>
        </Alert>
      ) : null}
      {dibantuAi ? (
        <Alert>
          <AlertTitle>Dibantu AI · perlu dicek</AlertTitle>
          <AlertDescription>
            Periksa pertanyaan, pilihan, dan dalilnya satu per satu.{wajibReview ? ' Draf ini wajib lewat review sebelum tayang.' : ''}
          </AlertDescription>
        </Alert>
      ) : null}
      {galat ? <Alert variant="destructive" role="alert"><AlertDescription>{galat}</AlertDescription></Alert> : null}
      {/* Pratinjau terbuka: form & Info bertumpuk di kiri, pratinjau menempel di kanan supaya perubahan langsung terlihat. */}
      <div className={`grid items-start gap-4 ${pratinjau ? 'lg:grid-cols-2' : 'lg:grid-cols-[minmax(0,1fr)_18rem]'}`}>
        <div className={pratinjau ? 'grid gap-4' : 'contents'}>
        <Card>
          <CardContent>
            {adaArab || adaJson || muatan.entriId ? (
              <Tabs value={tab} onValueChange={gantiTab}>
                <TabsList>
                  <TabsTrigger value="form">Bahasa Indonesia</TabsTrigger>
                  {adaArab ? <TabsTrigger value="arab">Bahasa Arab</TabsTrigger> : null}
                  {muatan.entriId ? <TabsTrigger value="riwayat">Riwayat</TabsTrigger> : null}
                  {adaJson ? <TabsTrigger value="json">Kode mentah</TabsTrigger> : null}
                </TabsList>
                <TabsContent value="form" className="grid gap-3 pt-2">{isiUtama}</TabsContent>
                {adaArab ? <TabsContent value="arab" className="pt-2">{formKonten('arab')}</TabsContent> : null}
                {muatan.entriId ? (
                  <TabsContent value="riwayat" className="pt-2">
                    <RiwayatRevisi entriId={muatan.entriId} jenis={muatan.jenis} revisiTerbitId={muatan.entri.revisiTerbitId} versi={muatUlang}
                      saatBerubah={() => setMuatUlang(n => n + 1)} pakaiSebagaiDraf={bisaSunting ? pakaiSebagaiDraf : undefined} />
                  </TabsContent>
                ) : null}
                {peran === 'admin' ? (
                  <TabsContent value="json" className="pt-2">
                    <div className="mb-2 flex items-baseline justify-between gap-2">
                      <p className="text-xs text-muted-foreground">Untuk admin: isi entri dalam bentuk JSON, untuk perbaikan yang tidak bisa lewat form.</p>
                      <TautanSalin teks={teksJson} />
                    </div>
                    <Bidang label="JSON">
                      <Textarea rows={20} className="font-mono text-xs" value={teksJson} readOnly={!bisaSunting} onChange={e => setTeksJson(e.target.value)} />
                    </Bidang>
                  </TabsContent>
                ) : null}
              </Tabs>
            ) : <div className="grid gap-3">{isiUtama}</div>}
          </CardContent>
        </Card>
        <Card className={pratinjau ? undefined : 'lg:sticky lg:top-4'}>
          <CardHeader><CardTitle className="text-base">Info</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            {bisaSunting && tab !== 'json' ? <Kelengkapan butir={kelengkapan()} /> : null}
            {tab === 'json'
              ? <p className="text-sm text-muted-foreground">Selama di tab Kode mentah, info entri diubah lewat kode.</p>
              : formKonten('samping')}
            {/* Jenis tanpa klaim fikih (modul, kitab, cheatsheet, ...) tak butuh dalil; tetap tampil bila sudah terlanjur berisi (ADM-032). */}
            {JENIS_FIKIH.includes(muatan.jenis) || refs.length > 0 ? <PemilihRefs nilai={refs} saatUbah={setRefs} bacaSaja={!bisaSunting} /> : null}
          </CardContent>
        </Card>
        </div>
        {/* sticky membuat stacking context; saat pratinjau layar penuh dilepas supaya pratinjau menutupi seluruh portal. */}
        {pratinjau ? (
          <div className="lg:sticky lg:top-4 lg:max-h-[calc(100svh-2rem)] lg:overflow-auto lg:has-[[aria-modal=true]]:static">
            <Pratinjauan jenis={muatan.jenis} slug={muatan.slug ?? 'pratinjau'} hitungIsi={isiSekarang} kunci={pratinjauKunci} saatTutup={() => setPratinjau(false)} />
          </div>
        ) : null}
      </div>
      {/* Lengket di dasar layar: materi panjang tak perlu digulir jauh untuk menyimpan (ADM-021). */}
      <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap gap-2 border-t bg-background/95 px-1 py-2 backdrop-blur">
        {ajuanSaya ? <Button disabled={sibuk || !kotor} onClick={() => void simpanDulu()}>Simpan perubahan ajuan</Button> : null}
        {bisaSunting && !ajuanSaya && terbitLangsung ? <Button disabled={!bolehKirim} onClick={() => mintaKonfirmasi('terbitkan')}>Terbitkan sekarang</Button> : null}
        {bisaSunting && !ajuanSaya && !terbitLangsung ? <Button disabled={!bolehKirim} onClick={() => mintaKonfirmasi('kirim')}>Kirim untuk review</Button> : null}
        {bisaSunting && !ajuanSaya ? <Button variant="link" disabled={sibuk || (!kotor && !!muatan.entriId)} onClick={() => void simpanDulu()}>Simpan draf</Button> : null}
        {kotor ? <Button variant="link" disabled={sibuk} onClick={batalkanPerubahan}>Batalkan perubahan</Button> : null}
        {keadaan.jenis === 'menungguReview' && keadaan.bolehTarik ? (
          <Button variant="link" disabled={sibuk} onClick={() => void tarik(keadaan.revisi.id)}>
            {keadaan.revisi.hapus ? 'Batalkan pengajuan' : 'Tarik kembali'}
          </Button>
        ) : null}
        {keadaan.jenis === 'sampah' && keadaan.bolehPulihkan ? <Button disabled={sibuk} onClick={() => void pulihkan()}>Pulihkan</Button> : null}
        <Button variant="ghost" aria-pressed={pratinjau} onClick={() => setPratinjau(!pratinjau)}>{pratinjau ? 'Tutup pratinjau' : 'Pratinjau'}</Button>
        {bisaSunting && muatan.entriId ? (
          <Button variant="ghost" aria-pressed={lihatPerubahan} onClick={() => setLihatPerubahan(!lihatPerubahan)}>
            {lihatPerubahan ? 'Sembunyikan perubahan' : 'Lihat perubahan'}
          </Button>
        ) : null}
        {cara?.ok ? (
          <Button variant="ghost" className="ml-auto text-destructive" disabled={sibuk} onClick={() => buang(cara.cara)}>
            {cara.cara === 'ajukan' ? 'Ajukan ke Sampah' : 'Pindahkan ke Sampah'}
          </Button>
        ) : null}
      </div>
      {lihatPerubahan && bisaSunting ? <PanelPerubahan perubahan={perubahanSekarang()} baru={!revisiTayang} /> : null}
      {keadaan.jenis === 'menungguReview' ? (
        <Card>
          <CardHeader><CardTitle className="text-base">Perubahan yang diajukan</CardTitle></CardHeader>
          <CardContent className="grid gap-3">
            {keadaan.revisi.hapus
              ? <p className="text-sm text-muted-foreground">Diajukan ke Sampah. Bila disetujui, entri hilang dari web dan bisa dipulihkan kapan saja.</p>
              : <PanelPerubahan perubahan={perubahanRevisi(keadaan.revisi)} baru={!revisiTayang} />}
            {muatan.jenis === 'soal_kuis' && !keadaan.revisi.hapus
              ? <p className="text-sm text-muted-foreground">Soal kuis diperiksa dua tahap lewat <a className="text-primary underline-offset-4 hover:underline" href={tulisRute({ layar: 'review' })}>Antrean review</a>.</p>
              : <AksiReview pembuatId={keadaan.revisi.dibuatOleh} status={keadaan.revisi.status}
                setujui={() => repo.editorial.setujui(keadaan.revisi.id)} kembalikan={catatan => repo.editorial.kembalikan(keadaan.revisi.id, catatan)}
                saatSelesai={() => setMuatUlang(n => n + 1)} />}
          </CardContent>
        </Card>
      ) : null}
      <Dialog open={konfirmasi !== null} onOpenChange={buka => { if (!buka) setKonfirmasi(null); }}>
        <DialogContent className="max-h-[85svh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{konfirmasi === 'terbitkan' ? 'Terbitkan sekarang?' : 'Kirim untuk review?'}</DialogTitle>
            <DialogDescription>
              {konfirmasi === 'terbitkan' ? 'Perubahan berikut langsung tampil di web.' : 'Reviewer akan memeriksa perubahan berikut sebelum tampil di web.'}
            </DialogDescription>
          </DialogHeader>
          {konfirmasi ? <PanelPerubahan perubahan={perubahanSekarang()} baru={!revisiTayang} /> : null}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setKonfirmasi(null)}>Batal</Button>
            <Button disabled={sibuk} onClick={jalankanKonfirmasi}>{konfirmasi === 'terbitkan' ? 'Ya, terbitkan' : 'Ya, kirim'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {bisaSunting && !ajuanSaya ? (
        <p className="text-xs text-muted-foreground">
          <span className="font-medium">Simpan draf</span>: belum tampil di web, bisa dilanjutkan nanti.{' '}
          {terbitLangsung
            ? <><span className="font-medium">Terbitkan sekarang</span>: langsung tampil di web.</>
            : <><span className="font-medium">Kirim untuk review</span>: reviewer memeriksa dulu sebelum tampil di web.</>}
        </p>
      ) : null}
    </div>
  );

  /** Isi versi lama → salinan kerja (dibuat atau diganti); versi tayang tidak berubah sampai diterbitkan lagi. */
  async function pakaiSebagaiDraf(revisi: RingkasanRevisi) {
    const menimpa = salinanKerjaId || kotor;
    if (!await tanya({
      judul: menimpa ? 'Ganti draf Anda dengan isi versi ini?' : 'Buat draf baru dari isi versi ini?',
      isi: menimpa ? 'Draf Anda yang belum dikirim akan diganti.' : 'Versi yang tayang di web tidak berubah sampai draf diterbitkan.',
      labelLanjut: menimpa ? 'Ganti draf' : 'Buat draf', bahaya: !!menimpa,
    })) return;
    void jalankan(async () => {
      const isi = bacaIsi(muatan!.jenis, revisi.isi);
      if (!isi.ok) throw new Error(`Isi versi ini tidak bisa dibaca: ${isi.galat}`);
      if (salinanKerjaId && ajuanSaya) await repo.editorial.perbaruiAjuan(salinanKerjaId, muatan!.jenis, isi.isi, revisi.refs);
      else if (salinanKerjaId) await repo.editorial.ubahDraf(salinanKerjaId, muatan!.jenis, isi.isi, revisi.refs);
      else await repo.editorial.buatDraf(muatan!.entriId!, muatan!.jenis, isi.isi, revisi.refs);
    });
  }

  /** Draf AI menggantikan pertanyaan, pilihan, dan pembahasan di form (belum disimpan); dalilnya ditambahkan ke rujukan. */
  async function terapkanDrafAi(draf: DrafKuisAi, bab: number) {
    if (String(bentuk!.nilai.pertanyaan ?? '').trim()
      && !await tanya({ judul: 'Ganti isi form dengan draf AI?', isi: 'Pertanyaan, pilihan, dan pembahasan di form akan diganti.', labelLanjut: 'Ganti', bahaya: true })) return;
    setBentuk({
      ...bentuk!,
      dasar: { ...bentuk!.dasar, dibantuAi: true },
      nilai: {
        ...bentuk!.nilai, bab: String(bab), pertanyaan: draf.pertanyaan, pembahasan: draf.pembahasan,
        pilihan: { daftar: draf.pilihan, benar: draf.indeksBenar, alasan: draf.alasanPilihan },
      },
    });
    setRefs([...new Set([...refs, ...draf.rujukan])]);
  }

  function mintaKonfirmasi(aksi: 'terbitkan' | 'kirim') {
    // Isi belum sah: tampilkan galat bidang sekarang, tidak perlu membuka dialog.
    const hasil = isiSekarang();
    if (!hasil.ok) { setGalat(hasil.galat); setTampilSemuaGalat(true); return; }
    setKonfirmasi(aksi);
  }

  function jalankanKonfirmasi() {
    const aksi = konfirmasi;
    setKonfirmasi(null);
    void (aksi === 'terbitkan' ? terbitkan() : kirim());
  }

  /** Isi form sekarang dibanding versi tayang; null = isian belum sah sehingga belum bisa dibandingkan. */
  function perubahanSekarang(): PerubahanBidang[] | null {
    const hasil = isiSekarang();
    if (!hasil.ok) return null;
    return daftarPerubahan(bidangTayang(), bidangBanding(muatan!.jenis, keJson(muatan!.jenis, hasil.isi), refs));
  }

  function perubahanRevisi(revisi: RingkasanRevisi) {
    return daftarPerubahan(bidangTayang(), bidangBanding(muatan!.jenis, revisi.isi, revisi.refs));
  }
  function bidangTayang() {
    return revisiTayang && bidangBanding(muatan!.jenis, revisiTayang.isi, revisiTayang.refs);
  }

  function formKonten(bagian: PotonganForm) {
    const bukaKunciIdentitas = peran === 'admin' ? async () => { if (await tanya({ judul: 'Buka kunci identitas?', isi: PESAN_BUKA_KUNCI, labelLanjut: 'Buka kunci', bahaya: true })) setBukaKunci(true); } : undefined;
    return (
      <KonteksKode.Provider value={peran === 'admin'}>
        <FormKonten jenis={muatan!.jenis} form={bentuk!} saatUbah={setBentuk} bacaSaja={!bisaSunting} galatBidang={galatBidang} opsi={opsi}
          bagian={bagian} identitasTerkunci={!!muatan!.entri.revisiTerbitId && !bukaKunci} saatBukaKunci={bukaKunciIdentitas}
          saatSelesaiIsi={jalur => setDisentuh(lama => (lama.has(jalur) ? lama : new Set(lama).add(jalur)))} />
      </KonteksKode.Provider>
    );
  }

  function kelengkapan() {
    const isi = validasi?.ok ? validasi.isi : validasi?.mentah;
    // Rujukan wajib bila periksaRefs menolak isi ini tanpa rujukan sama sekali.
    const rujukanWajib = periksaRefs(muatan!.jenis, isi, [], new Set()) !== null;
    return daftarKelengkapan(muatan!.jenis, bentuk!, semuaGalatBidang, rujukanWajib ? refs.length === 0 : null);
  }

  async function batalkanPerubahan() {
    if (!await tanya({ judul: 'Buang semua perubahan?', isi: 'Perubahan yang belum disimpan dibuang dan isi kembali ke versi tersimpan terakhir.', labelLanjut: 'Buang perubahan', bahaya: true })) return;
    setBentuk(bentukAwal);
    setRefs(refsAwal);
    setTeksJson(teksJsonAwal);
    setDisentuh(new Set());
    setTampilSemuaGalat(false);
    setGalat(null);
  }

  function teksPerubahan(): string {
    switch (keadaan!.jenis) {
      case 'sunting':
        if (kotor) return 'Ada perubahan yang belum disimpan';
        if (ajuanSaya) return `Ajuan${disimpanPada ? ` diperbarui pukul ${jam(disimpanPada)}` : ''} · menunggu review`;
        if (salinanKerjaId) return `Draf tersimpan${disimpanPada ? ` pukul ${jam(disimpanPada)}` : ''} · belum dikirim`;
        return muatan!.entriId ? 'Belum ada perubahan · langsung sunting di bawah' : 'Entri baru · belum disimpan';
      case 'menungguReview': {
        const { revisi } = keadaan!;
        return revisi.hapus
          ? `Pemindahan ke Sampah diajukan oleh ${namaDari(revisi.dibuatOleh)} · menunggu review`
          : `Perubahan dari ${namaDari(revisi.dibuatOleh)} menunggu review`;
      }
      case 'terkunci': return keadaan!.alasan;
      case 'sampah': return keadaan!.bolehPulihkan ? 'Pulihkan untuk menyunting lagi.' : keadaan!.alasan ?? '';
    }
  }
}

const IKON_BUTIR = { benar: CircleCheck, kosong: CircleDashed, salah: CircleAlert } as const;
const WARNA_BUTIR = { benar: 'text-emerald-700 dark:text-emerald-400', kosong: 'text-muted-foreground', salah: 'text-destructive' } as const;
const KETERANGAN_BUTIR = { benar: 'sudah benar', kosong: 'belum diisi', salah: 'belum benar' } as const;

function Kelengkapan({ butir }: { butir: ButirKelengkapan[] }) {
  const beres = butir.filter(b => b.status === 'benar').length;
  return (
    <section aria-label="Kelengkapan" className="grid gap-1.5">
      <p className="text-sm font-medium">Kelengkapan <span className="font-normal text-muted-foreground">{beres}/{butir.length}</span></p>
      <ul className="grid gap-1 text-sm">
        {butir.map(({ jalur, label, status }) => {
          const Ikon = IKON_BUTIR[status];
          return (
            <li key={jalur} className={`flex items-center gap-2 ${WARNA_BUTIR[status]}`}>
              <Ikon className="size-4 shrink-0" aria-hidden />
              <span>{label}{status === 'benar' ? <span className="sr-only">: {KETERANGAN_BUTIR.benar}</span> : null}</span>
              {status !== 'benar' ? <span className="ml-auto text-xs">{KETERANGAN_BUTIR[status]}</span> : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function PanelPerubahan({ perubahan, baru }: { perubahan: PerubahanBidang[] | null; baru: boolean }) {
  if (!perubahan) return <p className="text-sm text-muted-foreground">Lengkapi isian yang belum benar dulu untuk melihat perubahannya.</p>;
  return <Perbandingan perubahan={perubahan} keterangan={baru ? 'Belum pernah tayang: semua isi ditambahkan.' : 'Dibandingkan dengan versi yang tayang di web.'} />;
}

function Bidang({ label, children }: { label: string; children: ReactNode }) {
  // Label pembungkus: nama aksesibel input = label, tanpa perlu id.
  return <Label className="grid gap-1.5">{label}{children}</Label>;
}

// Menggabung form/JSON jadi isi sebelum diserahkan ke <Pratinjau>; kalau belum sah, galat itu sendiri ditampilkan
// menggantikan pratinjau.
function Pratinjauan({ jenis, slug, hitungIsi, kunci, saatTutup }: {
  jenis: JenisKonten; slug: string; hitungIsi: () => HasilForm<JenisKonten>; kunci: readonly unknown[]; saatTutup: () => void;
}) {
  // Di-memo lewat nilai form (bukan dipanggil ulang tiap render): EditorEntri re-render untuk alasan lain saat
  // pratinjau terbuka (refs, keadaan, dst.); tanpa memo, objek `isi` baru tiap kali membuat <Pratinjau> memasang ulang
  // snapshotnya (kehilangan state di dalam pratinjau, mis. pilihan kuis yang sudah dijawab).
  const hasil = useMemo(hitungIsi, kunci);
  if (!hasil.ok) return <Alert variant="destructive" role="alert"><AlertDescription>{hasil.galat}</AlertDescription></Alert>;
  return <Pratinjau jenis={jenis} slug={slug} isi={hasil.isi} saatTutup={saatTutup} />;
}

/** Entri baru: isian awal dari URL, dan kode soal langsung diisi kode berikutnya (K-12 → K-13) supaya penulis
 * tidak perlu mengarang. */
async function muatBaru(repo: ReturnType<typeof usePortal>['repo'], jenis: JenisKonten, awal: Kueri | undefined) {
  const bentuk = nilaiFormKosong(jenis);
  const bidang = bidangIdentitas(jenis);
  if (bidang?.identitas?.awalan) {
    const kodeAda = (await repo.konten.daftarEntri(jenis)).map(entri => (entri.revisiTerakhir?.isi as { kode?: unknown } | undefined)?.kode)
      .filter((kode): kode is string => typeof kode === 'string');
    bentuk.nilai[bidang.jalur] = kodeBerikutnya(bidang.identitas.awalan, kodeAda);
  }
  // Isian awal dari URL (mis. "Materi di modul ini" → ?modul=3), hanya untuk bidang teks yang memang ada di form.
  for (const [jalur, nilai] of Object.entries(awal ?? {})) if (typeof bentuk.nilai[jalur] === 'string') bentuk.nilai[jalur] = nilai;
  return { muatan: { jenis, slug: null, entriId: null, entri: ENTRI_BARU, basis: null } satisfies Muatan, bentuk };
}

function bentukDariRevisi(jenis: JenisKonten, revisi: RingkasanRevisi): NilaiForm {
  const hasil = bacaIsi(jenis, revisi.isi);
  if (!hasil.ok) throw new Error(`isi revisi tidak sah: ${hasil.galat}`);
  return keNilaiForm(jenis, hasil.isi);
}

const jam = (waktu: Date) => waktu.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

function bacaJson(jenis: JenisKonten, teks: string): HasilForm<JenisKonten> {
  let json: unknown;
  try {
    json = JSON.parse(teks);
  } catch (e) {
    return { ok: false, galat: `JSON tidak sah: ${pesanGalat(e)}`, galatBidang: {} };
  }
  const hasil = bacaIsi(jenis, json);
  return hasil.ok ? hasil : { ok: false, galat: hasil.galat, galatBidang: {} };
}

// Opsi dropdown dari konten yang ada: nomor modul (materi) dan kelompok FAQ. Istilah dari glosarium KB (statis).
// Entri di Sampah tidak ditawarkan.
async function muatOpsi(repo: ReturnType<typeof usePortal>['repo']): Promise<OpsiRuntime> {
  const [daftarModul, daftarFaq, daftarAhwal, daftarRefs, daftarMateri, daftarTanyaJawab] = await Promise.all([
    repo.konten.daftarEntri('modul'), repo.konten.daftarEntri('faq'), repo.konten.daftarEntri('ahwal'), repo.konten.daftarRefs(),
    repo.konten.daftarEntri('materi'), repo.konten.daftarEntri('tanya_jawab'),
  ]);
  const isiDari = <J extends JenisKonten>(jenis: J, isi: unknown): IsiKonten[J] | null => {
    const hasil = bacaIsi(jenis, isi);
    return hasil.ok ? hasil.isi : null;
  };
  const modul = daftarModul.filter(e => !e.dihapus && !e.dibuang).flatMap(e => {
    const isi = isiDari('modul', e.revisiTerakhir?.isi);
    return isi ? [{ nilai: String(isi.nomor), label: `${isi.nomor}. ${isi.judul}` }] : [];
  }).sort((a, b) => Number(a.nilai) - Number(b.nilai));
  const kelompok = new Set(daftarFaq.flatMap(e => {
    const isi = isiDari('faq', e.revisiTerakhir?.isi);
    return isi ? [isi.kelompok] : [];
  }));
  // Kode alasan = kode AlasanFardh engine yang sudah dipakai baris ahwal lain; hanya saran, boleh diketik.
  const alasan = new Set(daftarAhwal.flatMap(e => isiDari('ahwal', e.revisiTerakhir?.isi)?.baris.flatMap(b => b.cocok.kodeAlasan ?? []) ?? []));
  // Tujuan panduan fitur: judul tampil, alamat (slug/id) disimpan di belakang. Entri di Sampah tidak ditawarkan.
  const opsiEntri = <J extends 'materi' | 'faq' | 'tanya_jawab'>(daftar: typeof daftarMateri, jenis: J, label: (isi: IsiKonten[J]) => string) =>
    daftar.filter(e => !e.dihapus && !e.dibuang).flatMap(e => {
      const isi = isiDari(jenis, e.revisiTerakhir?.isi);
      return isi ? [{ nilai: e.slug, label: label(isi) }] : [];
    }).sort((a, b) => a.label.localeCompare(b.label));
  return {
    ...OPSI_STATIS,
    paramMateri: opsiEntri(daftarMateri, 'materi', isi => isi.judul),
    paramFaq: opsiEntri(daftarFaq, 'faq', isi => isi.pertanyaan),
    paramTanyaJawab: opsiEntri(daftarTanyaJawab, 'tanya_jawab', isi => isi.judul),
    modul,
    kelompokFaq: [...kelompok].sort().map(k => ({ nilai: k, label: k })),
    refs: opsiRujukan(daftarRefs).map(ref => ({ nilai: ref.kode, label: `Bab ${ref.bab} · ${ref.klaim}` })),
    kodeAlasan: [...alasan].sort().map(k => ({ nilai: k, label: k })),
  };
}

/** Tautan teks (aksi sekunder) untuk menyalin JSON entri ke papan klip. */
function TautanSalin({ teks }: { teks: string }) {
  const [tersalin, setTersalin] = useState(false);
  const [gagal, setGagal] = useState(false);
  const salin = async () => {
    try {
      await navigator.clipboard.writeText(teks);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2000);
    } catch {
      setGagal(true);
    }
  };
  return (
    <button type="button" className="shrink-0 text-xs text-primary underline-offset-4 hover:underline" onClick={() => void salin()}>
      {tersalin ? 'Tersalin' : gagal ? 'Tidak bisa menyalin; blok teksnya lalu salin manual' : 'Salin JSON'}
    </button>
  );
}
