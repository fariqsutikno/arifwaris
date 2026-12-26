// Pesan di langkah Almarhum, Harta, dan Periksa (docs/qa/pesan-langkah-lain-2026-12-23.md): di dekat isian = cara menjawab,
// di bar bawah = apa yang kurang.
import { readFileSync } from 'node:fs';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useReducer, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { aturHartaBersamaan, aturKeadaan, aturWaktu, rapikanOrang } from '../isian/perubahan';
import { cari, centangHamil, lengkapi, susun } from '../isian/__tests__/keluargaUji';
import { kasusBaru, TANDA_DARI_LUAR, type Kasus } from '../kasus';
import { keadaanAwal, pengurangKeadaan, type Aksi } from '../keadaan';
import { KartuAlmarhum } from '../layar/keluarga/KartuAlmarhum';
import { KisahHarta } from '../layar/periksa/KisahHarta';
import { Wizard } from '../layar/Wizard';
import { LangkahHarta } from '../layar/wizard/LangkahHarta';
import { LangkahKewajiban } from '../layar/wizard/LangkahKewajiban';
import { daftarKartu } from '../isian/pertanyaan';
import { bacaRupiah } from '../layar/wizard/bacaRupiah';
import { statusPeriksa } from '../statusPeriksa';
import { keluargaKarto, tambah } from './fixtures/kanvas';

beforeEach(() => { localStorage.clear(); localStorage.setItem('arif-waris:tur:wizard', '1'); });
afterEach(cleanup);

function PapanWizard({ kasus = null, langkah = 1 }: { kasus?: Kasus | null; langkah?: number }) {
  const [keadaan, kirim] = useReducer(pengurangKeadaan, null, () => pengurangKeadaan(
    pengurangKeadaan(keadaanAwal(kasus, null), { jenis: 'PILIH_JENIS_KASUS', jenisKasus: 'nyata' }), { jenis: 'KE_LANGKAH', langkah }));
  return <Wizard keadaan={keadaan} kirim={(aksi: Aksi) => kirim(aksi)} />;
}
function Harta({ awal = kasusBaru('L'), Langkah = LangkahHarta }: { awal?: Kasus; Langkah?: typeof LangkahHarta }) {
  const [kasus, setKasus] = useState(awal);
  return <Langkah kasus={kasus} ubah={f => setKasus(f)} />;
}
const status = () => document.querySelector('.bar-bawah [role=status]')!.textContent;
const lanjut = () => fireEvent.click(document.querySelector('.bar-bawah-isi')!.lastElementChild as HTMLElement);
const galat = (elemen: Element) => document.getElementById(elemen.getAttribute('aria-describedby')!)!.textContent;
const ketik = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('Almarhum', () => {
  it('1. jenis kelamin belum dipilih: pilihannya ditandai dan difokus, bar menyebut yang kurang', () => {
    render(<PapanWizard />);
    lanjut();
    const pilihan = screen.getByRole('radiogroup');
    expect(pilihan.getAttribute('aria-invalid')).toBe('true');
    expect(galat(pilihan)).toBe('Pilih salah satu: laki-laki atau perempuan.');
    expect(document.activeElement).toBe(pilihan);
    expect(status()).toBe('Jenis kelamin almarhum belum dipilih.');
  });

  it('2. pintu belum dijawab: cara menjawab di bawah pilihan, yang kurang di bar', () => {
    render(<PapanWizard />);
    fireEvent.click(screen.getByRole('radio', { name: /Laki-laki/ }));
    fireEvent.change(document.querySelector('.isian-nama-almarhum input')!, { target: { value: 'Ahmad' } });
    fireEvent.change(document.querySelector('.isian-tahun input')!, { target: { value: '19' } });
    fireEvent.blur(document.querySelector('.isian-tahun input')!);
    lanjut();
    const pintu = document.querySelector('.daftar-pintu')!;
    expect(galat(pintu)).toBe('Pilih salah satu. Kalau tidak yakin, pilih "Tidak tahu".');
    expect(status()).toBe('Belum dijawab: apakah harta Ahmad sudah dibagi?');
    // Tahun yang belum lengkap tidak menahan Lanjut, jadi fokus tetap ke yang kurang.
    expect(document.activeElement).toBe(pintu);
  });

  it('3. tahun baru 1-3 angka: pesan sesudah pindah dari kotaknya', () => {
    render(<PapanWizard kasus={kasusBaru('L')} />);
    const isian = document.querySelector<HTMLInputElement>('.isian-tahun input')!;
    const pesan = 'Tulis 4 angka, misalnya 1975, atau kosongkan.';
    fireEvent.change(isian, { target: { value: '197' } });
    expect(screen.queryByText(pesan)).toBeNull();
    fireEvent.blur(isian);
    expect(screen.getByText(pesan)).toBeTruthy();
    expect(isian.getAttribute('aria-invalid')).toBe('true');
    fireEvent.change(isian, { target: { value: '1975' } });
    expect(screen.queryByText(pesan)).toBeNull();
    fireEvent.change(isian, { target: { value: '' } });
    expect(screen.queryByText(pesan)).toBeNull();
  });
});

const SEBAB: Array<[string, string]> = [
  ['1,5', 'Tulis tanpa koma, sampai rupiah penuh.'],
  ['abc', 'Tulis angkanya saja, tanpa huruf.'],
  ['-1', 'Jumlahnya tidak bisa minus.'],
  ['1234567890123456', 'Paling banyak 15 angka.'],
];

describe('Harta', () => {
  it('4. total Rp 0: kotak menyebut cara melewati dengan teks tautannya, bar menyebut yang kurang', () => {
    render(<PapanWizard kasus={{ ...kasusBaru('L'), pintu: 'baru' }} langkah={2} />);
    lanjut();
    const isian = screen.getByLabelText('Total tirkah');
    expect(isian.getAttribute('aria-invalid')).toBe('true');
    expect(galat(isian)).toBe('Isi jumlahnya, atau tekan "Lewati, tampilkan pecahan saja" di bawah.');
    expect(screen.getByRole('button', { name: 'Lewati, tampilkan pecahan saja' })).toBeTruthy();
    expect(document.activeElement).toBe(isian);
    expect(status()).toBe('Total harta belum diisi.');
  });

  it('5. cara "Rinci per jenis": pesannya di baris total, bukan di jenis pertama', () => {
    render(<PapanWizard kasus={{ ...kasusBaru('L'), pintu: 'baru' }} langkah={2} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Rinci per jenis' }));
    lanjut();
    const baris = document.querySelector('.total-rincian')!;
    expect(baris.getAttribute('aria-invalid')).toBe('true');
    expect(galat(baris)).toBe('Isi minimal satu jenis harta, atau lewati langkah ini.');
    expect(document.querySelectorAll('.rincian-harta input[aria-invalid]')).toHaveLength(0);
    expect(document.activeElement).toBe(baris);
    expect(status()).toBe('Total harta belum diisi.');
  });

  it.each(SEBAB)('6. "%s" ditolak dengan sebabnya saja', (teks, pesan) => {
    render(<Harta />);
    ketik('Total tirkah', teks);
    expect(galat(screen.getByLabelText('Total tirkah'))).toBe(pesan);
  });

  it('6. isian harta yang wafat bersamaan memakai pemeriksa yang sama', () => {
    const { kasus } = ahmadDanAli();
    render(<Harta awal={kasus} />);
    const isian = screen.getByRole('textbox', { name: 'Harta Ali' });
    fireEvent.change(isian, { target: { value: '-1' } });
    expect(galat(isian)).toBe('Jumlahnya tidak bisa minus.');
    fireEvent.change(isian, { target: { value: '0' } });
    expect(isian.getAttribute('aria-invalid')).toBeNull();
  });

  const kewajiban = (kotor: bigint, hutang: bigint, wasiat: bigint): Kasus =>
    ({ ...kasusBaru('L'), tirkah: { kotor, tajhiz: 0n, hutang, wasiat } });

  it('7. harta kurang untuk utang', () => {
    render(<Harta awal={kewajiban(40_000_000n, 50_000_000n, 0n)} Langkah={LangkahKewajiban} />);
    expect(screen.getByText('Harta tidak cukup untuk utang. Terbayar Rp 40.000.000, masih kurang Rp 10.000.000.')).toBeTruthy();
  });

  it('8. wasiat melebihi sisa harta', () => {
    render(<Harta awal={kewajiban(150_000_000n, 50_000_000n, 200_000_000n)} Langkah={LangkahKewajiban} />);
    expect(screen.getByText('Sesudah biaya jenazah dan utang, harta tersisa Rp 100.000.000. Wasiat di atas jumlah itu tidak bisa dipenuhi.')).toBeTruthy();
  });
});

describe('Periksa', () => {
  it('9. waktu kejadian belum dipilih: pilihannya ditandai dan difokus', () => {
    const { kasus } = keluargaKarto();
    render(<KisahHarta kasus={kasus} ubah={() => undefined} kirim={() => undefined} />);
    fireEvent.click(screen.getByRole('button', { name: /Ada kejadian lain/ }));
    fireEvent.click(screen.getByRole('radio', { name: 'Ada yang lahir' }));
    fireEvent.click(screen.getByRole('radio', { name: 'Andi' }));
    fireEvent.click(screen.getByRole('button', { name: 'Simpan kejadian' }));
    const pilihan = screen.getByRole('radiogroup');
    expect(pilihan.getAttribute('aria-invalid')).toBe('true');
    expect(pilihan.className).toContain('galat');
    expect(galat(pilihan)).toBe('Pilih kapan kejadiannya, sesudah siapa wafat.');
    expect(document.activeElement).toBe(pilihan);
  });

  const belumPasti = (nama: string[]) => nama.reduce((kasus, satu) =>
    tambah(kasus, 'PEWARIS', 'ANAK_LK', { nama: satu, statusHidup: 'tidakDiketahui' }).kasus,
    { ...tambah(kasusBaru('L'), 'PEWARIS', 'IBU').kasus, jawaban: { [TANDA_DARI_LUAR]: 'cepat' } } as Kasus);

  it('10. sampai 3 orang disebut namanya, lebih dari itu jumlahnya', () => {
    expect(statusPeriksa(belumPasti(['A', 'B', 'C'])).status).toBe('A, B, C: belum dipastikan masih hidup atau tidak.');
    expect(statusPeriksa(belumPasti(['A', 'B', 'C', 'D'])).status).toBe('4 orang belum dipastikan masih hidup atau tidak.');
  });
});

/** Ahmad dan anaknya, Ali, wafat bersamaan; Ahmad meninggalkan istri. */
function ahmadDanAli(keadaan: 'serentak' | 'terlupakan' | 'tidakDiketahui' = 'serentak') {
  const awal = susun({ ...kasusBaru('L'), tirkah: { kotor: 120_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n } },
    ['PEWARIS', 'ISTRI'], ['PEWARIS', 'ANAK_LK', 'hidup', { nama: 'Ali' }]);
  const ali = awal.id[1]!;
  const wafat = aturKeadaan(awal.kasus, cari(awal.kasus, 'anak:PEWARIS')!, ali, 'wafat');
  const bersamaan = aturWaktu(wafat, cari(wafat, 'anak:PEWARIS')!, ali, 'serentak');
  return { kasus: { ...bersamaan, gharqa: { ...bersamaan.gharqa!, keadaan } } as Kasus, ali };
}

describe('Kalimat yang wafat bersamaan (sisa tugas 16)', () => {
  const kisah = (kasus: Kasus) => render(<KisahHarta kasus={kasus} ubah={() => undefined} kirim={() => undefined} />).container.textContent!;

  it('tidak ada yang tahu: tidak menyatakan satu kejadian', () => {
    const teks = kisah(ahmadDanAli('tidakDiketahui').kasus);
    expect(teks).toContain('Tidak diketahui siapa yang wafat lebih dulu di antara almarhum dan Ali. Harta tiap orang');
    expect(teks).not.toContain('kejadian yang sama');
  });

  it('terlupa: "wafat", tanpa menambah fakta', () => {
    const teks = kisah(ahmadDanAli('terlupakan').kasus);
    expect(teks).toContain('Urutan wafat almarhum dan Ali terlupa. Harta tiap orang');
    expect(teks).not.toMatch(/meninggal dalam|kejadian yang sama/);
  });

  it('"Yang masih hidup" menyebut harta yang wafat bersamaan bila ia berharta', () => {
    const { kasus, ali } = ahmadDanAli();
    expect(kisah(aturHartaBersamaan(kasus, ali, 120_000_000n)))
      .toContain('Harta almarhum dan harta Ali akan dihitung untuk mereka, masing-masing untuk keluarganya sendiri.');
    cleanup();
    expect(kisah(kasus)).toContain('Harta almarhum akan dihitung untuk mereka, mengikuti urutan kisah di atas.');
  });

  it.each([
    ['serentak', 'Ali wafat bersamaan dengan almarhum, jadi hartanya dibagi sendiri.'],
    ['tidakDiketahui', 'Tidak diketahui siapa yang wafat lebih dulu di antara almarhum dan Ali, jadi hartanya dibagi sendiri.'],
    ['terlupakan', 'Urutan wafat almarhum dan Ali terlupa, jadi hartanya dibagi sendiri.'],
  ] as const)('kartu anggota (%s): hanya yang sesuai jawaban', (keadaan, pesan) => {
    const { kasus: awal, ali } = ahmadDanAli(keadaan);
    const kasus = aturHartaBersamaan(awal, ali, 120_000_000n);
    const kartu = daftarKartu(kasus);
    render(<KartuAlmarhum kasus={kasus} daftarKartu={kartu} nomor={1} aktif={kartu[1]!.daftar[0]!} gambarAktif={() => null} saatUbah={() => undefined} simpanNama={() => undefined} />);
    expect(document.querySelector('.sebab-kartu')!.textContent).toBe(pesan);
  });
});

describe('Putaran perbaikan 1', () => {
  it('P1: tiap pilihan bertanda `galat` punya aturan CSS', () => {
    const css = readFileSync('src/gaya/komponen.css', 'utf8');
    for (const pemilih of ['.kartu-pilihan-deret.galat', '.daftar-pintu.galat']) expect(css).toContain(pemilih);
  });

  it.each(SEBAB)('P2: "%s" sesudah Lanjut tertahan: sebab penolakan menggantikan pesan kosong', (teks, pesan) => {
    render(<PapanWizard kasus={{ ...kasusBaru('L'), pintu: 'baru' }} langkah={2} />);
    lanjut();
    ketik('Total tirkah', teks);
    expect(galat(screen.getByLabelText('Total tirkah'))).toBe(pesan);
  });

  it('P4: akhiran ",-" sah; minus hanya bila tandanya di depan angka', () => {
    for (const teks of ['Rp 1.500.000,-', 'Rp. 1.500.000,–', '1.500.000,—']) {
      expect(bacaRupiah(teks)).toBe(1_500_000n);
    }
    render(<Harta />);
    ketik('Total tirkah', '5-');
    expect(screen.queryByText('Jumlahnya tidak bisa minus.')).toBeNull();
    ketik('Total tirkah', 'Rp -5');
    expect(screen.getByText('Jumlahnya tidak bisa minus.')).toBeTruthy();
  });

  const tahun = () => document.querySelector<HTMLInputElement>('.isian-tahun input')!;
  const PESAN_TAHUN = 'Tulis 4 angka, misalnya 1975, atau kosongkan.';
  const isiTahun = (value: string) => { fireEvent.change(tahun(), { target: { value } }); fireEvent.blur(tahun()); };
  const langkahSatu = () => render(<PapanWizard kasus={{ ...kasusBaru('L'), pintu: 'baru' }} />);
  const judulHarta = () => screen.queryByLabelText('Total tirkah');

  it('P5: tahun setengah jadi menahan Lanjut sekali; yang kedua jalan', () => {
    langkahSatu();
    isiTahun('19');
    lanjut();
    expect(judulHarta()).toBeNull();
    expect(document.activeElement).toBe(tahun());
    expect(galat(tahun())).toBe(PESAN_TAHUN);
    lanjut();
    expect(judulHarta()).toBeTruthy();
  });

  it('P5: tahun yang dikosongkan tidak menahan; pesan bukan bagian nama isian', () => {
    langkahSatu();
    isiTahun('19');
    expect(screen.getByRole('textbox', { name: /wafat/ })).toBe(tahun());
    expect(screen.queryByRole('textbox', { name: /Tulis 4 angka/ })).toBeNull();
    isiTahun('');
    lanjut();
    expect(judulHarta()).toBeTruthy();
  });

  it('P5: Selesai di babak Periksa juga menahan sekali', () => {
    render(<KisahHarta kasus={keluargaKarto().kasus} ubah={() => undefined} kirim={() => undefined} />);
    fireEvent.click(screen.getAllByRole('button', { name: /^Ubah/ })[0]!);
    fireEvent.click(screen.getByRole('button', { name: /^Tahun/ }));
    isiTahun('19');
    const selesai = () => fireEvent.click(screen.getByRole('button', { name: 'Selesai' }));
    selesai();
    expect(document.activeElement).toBe(tahun());
    selesai();
    expect(document.querySelector('.isian-tahun')).toBeNull();
  });

  it('P6: dua anggota berharta disebut dalam satu deret', () => {
    const { kasus: dasar, ali } = ahmadDanAli();
    const { kasus, id: umar } = tambah(dasar, 'PEWARIS', 'ANAK_LK', { nama: 'Umar', statusHidup: 'wafat' });
    const harta = { kotor: 1n, tajhiz: 0n, hutang: 0n, wasiat: 0n };
    render(<KisahHarta kasus={{ ...kasus, gharqa: { ...kasus.gharqa!, anggota: [...kasus.gharqa!.anggota, umar], tirkah: { [ali]: harta, [umar]: harta } } }}
      ubah={() => undefined} kirim={() => undefined} />);
    expect(screen.getByText(/Harta almarhum, Ali, dan Umar akan dihitung untuk mereka, masing-masing untuk keluarganya sendiri\./)).toBeTruthy();
  });

  it('P7: menekan Lanjut lagi saat masih tertahan memindahkan fokus lagi', () => {
    render(<PapanWizard />);
    lanjut();
    const pilihan = screen.getByRole('radiogroup');
    (document.activeElement as HTMLElement).blur();
    lanjut();
    expect(document.activeElement).toBe(pilihan);
  });

  it('P7: menekan "Simpan kejadian" lagi memindahkan fokus lagi', () => {
    render(<KisahHarta kasus={keluargaKarto().kasus} ubah={() => undefined} kirim={() => undefined} />);
    for (const nama of [/Ada kejadian lain/]) fireEvent.click(screen.getByRole('button', { name: nama }));
    fireEvent.click(screen.getByRole('radio', { name: 'Ada yang lahir' }));
    fireEvent.click(screen.getByRole('radio', { name: 'Andi' }));
    const simpan = () => fireEvent.click(screen.getByRole('button', { name: 'Simpan kejadian' }));
    simpan();
    const pilihan = screen.getByRole('radiogroup');
    (document.activeElement as HTMLElement).blur();
    simpan();
    expect(document.activeElement).toBe(pilihan);
  });
});

describe('Putaran perbaikan 2', () => {
  const isian = () => screen.getByLabelText<HTMLInputElement>('Total tirkah');
  const isi = (value: string) => { fireEvent.change(isian(), { target: { value } }); fireEvent.blur(isian()); };
  const diHarta = () => screen.queryByLabelText('Total tirkah');
  const langkahHarta = () => render(<PapanWizard kasus={{ ...kasusBaru('L'), pintu: 'baru' }} langkah={2} />);

  it('Q3: pesan penolakan uang menahan Lanjut sekali; yang kedua jalan', () => {
    langkahHarta();
    isi('15');
    isi('15a');
    lanjut();
    expect(document.activeElement).toBe(isian());
    lanjut();
    expect(diHarta()).toBeNull();
  });

  it('Q4: sesudah isinya diubah, ditegur lagi', () => {
    langkahHarta();
    isi('15');
    isi('15a');
    lanjut();
    isi('15b');
    lanjut();
    expect(diHarta()).toBeTruthy();
    lanjut();
    expect(diHarta()).toBeNull();
  });

  it('Q4: tahun yang diubah lalu kembali setengah jadi ditegur lagi', () => {
    render(<PapanWizard kasus={{ ...kasusBaru('L'), pintu: 'baru' }} />);
    const tahun = document.querySelector<HTMLInputElement>('.isian-tahun input')!;
    const isiTahun = (value: string) => { fireEvent.change(tahun, { target: { value } }); fireEvent.blur(tahun); };
    isiTahun('19');
    lanjut();
    isiTahun('1');
    isiTahun('19');
    lanjut();
    expect(diHarta()).toBeNull();
  });
});

describe('janin yang dicatat terlihat di ringkasan', () => {
  const hamil = () => {
    const dasar = lengkapi(susun(kasusBaru('L'), ['PEWARIS', 'AYAH'], ['PEWARIS', 'IBU'], ['PEWARIS', 'ANAK_LK']).kasus);
    return rapikanOrang(dasar, centangHamil(dasar, 'PEWARIS', 'PEWARIS')).kasus;
  };

  it('kartu yang ditutup menyebut janin dan ibunya', () => {
    const kasus = lengkapi(hamil());
    render(<KartuAlmarhum kasus={kasus} daftarKartu={daftarKartu(kasus)} nomor={0} aktif={undefined} gambarAktif={() => null} saatUbah={() => undefined} simpanNama={() => undefined} />);
    expect(document.querySelector('.daftar-ringkas')!.textContent).toContain('Janin, dalam kandungan Mantan istri');
  });

  it('Periksa tidak menulis "belum lahir" sendirian; janinnya sudah disebut di kisah', () => {
    render(<KisahHarta kasus={hamil()} ubah={() => undefined} kirim={() => undefined} />);
    const paragraf = [...document.querySelectorAll('p')].map(p => p.textContent);
    expect(paragraf).not.toContain('belum lahir');
    expect(paragraf.join(' ')).toContain('Janin belum lahir.');
  });
});
