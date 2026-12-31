import { bacaUjianHitung } from '../../ujianHitung';
import { catatAktivitas } from '../../preferensi';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SoalHitung } from '@waris/content';
import { nomorDariUrutan } from '@waris/latihan';
import { aturAkunLokal } from '../../akun/antrean';
import { buatBankSampel } from '../../bank/sampelDev';
import { cariSoal } from '../../bank/soalBank';
import { simpanDetikAktif, simpanIsianSoal } from '../../isianSoal';
import { daftarModul, daftarSoalHitung } from '../../konten/sumber';
import { catatLatihan } from '../../progres';
import { simpanSesiKuisTertunda, bacaSesiKuisTertunda } from './sesiKuisLokal';
import { HalamanLatihan } from './HalamanLatihan';
import { HalamanUjian } from './HalamanUjian';
import { pasangServerUji } from '../../ujian/akunUji';

const repo = vi.hoisted(() => ({ isi: null as unknown }));
vi.mock('../../akun/klien', async asli => ({ ...await asli<object>(), muatRepoAkun: async () => repo.isi }));

beforeEach(() => { localStorage.clear(); aturAkunLokal(null); window.location.hash = ''; });
afterEach(cleanup);

const tampil = (saatKerjakan: (soal: SoalHitung) => void = () => {}, bank = buatBankSampel()) =>
  render(<HalamanLatihan kasusSekarang={null} saatKerjakan={saatKerjakan} muatBank={() => bank} sekarang={() => Date.now()} />);
const bukaDialog = () => fireEvent.click(screen.getByRole('button', { name: 'Beri aku soal' }));
const dialog = () => within(screen.getByRole('dialog', { name: 'Beri aku soal' }));

describe('halaman Latihan', () => {
  it('pengguna baru: lead pemula, 15 bab, tanpa Lanjutkan, tanpa label Sedang dipelajari', () => {
    tampil();
    expect(screen.getByText('Mulai dengan satu soal. Kami pilihkan yang cocok untuk pemula.')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Lanjutkan' })).toBeNull();
    const baris = document.querySelectorAll('.ls-daftar > li');
    expect(baris).toHaveLength(15);
    expect(screen.queryByText('Sedang dipelajari')).toBeNull();
    expect(baris[7]!.textContent).toContain('Kuis saja'); // modul 8: tanpa soal hitung
    expect(baris[0]!.textContent).toContain('Kuis saja');
    expect(baris[0]!.querySelector('a')!.getAttribute('href')).toBe('#/latihan/bab/1');
  });

  it('daftar bab memakai judul modul', () => {
    tampil();
    const judul = daftarModul().find(isi => isi.nomor === 3)!.judul;
    expect(document.querySelectorAll('.ls-daftar > li')[2]!.textContent).toContain(judul);
  });

  it('Lanjutkan: soal terputus tampil tanpa judul/topik; Buang menghapus dan Urungkan mengembalikan', () => {
    const soal = daftarSoalHitung()[0]!;
    simpanIsianSoal(soal.kode, { kepala: {}, sel: { x: { y: '1/2' } } }, 6);
    const dikerjakan: SoalHitung[] = [];
    const { container } = tampil(isi => dikerjakan.push(isi));
    expect(screen.getByRole('heading', { name: 'Lanjutkan' })).toBeTruthy();
    expect(container.textContent).not.toContain(soal.topik);
    expect(container.textContent).not.toContain(soal.judul);
    expect(screen.getByText('Sudah terisi 1 dari 6 isian')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Lanjutkan' }));
    expect(dikerjakan).toEqual([soal]);
    fireEvent.click(screen.getByRole('button', { name: /^Buang .* dari Lanjutkan$/ }));
    expect(screen.queryByRole('heading', { name: 'Lanjutkan' })).toBeNull();
    expect(screen.getByText('Dihapus dari Lanjutkan')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Urungkan' }));
    expect(screen.getByRole('heading', { name: 'Lanjutkan' })).toBeTruthy();
  });

  it('tingkat bab tampil di daftar setelah soal mandiri dikerjakan', () => {
    const dasar = daftarSoalHitung().filter(soal => soal.tingkat === 'dasar').slice(0, 3);
    dasar.forEach(soal => { catatLatihan('hitung', soal.kode, true, null); localStorage.setItem('arif-waris:bantuan-soal', JSON.stringify({ ...JSON.parse(localStorage.getItem('arif-waris:bantuan-soal') ?? '{}'), [soal.kode]: { xpHangus: false, predikat: 'mandiri' } })); });
    tampil();
    expect(document.querySelector('.ls-daftar')!.textContent).toMatch(/Dicoba|Paham/);
  });
});

describe('kartu Lanjutkan: posisi dan waktu', () => {
  it('menyebut kolom tempat melanjutkan dan waktu aktif tersimpan', () => {
    const soal = daftarSoalHitung()[0]!;
    simpanIsianSoal(soal.kode, { kepala: {}, sel: { x: { y: '1/2' } } }, 6);
    simpanDetikAktif(soal.kode, 65);
    const { container } = tampil();
    expect(container.textContent).toMatch(/Lanjut di kolom \S+/);
    expect(screen.getByText('Waktu aktif 1:05')).toBeTruthy();
  });
});

describe('kartu Lanjutkan kuis', () => {
  const sesiTertunda = { idSesi: 'u1', paket: 'bab-4', modulTerkunci: 3, mode: 'langsung' as const, kodeSoal: ['K-1', 'K-2', 'K-3', 'K-4'], pilihan: ['p0', 'p1', null, null], posisi: 2, diubahPada: Date.now() };
  it('menampilkan bab, jenis, progres, "Lanjut di soal n dari m" dan tautan lanjut', () => {
    simpanSesiKuisTertunda(sesiTertunda);
    tampil();
    expect(screen.getByRole('heading', { name: 'Lanjutkan' })).toBeTruthy();
    expect(screen.getByText('Kuis')).toBeTruthy();
    expect(screen.getByRole('img', { name: '2 dari 4 soal terjawab' })).toBeTruthy();
    expect(document.querySelector('.ls-lanjut-status')!.textContent).toBe('Lanjut di soal 3 dari 4');
    expect(screen.getByRole('link', { name: 'Lanjutkan' }).getAttribute('href')).toBe('#/latihan/kuis/bab-4/lanjut');
  });
  it('Buang menghapus sesi tertunda dan Urungkan mengembalikannya', () => {
    simpanSesiKuisTertunda(sesiTertunda);
    tampil();
    fireEvent.click(screen.getByRole('button', { name: /^Buang .* dari Lanjutkan$/ }));
    expect(bacaSesiKuisTertunda()).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: 'Urungkan' }));
    expect(bacaSesiKuisTertunda()).toHaveLength(1);
  });
});

describe('akun: tingkat bab dari server', () => {
  it('rekap server menentukan tingkat bab yang tampil', async () => {
    const dasar3 = { modul: 3, selesai: 3, mandiri: { dasar: 3, menengah: 0, sulit: 0 }, dicoba: { dasar: 3, menengah: 0, sulit: 0 }, kuisTerbaik: null, kuisJumlah: 0, terakhirPada: null };
    const repo = { pengguna: { bacaRekapLatihan: async () => ({ perModul: [dasar3], rekor: [], capaianBab: [] }) } };
    render(<HalamanLatihan kasusSekarang={null} sesi={{ userId: 'u', email: 'a@b.c' }} repo={repo as never} saatKerjakan={() => {}} muatBank={() => buatBankSampel()} sekarang={() => Date.now()} />);
    await waitFor(() => expect(document.querySelectorAll('.ls-daftar > li')[2]!.textContent).toContain('Paham'));
    expect(document.querySelectorAll('.ls-daftar > li')[3]!.textContent).not.toContain('Paham');
  });
  it('gagal memuat dari server: layar tetap memakai data perangkat', async () => {
    const repo = { pengguna: { bacaRekapLatihan: async () => { throw new Error('mati'); } } };
    render(<HalamanLatihan kasusSekarang={null} sesi={{ userId: 'u', email: 'a@b.c' }} repo={repo as never} saatKerjakan={() => {}} muatBank={() => buatBankSampel()} sekarang={() => Date.now()} />);
    expect(document.querySelectorAll('.ls-daftar > li')).toHaveLength(15);
  });
});

describe('kotak nomor soal', () => {
  const ketik = (nilai: string) => fireEvent.change(screen.getByLabelText('Punya nomor soal?'), { target: { value: nilai } });
  const buka = () => fireEvent.click(screen.getByRole('button', { name: 'Buka' }));

  it('masker huruf besar dan tanda hubung; pesan galat persis mockup', () => {
    tampil();
    buka();
    expect(screen.getByText('Ketik nomor soalnya dulu.')).toBeTruthy();
    ketik('4x2');
    expect((screen.getByLabelText('Punya nomor soal?') as HTMLInputElement).value).toBe('4X2');
    buka();
    expect(screen.getByText('Nomor soal terdiri dari 6 huruf dan angka.')).toBeTruthy();
    ketik('4x2-9kz');
    expect((screen.getByLabelText('Punya nomor soal?') as HTMLInputElement).value).toBe('4X2-9KZ');
  });

  it('salah ketik satu simbol ditolak: "Mungkin ada huruf yang tertukar"', async () => {
    const dibuka = vi.fn();
    tampil(dibuka);
    const urutan = (await (await buatBankSampel()).urutanNomorSoal('x')) ?? 1; // soal tak dikenal = null; hanya cari angka
    const nomor = nomorDariUrutan(urutan);
    const salah = nomor.slice(0, 2) + (nomor[2] === '0' ? '1' : '0') + nomor.slice(3);
    ketik(salah);
    buka();
    expect(screen.getByText('Nomor ini tidak ada. Mungkin ada huruf yang tertukar.')).toBeTruthy();
    expect(dibuka).not.toHaveBeenCalled();
  });

  it('nomor sah milik soal: membuka soal itu', async () => {
    const bank = buatBankSampel();
    const kode = (await (await bank).cariSoal({ jumlah: 1, benih: 'n' }))[0]!;
    const urutan = (await (await bank).urutanNomorSoal(kode))!;
    const dibuka = vi.fn();
    tampil(dibuka, bank);
    ketik(nomorDariUrutan(urutan));
    buka();
    await waitFor(() => expect(dibuka).toHaveBeenCalled());
    expect(dibuka.mock.calls[0]![0].kode).toBe(cariSoal(kode)!.kode);
  });

  it('nomor sah tapi belum pernah diberikan: tidak ada', async () => {
    tampil();
    ketik(nomorDariUrutan(777));
    buka();
    await waitFor(() => expect(screen.getByText('Nomor ini tidak ada. Mungkin ada huruf yang tertukar.')).toBeTruthy());
  });

  it('tanpa bank: butuh internet', async () => {
    render(<HalamanLatihan kasusSekarang={null} saatKerjakan={() => {}} muatBank={() => Promise.resolve(null)} />);
    ketik(nomorDariUrutan(1));
    buka();
    await waitFor(() => expect(screen.getByText('Butuh internet untuk membuka nomor soal.')).toBeTruthy());
  });
});

describe('dialog Beri aku soal', () => {
  it('urutan isian hitung: jenis, bab, tingkat; pilihan lain terlipat; kuis menyembunyikan tingkat', () => {
    tampil();
    bukaDialog();
    const d = dialog();
    expect(d.getByText('Mau latihan apa?')).toBeTruthy();
    expect(d.getByText('Dari bab mana?')).toBeTruthy();
    expect(d.getByText('Tingkat')).toBeTruthy();
    expect(d.queryByText('Yang perlu dilatih')).toBeNull(); // pengguna kosong
    expect(d.getByText('Bab pertama yang ada soal hitungnya')).toBeTruthy();
    fireEvent.click(d.getByRole('button', { name: /Kuis konsep/ }));
    expect(d.queryByText('Tingkat')).toBeNull();
    expect(d.getByText('Pilih mode')).toBeTruthy();
    expect(d.getByText('Berapa soal?')).toBeTruthy();
    fireEvent.click(d.getByRole('button', { name: 'Tryout' }));
    expect(d.getByText('Berwaktu dan diawasi, tanpa hukuman: keluar layar hanya diperingatkan.')).toBeTruthy();
    expect(d.getByRole('button', { name: 'Ujian' })).toBeTruthy();
  });

  it('Esc menutup; tombol tidak pernah dinonaktifkan', () => {
    tampil();
    bukaDialog();
    expect(screen.getAllByRole('button').filter(tombol => tombol.hasAttribute('disabled'))).toEqual([]);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Pilih sendiri tanpa bab terpilih: keterangan meminta memilih minimal satu bab', () => {
    tampil();
    bukaDialog();
    fireEvent.click(dialog().getByRole('button', { name: /Pilih sendiri/ }));
    expect(dialog().getByText('Pilih minimal satu bab')).toBeTruthy();
  });

  it('Mulai soal: soal di bab dan tingkat yang dipilih dibuka', async () => {
    const dibuka = vi.fn();
    tampil(dibuka);
    bukaDialog();
    const d = dialog();
    fireEvent.click(d.getByRole('button', { name: /Pilih sendiri/ }));
    fireEvent.click(d.getByRole('button', { name: 'Furudh' }));
    fireEvent.click(d.getByRole('button', { name: 'Dasar' }));
    fireEvent.click(d.getByRole('button', { name: 'Mulai soal' }));
    await waitFor(() => expect(dibuka).toHaveBeenCalled());
    expect((dibuka.mock.calls[0]![0] as SoalHitung).tingkat).toBe('dasar');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('tamu yang memilih Tryout atau Ujian diajak masuk, tanpa tombol mulai', () => {
    tampil();
    bukaDialog();
    fireEvent.click(dialog().getByRole('button', { name: 'Tryout' }));
    expect(dialog().getByRole('button', { name: 'Masuk ke akun' })).toBeTruthy();
    expect(dialog().queryByRole('button', { name: 'Mulai tryout' })).toBeNull();
  });

  it('soal hitung Tryout: paket soal berbeda, waktunya dijumlah, dan tidak bisa diganti dengan ujian baru', async () => {
    vi.stubGlobal('scrollTo', () => {});
    pasangServerUji(repo);
    tampil();
    bukaDialog();
    const d = dialog();
    fireEvent.click(d.getByRole('button', { name: 'Tryout' }));
    fireEvent.click(d.getByRole('button', { name: /^Semua bab/ }));
    fireEvent.click(d.getByRole('button', { name: '5' }));
    fireEvent.click(d.getByRole('button', { name: '15 menit' }));
    expect(d.getByText(/Totalnya 75 menit/)).toBeTruthy();
    fireEvent.click(d.getByRole('button', { name: 'Mulai tryout' }));
    await waitFor(() => expect(window.location.hash).toBe('#/latihan/ujian'));
    // Waktu baru berjalan sesudah halaman ujian memulainya.
    expect(bacaUjianHitung()).toBeNull();
    cleanup();
    render(<HalamanUjian />);
    fireEvent.click(await screen.findByRole('button', { name: 'Mulai tryout' }));
    await waitFor(() => expect(bacaUjianHitung()).not.toBeNull());
    const ujian = bacaUjianHitung()!;
    // Tanpa bank hanya soal kurasi yang tersedia, jadi jumlahnya bisa kurang dari 5; waktunya ikut jumlah yang didapat.
    expect(ujian.soal.length).toBeGreaterThan(0);
    expect(new Set(ujian.soal.map(soal => soal.kode)).size).toBe(ujian.soal.length);
    expect(ujian.batasPada - ujian.mulaiPada).toBe(ujian.soal.length * 15 * 60_000);

    cleanup();
    tampil();
    expect(screen.getByRole('heading', { name: 'Soal hitung' })).toBeTruthy();
    bukaDialog();
    fireEvent.click(dialog().getByRole('button', { name: 'Mulai tryout' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(bacaUjianHitung()!.id).toBe(ujian.id);
  });

  it('Mulai soal tanpa bab terpilih: pesan tidak ada soal yang cocok', async () => {
    tampil();
    bukaDialog();
    fireEvent.click(dialog().getByRole('button', { name: /Pilih sendiri/ }));
    fireEvent.click(dialog().getByRole('button', { name: 'Mulai soal' }));
    await waitFor(() => expect(screen.getByText(/Belum ada soal yang cocok/)).toBeTruthy());
  });

  it('bank tak terhubung dan bab tanpa soal kurasi: pesan jelas', async () => {
    catatAktivitas({ jenis: 'pelajaran', kode: '11-1-munasakhat', judul: '', waktu: 1 });
    render(<HalamanLatihan kasusSekarang={null} saatKerjakan={() => {}} muatBank={() => Promise.resolve(null)} />);
    bukaDialog();
    fireEvent.click(dialog().getByRole('button', { name: 'Mulai soal' }));
    await waitFor(() => expect(screen.getByText(/Bank soal belum bisa dijangkau/)).toBeTruthy());
  });

  it('Mulai kuis: membuka sesi paket bab dan mengingat mode', () => {
    aturAkunLokal('a');
    tampil();
    bukaDialog();
    const d = dialog();
    fireEvent.click(d.getByRole('button', { name: /Kuis konsep/ }));
    fireEvent.click(d.getByRole('button', { name: /Pilih sendiri/ }));
    fireEvent.click(d.getByRole('button', { name: 'Pengantar' }));
    fireEvent.click(d.getByRole('button', { name: 'Tryout' }));
    fireEvent.click(d.getByRole('button', { name: 'Mulai kuis' }));
    expect(window.location.hash).toBe('#/latihan/kuis/modul-1');
    expect(localStorage.getItem('arif-waris:pilihan:mode-pembahasan')).toBe('akhir');
  });

  it('pilihan terakhir diingat saat dibuka lagi', async () => {
    tampil();
    bukaDialog();
    fireEvent.click(dialog().getByRole('button', { name: 'Sulit' }));
    fireEvent.click(dialog().getByRole('button', { name: 'Mulai soal' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    bukaDialog();
    expect(dialog().getByRole('button', { name: 'Sulit' }).getAttribute('aria-pressed')).toBe('true');
  });
});
