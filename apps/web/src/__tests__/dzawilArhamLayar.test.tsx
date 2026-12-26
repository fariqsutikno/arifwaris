// Dzawil arham di langkah Keluarga, menekan tombol yang benar-benar ada. [R14-5]
import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { expect, test } from 'vitest';
import { selesaikanJalur } from '../hubunganPohon';
import { jawabAda, tambahKerabat } from '../isian/perubahan';
import { daftarKartu } from '../isian/pertanyaan';
import { lengkapi, susun, bagian } from '../isian/__tests__/keluargaUji';
import { kasusBaru, type Kasus } from '../kasus';
import { LangkahKeluarga } from '../layar/keluarga/LangkahKeluarga';

let terakhir: Kasus;
function Uji({ awal }: { awal: Kasus }) {
  const [kasus, setKasus] = useState(awal);
  terakhir = kasus;
  return <LangkahKeluarga kasus={kasus} ubah={f => setKasus(f)} tertahan={0} />;
}
const klik = (nama: string | RegExp) => fireEvent.click(screen.getByRole('button', { name: nama }));
const radio = (nama: string) => screen.getByRole('radio', { name: nama });
const da = () => daftarKartu(terakhir)[0]!.daftar.find(p => p.id === 'dzawilArham:PEWARIS')!;
const YATIM = [['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum'], ['PEWARIS', 'ISTRI']] as const;
/** Semua pertanyaan lain sudah dijawab; yang dibuka lewat "Ubah" adalah dzawil arham. */
const bukaDzawilArham = () => {
  const awal = lengkapi(susun(kasusBaru('L'), ...YATIM.map(satu => [...satu] as Parameters<typeof susun>[1])).kasus);
  const { 'dzawilArham:PEWARIS': _, ...jawaban } = awal.jawaban!;
  render(<Uji awal={{ ...awal, jawaban }} />);
};

test('dari Ya sampai bibi tercatat, dihapus, lalu Tidak', () => {
  bukaDzawilArham();
  fireEvent.click(radio('Ya'));
  klik('Tambah kerabat dzawil arham');
  klik('Bibi dari ayah');
  fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Simpan' }));
  const bibi = da().orang[0]!;
  fireEvent.click(within(screen.getByRole('group', { name: 'Bibi dari ayah' })).getByRole('radio', { name: 'Masih hidup' }));
  expect(bagian(terakhir)[bibi]).toBe('3/4');
  klik('Ubah Bibi dari ayah');
  klik('Hapus Bibi dari ayah');
  fireEvent.click(within(screen.queryByRole('alertdialog') ?? document.body).queryByRole('button', { name: 'Hapus' }) ?? document.body);
  expect(da().orang).toEqual([]);
  fireEvent.click(radio('Tidak'));
  expect(da().kurang).toBeNull();
});

test('perantara belum ada: dialognya mengantar ke pertanyaan anak', () => {
  bukaDzawilArham();
  fireEvent.click(radio('Ya'));
  klik('Tambah kerabat dzawil arham');
  klik('Cucu');
  const dialog = screen.getByRole('alertdialog');
  expect(dialog.textContent).toContain('pertanyaan tentang anak');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Buka pertanyaan itu' }));
  expect(screen.queryByRole('alertdialog')).toBeNull();
  expect(screen.getByRole('heading', { level: 3 }).textContent).toMatch(/anak/);
});

test('mengetuk kotaknya di pohon membuka pertanyaan dzawil arham', () => {
  const awal = lengkapi(susun(kasusBaru('L'), ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum']).kasus);
  const ya = jawabAda(awal, daftarKartu(awal)[0]!.daftar.at(-1)!, true);
  const hasil = selesaikanJalur(ya.graf, 'PEWARIS', 'bibiDariAyah');
  if (!('graf' in hasil)) throw new Error('bibi gagal dibuat');
  const kasus = tambahKerabat(ya, { id: 'dzawilArham:PEWARIS' }, hasil.graf);
  const lengkap = lengkapi({ ...kasus, belumDiisi: [] });
  render(<LangkahKeluarga kasus={lengkap} ubah={() => {}} tertahan={0} fokusOrang={{ id: hasil.idBaru, kali: 1 }} />);
  expect(screen.getByRole('heading', { level: 3 }).textContent).toContain('dzawil arham');
});

test('agama dan penyebab wafat yang muncul karena bibi ditambahkan diberi tanda baru', () => {
  const awal = lengkapi(susun(kasusBaru('L'), ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum']).kasus);
  const { 'dzawilArham:PEWARIS': _, ...jawaban } = awal.jawaban!;
  render(<Uji awal={{ ...awal, jawaban }} />);
  expect(daftarKartu(terakhir)[0]!.daftar.some(p => p.id.startsWith('agama:'))).toBe(false);
  fireEvent.click(radio('Ya'));
  klik('Tambah kerabat dzawil arham');
  klik('Bibi dari ayah');
  fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Simpan' }));
  fireEvent.click(within(screen.getByRole('group', { name: 'Bibi dari ayah' })).getByRole('radio', { name: 'Masih hidup' }));
  klik(/^Lanjut/);
  expect(screen.getByRole('heading', { level: 3 }).textContent).toContain('Islam');
  expect(document.querySelector('.tanda-tambahan')?.textContent).toContain('Karena jawaban tentang');
});
