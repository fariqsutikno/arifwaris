// Pohon di Hasil dan Periksa sama dengan pohon isian, tanpa kehilangan isi dan kemampuan pohon Hasil yang lama.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useEffect } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { GrafKeluarga, IdOrang, Orang } from '@waris/engine';
import { jalankan } from '@waris/latihan';
import { kasusBaru, type Kasus } from '../kasus';
import { babakKisah } from '../kisah';
import { ringkas } from '../hasil/ringkasan';
import { BENTUK_HASIL, PohonHasil } from '../hasil/PohonHasil';
import { PanelPohon } from '../hasil/PanelPohon';
import { PohonMuat } from '../hasil/TampilanSinema';
import { ukurKotak } from '../layar/keluarga/PohonKeluarga';
import { PohonLayarPenuh } from '../hasil/PohonLayarPenuh';
import { PenyediaSorot, useAtributOrang, useSorot, type SorotLangkah } from '../hasil/sorot';
import { PohonIsian } from '../layar/keluarga/PohonIsian';
import { PohonKecil } from '../layar/periksa/PohonKecil';
import { PanggungPohon } from '../layar/wizard/PanggungPohon';
import { isi, lengkapi, susun } from '../isian/__tests__/keluargaUji';
import { EKSTREM, keluargaEkstrem } from '../isian/pohon/__tests__/ekstrem';

beforeEach(() => localStorage.clear());
const LEBAR_AWAL = window.innerWidth;
afterEach(() => { window.innerWidth = LEBAR_AWAL; vi.restoreAllMocks(); });

const berharta = (kasus: Kasus): Kasus => ({ ...kasus, pintu: 'baru', tirkah: { ...kasus.tirkah, kotor: 24_000_000n } });
/** Dua istri, anak dari istri pertama, ayah hidup, saudara terhalang. */
const duaIstri = () => {
  const { kasus, id } = susun(berharta(kasusBaru('L')), ['PEWARIS', 'ISTRI', 'hidup', { nama: 'Siti' }], ['PEWARIS', 'ISTRI', 'hidup', { nama: 'Rina' }]);
  let k = isi(kasus, 'PEWARIS', 'ANAK_PR', 'hidup', { nama: 'Ani', ubah: { idIbu: id[0]! } }).kasus;
  k = isi(k, 'PEWARIS', 'AYAH', 'hidup', { nama: 'Hasan' }).kasus;
  k = isi(k, 'PEWARIS', 'SAUDARA_KANDUNG', 'hidup', { nama: 'Budi' }).kasus;
  return lengkapi(k);
};

function Hasilkan({ kasus, sorot, saatPilih = () => {} }: { kasus: Kasus; sorot?: SorotLangkah; saatPilih?: (id: IdOrang) => void }) {
  return <PenyediaSorot><Isi kasus={kasus} saatPilih={saatPilih} {...(sorot ? { sorot } : {})} /></PenyediaSorot>;
}
function Isi({ kasus, sorot, saatPilih }: { kasus: Kasus; sorot?: SorotLangkah; saatPilih: (id: IdOrang) => void }) {
  const { setLangkah } = useSorot();
  useEffect(() => { if (sorot) setLangkah(sorot); }, []);
  return <PohonHasil graf={kasus.graf} ringkasan={ringkas(kasus, jalankan(kasus))} urutanWafat={[]} bentuk="sederhana" sedangMenebak={false} sembunyiNominal={false} saatPilih={saatPilih} />;
}
/** Baris = tinggi kotak; dalam satu baris urut kiri ke kanan. */
function urutan(wadah: ParentNode): string[][] {
  const baris = new Map<number, Array<[number, string]>>();
  for (const kotak of wadah.querySelectorAll<HTMLElement>('.tempat')) {
    // Kotak lipatan milik isian tidak punya pasangan di Hasil.
    const id = kotak.querySelector<HTMLElement>('[data-orang]')?.dataset['orang'];
    if (!id) continue;
    const atas = parseFloat(kotak.style.top);
    baris.set(atas, [...(baris.get(atas) ?? []), [parseFloat(kotak.style.left), id]]);
  }
  return [...baris].sort(([a], [b]) => a - b).map(([, deret]) => deret.sort(([a], [b]) => a - b).map(([, id]) => id));
}
const kotak = (nama: string, di: ParentNode = document) => [...di.querySelectorAll<HTMLElement>('.simpul')].find(satu => satu.querySelector('b')?.textContent === nama)!;

it('dua istri: urutan kiri ke kanan tiap generasi sama dengan pohon isian', () => {
  const kasus = duaIstri();
  const isian = render(<PohonIsian kasus={kasus} sedangDiisi="PEWARIS" />);
  fireEvent.click(screen.getByRole('button', { name: 'Lihat pohon lengkap' }));
  const diIsian = urutan(document.querySelector('.pohon-penuh')!);
  isian.unmount();
  render(<Hasilkan kasus={kasus} />);
  // Isian melipat kakek nenek yang sudah wafat; Hasil tetap menampilkannya, jadi yang dibandingkan orang yang ada di keduanya.
  const ada = new Set(diIsian.flat());
  expect(urutan(document.querySelector('.pohon-hasil')!).map(deret => deret.filter(id => ada.has(id))).filter(deret => deret.length)).toEqual(diIsian);
  expect(diIsian.length).toBe(3);
});

it('kotak memuat bagian, nominal, terhalang beserta alasannya; menekannya memanggil saatPilih', () => {
  const saatPilih = vi.fn();
  render(<Hasilkan kasus={duaIstri()} saatPilih={saatPilih} />);
  const ani = kotak('Ani');
  expect(ani.querySelector('.frac')!.textContent).toMatch(/\//);
  expect(ani.querySelector('.angka')!.textContent).toContain('Rp 12.000.000');
  expect(ani.className).toContain('w-dapat');
  const budi = kotak('Budi');
  expect(budi.className).toContain('w-terhalang');
  expect(budi.textContent).toContain('Terhalang');
  expect(budi.querySelector('.alasan-node')!.textContent).not.toBe('');
  expect(budi.textContent).toMatch(/Saudara laki-laki/);
  fireEvent.click(screen.getByRole('button', { name: /^Ani/ }));
  expect(saatPilih).toHaveBeenCalled();
});

it('sorotan langkah: kelas peran, yang lain redup, panah berlabel, dan legendanya', () => {
  const kasus = duaIstri();
  const id = (nama: string) => Object.values(kasus.graf.orang).find(o => o.nama === nama)!.id;
  render(<Hasilkan kasus={kasus} sorot={{ peran: new Map([[id('Budi'), 'mahjub']]), kolom: undefined, ketukan: 1, panah: [[id('Hasan'), id('Budi'), 'menghalangi']] }} />);
  expect(kotak('Budi').className).toContain('sorot-langkah sorot-mahjub');
  expect(document.querySelector('.pohon-hasil')!.className).toContain('redup');
  expect(document.querySelector('.label-panah')!.textContent).toBe('menghalangi');
  expect(document.querySelector('.legenda-sorot')!.textContent).toContain('Terhalang');
});

it('keluarga besar: tidak ada lipatan, tiap orang punya tepat satu kotak ber-data-orang', () => {
  const { kasus } = keluargaEkstrem(EKSTREM[1]!.ukuran); // 54 orang
  render(<Hasilkan kasus={berharta(kasus)} />);
  expect(document.querySelector('[data-ringkas], [data-lipatan]')).toBeNull();
  const ids = [...document.querySelectorAll<HTMLElement>('[data-orang]')].map(e => e.dataset['orang']);
  expect(ids.sort()).toEqual(Object.values(kasus.graf.orang).filter(o => !o.penghubung).map(o => o.id).sort());
});

const janinDanSaudara = () => {
  const istri = isi(berharta(kasusBaru('L')), 'PEWARIS', 'ISTRI', 'hidup', { nama: 'Siti' });
  const janin = isi(istri.kasus, 'PEWARIS', 'ANAK_LK', 'hidup', { ubah: { statusHidup: 'dalamKandungan', idIbu: istri.id } });
  return isi(janin.kasus, 'PEWARIS', 'SAUDARA_KANDUNG', 'hidup').kasus;
};

it('panel Periksa memakai pohon isian: janin "Janin", saudara tidak diringkas, bukan tombol', () => {
  render(<PanggungPohon kasus={janinDanSaudara()} />);
  const samping = document.querySelector<HTMLElement>('.pohon-samping')!;
  expect(samping.querySelector('.bagan')).not.toBeNull();
  expect([...samping.querySelectorAll('.simpul b')].map(b => b.textContent)).toContain('Janin');
  expect(samping.textContent).not.toMatch(/Saudara: \d|1 kandung/);
  expect(within(samping).queryByRole('button', { name: /^Ke isian/ })).toBeNull();
});

it('pohon kecil per babak: bentuk kotak sama, janin disebut "Janin"', () => {
  const kasus = janinDanSaudara();
  render(<PohonKecil kasus={kasus} babak={babakKisah(kasus)[0]!} />);
  expect([...document.querySelectorAll('.bagan .simpul b')].map(b => b.textContent)).toContain('Janin');
});

const orang = (id: string, asal: Partial<Orang> = {}): Orang => ({ id, nama: id, jenisKelamin: 'L', statusHidup: 'hidup', agama: 'islam', ...asal });
/** H dan saudaranya S wafat bersamaan, masing-masing meninggalkan istri. */
const bersamaan = (): Kasus => {
  const graf: GrafKeluarga = {
    idPewaris: 'H',
    orang: Object.fromEntries([orang('F', { statusHidup: 'wafat' }), orang('H', { statusHidup: 'wafat', idAyah: 'F' }), orang('S', { statusHidup: 'wafat', idAyah: 'F' }),
      orang('I', { jenisKelamin: 'P' }), orang('J', { jenisKelamin: 'P' })].map(o => [o.id, o])),
    pernikahan: [{ idSuami: 'H', idIstri: 'I', status: 'utuh' }, { idSuami: 'S', idIstri: 'J', status: 'utuh' }],
  };
  const harta = { kotor: 2400n, tajhiz: 0n, hutang: 0n, wasiat: 0n };
  return { ...kasusBaru('L'), graf, tirkah: harta, gharqa: { anggota: ['H', 'S'], keadaan: 'serentak', tirkah: { S: harta } } };
};

it('wafat bersamaan: harta tiap anggota bisa dipilih, anggota lain tidak ditandai penerima', () => {
  const panel = render(<PanggungPohon kasus={bersamaan()} />);
  expect(kotak('S').className).not.toContain('w-dapat');
  fireEvent.click(screen.getByRole('radio', { name: 'Harta S' }));
  expect([kotak('S').className, kotak('H').className.includes('w-dapat')]).toEqual([expect.stringContaining('w-almarhum'), false]);
  panel.unmount();
  render(<Hasilkan kasus={bersamaan()} />);
  expect(kotak('S').className).toContain('w-wafat');
});

it('pilihan harta: panah kiri/kanan memindahkan pilihan dan fokus', () => {
  render(<PohonIsian kasus={bersamaan()} sedangDiisi="H" />);
  const radio = () => screen.getAllByRole<HTMLButtonElement>('radio');
  const keadaan = () => radio().map(r => [r.getAttribute('aria-checked'), r.tabIndex]);
  expect(keadaan()).toEqual([['true', 0], ['false', -1]]);
  radio()[0]!.focus();
  fireEvent.keyDown(radio()[0]!, { key: 'ArrowRight' });
  expect(keadaan()).toEqual([['false', -1], ['true', 0]]);
  expect(document.activeElement).toBe(radio()[1]);
  fireEvent.keyDown(radio()[1]!, { key: 'ArrowRight' });
  expect(document.activeElement).toBe(radio()[0]);
});

const transform = () => document.querySelector<HTMLElement>('.pohon-penuh-isi')!.style.transform;
let lebarPanggung = 1000;
/** jsdom tidak mengukur apa pun: tanpa ini "pas ke layar" menghasilkan NaN. */
beforeEach(() => {
  lebarPanggung = 1000;
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => ({ left: 0, top: 0, right: lebarPanggung, bottom: 800, width: lebarPanggung, height: 800 }) as DOMRect);
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(100);
});

it('layar penuh: tombol panah dengan sasaran document tidak galat; di pilihan harta tidak menggeser pohon', () => {
  const galat = vi.fn((e: ErrorEvent) => e.preventDefault());
  window.addEventListener('error', galat);
  render(<PohonLayarPenuh pohon={<p>isi</p>} saatTutup={() => {}} kepala={<div role="radiogroup"><button type="button" role="radio" aria-checked>a</button></div>} />);
  const awal = transform();
  fireEvent.keyDown(screen.getByRole('radio'), { key: 'ArrowRight' });
  expect(transform()).toBe(awal);
  fireEvent.keyDown(document, { key: 'ArrowRight' });
  window.removeEventListener('error', galat);
  expect(galat).not.toHaveBeenCalled();
  expect(transform()).not.toBe(awal);
});

it('layar penuh dipaskan lagi saat ukuran layar berubah', () => {
  render(<PohonLayarPenuh pohon={<p>isi</p>} saatTutup={() => {}} />);
  const awal = transform();
  act(() => { lebarPanggung = 400; window.innerWidth = 400; window.dispatchEvent(new Event('resize')); });
  expect(transform()).not.toBe(awal);
});

it('di layar selebar HP keturunan disusun ke bawah; di layar lebar tetap sebaris', () => {
  let kasus = berharta(kasusBaru('L'));
  for (const nama of ['A', 'B', 'C', 'D']) kasus = isi(kasus, 'PEWARIS', 'ANAK_LK', 'hidup', { nama }).kasus;
  kasus = lengkapi(kasus);
  render(<Hasilkan kasus={kasus} />);
  expect(urutan(document.body).length).toBe(4);
  act(() => { window.innerWidth = 390; window.dispatchEvent(new Event('resize')); });
  expect(urutan(document.body).length).toBeGreaterThan(4);
});

const css = (nama: string) => readFileSync(join(__dirname, '..', 'gaya', nama), 'utf8');

it('V1: aturan pohon lama tidak mengenai tulisan di kotak Hasil di layar penuh', () => {
  render(<div className="pohon-penuh-isi"><Hasilkan kasus={duaIstri()} /></div>);
  const pemilih = [...css('komponen.css').matchAll(/^(:is\(\.pratinjau-isi,\.pohon-penuh-isi\)[^{]*)\{/gm)]
    .flatMap(([, deret]) => deret!.split(/,(?=:is)/)).map(satu => satu.replace(/::?(after|before|hover)/g, ''));
  expect(pemilih.length).toBeGreaterThan(10);
  expect(pemilih.filter(satu => document.querySelector(`${satu}`)?.closest('.pohon-hasil'))).toEqual([]);
});

it('V3: tinggi kotak menampung nama tiga baris, pecahan, dan nominal dengan jarak', () => {
  const { tinggi } = ukurKotak([{ judul: 'Anak laki-laki dari anak perempuan', kecil: ['1/6', 'Rp 4.000.000'] }], BENTUK_HASIL);
  // tepi+garis 14, tiga baris nama 17, pecahan 15, nominal 14px 18, selebihnya jarak
  expect(tinggi).toBeGreaterThanOrEqual(106);
});

it('V9: jenis kelamin dibacakan sebelum petunjuk "lihat penjelasan"', () => {
  render(<Hasilkan kasus={duaIstri()} />);
  expect(screen.getByRole('button', { name: /^Ani/ }).textContent).toMatch(/, perempuan\. .*penjelasan/i);
});

it('V11: saat menebak, semua yang hidup berkotak sama, penerima maupun bukan', () => {
  const kasus = duaIstri();
  render(<PenyediaSorot><PohonHasil graf={kasus.graf} ringkasan={ringkas(kasus, jalankan(kasus))} urutanWafat={[]} bentuk="sederhana" sedangMenebak sembunyiNominal={false} saatPilih={() => {}} /></PenyediaSorot>);
  const kelas = ['Ani', 'Budi', 'Hasan', 'Siti'].map(nama => kotak(nama).className);
  expect(new Set(kelas)).toEqual(new Set(['simpul w-tidak-dapat']));
});

const panel = () => render(<PanelPohon pohon={<p>pohon</p>} legenda={null} saatLayarPenuh={() => {}} />);
const gayaIsi = () => document.querySelector<HTMLElement>('.pohon-diskala>div')!.style.transform;

it('V2: "Pas ke layar" memuat seluruh pohon; bukaan awal tetap terbaca', () => {
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(551);
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(395);
  panel();
  expect(gayaIsi()).toBe('scale(0.75)');
  fireEvent.click(screen.getByRole('button', { name: 'Pas ke layar' }));
  expect(gayaIsi()).toBe(`scale(${395 / 551})`);
});

it('V11: pohon yang lebih lebar dari kertas diperkecil saat dicetak', () => {
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(1360);
  panel();
  expect(document.querySelector<HTMLElement>('.pohon-diskala')!.style.getPropertyValue('--skala-cetak')).toBe('0.5');
  expect(css('cetak.css')).toMatch(/\.pohon-diskala>div[^{]*\{[^}]*var\(--skala-cetak/);
});

it('V4/V7: pohon yang tak muat dibuka di almarhum, di atas ruang legenda', () => {
  lebarPanggung = 390;
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) { return this.className === 'tempat' ? 150 : 3000; });
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) { return this.className === 'pohon-penuh-legenda' ? 100 : this.className === 'tempat' ? 60 : 300; });
  vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(2000);
  render(<PohonLayarPenuh pohon={<div className="tempat"><div className="w-almarhum" /></div>} legenda="legenda" saatTutup={() => {}} />);
  // x: almarhum (tengah 2075) di tengah panggung 390 pada skala 0,7; y: (800 − 100 legenda − 40 petunjuk − 300 × 0,7) / 2
  expect(transform()).toBe(`translate(${390 / 2 - 2075 * 0.7}px, ${(660 - 300 * 0.7) / 2}px) scale(0.7)`);
});

it('V6: panggung sinema yang tak muat digulir mendatar ke orang yang disorot, bukan dipotong', () => {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(760);
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(3813);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const [left, right] = this.classList.contains('sorot-langkah') ? [1500, 1575] : [0, 760];
    return { left, right, top: 0, bottom: 300, width: right - left, height: 300 } as DOMRect;
  });
  const gulir = vi.fn();
  Element.prototype.scrollBy = gulir;
  render(<div className="visual-sinema"><PohonMuat indeks={0}><p className="sorot-langkah">x</p></PohonMuat></div>);
  expect(document.querySelector<HTMLElement>('.pohon-sinema')!.style.overflow).not.toBe('hidden');
  const wadah = gulir.mock.contexts.findIndex(el => (el as Element).className === 'pohon-sinema');
  expect(gulir.mock.calls[wadah]![0]).toMatchObject({ left: 1158 });
});

it('V10: pilihan harta juga menurut panah atas/bawah', () => {
  render(<PohonIsian kasus={bersamaan()} sedangDiisi="H" />);
  const radio = () => screen.getAllByRole('radio');
  fireEvent.keyDown(radio()[0]!, { key: 'ArrowDown' });
  expect(radio()[1]!.getAttribute('aria-checked')).toBe('true');
  fireEvent.keyDown(radio()[1]!, { key: 'ArrowUp' });
  expect(radio()[0]!.getAttribute('aria-checked')).toBe('true');
});

it('V12: aturan garis pohon tidak mengenai ikon tombol di dalam kotak', () => {
  render(<div className="pohon-baru pohon-hasil aliran"><div className="bagan"><svg /><div className="tempat"><button type="button"><svg className="ikon"><path /><circle /></svg></button></div></div></div>);
  const ikon = [...document.querySelectorAll('.ikon, .ikon *')];
  const pemilih = [css('pohonKeluarga.css'), css('wizard.css')].join('').match(/[^{}\n;]*\.bagan[^{}]*?(?:svg|path|circle)(?=\s*\{)/g)!;
  expect(pemilih.length).toBeGreaterThanOrEqual(5);
  expect(pemilih.filter(satu => ikon.some(el => el.matches(satu.trim())))).toEqual([]);
});

it('V13: hanya "Cetak pohon" yang menandai body; sesudah dicetak tandanya dilepas', () => {
  const cetak = vi.fn(() => expect(document.body.classList.contains('cetak-pohon')).toBe(true));
  window.print = cetak;
  render(<PohonLayarPenuh pohon={<p>isi</p>} saatTutup={() => {}} saatEkspor={() => {}} />);
  fireEvent.click(screen.getByRole('button', { name: 'Bagikan' }));
  fireEvent.click(screen.getByRole('menuitem', { name: /cetak/i }));
  expect(cetak).toHaveBeenCalled();
  act(() => { window.dispatchEvent(new Event('afterprint')); });
  expect(document.body.classList.contains('cetak-pohon')).toBe(false);
});

it('"Cetak pohon" membuang tempat halaman di belakangnya, tetapi tidak pembungkus maupun isi pohonnya', () => {
  render(<main data-testid="pembungkus"><p data-testid="belakang">hasil</p>
    <div className="pohon-penuh"><div className="pohon-penuh-panggung"><div className="pohon-penuh-isi"><p data-testid="isi">pohon</p></div></div></div></main>);
  document.body.classList.add('cetak-pohon');
  const pemilih = css('cetak.css').match(/body\.cetak-pohon [^{}]+(?=\{ display: none)/g)!.map(satu => satu.trim());
  const dibuang = (id: string) => pemilih.some(satu => screen.getByTestId(id).matches(satu));
  expect([dibuang('belakang'), dibuang('pembungkus'), dibuang('isi')]).toEqual([true, false, false]);
  document.body.classList.remove('cetak-pohon');
});

/** Meniru pohon: kelas sorot berasal dari langkah, yang dipasang sesudah panggungnya digambar. */
function DuaOrang() {
  const atribut = useAtributOrang();
  return <><p id="a" {...atribut('a')}>a</p><p id="b" {...atribut('b')}>b</p></>;
}
function Panggung({ sorot }: { sorot: SorotLangkah }) {
  const { setLangkah } = useSorot();
  useEffect(() => { setLangkah(sorot); }, []);
  return <div className="visual-sinema"><PohonMuat indeks={0}><DuaOrang /></PohonMuat></div>;
}

it.each([
  ['peran pokok', [], 'penyebab', 'mahjub'],
  ['ujung panah', [['a', 'b', 'menghalangi']], 'ahliWaris', 'ahliWaris'],
] as const)('V6: yang dipusatkan pokok langkahnya (%s), bukan yang pertama di DOM', (_, panah, peranA, peranB) => {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(400);
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(300);
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(3000);
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(1400);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const [left, top] = this.id === 'a' ? [100, 50] : this.id === 'b' ? [1500, 700] : [0, 0];
    const [width, height] = this.id ? [100, 60] : [400, 300];
    return { left, top, right: left + width, bottom: top + height, width, height } as DOMRect;
  });
  const gulir = vi.fn();
  Element.prototype.scrollBy = gulir;
  render(<PenyediaSorot><Panggung sorot={{ peran: new Map([['a', peranA], ['b', peranB]]), kolom: undefined, panah: panah.map(satu => [...satu]), ketukan: 1 }} /></PenyediaSorot>);
  // Keduanya tak muat sekaligus: b (yang terhalang) dipusatkan.
  expect(gulir.mock.calls[0]![0]).toMatchObject({ left: 1350, top: 580 });
});
