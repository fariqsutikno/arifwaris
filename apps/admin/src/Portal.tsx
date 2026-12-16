// Gerbang sesi & peran portal admin: memuat sesi lalu peran dari repo.akun, dan hanya merender navigasi + rute
// setelah keduanya siap. Tanpa sesi → tombol masuk Google; sesi tanpa peran → pesan "belum punya akses" + keluar;
// galat saat memuat → pesan galat (bukan layar kosong). Rute dibaca dari location.hash (bacaRute/tulisRute).
// Sebelum layar tampil, konten & teks terbit terbaru diunduh ke snapshot web yang terpasang (sinkronkan, sama dengan web),
// supaya Pratinjau & Sunting di layar tidak memakai snapshot lama bawaan build.
import { NAMA_APLIKASI } from '@waris/web/terjemah';
import { useEffect, useState, type ReactNode } from 'react';
import type { JenisKonten, Peran } from '@waris/content';
import type { Sesi } from '@waris/data';
import { sinkronkan } from '@waris/data/snapshot';
import { pasangSnapshot, snapshotTerpasang } from '@waris/web/sumber';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Kerangka } from './Kerangka';
import { KonteksRepo, usePortal, type RepoPortal } from './repo';
import { bacaRute, tulisRute, type Rute } from './rute';
import { LayarMenu } from './layar/DaftarKonten';
import { EditorEntri } from './layar/EditorEntri';
import { Beranda } from './layar/Beranda';
import { AntreanReview } from './layar/AntreanReview';
import { AjuanSaya } from './layar/AjuanSaya';
import { KelolaPeran } from './layar/KelolaPeran';
import { AturanPengecoh } from './layar/AturanPengecoh';
import { PengaturanFitur } from './layar/PengaturanFitur';
import { bolehTinggalkan, penjagaAktifSekarang } from './penjaga';
import { pesanGalat } from './pesanGalat';

// OAuth membuang hash; tautan dalam (#/review, #/entri/…) disimpan sebelum redirect dan dipulihkan setelah masuk (ADM-009).
const KUNCI_TUJUAN = 'portal:tujuan';
function simpanTujuan() {
  try { if (location.hash.length > 1) sessionStorage.setItem(KUNCI_TUJUAN, location.hash); } catch { /* penyimpanan diblokir: jatuh ke Beranda */ }
}
function pulihkanTujuan() {
  try {
    const tujuan = sessionStorage.getItem(KUNCI_TUJUAN);
    sessionStorage.removeItem(KUNCI_TUJUAN);
    if (tujuan?.startsWith('#/') && location.hash.length <= 1) history.replaceState(null, '', tujuan);
  } catch { /* abaikan */ }
}

type Tahap =
  | { tahap: 'memuat' }
  | { tahap: 'galat'; pesan: string }
  | { tahap: 'tamu' }
  | { tahap: 'tanpaPeran'; sesi: Sesi }
  | { tahap: 'siap'; sesi: Sesi; peran: Peran };

export function Portal({ repo }: { repo: RepoPortal }) {
  const [status, setStatus] = useState<Tahap>({ tahap: 'memuat' });

  useEffect(() => {
    let dibatalkan = false;
    (async () => {
      try {
        const sesi = await repo.akun.sesi();
        if (!sesi) { if (!dibatalkan) setStatus({ tahap: 'tamu' }); return; }
        const peran = await repo.akun.peranSaya();
        // Gagal sinkron tidak menghalangi portal (sinkronkan mencatat & mengembalikan null): layar memakai snapshot bawaan.
        const terbaru = peran ? await sinkronkan(repo, snapshotTerpasang()) : null;
        if (dibatalkan) return;
        if (terbaru) pasangSnapshot(terbaru);
        pulihkanTujuan();
        setStatus(peran ? { tahap: 'siap', sesi, peran } : { tahap: 'tanpaPeran', sesi });
      } catch (e) {
        if (!dibatalkan) setStatus({ tahap: 'galat', pesan: pesanGalat(e) });
      }
    })();
    return () => { dibatalkan = true; };
  }, [repo]);

  if (status.tahap === 'memuat') {
    return <LayarGerbang><p role="status" className="text-sm text-muted-foreground">Menyiapkan konten terbaru…</p></LayarGerbang>;
  }
  if (status.tahap === 'galat') {
    return <LayarGerbang><Alert variant="destructive" role="alert"><AlertDescription>{status.pesan}</AlertDescription></Alert></LayarGerbang>;
  }
  if (status.tahap === 'tamu') {
    return (
      <LayarGerbang>
        <Button className="w-full" onClick={() => { simpanTujuan(); void repo.akun.masukGoogle(location.origin + location.pathname); }}><IkonGoogle />Masuk dengan Google</Button>
      </LayarGerbang>
    );
  }
  if (status.tahap === 'tanpaPeran') {
    return (
      <LayarGerbang>
        <p className="text-sm">Belum punya akses. Kamu masuk sebagai <b>{status.sesi.email}</b>. Bila ini bukan akun yang dimaksud, pakai akun lain; bila benar, minta admin memberi peran untuk email ini.</p>
        <Button variant="outline" className="w-full" onClick={() => void repo.akun.keluar().then(() => setStatus({ tahap: 'tamu' }))}>Keluar dan pakai akun lain</Button>
      </LayarGerbang>
    );
  }
  return (
    <KonteksRepo.Provider value={{ repo, sesi: status.sesi, peran: status.peran }}>
      <LayarRute onKeluar={() => void repo.akun.keluar().then(() => setStatus({ tahap: 'tamu' }))} />
    </KonteksRepo.Provider>
  );
}

function LayarGerbang({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh place-items-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader><CardTitle><h1>{NAMA_APLIKASI}</h1></CardTitle><CardDescription>Portal Konten untuk penulis, reviewer, dan admin</CardDescription></CardHeader>
        <CardContent className="space-y-3">{children}</CardContent>
      </Card>
    </div>
  );
}

function LayarRute({ onKeluar }: { onKeluar: () => void }) {
  const [rute, setRute] = useState(() => bacaRute(location.hash));
  const [jenisEntri, setJenisEntri] = useState<JenisKonten | null>(null);
  useEffect(() => {
    // Pindah rute saat ada perubahan belum disimpan: tanya dulu; batal → hash dikembalikan tanpa memicu
    // hashchange lagi (replaceState), rute tetap.
    const nyalakan = async (event: HashChangeEvent) => {
      if (penjagaAktifSekarang()) {
        const tujuan = new URL(event.newURL).hash;
        history.replaceState(null, '', new URL(event.oldURL).hash);
        if (!await bolehTinggalkan()) return;
        history.replaceState(null, '', tujuan);
      }
      setRute(bacaRute(location.hash));
    };
    window.addEventListener('hashchange', nyalakan);
    return () => window.removeEventListener('hashchange', nyalakan);
  }, []);
  return (
    <Kerangka rute={rute} jenisEntri={rute.layar === 'entri' ? jenisEntri : null} onKeluar={onKeluar}>
      <IsiRute rute={rute} saatJenisEntri={setJenisEntri} />
    </Kerangka>
  );
}

function IsiRute({ rute, saatJenisEntri }: { rute: Rute; saatJenisEntri: (jenis: JenisKonten) => void }) {
  const { peran } = usePortal();
  if (rute.layar === 'menu') return <LayarMenu key={`${rute.menu}-${rute.tab}-${JSON.stringify(rute.kueri ?? {})}`} menu={rute.menu} tab={rute.tab} kueri={rute.kueri} />;
  if (rute.layar === 'entri') return <EditorEntri key={rute.entriId} entriId={rute.entriId} saatJenisDiketahui={saatJenisEntri} />;
  if (rute.layar === 'entriBaru') return <EditorEntri key={`baru-${rute.jenis}-${JSON.stringify(rute.kueri ?? {})}`} jenis={rute.jenis} awal={rute.kueri} />;
  if (rute.layar === 'review') return <AntreanReview />;
  if (rute.layar === 'ajuan') return <AjuanSaya />;
  if (rute.layar === 'peran') return peran === 'admin' ? <KelolaPeran /> : <PesanLayar judul="Khusus admin" isi="Layar ini hanya bisa dibuka admin." />;
  if (rute.layar === 'aturan') return <AturanPengecoh />;
  if (rute.layar === 'pengaturan') return peran === 'admin' ? <PengaturanFitur /> : <PesanLayar judul="Khusus admin" isi="Layar ini hanya bisa dibuka admin." />;
  if (rute.layar === 'tidakAda') return <PesanLayar judul="Halaman tidak ditemukan" isi="Alamat ini tidak dikenal. Mungkin tautannya keliru atau sudah berubah." />;
  return <Beranda />;
}

/** Pesan satu layar dengan jalan pulang ke Beranda (rute tak dikenal, layar khusus admin). */
function PesanLayar({ judul, isi }: { judul: string; isi: string }) {
  return (
    <div className="grid max-w-md gap-2" role="status">
      <h2 className="text-lg font-semibold">{judul}</h2>
      <p className="text-sm text-muted-foreground">{isi}</p>
      <a className="text-sm text-primary underline-offset-4 hover:underline" href={tulisRute({ layar: 'beranda' })}>Kembali ke Beranda</a>
    </div>
  );
}

// Logo Google resmi (lucide tidak menyediakan ikon merek).
function IkonGoogle() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.5 5.5 0 0 1-2.39 3.62v3h3.87c2.27-2.09 3.57-5.17 3.57-8.81z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.09A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56V6.63H1.27a12 12 0 0 0 0 10.74l4-3.09z" />
      <path fill="#EA4335" d="M12 4.77c1.76 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.63l4 3.09C6.22 6.88 8.87 4.77 12 4.77z" />
    </svg>
  );
}
