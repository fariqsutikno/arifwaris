// Layar Pengaturan (khusus admin): satu saklar, "AMIN" (teman belajar AI) hidup/mati untuk semua pengguna. Nilainya tersimpan di
// database, jadi berlaku tanpa deploy; pengguna melihat perubahannya saat memuat ulang halaman. Menghidupkan butuh konfirmasi ringan,
// mematikan langsung (itu jalan keluar cepat bila ada masalah).
import { useEffect, useState } from 'react';
import { pesanGalat } from '../pesanGalat';
import { usePortal } from '../repo';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function PengaturanFitur() {
  const { repo } = usePortal();
  const [hidup, setHidup] = useState<boolean | null>(null);
  const [bertanya, setBertanya] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  useEffect(() => {
    let dibatalkan = false;
    repo.amin.aminAktif().then(nilai => { if (!dibatalkan) setHidup(nilai); }).catch(e => { if (!dibatalkan) setGalat(pesanGalat(e)); });
    return () => { dibatalkan = true; };
  }, [repo]);

  async function atur(aktif: boolean) {
    setGalat(null);
    setBertanya(false);
    try {
      await repo.amin.aturAminAktif(aktif);
      setHidup(aktif);
    } catch (e) {
      setGalat(pesanGalat(e));
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Pengaturan</h1>
      {galat ? <Alert variant="destructive" role="alert"><AlertDescription>{galat}</AlertDescription></Alert> : null}
      <Card>
        <CardHeader>
          <CardTitle>AMIN (teman belajar AI)</CardTitle>
          <CardDescription>
            {hidup === null ? 'Memeriksa…' : hidup ? 'Sedang hidup: pengguna melihat AMIN.' : 'Sedang mati: pengguna tidak melihat AMIN dan tidak ada koin yang terpakai.'}
            {' '}Perubahan terlihat oleh pengguna saat mereka memuat ulang halaman.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {hidup === null ? null : hidup ? (
            <Button variant="outline" onClick={() => void atur(false)}>Matikan AMIN</Button>
          ) : bertanya ? (
            <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Konfirmasi">
              <span>Hidupkan AMIN untuk semua pengguna? Setiap pertanyaan memakai koin dan biaya penyedia AI.</span>
              <Button onClick={() => void atur(true)}>Ya, hidupkan</Button>
              <Button variant="outline" onClick={() => setBertanya(false)}>Batal</Button>
            </div>
          ) : (
            <Button onClick={() => setBertanya(true)}>Hidupkan AMIN</Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
