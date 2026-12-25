import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import { buatMemori, buatMemoriPengguna } from '@waris/data';
import { tambahAhliWaris } from '../checklist';
import { keJson, type Kasus, kasusBaru } from '../kasus';
import { sudahDibagikan } from '../bagikanLokal';
import { SLUG_BAGIKAN_TAUTAN } from '../rute';
import { DialogBagikan } from '../layar/DialogBagikan';
import { isian, jawabSisanya, tambahAnak, tambahOrang } from './fixtures/isian';
import { KasusDibagikan } from '../layar/KasusDibagikan';

const kasus = () => {
  const dasar = kasusBaru('L', 'latihan');
  return { ...dasar, tirkah: { ...dasar.tirkah, kotor: 24_000_000n }, graf: tambahAhliWaris(dasar.graf, 'PEWARIS', 'ISTRI') };
};
const pemilik = { userId: 'u1', email: 'pemilik@tes.local' };

function siapkan() {
  const bersama = buatMemori();
  const { bagikan, pengguna, peringkat } = buatMemoriPengguna(bersama);
  bersama.masukSebagai(pemilik);
  return { bersama, bagikan, repo: { akun: bersama.akun, pengguna, peringkat, bagikan } };
}
beforeEach(() => localStorage.clear());

const pilihAkses = async (nama: RegExp) => fireEvent.click(await screen.findByRole('radio', { name: nama }));
const simpanDanKonfirmasi = async (tombol: string) => {
  fireEvent.click(screen.getByRole('button', { name: tombol }));
  fireEvent.click(await screen.findByRole('button', { name: 'Ya, simpan' }));
};

test('bawaan Hanya saya: tanpa tautan dan tanpa tombol simpan; memilih membagikan menampilkan tautan', async () => {
  const { bagikan } = siapkan();
  render(<DialogBagikan idRiwayat="r1" kasus={kasus()} repo={bagikan} saatTutup={() => {}} />);
  expect(await screen.findByRole('radio', { name: /Hanya saya/ })).toHaveProperty('checked', true);
  expect(screen.queryByRole('textbox', { name: 'Tautan' })).toBeNull();
  expect(screen.getByText(/Kasus ini tidak dibagikan/)).toBeTruthy();
  await pilihAkses(/Siapa saja/);
  expect(screen.getByRole('textbox', { name: 'Tautan' })).toBeTruthy();
});

test('akses email: nama tautan bisa diketik dengan status tersedia/dipakai', async () => {
  const { bagikan } = siapkan();
  await bagikan.simpan('lain', { slug: 'sama', akses: 'email', email: [] }, {});
  render(<DialogBagikan idRiwayat="r1" kasus={kasus()} repo={bagikan} saatTutup={() => {}} />);
  await pilihAkses(/Email tertentu/);
  const isian = screen.getByRole('textbox', { name: 'Tautan' });
  fireEvent.change(isian, { target: { value: 'Sama' } });
  expect(await screen.findByText('Sudah dipakai kasus lain. Coba nama lain.')).toBeTruthy();
  fireEvent.change(isian, { target: { value: 'kasus-pak-budi' } });
  expect(await screen.findByText('Nama tautan ini tersedia.')).toBeTruthy();
});

test('akses tautan: alamat acak hanya-baca; membuat tautan lewat konfirmasi lalu menyalin', async () => {
  const { bagikan } = siapkan();
  render(<DialogBagikan idRiwayat="r1" kasus={kasus()} repo={bagikan} saatTutup={() => {}} />);
  await pilihAkses(/Siapa saja/);
  const isian = screen.getByRole('textbox', { name: 'Tautan' }) as HTMLInputElement;
  expect(isian.readOnly).toBe(true);
  expect(isian.value).toMatch(SLUG_BAGIKAN_TAUTAN);
  expect(screen.getByRole('button', { name: 'Salin' })).toHaveProperty('disabled', true);
  fireEvent.click(screen.getByRole('button', { name: 'Selesai' }));
  // Belum tersimpan sebelum dikonfirmasi.
  expect(await bagikan.bacaPengaturan('r1')).toBeNull();
  expect(screen.getByText(/Siapa saja yang punya tautan ini akan bisa melihat/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Ya, simpan' }));
  expect(await screen.findByText(/Tautan aktif/, { selector: 'p.catatan-info.sukses' })).toBeTruthy();
  expect(sudahDibagikan('r1')).toBe(true);
  expect(await bagikan.bacaPengaturan('r1')).toEqual({ slug: isian.value, akses: 'tautan', email: [] });
  expect(screen.getByRole('button', { name: /Salin|Tersalin/ })).toHaveProperty('disabled', false);
  expect(screen.getByRole('link', { name: /Pratinjau sebagai penerima/ })).toBeTruthy();
  expect(screen.getByText('Hanya lihat')).toBeTruthy();
});

test('beralih dari email bernama bebas ke tautan: alamat diganti acak dan peringatan tautan lama muncul', async () => {
  const { bagikan } = siapkan();
  await bagikan.simpan('r1', { slug: 'kasus-teman', akses: 'email', email: ['a@b.co'] }, {});
  render(<DialogBagikan idRiwayat="r1" kasus={kasus()} repo={bagikan} saatTutup={() => {}} />);
  await pilihAkses(/Siapa saja/);
  expect((screen.getByRole('textbox', { name: 'Tautan' }) as HTMLInputElement).value).toMatch(SLUG_BAGIKAN_TAUTAN);
  fireEvent.click(screen.getByRole('button', { name: 'Selesai' }));
  expect(await screen.findByText(/Tautan lama \(kasus-teman\) berhenti berfungsi/)).toBeTruthy();
});

test('memilih Hanya saya lalu menyimpan menghentikan pembagian (dengan konfirmasi)', async () => {
  const { bagikan } = siapkan();
  await bagikan.simpan('r1', { slug: 'umum', akses: 'tautan', email: [] }, {});
  const saatTutup = vi.fn();
  render(<DialogBagikan idRiwayat="r1" kasus={kasus()} repo={bagikan} saatTutup={saatTutup} />);
  await pilihAkses(/Hanya saya/);
  fireEvent.click(screen.getByRole('button', { name: 'Berhenti membagikan' }));
  expect(screen.getByText(/Pembagian dihentikan/)).toBeTruthy();
  expect(await bagikan.bacaPengaturan('r1')).not.toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Kembali' }));
  expect(await bagikan.bacaPengaturan('r1')).not.toBeNull();
  await simpanDanKonfirmasi('Berhenti membagikan');
  await waitFor(async () => expect(await bagikan.bacaPengaturan('r1')).toBeNull());
  expect(saatTutup).toHaveBeenCalled();
});

test('akses email: tombol aktif hanya bila email sah, kesalahan ditunjuk saat mengetik', async () => {
  const { bagikan } = siapkan();
  render(<DialogBagikan idRiwayat="r1" kasus={kasus()} repo={bagikan} saatTutup={() => {}} />);
  await pilihAkses(/Email tertentu/);
  await screen.findByText('Nama tautan ini tersedia.');
  expect(screen.getByRole('button', { name: 'Selesai' })).toHaveProperty('disabled', true);
  fireEvent.change(screen.getByRole('textbox', { name: 'Email yang boleh membuka' }), { target: { value: 'bukan-email' } });
  expect(screen.getByText('Penulisan email “bukan-email” belum benar.')).toBeTruthy();
  fireEvent.change(screen.getByRole('textbox', { name: 'Email yang boleh membuka' }), { target: { value: 'a@b.co, c@d.co' } });
  expect(screen.getByText(/2 email/)).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Selesai' })).toHaveProperty('disabled', false);
});

test('klik di luar dialog berisian tidak menutupnya (GAY-054); tombol Tutup menutup', async () => {
  const { bagikan } = siapkan();
  const saatTutup = vi.fn();
  render(<DialogBagikan idRiwayat="r1" kasus={kasus()} repo={bagikan} saatTutup={saatTutup} />);
  const dialog = await screen.findByRole('dialog');
  expect(screen.getAllByRole('button', { name: 'Tutup' })).toHaveLength(2); // tombol X di kepala dan Tutup di kaki
  fireEvent.mouseDown(screen.getByRole('radio', { name: /Hanya saya/ }));
  expect(saatTutup).not.toHaveBeenCalled();
  fireEvent.mouseDown(dialog);
  fireEvent.click(dialog);
  expect(saatTutup).not.toHaveBeenCalled();
  fireEvent.click(screen.getAllByRole('button', { name: 'Tutup' })[1]!);
  expect(saatTutup).toHaveBeenCalledTimes(1);
});

test('penerima: tautan umum tampil, slug asing tidak ditemukan, akses email minta masuk', async () => {
  const { bersama, bagikan, repo } = siapkan();
  await bagikan.simpan('r1', { slug: 'umum', akses: 'tautan', email: [] }, JSON.parse(keJson(kasus())));
  await bagikan.simpan('r2', { slug: 'teman', akses: 'email', email: ['teman@tes.local'] }, JSON.parse(keJson(kasus())));
  bersama.masukSebagai(null);

  const umum = render(<KasusDibagikan slug="umum" repo={repo} menunggu={false} saatSalin={() => {}} />);
  expect(await screen.findByRole('button', { name: /Salin ke riwayatku/ })).toBeTruthy();
  umum.unmount();

  const asing = render(<KasusDibagikan slug="tidak-ada" repo={repo} menunggu={false} saatSalin={() => {}} />);
  expect(await screen.findByText('Kasus tidak ditemukan')).toBeTruthy();
  asing.unmount();

  render(<KasusDibagikan slug="teman" repo={repo} menunggu={false} saatMasuk={() => {}} saatSalin={() => {}} />);
  expect(await screen.findByText('Masuk dulu untuk membuka kasus ini')).toBeTruthy();
});

// Pertanyaan yang baru ada (dzawil arham; saudara yang hanya mengurangi) tidak boleh menutup tautan yang sudah beredar.
const berharta = (awal: Kasus): Kasus => ({ ...awal, tirkah: { ...awal.tirkah, kotor: 1_000_000n }, saya: null, pintu: 'baru' });
/** Tautan versi 4: jawaban per kelompok, tanpa `jawaban`. */
const lama = (awal: Kasus, kelompok = ['pasangan', 'anak', 'orangTua', 'halLain']): Kasus =>
  ({ ...berharta(awal), versi: 4, jawaban: undefined, kelompokDijawab: { PEWARIS: kelompok } }) as unknown as Kasus;

const SEMUA = ['pasangan', 'anak', 'orangTua', 'kakekNenek', 'saudara', 'jauh', 'halLain'];
const anakWafatSesudah = (kelompok: string[]): Kasus => {
  const anak = tambahOrang(isian({ pasangan: true }), 'anak', 'ANAK_LK', 'hidup');
  const kasus = lama(anak.kasus, kelompok);
  return { ...kasus, urutanWafat: [anak.id] };
};

/** Almarhumah dengan ayah, ibu, suami, dan anak laki-laki; suaminya wafat sesudahnya. */
const suamiWafatSesudah = (kartuSuami?: string[]): Kasus => {
  const awal = isian({ kelamin: 'P', pasangan: true, anak: ['ANAK_LK'] });
  const suami = awal.graf.pernikahan.find(n => n.idIstri === awal.graf.idPewaris)!.idSuami;
  const kasus = lama(awal);
  const [idAnak, anak] = Object.entries(kasus.graf.orang).find(([, o]) => o.idIbu === awal.graf.idPewaris)!;
  const graf = { ...kasus.graf, orang: { ...kasus.graf.orang, [idAnak]: { ...anak, idAyah: suami } } };
  return { ...kasus, graf, urutanWafat: [suami], kelompokDijawab: { PEWARIS: ['pasangan', 'anak', 'orangTua', 'halLain'], ...(kartuSuami && { [suami]: kartuSuami }) } } as unknown as Kasus;
};

test.each<[string, () => Kasus, boolean]>([
  ['lama: suami wafat sesudahnya, sudah lengkap', () => suamiWafatSesudah(['anakBersama', 'orangTua', 'halLain']), true],
  ['lama, setengah jadi: suami wafat sesudahnya, keluarganya belum ditanya', () => suamiWafatSesudah(), false],
  ['lama: ayah dan ibu saja', () => lama(isian({})), true],
  ['lama: istri saja', () => lama(jawabSisanya(isian({ pasangan: true, ayah: 'wafat', ibu: 'wafat' })), SEMUA), true],
  ['lama: cucu dari anak perempuan, dzawil arham belum ditanya', () => {
    const putri = tambahOrang(isian({ ayah: 'wafat', ibu: 'wafat' }), 'anak', 'ANAK_PR', 'wafat');
    return lama(jawabSisanya(tambahAnak(putri.kasus, putri.id, 'ANAK_PR').kasus), SEMUA);
  }, true],
  ['lama, setengah jadi: orang tua belum dijawab', () => lama(isian({ pasangan: true }), ['pasangan', 'anak']), false],
  ['lama, setengah jadi: hanya istri yang dijawab', () => lama(isian({ pasangan: true }), ['pasangan']), false],
  ['lama, setengah jadi: saudara yang mewarisi belum dijawab', () => lama(isian({ pasangan: true, ayah: 'wafat' })), false],
  ['lama, setengah jadi: anak wafat sesudahnya, keluarganya belum ditanya', () => anakWafatSesudah(SEMUA), false],
  ['baru, setengah jadi: saudara yang mewarisi belum dijawab', () => berharta(isian({ pasangan: true, ayah: 'wafat' })), false],
])('penerima tautan, kasus %s', async (_, buat, tampil) => {
  const { bersama, bagikan, repo } = siapkan();
  await bagikan.simpan('r1', { slug: 'k', akses: 'tautan', email: [] }, JSON.parse(keJson(buat())));
  bersama.masukSebagai(null);
  render(<KasusDibagikan slug="k" repo={repo} menunggu={false} saatSalin={() => {}} />);
  expect(await screen.findByRole(tampil ? 'button' : 'heading', { name: tampil ? /Salin ke riwayatku/ : 'Kasus ini belum lengkap' })).toBeTruthy();
});
