import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Sesi } from '@waris/data';
import { aminDinyalakan } from '../../amin/saklar';
import { VERSI_KEBIJAKAN_PRIVASI } from '../../akun/persetujuan';
import type { RepoAkun } from '../../akun/sinkron';
import { HalamanPengaturan } from './HalamanPengaturan';

afterEach(cleanup);
const sesi: Sesi = { userId: 'u1', email: 'a@b.id', nama: 'Nur', avatar: null };
const buatRepo = (persetujuan: { jenis: string; setuju: boolean; versi: number }[] = []) => {
  const pengguna = {
    bacaProfil: async () => ({ namaTampilan: 'Nur', ikutPapanPeringkat: true, tampilkanAvatar: false, zonaWaktu: 'Asia/Jakarta' }),
    unduhDataSaya: vi.fn(async () => ({ profil: [{ nama_lengkap: 'Nur' }], kecakapan_pengguna: [{ dimensi: 'kaidah', status: 2 }] })),
    hapusAkun: vi.fn(async () => {}), simpanProfil: vi.fn(async () => {}), aturPersetujuan: vi.fn(async () => {}), bacaPersetujuan: async () => persetujuan,
  };
  const repo = { pengguna, bagikan: { daftarMilikSaya: async () => [] }, akun: { keluar: async () => {} } } as unknown as RepoAkun;
  return { repo, pengguna };
};

describe('Halaman Pengaturan akun', () => {
  it('dikelompokkan menurut tujuan; tanpa tombol Simpan; bagian tautan tidak tampil tanpa tautan', async () => {
    const { repo } = buatRepo();
    render(<HalamanPengaturan sesi={sesi} repo={repo} />);
    for (const judul of ['Yang bisa dilihat orang lain', 'Waktu', 'Data dan izin']) expect(await screen.findByRole('heading', { name: judul })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Simpan' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Hentikan' })).toBeNull();
  });

  it('tamu: diajak masuk, tidak ada pengaturan', () => {
    const masuk = vi.fn();
    render(<HalamanPengaturan sesi={null} repo={null} masuk={masuk} />);
    fireEvent.click(screen.getByRole('button', { name: 'Masuk dengan Google' }));
    expect(masuk).toHaveBeenCalled();
    expect(screen.queryByRole('switch')).toBeNull();
  });

  it('papan peringkat: sakelar langsung mencatat persetujuan lalu menyimpan profil', async () => {
    const { repo, pengguna } = buatRepo();
    render(<HalamanPengaturan sesi={sesi} repo={repo} />);
    fireEvent.click(await screen.findByRole('switch', { name: 'Papan peringkat' }));
    expect(await screen.findByText('Tersimpan')).toBeTruthy();
    expect(pengguna.aturPersetujuan.mock.calls).toEqual([['papan_peringkat', false, VERSI_KEBIJAKAN_PRIVASI]]);
    expect(pengguna.simpanProfil).toHaveBeenCalledWith(expect.objectContaining({ ikutPapanPeringkat: false }));
  });

  it('dua perubahan cepat: yang terakhir tersimpan memuat keduanya', async () => {
    const { repo, pengguna } = buatRepo();
    render(<HalamanPengaturan sesi={sesi} repo={repo} />);
    fireEvent.click(await screen.findByRole('switch', { name: 'Papan peringkat' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Zona waktu' }), { target: { value: 'Asia/Makassar' } });
    await waitFor(() => expect(pengguna.simpanProfil).toHaveBeenCalledTimes(2));
    expect(pengguna.simpanProfil).toHaveBeenLastCalledWith(expect.objectContaining({ ikutPapanPeringkat: false, zonaWaktu: 'Asia/Makassar' }));
  });

  it('gagal menyimpan: sakelar kembali ke keadaan di server dan pesannya tampil', async () => {
    const { repo, pengguna } = buatRepo();
    pengguna.simpanProfil.mockRejectedValueOnce(new Error('luring'));
    render(<HalamanPengaturan sesi={sesi} repo={repo} />);
    fireEvent.click(await screen.findByRole('switch', { name: 'Papan peringkat' }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/belum tersimpan/);
    await waitFor(() => expect(screen.getByRole('switch', { name: 'Papan peringkat' }).getAttribute('aria-checked')).toBe('true'));
  });

  it('Unduh dataku memanggil unduhDataSaya dan menyimpan berkas JSON berisi data profil dan kecakapan', async () => {
    const { repo, pengguna } = buatRepo();
    let isiBlob = '';
    URL.createObjectURL = (blob: Blob) => { const baca = new FileReader(); baca.onload = () => { isiBlob = String(baca.result); }; baca.readAsText(blob); return 'blob:x'; };
    URL.revokeObjectURL = () => {};
    render(<HalamanPengaturan sesi={sesi} repo={repo} />);
    fireEvent.click(await screen.findByRole('button', { name: /Unduh dataku/ }));
    await waitFor(() => expect(pengguna.unduhDataSaya).toHaveBeenCalled());
    await waitFor(() => expect(isiBlob).toContain('kecakapan_pengguna'));
    expect(isiBlob).toContain('nama_lengkap');
  });

  it('izin AMIN: bisa dicabut walau saklar AMIN mati; dicatat sebagai persetujuan ai_konteks', async () => {
    expect(aminDinyalakan()).toBe(false);
    const { repo, pengguna } = buatRepo([{ jenis: 'ai_konteks', setuju: true, versi: 9 }]);
    render(<HalamanPengaturan sesi={sesi} repo={repo} />);
    const sakelar = await screen.findByRole('switch', { name: 'Izin AMIN' });
    expect(sakelar.getAttribute('aria-checked')).toBe('true');
    fireEvent.click(sakelar);
    await waitFor(() => expect(pengguna.aturPersetujuan.mock.calls).toEqual([['ai_konteks', false, VERSI_KEBIJAKAN_PRIVASI]]));
  });

  it('izin AMIN: tidak tampil bila belum pernah diberikan; yang sudah dicabut tampil mati', async () => {
    const { unmount } = render(<HalamanPengaturan sesi={sesi} repo={buatRepo().repo} />);
    await screen.findByRole('button', { name: /Unduh dataku/ });
    expect(screen.queryByRole('switch', { name: 'Izin AMIN' })).toBeNull();
    unmount();
    render(<HalamanPengaturan sesi={sesi} repo={buatRepo([{ jenis: 'ai_konteks', setuju: false, versi: 9 }]).repo} />);
    expect((await screen.findByRole('switch', { name: 'Izin AMIN' })).getAttribute('aria-checked')).toBe('false');
  });

  it('percakapan AMIN lama: tautan baca/hapus hanya muncul bila ada percakapan', async () => {
    const { repo } = buatRepo();
    const denganAmin = (daftar: unknown[]) => ({ ...repo, amin: { bacaDaftarPercakapanAmin: async () => daftar } }) as unknown as RepoAkun;
    const { unmount } = render(<HalamanPengaturan sesi={sesi} repo={denganAmin([{ id: 'p' }])} />);
    expect((await screen.findByRole('link', { name: /Percakapan AMIN/ })).getAttribute('href')).toBe('#/amin');
    unmount();
    render(<HalamanPengaturan sesi={sesi} repo={denganAmin([])} />);
    await screen.findByRole('button', { name: /Unduh dataku/ });
    expect(screen.queryByRole('link', { name: /Percakapan AMIN/ })).toBeNull();
  });

  it('Hapus akun: salah ketik memunculkan pesan dan tidak menghapus; ketikan benar menghapus', async () => {
    const { repo, pengguna } = buatRepo();
    const muatUlang = vi.fn();
    Object.defineProperty(window, 'location', { value: { ...window.location, reload: muatUlang }, writable: true });
    render(<HalamanPengaturan sesi={sesi} repo={repo} />);
    fireEvent.click(await screen.findByRole('button', { name: /Hapus akun/ }));
    const dialog = await screen.findByRole('alertdialog');
    const tombol = dialog.querySelectorAll('button');
    const lanjut = tombol[tombol.length - 1]!;
    expect((lanjut as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(lanjut);
    expect(await screen.findByText('Ketik persis: hapus akunku')).toBeTruthy();
    expect(pengguna.hapusAkun).not.toHaveBeenCalled();
    fireEvent.change(dialog.querySelector('input')!, { target: { value: 'hapus akunku' } });
    fireEvent.click(lanjut);
    await waitFor(() => expect(pengguna.hapusAkun).toHaveBeenCalled());
  });
});
