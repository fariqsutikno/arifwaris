import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Sesi } from '@waris/data';
import { ModalProfil } from './ModalProfil';
import type { RepoAkun } from './sinkron';

afterEach(cleanup);
const sesi: Sesi = { userId: 'u1', email: 'a@b.id', nama: 'Nur', avatar: null };
const buatRepo = () => {
  const pengguna = {
    bacaProfil: async () => ({ namaTampilan: 'Nur', ikutPapanPeringkat: true, tampilkanAvatar: false, zonaWaktu: 'Asia/Jakarta' }),
    unduhDataSaya: vi.fn(async () => ({ profil: [{ nama_lengkap: 'Nur' }], kecakapan_pengguna: [{ dimensi: 'kaidah', status: 2 }] })),
    hapusAkun: vi.fn(async () => {}), simpanProfil: vi.fn(async () => {}), aturPersetujuan: vi.fn(async () => {}),
  };
  const repo = { pengguna, bagikan: { daftarMilikSaya: async () => [] }, akun: { keluar: async () => {} } } as unknown as RepoAkun;
  return { repo, pengguna };
};

describe('Pengaturan akun (regrup §9.3)', () => {
  it('kelompok: papan peringkat, zona waktu, tautan, data dan privasi; Simpan tidak pernah nonaktif', async () => {
    const { repo } = buatRepo();
    render(<ModalProfil sesi={sesi} repo={repo} saatTutup={() => {}} saatTersimpan={() => {}} />);
    for (const judul of ['Papan peringkat', 'Zona waktu', 'Tautan yang sedang dibagikan', 'Data dan privasi']) expect(await screen.findByRole('heading', { name: judul })).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Simpan' }) as HTMLButtonElement).disabled).toBe(false);
  });

  it('Unduh dataku memanggil unduhDataSaya dan menyimpan berkas JSON berisi data profil dan kecakapan', async () => {
    const { repo, pengguna } = buatRepo();
    let isiBlob = '';
    URL.createObjectURL = (blob: Blob) => { const baca = new FileReader(); baca.onload = () => { isiBlob = String(baca.result); }; baca.readAsText(blob); return 'blob:x'; };
    URL.revokeObjectURL = () => {};
    render(<ModalProfil sesi={sesi} repo={repo} saatTutup={() => {}} saatTersimpan={() => {}} />);
    fireEvent.click(await screen.findByRole('button', { name: /Unduh dataku/ }));
    await waitFor(() => expect(pengguna.unduhDataSaya).toHaveBeenCalled());
    await waitFor(() => expect(isiBlob).toContain('kecakapan_pengguna'));
    expect(isiBlob).toContain('nama_lengkap');
  });

  it('percakapan AMIN lama: tautan baca/hapus hanya muncul bila ada percakapan', async () => {
    const { repo } = buatRepo();
    const denganAmin = (daftar: unknown[]) => ({ ...repo, amin: { bacaDaftarPercakapanAmin: async () => daftar } }) as unknown as RepoAkun;
    const { unmount } = render(<ModalProfil sesi={sesi} repo={denganAmin([{ id: 'p' }])} saatTutup={() => {}} saatTersimpan={() => {}} />);
    expect((await screen.findByRole('link', { name: /Percakapan AMIN/ })).getAttribute('href')).toBe('#/amin');
    unmount();
    render(<ModalProfil sesi={sesi} repo={denganAmin([])} saatTutup={() => {}} saatTersimpan={() => {}} />);
    await screen.findByRole('button', { name: /Unduh dataku/ });
    expect(screen.queryByRole('link', { name: /Percakapan AMIN/ })).toBeNull();
  });

  it('Hapus akun: salah ketik memunculkan pesan dan tidak menghapus; ketikan benar menghapus', async () => {
    const { repo, pengguna } = buatRepo();
    const muatUlang = vi.fn();
    Object.defineProperty(window, 'location', { value: { ...window.location, reload: muatUlang }, writable: true });
    render(<ModalProfil sesi={sesi} repo={repo} saatTutup={() => {}} saatTersimpan={() => {}} />);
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
