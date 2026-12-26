// Pohon di langkah Keluarga: pilihan harta, warna dan legenda, tooltip (kursor, fokus, Escape), menekan kotak,
// pohon lengkap dengan kelompok lipat, dan aturan CSS mockup yang pernah tertinggal.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ubahNama } from '../checklist';
import { kasusBaru, type Kasus } from '../kasus';
import { keadaanAwal, pengurangKeadaan, type Aksi, type KeadaanAplikasi } from '../keadaan';
import { daftarKartu } from '../isian/pertanyaan';
import { isi, lengkapi } from '../isian/__tests__/keluargaUji';
import { EKSTREM, keluargaEkstrem } from '../isian/pohon/__tests__/ekstrem';
import { Wizard } from '../layar/Wizard';
import { PohonIsian } from '../layar/keluarga/PohonIsian';

beforeEach(() => { localStorage.clear(); localStorage.setItem('arif-waris:tur:wizard', '1'); });
const LAYAR_AWAL = [window.innerWidth, window.innerHeight] as const;
const aturLayar = (lebar: number, tinggi: number) => act(() => {
  Object.assign(window, { innerWidth: lebar, innerHeight: tinggi });
  window.dispatchEvent(new Event('resize'));
});
afterEach(() => {
  vi.restoreAllMocks();
  aturLayar(...LAYAR_AWAL);
});

const ahmad = (): Kasus => {
  const kasus = kasusBaru('L');
  return { ...kasus, pintu: 'baru', tirkah: { ...kasus.tirkah, kotor: 1_000_000n }, graf: ubahNama(kasus.graf, 'PEWARIS', 'Ahmad') };
};
/** Istri Siti; ayah Hasan wafat sesudah Ahmad; ibu Aminah hidup. */
const ayahWafatBelakangan = () => {
  let kasus = isi(ahmad(), 'PEWARIS', 'ISTRI', 'hidup', { nama: 'Siti' }).kasus;
  kasus = isi(kasus, 'PEWARIS', 'AYAH', 'sesudah', { nama: 'Hasan' }).kasus;
  return isi(kasus, 'PEWARIS', 'IBU', 'hidup', { nama: 'Aminah' }).kasus;
};
const idNama = (kasus: Kasus, nama: string) => Object.values(kasus.graf.orang).find(o => o.nama === nama)!.id;

const samping = () => document.querySelector<HTMLElement>('.pohon-samping')!;
const kotak = (nama: string, di: ParentNode = samping()) => [...di.querySelectorAll<HTMLElement>('.simpul')].find(satu => satu.querySelector('b')!.textContent === nama)!;
const warna = (nama: string) => kotak(nama).className.match(/w-(\S+)/)![1];
const legenda = () => [...samping().querySelectorAll('.legenda-pohon li')].map(li => li.lastChild!.textContent);
const tekan = (tombol: Element) => fireEvent.click(tombol);
const bukaPenuh = () => tekan(screen.getByRole('button', { name: 'Lihat pohon lengkap' }));
const penuh = () => document.querySelector<HTMLElement>('.pohon-penuh')!;

const gambar = (kasus: Kasus, sedangDiisi = 'PEWARIS', saatPilih = vi.fn()) => render(<PohonIsian kasus={kasus} sedangDiisi={sedangDiisi} saatPilih={saatPilih} />);

test('pilihan harta mengikuti kartu yang diisi; warna berubah, bentuk pohon tetap', () => {
  const kasus = lengkapi(ayahWafatBelakangan());
  gambar(kasus, idNama(kasus, 'Hasan'));
  const letak = () => [...samping().querySelectorAll<HTMLElement>('.tempat')].map(satu => satu.style.cssText);
  expect(screen.getByRole('radio', { name: 'Harta Hasan' }).getAttribute('aria-checked')).toBe('true');
  expect([warna('Hasan'), warna('Ahmad')]).toEqual(['almarhum', 'wafat']);
  const awal = letak();
  tekan(screen.getByRole('radio', { name: 'Harta Ahmad' }));
  expect([warna('Hasan'), warna('Ahmad'), warna('Siti'), warna('Aminah')]).toEqual(['dapat', 'almarhum', 'dapat', 'dapat']);
  expect(letak()).toEqual(awal);
  expect(legenda()).toEqual(['Pemilik harta', 'Mendapat bagian', 'Laki-laki', 'Perempuan']);
  expect([...samping().querySelectorAll('.legenda-pohon .lambang')].map(i => i.getAttribute('aria-hidden'))).toEqual(['true', 'true']);
});

test('belum lengkap: tidak ada yang tampak wafat atau tidak mendapat tanpa dijawab; legenda hanya yang tampil', () => {
  gambar(isi(ahmad(), 'PEWARIS', 'SAUDARA_KANDUNG').kasus);
  expect([...samping().querySelectorAll('.w-wafat')]).toEqual([]);
  // Ayah dan ibu hanya penghubung: belum diisi, bukan wafat.
  expect(samping().querySelectorAll('.simpul.w-belum').length).toBe(2);
  expect(samping().textContent).not.toContain('sudah wafat');
  expect(legenda()).toContain('Belum lengkap');
  expect(legenda()).not.toContain('Sudah wafat');
  expect(document.querySelector('.pilih-harta')).toBeNull();
});

test('hanya almarhum: tidak ada pohon; janin disebut Janin, dalam kandungan', () => {
  const { container, unmount } = gambar(ahmad());
  expect(container.firstChild).toBeNull();
  unmount();
  const istri = isi(ahmad(), 'PEWARIS', 'ISTRI', 'hidup', { nama: 'Siti' });
  const janin = isi(istri.kasus, 'PEWARIS', 'ANAK_LK', 'hidup', { ubah: { statusHidup: 'dalamKandungan', idIbu: istri.id } });
  gambar(janin.kasus);
  const satu = samping().querySelector(`[data-orang="${janin.id}"]`)!;
  expect(satu.querySelector('b')!.textContent).toBe('Janin');
  expect(satu.textContent).toContain('dalam kandungan');
});

test('tooltip satu orang: keterangan, satu blok per harta, muncul saat fokus dan tertutup dengan Escape', () => {
  gambar(ayahWafatBelakangan());
  fireEvent.pointerOver(kotak('Hasan'));
  const blok = () => [...screen.getByRole('tooltip').querySelectorAll('.tiap-harta li')].map(li => [...li.querySelector('div')!.children].map(el => el.textContent));
  expect(screen.getByRole('tooltip').textContent).toContain('Wafat sesudah Ahmad');
  expect(blok()[0]![0]).toBe('Harta Ahmad');
  fireEvent.pointerLeave(samping());
  expect(screen.queryByRole('tooltip')).toBeNull();
  fireEvent.focus(kotak('Siti'));
  expect(blok().map(satu => satu[0])).toEqual(['Harta Ahmad', 'Harta Hasan']);
  expect(kotak('Siti').getAttribute('aria-describedby')).toBe(screen.getByRole('tooltip').id);
  fireEvent.keyDown(kotak('Siti'), { key: 'Escape' });
  expect(screen.queryByRole('tooltip')).toBeNull();
  expect(kotak('Siti').hasAttribute('aria-describedby')).toBe(false);
});

test('jawaban kosong: kotak putus-putus dan "Klik untuk menjawab"; pewaris bukan tombol tetapi bisa difokus', () => {
  const istri = isi(ahmad(), 'PEWARIS', 'ISTRI', 'hidup', { nama: 'Siti' });
  gambar(isi(istri.kasus, 'PEWARIS', 'ANAK_LK', 'wafat', { nama: 'Ali' }).kasus);
  fireEvent.pointerOver(kotak('Ali'));
  const tooltip = screen.getByRole('tooltip');
  expect(tooltip.querySelector('.kosong-isi')).not.toBeNull();
  expect(tooltip.textContent).toContain('Klik untuk menjawab');
  expect(kotak('Ahmad').tagName).toBe('DIV');
  expect(kotak('Ahmad').getAttribute('tabindex')).toBe('0');
});

test('pohon lengkap: tooltip tanpa ajakan klik; Escape menutup tooltip dulu, lalu layar penuh', () => {
  gambar(ayahWafatBelakangan());
  screen.getByRole('button', { name: 'Lihat pohon lengkap' }).focus();
  bukaPenuh();
  fireEvent.pointerOver(kotak('Hasan', penuh()));
  expect(screen.getByRole('tooltip').querySelector('.kaki-tooltip')).toBeNull();
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('tooltip')).toBeNull();
  expect(penuh()).not.toBeNull();
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(document.querySelector('.pohon-penuh')).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Lihat pohon lengkap' }));
});

/** Anak dari pasangan yang sama yang tampil sebagai kotak, menurut letak atasnya. */
const barisAnak = (kasus: Kasus) => {
  const grup = new Map<string, Set<string>>();
  for (const o of Object.values(kasus.graf.orang)) {
    const tempat = penuh().querySelector(`[data-orang="${o.id}"]`)?.closest<HTMLElement>('.tempat');
    if (tempat && (o.idAyah || o.idIbu)) grup.set(`${o.idAyah}|${o.idIbu}`, (grup.get(`${o.idAyah}|${o.idIbu}`) ?? new Set()).add(tempat.style.top));
  }
  return [...grup.values()];
};
const BESAR = () => keluargaEkstrem(EKSTREM.find(satu => satu.nama === 'Dua istri, tiga generasi')!.ukuran).kasus;

test('laptop 1366: pohon lengkap melebar per generasi; kelompok yang dibuka tidak membuka yang lain', () => {
  const kasus = BESAR();
  aturLayar(1366, 768);
  gambar(kasus);
  bukaPenuh();
  const kelompok = () => [...penuh().querySelectorAll('[data-ringkas]')].map(satu => satu.querySelector('b')!.textContent);
  const awal = kelompok();
  expect(awal.length).toBeGreaterThan(1);
  expect(barisAnak(kasus).length).toBeGreaterThan(0);
  expect(barisAnak(kasus).filter(y => y.size > 1)).toEqual([]);
  tekan(penuh().querySelector('[data-ringkas]')!);
  expect(kelompok()).toEqual(expect.arrayContaining(awal.slice(1)));
  expect(barisAnak(kasus).filter(y => y.size > 1)).toEqual([]);
  tekan(within(penuh()).getByRole('button', { name: /Tampilkan semua orang/ }));
  expect(kelompok()).toEqual([]);
  tekan(within(penuh()).getByRole('button', { name: /Sembunyikan lagi/ }));
  expect(kelompok()).toEqual(awal);
}, 60_000);

test('HP 390: pohon lengkap tetap tampil dan dilipat', () => {
  aturLayar(390, 844);
  gambar(BESAR());
  bukaPenuh();
  expect(penuh().querySelectorAll('[data-ringkas]').length).toBeGreaterThan(1);
}, 60_000);

test('di langkah Keluarga: menekan kotak orang membuka pertanyaannya; harta mengikuti kartu', () => {
  const kasus = lengkapi(ayahWafatBelakangan());
  function Papan() {
    const [keadaan, setKeadaan] = useState<KeadaanAplikasi>(() => pengurangKeadaan(keadaanAwal(kasus, null), { jenis: 'KE_LANGKAH', langkah: 3 }));
    return <Wizard keadaan={keadaan} kirim={(aksi: Aksi) => setKeadaan(k => pengurangKeadaan(k, aksi))} />;
  }
  render(<Papan />);
  const siti = idNama(kasus, 'Siti');
  const p = daftarKartu(kasus).flatMap(k => k.daftar).find(satu => satu.orang.includes(siti))!;
  tekan(within(samping()).getByRole('button', { name: 'Ke isian Siti' }));
  expect(document.querySelector('.tanya-terbuka h3')!.textContent).toBe(p.teks);
  expect(screen.getByRole('radio', { name: 'Harta Ahmad' }).getAttribute('aria-checked')).toBe('true');
  tekan(screen.getByRole('button', { name: 'Ubah keluarga Hasan' }));
  expect(screen.getByRole('radio', { name: 'Harta Hasan' }).getAttribute('aria-checked')).toBe('true');
});

test('CSS mockup yang pernah tertinggal: kerangka posisi, letak garis, tulisan tidak terblok, kata tidak patah', () => {
  const css = readFileSync(join(__dirname, '../gaya/pohonKeluarga.css'), 'utf8');
  expect(css).toMatch(/\.pohon-baru \.bagan\{position:relative\}/);
  expect(css).toMatch(/\.pohon-baru \.bagan \.tempat\{position:absolute\}/);
  expect(css).toMatch(/\.pohon-baru \.pohon-penuh-panggung\{user-select:none/);
  expect(css).toMatch(/\.tak-terpotong\{white-space:nowrap\}/);
});

test('pilihan harta dilupakan begitu pindah kartu, juga sesudah kembali', () => {
  const kasus = lengkapi(ayahWafatBelakangan());
  const hasan = idNama(kasus, 'Hasan');
  const { rerender } = gambar(kasus, hasan);
  const terpilih = () => screen.getByRole('radio', { checked: true }).textContent;
  tekan(screen.getByRole('radio', { name: 'Harta Ahmad' }));
  rerender(<PohonIsian kasus={kasus} sedangDiisi="PEWARIS" saatPilih={vi.fn()} />);
  rerender(<PohonIsian kasus={kasus} sedangDiisi={hasan} saatPilih={vi.fn()} />);
  expect(terpilih()).toBe('Harta Hasan');
});

test('kartu harta belum dijawab: tidak disebut baitul mal, legenda penerima "Sementara"', () => {
  const kasus = ayahWafatBelakangan();
  gambar(kasus, idNama(kasus, 'Hasan'));
  for (const nama of ['Aminah', 'Siti']) {
    fireEvent.pointerOver(kotak(nama));
    const teks = screen.getByRole('tooltip').textContent!;
    expect(teks).not.toContain('baitul mal');
    expect(teks).toMatch(/Dihitung sesudah semua terjawabTinggal \d+ pertanyaan lagi/);
    expect(warna(nama)).toBe('tidak-dapat');
  }
  expect(legenda()).toContain('Masih hidup');
  tekan(screen.getByRole('radio', { name: 'Harta Ahmad' }));
  expect(samping().querySelector('.simpul.w-dapat')).not.toBeNull();
  expect(legenda()).toContain('Sementara: mendapat bagian');
  expect(legenda()).not.toContain('Mendapat bagian');
});

test('kotak orang yang masih hidup tidak menulis "masih hidup", samping maupun layar penuh', () => {
  gambar(ayahWafatBelakangan());
  bukaPenuh();
  for (const di of [samping(), penuh()]) {
    expect([...di.querySelectorAll('.simpul')].map(satu => satu.textContent).join()).not.toMatch(/masih hidup/i);
    expect(kotak('Hasan', di).textContent).toContain('wafat belakangan');
  }
});

test('hilang dan dalam kandungan tidak diwakili legenda "Masih hidup"', () => {
  const istri = isi(ahmad(), 'PEWARIS', 'ISTRI', 'hidup', { nama: 'Siti' });
  const janin = isi(istri.kasus, 'PEWARIS', 'ANAK_LK', 'hidup', { ubah: { statusHidup: 'dalamKandungan', idIbu: istri.id } });
  const hilang = isi(janin.kasus, 'PEWARIS', 'IBU', 'hidup', { nama: 'Aminah', ubah: { statusHidup: 'mafqud' } });
  gambar(hilang.kasus);
  expect([warna('Janin'), warna('Aminah')]).toEqual(['belum-pasti', 'belum-pasti']);
  expect(legenda()).toContain('Belum pasti');
  expect(kotak('Aminah').textContent).toContain('hilang');
});

test('kakek nenek yang wafat lebih dulu dilipat; dibuka di layar penuh lalu disembunyikan lagi', () => {
  const ayah = isi(ahmad(), 'PEWARIS', 'AYAH', 'sebelum', { nama: 'Hasan' });
  const kakek = isi(ayah.kasus, ayah.id, 'AYAH', 'sebelum', { nama: 'Umar' });
  gambar(isi(kakek.kasus, ayah.id, 'IBU', 'sebelum', { nama: 'Zainab' }).kasus);
  expect(samping().querySelector('.lipatan')!.textContent).toContain('2 orang, sudah wafat');
  bukaPenuh();
  tekan(penuh().querySelector('[data-lipatan]')!);
  expect(penuh().querySelector('[data-lipatan]')).toBeNull();
  expect(kotak('Umar', penuh())).toBeDefined();
  tekan(within(penuh()).getByRole('button', { name: /Sembunyikan lagi/ }));
  expect(penuh().querySelector('[data-lipatan]')).not.toBeNull();
});

test('mengubah ukuran jendela tidak memasang ulang layar penuh (zoom dan geseran tetap)', () => {
  gambar(ayahWafatBelakangan());
  bukaPenuh();
  const awal = penuh();
  aturLayar(900, 600);
  expect(penuh()).toBe(awal);
});

/** Dua saudara wafat bersamaan [B, C] sesudah almarhum: saling dianggap sudah wafat di harta masing-masing [R13-10]. */
test('kelompok wafat bersamaan: warnanya sama dari harta yang mana pun', () => {
  const b = isi(ahmad(), 'PEWARIS', 'SAUDARA_KANDUNG', 'hidup', { nama: 'Bakar' });
  const c = isi(b.kasus, 'PEWARIS', 'SAUDARA_KANDUNG', 'hidup', { nama: 'Cecep' });
  const kasus: Kasus = { ...c.kasus, urutanWafat: [{ anggota: [b.id, c.id], keadaan: 'serentak' }] };
  gambar(kasus, b.id);
  expect([warna('Bakar'), warna('Cecep')]).toEqual(['almarhum', 'wafat']);
  tekan(screen.getByRole('radio', { name: 'Harta Cecep' }));
  expect([warna('Bakar'), warna('Cecep')]).toEqual(['wafat', 'almarhum']);
});

test('harta belum terhitung: almarhum yang wafat sesudahnya tetap berwarna wafat', () => {
  const dasar = ayahWafatBelakangan();
  const janin = isi(dasar, 'PEWARIS', 'ANAK_LK', 'hidup', { ubah: { statusHidup: 'dalamKandungan' } });
  gambar(janin.kasus);
  expect([warna('Ahmad'), warna('Hasan')]).toEqual(['almarhum', 'wafat']);
});

test('wafat sesudah dibagi: sebelum kartunya lengkap tidak diwakili "Masih hidup"', () => {
  const ayah = isi(ahmad(), 'PEWARIS', 'AYAH', 'hidup', { nama: 'Hasan' });
  // Ada janin: harta belum bisa dihitung.
  const janin = isi(ayah.kasus, 'PEWARIS', 'ANAK_LK', 'hidup', { ubah: { statusHidup: 'dalamKandungan' } });
  gambar({ ...janin.kasus, wafatSesudahDibagi: [ayah.id] });
  expect(warna('Hasan')).toBe('wafat');
  expect(legenda()).toContain('Sudah wafat');
  expect(legenda()).not.toContain('Masih hidup');
});

test('janin yang dikandung sesudah pemilik harta wafat: tidak mendapat, sama dengan tooltip', () => {
  const janin = isi(ahmad(), 'PEWARIS', 'ANAK_LK', 'hidup', { ubah: { statusHidup: 'dalamKandungan' } });
  gambar({ ...janin.kasus, dikandungSetelahWafat: { [janin.id]: 'PEWARIS' } });
  expect(warna('Janin')).toBe('tidak-mendapat');
  expect(legenda()).toContain('Tidak mendapat bagian');
  fireEvent.pointerOver(kotak('Janin'));
  expect(screen.getByRole('tooltip').textContent).toContain('Tidak mendapat bagian');
});

/** jsdom tanpa tata letak: panggung seukuran jendela, pohon 1000 x 600. */
function ukurPalsu() {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => ({ width: innerWidth, height: innerHeight, top: 0, left: 0, right: innerWidth, bottom: innerHeight, x: 0, y: 0 }) as DOMRect);
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(1000);
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(600);
}
const geseran = () => penuh().querySelector<HTMLElement>('[style*="transform"]')!.style.transform;

test('layar penuh diputar: pas ulang selama belum di-zoom atau digeser sendiri', () => {
  ukurPalsu();
  aturLayar(375, 812);
  gambar(ayahWafatBelakangan());
  bukaPenuh();
  const awal = geseran();
  aturLayar(812, 375);
  expect(geseran()).not.toBe(awal);
});

test('layar penuh diputar sesudah digeser sendiri: zoom dan geseran dipertahankan; "Pas ke layar" mengaktifkan lagi', () => {
  ukurPalsu();
  aturLayar(375, 812);
  gambar(ayahWafatBelakangan());
  bukaPenuh();
  fireEvent.keyDown(document.body, { key: 'ArrowLeft' });
  const digeser = geseran();
  aturLayar(812, 375);
  expect(geseran()).toBe(digeser);
  tekan(within(penuh()).getByRole('button', { name: 'Pas ke layar' }));
  const pas = geseran();
  aturLayar(375, 812);
  expect(geseran()).not.toBe(pas);
});

test('aturan contoh legenda ditulis sebelum warna .w-*, supaya garis putus-putus dan garis ganda tidak tertimpa', () => {
  const css = readFileSync(join(__dirname, '../gaya/pohonKeluarga.css'), 'utf8');
  expect(css.indexOf('.legenda-pohon .contoh{')).toBeLessThan(css.indexOf('.contoh.w-'));
});
