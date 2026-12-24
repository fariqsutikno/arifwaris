import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { RekapProfilSaya, Sesi } from '@waris/data';
import { aturAkunLokal } from '../../akun/antrean';
import type { RepoAkun } from '../../akun/sinkron';
import { HalamanProfil } from './HalamanProfil';

beforeEach(() => { localStorage.clear(); aturAkunLokal(null); });
afterEach(cleanup);

const sesi: Sesi = { userId: 'u1', email: 'nur@tes.id', nama: 'Nur Aisyah', avatar: null, dibuatPada: '2026-08-10T00:00:00Z' };
const rekapKosong = (): RekapProfilSaya => ({
  rekap: { perModul: [], rekor: [], perTingkat: [], perHari: [], capaianBab: [] }, kecakapan: [],
  mingguIni: { soal: 0, soalLalu: 0, persenMandiri: null, persenMandiriLalu: null, xp: 0, xpLalu: 0, hari: [], hariLalu: 0, hariIni: '2026-12-16' },
  kolomTersulit: null, rekorPribadi: { streakTerpanjang: 0, sulitTercepat: null, kuisPenuh: 0 }, lencana: { didapat: [], kemajuan: [] },
});
const rekapIsi = (): RekapProfilSaya => ({
  rekap: { perModul: [], rekor: [{ modul: 3, tingkat: 'dasar', rekor: 20, rata: 30, dari: 4 }],
    perTingkat: [{ tingkat: 'dasar', mandiri: 2, petunjuk: 1, dibuka: 0 }], perHari: [{ tanggal: '2026-12-16', jumlah: 3 }], capaianBab: [] },
  kecakapan: [{ dimensi: 'kaidah', status: 2, jumlahSoal: 5 }],
  mingguIni: { soal: 3, soalLalu: 1, persenMandiri: 67, persenMandiriLalu: null, xp: 40, xpLalu: 10, hari: ['2026-12-12', '2026-12-16'], hariLalu: 1, hariIni: '2026-12-16' },
  kolomTersulit: 'pengali', rekorPribadi: { streakTerpanjang: 4, sulitTercepat: { detik: 90, modul: 4 }, kuisPenuh: 2 }, lencana: { didapat: [], kemajuan: [] },
});
const repoDengan = (rekap: RekapProfilSaya) => ({
  bagikan: { bacaPorsiLencana: async () => ({ pelajar: 0, porsi: [] }) },
  pengguna: {
    bacaRekapProfil: async () => rekap, bacaSekitarSaya: async () => [], aturPersetujuan: async () => {},
    bacaProfil: async () => ({ namaTampilan: 'PenaWaris', ikutPapanPeringkat: false, tampilkanAvatar: false, zonaWaktu: 'Asia/Jakarta', namaLengkap: 'Nur Aisyah Rahmawati', namaPengguna: 'nur.aisyah', peran: 'mahasiswa', institusi: 'UIN', bio: 'Belajar faraidh' }),
  },
}) as unknown as RepoAkun;

describe('halaman profil pemilik', () => {
  it('tamu: ajakan masuk, tanpa angka', () => {
    render(<HalamanProfil sesi={null} repo={null} />);
    expect(screen.getByText('Masuk untuk menyimpan kemajuanmu dan punya profil.')).toBeTruthy();
  });

  it('menyebut jumlah perubahan yang belum terkirim ke akun (SEC-042)', () => {
    localStorage.setItem('arif-waris:antrean', JSON.stringify([{ tabel: 'hapus_latihan' }]));
    render(<HalamanProfil sesi={sesi} repo={repoDengan(rekapKosong())} />);
    expect(screen.getByText('1 perubahan belum terkirim. Coba lagi saat tersambung.')).toBeTruthy();
  });

  it('belum pernah selesai soal: kepala + kartu "Profilmu masih kosong", tanpa Minggu ini', async () => {
    render(<HalamanProfil sesi={sesi} repo={repoDengan(rekapKosong())} />);
    expect(await screen.findByRole('heading', { name: 'Profilmu masih kosong' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Nur Aisyah Rahmawati' })).toBeTruthy();
    expect(screen.getByText('@nur.aisyah')).toBeTruthy();
    expect(screen.getByText('Mahasiswa di UIN')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: /Minggu ini/ })).toBeNull();
  });

  it('dengan data: Minggu ini, rekor pribadi, kecakapan, rekor waktu, hasil per tingkat', async () => {
    render(<HalamanProfil sesi={sesi} repo={repoDengan(rekapIsi())} />);
    const minggu = await screen.findByRole('heading', { name: /Minggu ini/ });
    const kartu = minggu.closest('section')!;
    expect(within(kartu).getByText('Soal dikerjakan')).toBeTruthy();
    expect(within(kartu).getByText('67')).toBeTruthy();
    expect(within(kartu).getByRole('img', { name: 'Berlatih 2 dari 7 hari terakhir, termasuk hari ini' })).toBeTruthy();
    expect(screen.getByText('4 hari')).toBeTruthy();
    expect(screen.getByText('1:30')).toBeTruthy();
    expect(screen.getByText('Mahir')).toBeTruthy(); // Kaidah status 2
    expect(screen.getAllByText('Belum cukup bukti').length).toBe(3);
    expect(screen.getByText('0:20')).toBeTruthy(); // rekor waktu bab 3 Dasar
  });

  it('tips kecakapan dari kolom tersulit; kolom tanpa tips tidak dirender', async () => {
    render(<HalamanProfil sesi={sesi} repo={repoDengan(rekapIsi())} />);
    expect(await screen.findByText('Tips hisab')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Latih soal tashih' }).getAttribute('href')).toBe('#/latihan/bab/7');
    cleanup();
    render(<HalamanProfil sesi={sesi} repo={repoDengan({ ...rekapIsi(), kolomTersulit: 'bagian' })} />);
    await screen.findByText('Kecakapan');
    expect(screen.queryByText('Tips hisab')).toBeNull();
  });

  it('tombol (i) Kecakapan membuka penjelasan dan Esc menutupnya', async () => {
    render(<HalamanProfil sesi={sesi} repo={repoDengan(rekapIsi())} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Apa itu Hisab?' }));
    expect(screen.getByText("Menghitung angkanya: asal masalah, 'aul, radd, dan tashih.")).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByText("Menghitung angkanya: asal masalah, 'aul, radd, dan tashih.")).toBeNull());
  });

  it('dialog Cara menilai dan saklar Per bab', async () => {
    render(<HalamanProfil sesi={sesi} repo={repoDengan(rekapIsi())} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Cara menilai' }));
    expect(screen.getByRole('dialog', { name: 'Cara menilai kecakapan' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Tutup' }));
    fireEvent.click(screen.getByRole('button', { name: 'Per bab' }));
    expect(document.querySelectorAll('a.pf-ub')).toHaveLength(15);
  });
});
