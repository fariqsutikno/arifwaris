import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProfilPublik, RekapProfilSaya, Sesi } from '@waris/data';
import { aturAkunLokal } from '../../akun/antrean';
import type { RepoAkun } from '../../akun/sinkron';
import { HalamanProfil } from './HalamanProfil';
import { HalamanProfilPublik } from './HalamanProfilPublik';

beforeEach(() => { localStorage.clear(); aturAkunLokal(null); });
afterEach(cleanup);

const publik = (): ProfilPublik => ({
  namaLengkap: 'Siti Aminah', namaPengguna: 'siti.aminah', peran: 'mahasiswa', institusi: 'UIN', bio: 'Belajar faraidh', foto: null, bergabung: '2026-08-10T00:00:00Z',
  rekap: { perModul: [], rekor: [{ modul: 3, tingkat: 'dasar', rekor: 20, rata: 30, dari: 4 }], perTingkat: [{ tingkat: 'dasar', mandiri: 2, petunjuk: 1, dibuka: 0 }],
    perHari: [{ tanggal: '2026-12-16', jumlah: 3 }], capaianBab: [] },
  kecakapan: [{ dimensi: 'kaidah', status: 2, jumlahSoal: 5 }], rekorPribadi: { streakTerpanjang: 4, sulitTercepat: { detik: 90, modul: 4 }, kuisPenuh: 2 },
  lencana: { didapat: [], kemajuan: [] },
});
const repoPengunjung = (baca: (nama: string) => unknown) => ({ bagikan: { bacaProfilPublik: baca, bacaPorsiLencana: async () => ({ pelajar: 0, porsi: [] }) } }) as unknown as RepoAkun;

describe('profil publik untuk pengunjung', () => {
  it('menampilkan identitas dan bagian yang boleh dilihat; tanpa Minggu ini, Di sekitarmu, tips, aksi pemilik', async () => {
    render(<HalamanProfilPublik nama="siti.aminah" repo={repoPengunjung(async () => publik())} />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Siti Aminah' })).toBeTruthy();
    expect(screen.getByText('@siti.aminah')).toBeTruthy();
    expect(screen.getByText('Mahasiswa di UIN')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Rekor pribadi' })).toBeTruthy();
    expect(screen.getByText('Mahir')).toBeTruthy();
    expect(screen.getByText('0:20')).toBeTruthy();
    for (const dilarang of [/Minggu ini/, /Di sekitarmu/, /Tips/, /Edit profil/, /Bagikan profil/, /Lihat sebagai pengunjung/, /Hanya kamu/, /Profil pribadi/]) expect(screen.queryByText(dilarang)).toBeNull();
  });

  it('profil pribadi dan nama tak ada memberi layar yang sama persis', async () => {
    const { container, unmount } = render(<HalamanProfilPublik nama="budi.pribadi" repo={repoPengunjung(async () => null)} />);
    await screen.findByRole('heading', { name: 'Profil ini tidak tersedia' });
    const pertama = container.innerHTML;
    unmount();
    const kedua = render(<HalamanProfilPublik nama="tidak.ada" repo={repoPengunjung(async () => null)} />);
    await screen.findByRole('heading', { name: 'Profil ini tidak tersedia' });
    expect(kedua.container.innerHTML).toBe(pertama);
  });

  it('gagal memuat memberi pesan gagal, bukan "tidak tersedia"', async () => {
    render(<HalamanProfilPublik nama="siti.aminah" repo={repoPengunjung(async () => { throw new Error('jaringan'); })} />);
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Profil ini tidak tersedia' })).toBeNull();
  });

  it('tanpa layanan akun (repo null) = tidak tersedia', async () => {
    render(<HalamanProfilPublik nama="siti.aminah" repo={null} />);
    expect(await screen.findByRole('heading', { name: 'Profil ini tidak tersedia' })).toBeTruthy();
  });
});

describe('pemilik: Bagikan, Jadikan publik, Lihat sebagai pengunjung', () => {
  const sesi: Sesi = { userId: 'u1', email: 'nur@tes.id', nama: 'Nur Aisyah', avatar: null, dibuatPada: '2026-08-10T00:00:00Z' };
  const rekap = (): RekapProfilSaya => ({
    rekap: publik().rekap, kecakapan: publik().kecakapan, kolomTersulit: 'pengali', rekorPribadi: publik().rekorPribadi, lencana: publik().lencana,
    mingguIni: { soal: 3, soalLalu: 1, persenMandiri: 67, persenMandiriLalu: null, xp: 40, xpLalu: 10, hari: ['2026-12-16'], hariLalu: 1, hariIni: '2026-12-16' },
  });
  const buatRepo = (awal: { publik: boolean; namaPengguna?: string | null }) => {
    const profil = { namaTampilan: 'PenaWaris', ikutPapanPeringkat: false, tampilkanAvatar: false, zonaWaktu: 'Asia/Jakarta', namaLengkap: 'Nur Aisyah', peran: 'mahasiswa' as const, institusi: 'UIN', bio: null,
      namaPengguna: 'nur.aisyah', ...awal };
    const aturPersetujuan = vi.fn(async () => {});
    const simpanProfil = vi.fn(async (baru: typeof profil) => { Object.assign(profil, baru); });
    const repo = { bagikan: { bacaPorsiLencana: async () => ({ pelajar: 0, porsi: [] }) }, pengguna: { bacaRekapProfil: async () => rekap(), bacaSekitarSaya: async () => [], bacaProfil: async () => ({ ...profil }), aturPersetujuan, simpanProfil } } as unknown as RepoAkun;
    return { repo, aturPersetujuan, simpanProfil };
  };

  it('Bagikan profil pribadi: ajakan + Jadikan publik butuh centang persetujuan; setelahnya persetujuan dicatat lalu profil publik', async () => {
    const { repo, aturPersetujuan, simpanProfil } = buatRepo({ publik: false });
    render(<HalamanProfil sesi={sesi} repo={repo} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Bagikan profil' }));
    const dialog = screen.getByRole('dialog', { name: 'Bagikan profil' });
    expect(within(dialog).getByText('Profilmu masih pribadi, jadi tautannya belum bisa dibuka orang lain.')).toBeTruthy();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Jadikan publik' }));
    expect(await within(dialog).findByText('Centang persetujuan dulu untuk menjadikan profilmu publik.')).toBeTruthy(); // tombol tidak dinonaktifkan
    expect(aturPersetujuan).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole('checkbox'));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Jadikan publik' }));
    await waitFor(() => expect(simpanProfil).toHaveBeenCalledWith(expect.objectContaining({ publik: true })));
    expect(aturPersetujuan).toHaveBeenCalledWith('profil_publik', true, expect.any(Number));
    expect(await within(dialog).findByRole('button', { name: 'Salin tautan' })).toBeTruthy();
    expect((within(dialog).getByLabelText('Tautan profil') as HTMLInputElement).value).toMatch(/\/@nur\.aisyah$/);
  });

  it('tanpa nama pengguna: tidak bisa dijadikan publik, diarahkan ke Edit profil', async () => {
    const { repo, simpanProfil } = buatRepo({ publik: false, namaPengguna: null });
    render(<HalamanProfil sesi={sesi} repo={repo} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Bagikan profil' }));
    const dialog = screen.getByRole('dialog', { name: 'Bagikan profil' });
    fireEvent.click(within(dialog).getByRole('checkbox'));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Jadikan publik' }));
    expect(await within(dialog).findByText('Isi nama pengguna lewat Edit profil dulu, lalu jadikan profilmu publik.')).toBeTruthy();
    expect(simpanProfil).not.toHaveBeenCalled();
  });

  it('profil publik: status chip, kartu pratinjau, dan Salin tautan', async () => {
    const { repo } = buatRepo({ publik: true });
    const tulis = vi.fn(async () => {});
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: tulis }, configurable: true });
    render(<HalamanProfil sesi={sesi} repo={repo} />);
    expect(await screen.findByText('Profil publik')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Bagikan profil' }));
    const dialog = screen.getByRole('dialog', { name: 'Bagikan profil' });
    expect(within(dialog).getByRole('img', { name: 'Penguasaan 15 bab' })).toBeTruthy();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Salin tautan' }));
    await waitFor(() => expect(tulis).toHaveBeenCalledWith(expect.stringMatching(/\/@nur\.aisyah$/)));
    expect(await within(dialog).findByText('Tautan tersalin')).toBeTruthy();
  });

  it('Lihat sebagai pengunjung: sama dengan tampilan publik (tanpa Minggu ini dan tips) dan bisa kembali', async () => {
    const { repo } = buatRepo({ publik: false });
    render(<HalamanProfil sesi={sesi} repo={repo} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Lihat sebagai pengunjung' }));
    expect(screen.getByText('Ini tampilan yang dilihat pengunjung profilmu.')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: /Minggu ini/ })).toBeNull();
    expect(screen.queryByText('Tips hisab')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Edit profil' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Kembali ke tampilan pemilik' }));
    expect(await screen.findByRole('heading', { name: /Minggu ini/ })).toBeTruthy();
  });

  it('Edit profil: memilih publik butuh centang persetujuan; tanpa centang tidak tersimpan', async () => {
    const { repo, aturPersetujuan, simpanProfil } = buatRepo({ publik: false });
    render(<HalamanProfil sesi={sesi} repo={repo} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Edit profil' }));
    const dialog = screen.getByRole('dialog', { name: 'Edit profil' });
    fireEvent.click(within(dialog).getByRole('radio', { name: 'Siapa pun yang punya tautannya' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));
    expect(await within(dialog).findByText('Centang persetujuan dulu untuk menjadikan profilmu publik.')).toBeTruthy();
    expect(simpanProfil).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole('checkbox'));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));
    await waitFor(() => expect(simpanProfil).toHaveBeenCalledWith(expect.objectContaining({ publik: true })));
    expect(aturPersetujuan).toHaveBeenCalledWith('profil_publik', true, expect.any(Number));
  });
});
