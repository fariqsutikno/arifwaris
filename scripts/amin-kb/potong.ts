// Memecah satu berkas docs/kb/*.md menjadi potongan siap-isi untuk tabel kb_potongan (spec-amin bagian 6.1):
// satu potongan = satu sub-bab `##` atau `###` (teks sebelum `##` pertama memakai judul H1), tanpa bagian
// "Dasar dan Rujukan" (masuk lewat entri rujukan packages/content). Tabel panjang dipecah per kelompok baris.
// Tiap potongan membawa `madzhab`: 'SYF' = dasar, dikirim ke semua kartu; 'HNB' | 'HNF' | 'MLK' = overlay sekunder,
// dikirim hanya untuk kartu madzhab itu. Tabel lintas-madzhab dipecah per madzhab (baris atau kolom) supaya tarjih
// Hanbali tidak ikut terkirim ke kartu [SYF] (CLAUDE.md).
// Murni: menerima teks, mengembalikan potongan; membaca berkas dan menulis keluaran ada di main.ts.

export type MadzhabKb = 'SYF' | 'HNB' | 'HNF' | 'MLK';
export interface PotonganKb { id: string; bab: string; judul: string; isi: string; refs: string[]; madzhab: MadzhabKb }

const POLA_KODE = /R\d{2}-\d+/g;
const POLA_JUDUL = /^(#{1,3})\s+(.+?)\s*$/;
const BAGIAN_DIBUANG = /^Dasar dan Rujukan/i;
const POLA_TAG = /\[(SYF|HNB|HNF|MLK)\]/g;
const OVERLAY: readonly MadzhabKb[] = ['HNB', 'HNF', 'MLK'];
const SEMUA_MADZHAB: readonly MadzhabKb[] = ['SYF', ...OVERLAY];
export const KARAKTER_TABEL_MAKS = 2000;  // tabel lebih panjang dipecah per kelompok baris sebesar ini

// Bab hukum (00–19). PROJECT_SYSTEM_INSTRUCTION.md dan SYSTEM_PROMPT.md bukan bab; 17 = daftar rujukan (lewat entri rujukan).
export const pilihBerkasKb = (nama: readonly string[]): string[] =>
  nama.filter(n => /^\d{2}[a-z]?_.*\.md$/.test(n) && !n.startsWith('17_')).sort();

export function potongKb(namaBerkas: string, markdown: string): PotonganKb[] {
  const bab = /^(\d{2}[a-z]?)_/.exec(namaBerkas)?.[1];
  if (!bab) throw new Error(`Nama berkas KB tidak berawalan nomor bab: ${namaBerkas}`);

  const hasil: PotonganKb[] = [];
  const pakaiId = new Set<string>();
  let judulInduk = '';
  let judul = '';
  let judulMentah = '';   // dengan kode [Rxx-y]: sumber refs sebelum judul dibersihkan
  let baris: string[] = [];
  let dibuang = false;
  let dalamPagar = false;

  const tutup = () => {
    const isi = baris.join('\n').trim();
    baris = [];
    if (!judul || dibuang || !isi) return;
    for (const bagian of pecahPerMadzhab(judul, judulMentah, isi, bab).flatMap(pisahKhilafInline)) {
      const id = buatIdUnik(`${bab}/${slug(bagian.judul)}${bagian.akhiran}`, pakaiId);
      hasil.push({ id, bab, judul: bagian.judul, isi: bagian.isi, refs: [...new Set(`${bagian.judulMentah}\n${bagian.isi}`.match(POLA_KODE) ?? [])], madzhab: bagian.madzhab });
    }
  };

  for (const garis of markdown.split('\n')) {
    if (/^\s*(```|~~~)/.test(garis)) dalamPagar = !dalamPagar;
    const cocok = dalamPagar ? null : POLA_JUDUL.exec(garis);
    if (!cocok) { baris.push(garis); continue; }
    tutup();
    const [, pagar, teks] = cocok as unknown as [string, string, string];
    const bersih = teks.replace(/\s*\[R\d{2}-\d+\]/g, '').trim();
    judulMentah = teks;
    if (pagar === '#') { judulInduk = bersih; judul = bersih; dibuang = false; }
    else if (pagar === '##') { judulInduk = bersih; judul = bersih; dibuang = BAGIAN_DIBUANG.test(bersih); }
    else judul = `${judulInduk} › ${bersih}`;
  }
  tutup();
  return hasil;
}

// ─── Pemecahan per madzhab dan per ukuran ────────────────────────────────────

interface Bagian { judul: string; judulMentah: string; isi: string; madzhab: MadzhabKb; akhiran: string }

function pecahPerMadzhab(judul: string, judulMentah: string, isi: string, bab: string): Bagian[] {
  const garis = isi.split('\n');
  const tabel = cariTabel(garis);
  const kolomMadzhab = tabel ? tabel.header.map(sel => /^\[(SYF|HNB|HNF|MLK)\]$/.exec(sel)?.[1] as MadzhabKb | undefined) : [];
  const kolomAsal = tabel?.header.findIndex(sel => sel === 'Madzhab') ?? -1;

  let kelompok: { madzhab: MadzhabKb; baris: string[] }[] | null = null;
  if (tabel && kolomMadzhab.filter(Boolean).length >= 2) kelompok = proyeksiKolom(garis, tabel, kolomMadzhab);
  else if (tabel && kolomAsal >= 0) kelompok = pisahBaris(garis, tabel, kolomAsal);

  const dasar = kelompok ?? [{ madzhab: madzhabDariJudul(judul, isi, bab), baris: garis }];
  return dasar.flatMap(({ madzhab, baris }) => {
    const akhiran = kelompok ? `-${madzhab.toLowerCase()}` : '';
    return pecahTabelPanjang(baris).map((teks, urut, semua) => ({
      judul: semua.length > 1 ? `${judul} (bagian ${urut + 1})` : judul, judulMentah, isi: teks, madzhab,
      akhiran,
    }));
  }).filter(b => b.isi.trim());
}

// ─── Khilaf inline di dalam potongan dasar ───────────────────────────────────

// Butir (bullet, paragraf, baris tabel) yang HANYA menyebut madzhab non-SYF dipindah ke potongan overlay madzhab itu,
// supaya posisi [HNB]/[HNF]/[MLK] tidak sampai ke kartu [SYF]. Butir campuran (menyebut [SYF]/Syafi'i/default/jumhur)
// tetap di dasar: di situ tiap posisi sudah disebut dengan nama madzhabnya, dan logika.ts menandai potongannya (memuatPendapatLain).
const NAMA_OVERLAY: readonly [MadzhabKb, RegExp][] = [
  ['HNB', /\[HNB\]|Hanbali|Hanabilah|Hambali/i],
  ['HNF', /\[HNF\]|Hanafi/i],
  ['MLK', /\[MLK\]|Maliki|Malikiyyah/i],
];
const TANDA_DASAR = /\[SYF\]|Syafi['’]?i|\bdefault\b|jumhur/i;
const adalahBarisPemisah = (garis: string) => /^\s*\|?[\s:|-]+\|?\s*$/.test(garis) && garis.includes('-');

interface Butir { baris: string[]; kepalaTabel?: string[] }

function bagiJadiButir(garis: string[]): Butir[] {
  const butir: Butir[] = [];
  let kepalaTabel: string[] | undefined;
  for (const [urut, g] of garis.entries()) {
    if (adalahBarisTabel(g)) {
      if (!adalahBarisTabel(garis[urut - 1] ?? '')) kepalaTabel = [g];
      else if (kepalaTabel?.length === 1) kepalaTabel.push(g);
      else butir.push({ baris: [g], kepalaTabel: kepalaTabel! });
      continue;
    }
    kepalaTabel = undefined;
    const isiGaris = g.replace(/^\s*>\s?/, '');
    const awalButir = /^\s*([-*]|\d+\.)\s/.test(isiGaris);
    const sambungan = g.trim() !== '' && garis[urut - 1]?.trim() !== '' && !awalButir && butir.length > 0 && !butir.at(-1)!.kepalaTabel;
    if (sambungan) butir.at(-1)!.baris.push(g);
    else butir.push({ baris: [g] });
  }
  return butir;
}

function pisahKhilafInline(bagian: Bagian): Bagian[] {
  if (bagian.madzhab !== 'SYF') return [bagian];
  const dasar: string[] = [];
  const overlay = new Map<MadzhabKb, { kepala: Set<string>; baris: string[] }>();
  for (const butir of bagiJadiButir(bagian.isi.split('\n'))) {
    const teks = butir.baris.join('\n');
    const disebut = NAMA_OVERLAY.filter(([, pola]) => pola.test(teks)).map(([madzhab]) => madzhab);
    if (disebut.length === 0 || TANDA_DASAR.test(teks)) { dasar.push(...(butir.kepalaTabel && !dasar.includes(butir.kepalaTabel[0]!) ? butir.kepalaTabel : []), ...butir.baris); continue; }
    for (const madzhab of disebut) {
      const tujuan = overlay.get(madzhab) ?? { kepala: new Set<string>(), baris: [] };
      overlay.set(madzhab, tujuan);
      if (butir.kepalaTabel && !tujuan.kepala.has(butir.kepalaTabel[0]!)) { butir.kepalaTabel.forEach(k => tujuan.baris.push(k)); tujuan.kepala.add(butir.kepalaTabel[0]!); }
      tujuan.baris.push(...butir.baris);
    }
  }
  return [
    { ...bagian, isi: dasar.join('\n').replace(/\n{3,}/g, '\n\n').trim() },
    ...[...overlay].map(([madzhab, { baris }]) => ({ ...bagian, madzhab, akhiran: `${bagian.akhiran}-${madzhab.toLowerCase()}`, isi: baris.join('\n').trim() })),
  ].filter(b => b.isi && !adalahHanyaKerangka(b.isi));
}

// Sisa tanpa kata apa pun (hanya pemisah tabel, kepala tabel tanpa baris, tanda kutip kosong).
const adalahHanyaKerangka = (isi: string) => isi.split('\n').every(g => g.trim() === '' || adalahBarisPemisah(g) || /^\s*>\s*$/.test(g));

function madzhabDariJudul(judul: string, isi: string, bab: string): MadzhabKb {
  const tagJudul = [...judul.matchAll(POLA_TAG)].map(c => c[1] as MadzhabKb);
  // Judul bertanda [SYF] (juga bila berdampingan dengan [HNB], mis. 13a.7) = dasar.
  if (tagJudul.includes('SYF')) return 'SYF';
  if (tagJudul.length > 0) return tagJudul[0]!;
  // Tanpa tanda di judul: bab 18 yang tak bisa dipecah hanya memuat tanda overlay (mis. 18.3) → overlay pertama yang disebut.
  const tagIsi = [...isi.matchAll(POLA_TAG)].map(c => c[1] as MadzhabKb);
  return bab === '18' && tagIsi.length > 0 && !tagIsi.includes('SYF') ? tagIsi[0]! : 'SYF';
}

interface Tabel { mulai: number; selesai: number; header: string[] }
const selBaris = (garis: string) => garis.trim().replace(/^\||\|$/g, '').split('|').map(s => s.trim());
const adalahBarisTabel = (garis: string) => garis.trim().startsWith('|');

function cariTabel(garis: string[]): Tabel | null {
  const mulai = garis.findIndex(adalahBarisTabel);
  if (mulai < 0) return null;
  let selesai = mulai;
  while (selesai + 1 < garis.length && adalahBarisTabel(garis[selesai + 1]!)) selesai++;
  return { mulai, selesai, header: selBaris(garis[mulai]!) };
}

// Tabel 18.2/18.4: satu kolom per madzhab → satu potongan per madzhab berisi kolom itu saja (+ kolom bukan-madzhab).
// Teks di luar tabel ikut kelompok pertama saja supaya tidak berulang.
function proyeksiKolom(garis: string[], tabel: Tabel, kolomMadzhab: (MadzhabKb | undefined)[]) {
  const sebelum = garis.slice(0, tabel.mulai);
  const sesudah = garis.slice(tabel.selesai + 1);
  return SEMUA_MADZHAB.filter(m => kolomMadzhab.includes(m)).map((madzhab, urut) => {
    const simpan = kolomMadzhab.map(k => k === undefined || k === madzhab);
    const baris = garis.slice(tabel.mulai, tabel.selesai + 1).map(g => `| ${selBaris(g).filter((_, i) => simpan[i]).join(' | ')} |`);
    return { madzhab, baris: urut === 0 ? [...sebelum, ...baris, ...sesudah] : baris };
  });
}

// Tabel Nukilan/18.3: kolom "Madzhab" menyebut madzhab per baris; baris tanpa tanda ikut semua kelompok.
function pisahBaris(garis: string[], tabel: Tabel, kolomAsal: number) {
  const tagBaris = (g: string) => /\[(SYF|HNB|HNF|MLK)\]/.exec(selBaris(g)[kolomAsal] ?? '')?.[1] as MadzhabKb | undefined;
  const dataBaris = garis.slice(tabel.mulai + 2, tabel.selesai + 1);
  const dipakai = SEMUA_MADZHAB.filter(m => dataBaris.some(g => tagBaris(g) === m));
  if (dipakai.length === 0) return null;
  return dipakai.map(madzhab => ({
    madzhab,
    baris: garis.filter((g, i) => i < tabel.mulai + 2 || i > tabel.selesai || tagBaris(g) === madzhab || tagBaris(g) === undefined),
  }));
}

// Tabel di atas KARAKTER_TABEL_MAKS dipecah per kelompok baris (header diulang); teks di luar tabel tetap di bagian pertama.
function pecahTabelPanjang(garis: string[]): string[] {
  const teks = garis.join('\n').trim();
  const tabel = cariTabel(garis);
  if (!tabel || teks.length <= KARAKTER_TABEL_MAKS) return [teks];
  const header = garis.slice(tabel.mulai, tabel.mulai + 2);
  const kelompok: string[][] = [[]];
  let panjang = 0;
  for (const g of garis.slice(tabel.mulai + 2, tabel.selesai + 1)) {
    if (panjang > 0 && panjang + g.length > KARAKTER_TABEL_MAKS) { kelompok.push([]); panjang = 0; }
    kelompok.at(-1)!.push(g);
    panjang += g.length + 1;
  }
  const sebelum = garis.slice(0, tabel.mulai);
  const sesudah = garis.slice(tabel.selesai + 1);
  return kelompok.map((baris, urut) =>
    [...(urut === 0 ? sebelum : []), ...header, ...baris, ...(urut === kelompok.length - 1 ? sesudah : [])].join('\n').trim());
}

const slug = (teks: string) => teks.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function buatIdUnik(dasar: string, dipakai: Set<string>): string {
  let id = dasar;
  for (let urut = 2; dipakai.has(id); urut++) id = `${dasar}-${urut}`;
  dipakai.add(id);
  return id;
}
