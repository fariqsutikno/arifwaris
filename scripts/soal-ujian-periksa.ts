// Memeriksa berkas soal ujian (.ujian/modul-*.md, spec 2026-12-31 soal-ujian-rahasia) dan menyusun SQL upsert soal_ujian.
// Tiap blok ```soal didahului `<!-- pelajaran: <slug> -->`. Murni: isi berkas masuk, galat atau SQL keluar.
import { bacaBlokBerbaris, type Blok } from '../packages/content/src/materi';
import { bacaIsi } from '../packages/content/src/skema';
import { kodePilihan } from '../packages/content/src/soal';

const KOMPOSISI_MODUL = { dasar: 2, menengah: 3, sulit: 1 } as const;
const SOAL_PER_MODUL = Object.values(KOMPOSISI_MODUL).reduce((jumlah, n) => jumlah + n, 0);
const PILIHAN_PER_SOAL = 4;
// Lebih dari setengah soal satu modul = pola yang bisa ditebak (posisi sama, atau jawaban benar terpanjang).
const POLA_TERTEBAK_MAKS = SOAL_PER_MODUL / 2;
const POLA_BLOK_UJIAN = /<!-- pelajaran: (\S+) -->\n(```soal\n[\s\S]*?\n```)/g;

export interface BerkasSoalUjian { nama: string; teks: string }
type BlokSoal = Extract<Blok, { jenis: 'soal' }>;
interface SoalTerbaca { modul: number; pelajaran: string; soal: BlokSoal['soal'] }

/** `modulPelajaran`: slug pelajaran di konten/materi → nomor modulnya. */
export function periksaSoalUjian(berkas: BerkasSoalUjian[], modulPelajaran: ReadonlyMap<string, number>): { galat: string[]; jumlah: number; sql: string } {
  const galat: string[] = [];
  const semua: SoalTerbaca[] = [];
  const kodeTerpakai = new Set<string>();
  for (const { nama, teks } of berkas) {
    const modul = Number(/^modul-(\d{2})\.md$/.exec(nama)?.[1]);
    if (!modul) { galat.push(`${nama}: nama berkas harus modul-NN.md`); continue; }
    const daftar = bacaBerkas(nama, teks.replace(/\r\n/g, '\n'), modul, galat);
    for (const { pelajaran, soal } of daftar) {
      const sebut = `${nama} ${soal.kode}`;
      if (!soal.kode.startsWith('U-') || Number(soal.kode.split('-')[1]) !== modul) galat.push(`${sebut}: kode harus U-<modul ${modul}>-<urut>`);
      if (kodeTerpakai.has(soal.kode)) galat.push(`${sebut}: kode dipakai dua kali`);
      kodeTerpakai.add(soal.kode);
      if (modulPelajaran.get(pelajaran) !== modul) galat.push(`${sebut}: pelajaran "${pelajaran}" tidak ada di modul ${modul}`);
      if (soal.pilihan.length !== PILIHAN_PER_SOAL || new Set(soal.pilihan.map(kodePilihan)).size !== PILIHAN_PER_SOAL) {
        galat.push(`${sebut}: harus ${PILIHAN_PER_SOAL} pilihan yang berbeda`);
      }
      const isi = bacaIsi('soal_kuis', soal);
      if (!isi.ok) galat.push(`${sebut}: ${isi.galat}`);
    }
    periksaSebaran(nama, daftar.map(butir => butir.soal), galat);
    semua.push(...daftar);
  }
  if (!berkas.length) galat.push('tidak ada berkas modul-NN.md');
  return { galat, jumlah: semua.length, sql: galat.length ? '' : susunSql(semua) };
}

function bacaBerkas(nama: string, teks: string, modul: number, galat: string[]): SoalTerbaca[] {
  const cocok = [...teks.matchAll(POLA_BLOK_UJIAN)];
  if (cocok.length !== (teks.match(/^```soal/gm)?.length ?? 0)) galat.push(`${nama}: tiap blok soal harus tepat sesudah baris "<!-- pelajaran: ... -->"`);
  return cocok.flatMap(hasil => {
    const barisBlok = teks.slice(0, hasil.index).split('\n').length + 1;
    try {
      const blok = bacaBlokBerbaris(nama, hasil[2]!, barisBlok).blok[0] as BlokSoal;
      return [{ modul, pelajaran: hasil[1]!, soal: blok.soal }];
    } catch (kesalahan) {
      galat.push((kesalahan as Error).message);
      return [];
    }
  });
}

function periksaSebaran(nama: string, daftar: BlokSoal['soal'][], galat: string[]) {
  if (daftar.length !== SOAL_PER_MODUL) galat.push(`${nama}: harus ${SOAL_PER_MODUL} soal, ada ${daftar.length}`);
  for (const [tingkat, seharusnya] of Object.entries(KOMPOSISI_MODUL)) {
    const ada = daftar.filter(soal => soal.tingkat === tingkat).length;
    if (ada !== seharusnya) galat.push(`${nama}: soal ${tingkat} harus ${seharusnya}, ada ${ada}`);
  }
  const posisiTersering = Math.max(0, ...daftar.map(soal => daftar.filter(lain => lain.indeksBenar === soal.indeksBenar).length));
  if (posisiTersering > POLA_TERTEBAK_MAKS) galat.push(`${nama}: jawaban benar di posisi yang sama pada ${posisiTersering} soal`);
  const panjang = (pilihan: BlokSoal['soal']['pilihan'][number]) => pilihan.map(potongan => ('teks' in potongan ? potongan.teks ?? '' : '')).join('').length;
  const benarTerpanjang = daftar.filter(soal => soal.pilihan.every((pilihan, i) => i === soal.indeksBenar || panjang(pilihan) < panjang(soal.pilihan[soal.indeksBenar]!))).length;
  if (benarTerpanjang > POLA_TERTEBAK_MAKS) galat.push(`${nama}: jawaban benar yang terpanjang pada ${benarTerpanjang} soal`);
}

// `aktif` tidak ditimpa: soal yang dinonaktifkan tetap nonaktif sesudah impor ulang.
function susunSql(daftar: SoalTerbaca[]): string {
  const teksSql = (nilai: string) => `'${nilai.replaceAll("'", "''")}'`;
  const baris = daftar.map(({ modul, pelajaran, soal }) =>
    `(${teksSql(soal.kode)}, ${modul}, ${teksSql(pelajaran)}, ${teksSql(soal.tingkat)}, ${teksSql(JSON.stringify(soal))}::jsonb)`);
  return `insert into soal_ujian (kode, modul, pelajaran, tingkat, isi) values\n${baris.join(',\n')}\non conflict (kode) do update set
  modul = excluded.modul, pelajaran = excluded.pelajaran, tingkat = excluded.tingkat, isi = excluded.isi, diubah_pada = now();\n`;
}
