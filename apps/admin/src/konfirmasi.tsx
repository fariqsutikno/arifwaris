// Dialog konfirmasi portal (pengganti window.confirm/prompt, ADM-016). Aturan sama dengan DialogKonfirmasi web (T161):
// lanjut = pil primer, Batal = tombol sekunder dengan fokus awal, bahaya = merah, Esc dan klik latar = Batal.
// `tanya` memasang dialognya sendiri ke body dan mengembalikan janji, jadi layar mana pun cukup `await tanya(...)`
// tanpa penyedia konteks. Hasil: null = dibatalkan; selain itu { alasan } ('' bila kolom alasan tidak diminta/kosong).
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

export interface OpsiTanya {
  judul: string;
  isi?: string;
  labelLanjut: string;
  bahaya?: boolean;
  /** Kolom alasan/catatan: 'opsional' boleh kosong, 'wajib' menolak kosong dengan pesan di tempat. */
  alasan?: { label: string; wajib?: boolean };
}
export type JawabanTanya = { alasan: string } | null;

const terbuka = new Set<() => void>();

/** Untuk tes: bersihkan dialog yang masih terbuka supaya tidak bocor ke tes berikutnya (aria-hidden Radix menutup halaman). */
export function bersihkanTanya() { [...terbuka].forEach(tutup => tutup()); }

export function tanya(opsi: OpsiTanya): Promise<JawabanTanya> {
  return new Promise(selesai => {
    const wadah = document.createElement('div');
    document.body.appendChild(wadah);
    const akar = createRoot(wadah);
    const tutup = (jawaban: JawabanTanya) => {
      selesai(jawaban);
      terbuka.delete(paksaTutup);
      // Ditunda: unmount di tengah event handler Radix memicu peringatan render ulang.
      setTimeout(() => { akar.unmount(); wadah.remove(); }, 0);
    };
    const paksaTutup = () => { tutup(null); akar.unmount(); wadah.remove(); };
    terbuka.add(paksaTutup);
    akar.render(<IsiTanya opsi={opsi} saatSelesai={tutup} />);
  });
}

function IsiTanya({ opsi, saatSelesai }: { opsi: OpsiTanya; saatSelesai: (jawaban: JawabanTanya) => void }) {
  const [buka, setBuka] = useState(true);
  const [alasan, setAlasan] = useState('');
  const [kurang, setKurang] = useState(false);
  const tombolBatal = useRef<HTMLButtonElement>(null);
  const akhiri = (jawaban: JawabanTanya) => { setBuka(false); saatSelesai(jawaban); };

  function lanjut() {
    if (opsi.alasan?.wajib && !alasan.trim()) { setKurang(true); return; }
    akhiri({ alasan: alasan.trim() });
  }

  return (
    <Dialog open={buka} onOpenChange={dibuka => { if (!dibuka) akhiri(null); }}>
      <DialogContent className="max-w-md" onOpenAutoFocus={event => { event.preventDefault(); tombolBatal.current?.focus(); }}>
        <DialogHeader>
          <DialogTitle>{opsi.judul}</DialogTitle>
          {opsi.isi && <DialogDescription>{opsi.isi}</DialogDescription>}
        </DialogHeader>
        {opsi.alasan && (
          <label className="grid gap-1.5 text-sm">
            <span>{opsi.alasan.label}{opsi.alasan.wajib ? '' : ' (boleh kosong)'}</span>
            <Textarea value={alasan} rows={3} aria-invalid={kurang || undefined}
              onChange={event => { setAlasan(event.target.value); setKurang(false); }} />
            {kurang && <span role="alert" className="text-destructive">{opsi.alasan.label} wajib diisi.</span>}
          </label>
        )}
        <DialogFooter>
          <Button ref={tombolBatal} type="button" variant="secondary" className="rounded-full" onClick={() => akhiri(null)}>Batal</Button>
          <Button type="button" className={opsi.bahaya ? 'rounded-full bg-destructive text-white hover:bg-destructive/90' : 'rounded-full'} onClick={lanjut}>{opsi.labelLanjut}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
