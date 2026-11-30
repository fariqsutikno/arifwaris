// Memecah satu berkas docs/kb/*.md menjadi potongan siap-isi untuk tabel kb_potongan (spec-amin bagian 6.1):
// satu potongan = satu sub-bab `##` atau `###`, tanpa bagian "Dasar dan Rujukan" (masuk lewat entri rujukan packages/content).
// Murni: menerima teks, mengembalikan potongan; membaca berkas dan menulis keluaran ada di main.ts.

export interface PotonganKb { id: string; bab: string; judul: string; isi: string; refs: string[] }

const POLA_KODE = /R\d{2}-\d+/g;
const POLA_JUDUL = /^(#{2,3})\s+(.+?)\s*$/;
const BAGIAN_DIBUANG = /^Dasar dan Rujukan/i;

export function potongKb(namaBerkas: string, markdown: string): PotonganKb[] {
  const bab = /^(\d{2}[a-z]?)_/.exec(namaBerkas)?.[1];
  if (!bab) throw new Error(`Nama berkas KB tidak berawalan nomor bab: ${namaBerkas}`);

  const potongan: PotonganKb[] = [];
  const pakaiId = new Set<string>();
  let judulInduk = '';
  let judul = '';
  let kodeJudul = '';  // kode di judul sebelum dibersihkan: judul induk ikut mewariskan kodenya
  let baris: string[] = [];
  let dibuang = false;
  let dalamPagar = false;

  const tutup = () => {
    const isi = baris.join('\n').trim();
    if (judul && !dibuang && isi) {
      const id = buatIdUnik(`${bab}/${slug(judul)}`, pakaiId);
      potongan.push({ id, bab, judul, isi, refs: [...new Set(`${kodeJudul}\n${isi}`.match(POLA_KODE) ?? [])] });
    }
    baris = [];
  };

  for (const garis of markdown.split('\n')) {
    if (/^\s*(```|~~~)/.test(garis)) dalamPagar = !dalamPagar;
    const cocok = dalamPagar ? null : POLA_JUDUL.exec(garis);
    if (!cocok) { baris.push(garis); continue; }
    tutup();
    const [, pagar, teks] = cocok as unknown as [string, string, string];
    const bersih = teks.replace(/\s*\[R\d{2}-\d+\]/g, '').trim();
    kodeJudul = teks;
    if (pagar === '##') { judulInduk = bersih; judul = bersih; dibuang = BAGIAN_DIBUANG.test(bersih); }
    else judul = `${judulInduk} › ${bersih}`;
  }
  tutup();
  return potongan;
}

const slug = (teks: string) => teks.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function buatIdUnik(dasar: string, dipakai: Set<string>): string {
  let id = dasar;
  for (let urut = 2; dipakai.has(id); urut++) id = `${dasar}-${urut}`;
  dipakai.add(id);
  return id;
}
