import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { JawabanAmin, PercakapanAmin, RepositoriAmin, TabelContoh } from '@waris/data';
import { Amin } from '../amin/Amin';
import { KartuContoh } from '../amin/JawabanAmin';
import { kasusDariContoh } from '../amin/kasusContoh';
import { idKasus } from '../amin/kartuKonteks';
import { useTandaiLayarSoal } from '../amin/layarSoal';
import { muatSaklarAmin } from '../amin/saklar';
import { MenuSorot } from '../amin/MenuSorot';
import { PanelAmin } from '../amin/PanelAmin';
import { kabarkanIzinKonteks } from '../amin/sumberAmin';
import { PercakapanAmin as HalamanPercakapan } from '../layar/PercakapanAmin';
import { bacaRute } from '../rute';

// Bentuk kontrak final TabelContoh = keluaran mesin.hitungContoh di server (kunci + status + bagian), pewaris 'L'|'P'.
const CONTOH: TabelContoh = {
  madzhab: 'SYF', pewaris: 'L',
  ahliWaris: [{ kunci: 'AYAH', jumlah: 1 }, { kunci: 'IBU', jumlah: 1 }, { kunci: 'SAUDARA_KANDUNG', jumlah: 2 }],
  baris: [
    { kunci: 'IBU', jumlah: 1, status: 'mewarisi', bagian: '1/6' },
    { kunci: 'AYAH', jumlah: 1, status: 'mewarisi', bagian: '5/6' },
    { kunci: 'SAUDARA_KANDUNG', jumlah: 2, status: 'mahjub', bagian: 'Terhalang' },
  ],
};

const jawaban = (tambah: Partial<JawabanAmin> = {}): JawabanAmin => ({
  jenis: 'jawaban', idPercakapan: 'p1', idPesan: 'x1', jawaban: 'Ini jawabannya.', cakupan: 'waris', dalil: [], tujuan: null, lanjutan: [], contoh: null, perluAhli: null, biaya: 1, ...tambah,
});

const sesi = { userId: 'u', email: 'u@tes.local' };
const repoAkunDari = (amin: RepositoriAmin, izin = true) => ({
  amin, pengguna: { bacaPersetujuan: async () => (izin ? [{ jenis: 'ai_konteks', setuju: true }] : []), aturPersetujuan: vi.fn().mockResolvedValue(undefined) },
}) as never;
const repoAmin = (tambah: Partial<RepositoriAmin> = {}): RepositoriAmin => ({
  aminAktif: vi.fn().mockResolvedValue(true), aturAminAktif: vi.fn().mockResolvedValue(undefined),
  tanyaAmin: vi.fn().mockResolvedValue({ ok: true, saldo: 10, ...jawaban() }),
  bacaDaftarPercakapanAmin: vi.fn().mockResolvedValue([]), bacaPercakapanAmin: vi.fn().mockResolvedValue(null),
  hapusPercakapanAmin: vi.fn().mockResolvedValue(undefined), nilaiPesanAmin: vi.fn().mockResolvedValue(undefined),
  bacaSaldoKoin: vi.fn().mockResolvedValue({ saldo: 10, jatah: 20, mutasi: [] }), ...tambah,
});
const aminDi = (hash: string, sebagian: Partial<Parameters<typeof Amin>[0]> = {}) => (
  <Amin rute={bacaRute(hash)} sesi={sesi} repoAkun={repoAkunDari(repoAmin())} kasusTampil={undefined} soalHitungAktif={false} saatMasuk={undefined} saatBukaDiLab={() => {}} {...sebagian} />
);

// Izin dibaca async dari persetujuan_saya: tunggu blok persetujuan hilang sebelum bertanya.
const bukaPanelBerizin = async (container: HTMLElement) => {
  fireEvent.click(container.querySelector('.amin-pintu')!);
  await waitFor(() => expect(screen.queryByRole('button', { name: /saya setuju/i })).toBeNull());
};

beforeEach(() => muatSaklarAmin(async () => true));
afterEach(() => { vi.restoreAllMocks(); });

describe('kontrak TabelContoh (bentuk keluaran server)', () => {
  it('kasusDariContoh: Buka di Lab memakai ahliWaris dan pewaris', () => {
    const kasus = kasusDariContoh(CONTOH);
    expect(kasus.madzhab).toBe('syafii');
    const orang = Object.values(kasus.graf.orang);
    expect(kasus.graf.orang.PEWARIS?.jenisKelamin).toBe('L');
    expect(orang.filter(isi => isi.statusHidup === 'hidup')).toHaveLength(4); // ayah, ibu, 2 saudara kandung
  });
  it('KartuContoh: label dari kunci, jumlah, baris terhalang bergaya gugur tanpa bagian', () => {
    const { container } = render(<KartuContoh contoh={CONTOH} />);
    const baris = [...container.querySelectorAll('tr')];
    expect(baris).toHaveLength(3);
    expect(baris[0]!.textContent).toMatch(/1\/6/);
    expect(baris[0]!.className).toBe('');
    expect(baris[2]!.className).toBe('gugur');
    expect(baris[2]!.textContent).toMatch(/^2 .*terhalang$/i);
    expect(baris[2]!.textContent).not.toMatch(/Terhalang$/); // teks "bagian" dari server diabaikan; kata dari diksi
  });
});

describe('<Amin/> hanya di layar yang boleh', () => {
  it.each(['#/latihan', '#/latihan/kuis', '#/latihan/soal/H-03'])('tidak muncul di %s', hash => {
    const { container } = render(aminDi(hash));
    expect(container.querySelector('.amin-pintu, .amin-panel')).toBeNull();
  });
  it('tidak muncul saat soal hitung dikerjakan, dan muncul di halaman biasa', () => {
    const { container, rerender } = render(aminDi('#/hitung', { soalHitungAktif: true }));
    expect(container.querySelector('.amin-pintu')).toBeNull();
    rerender(aminDi('#/faq'));
    expect(container.querySelector('.amin-pintu')).not.toBeNull();
  });
  it('tidak muncul bila kartu soal terlihat, dan panel menutup saat pindah ke layar soal', () => {
    function KartuSoalPalsu() { const ref = useTandaiLayarSoal<HTMLDivElement>(); return <div ref={ref} />; }
    const { container, rerender } = render(<>{aminDi('#/faq')}</>);
    fireEvent.click(container.querySelector('.amin-pintu')!);
    expect(container.querySelector('.amin-panel')).not.toBeNull();
    rerender(<>{aminDi('#/latihan')}</>);
    expect(container.querySelector('.amin-panel')).toBeNull();
    rerender(<>{aminDi('#/faq')}<KartuSoalPalsu /></>);
    expect(container.querySelector('.amin-pintu, .amin-panel')).toBeNull();
  });
});

describe('<Amin/> percakapan', () => {
  it('tanpa persetujuan ai_konteks: pertanyaan tidak dikirim; setelah Saya setuju baru terkirim (SEC-018)', async () => {
    const tanyaAmin = vi.fn().mockResolvedValue({ ok: true, saldo: 10, ...jawaban() });
    const { container } = render(aminDi('#/belajar/1-1-apa-itu-faraidh', { repoAkun: repoAkunDari(repoAmin({ tanyaAmin }), false) }));
    fireEvent.click(container.querySelector('.amin-pintu')!);
    expect(screen.getByText(/jangan tulis nama asli atau nominal sungguhan/i, { selector: 'p.amin-sub' })).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/pertanyaan/i), { target: { value: 'ayah saya Budi meninggal' } });
    fireEvent.click(screen.getByRole('button', { name: /kirim/i }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(tanyaAmin).not.toHaveBeenCalled();
    expect((screen.getByLabelText(/pertanyaan/i) as HTMLTextAreaElement).value).toBe('ayah saya Budi meninggal');
    fireEvent.click(screen.getByRole('button', { name: /saya setuju/i }));
    await waitFor(() => expect(screen.queryByRole('button', { name: /saya setuju/i })).toBeNull());
    fireEvent.click(screen.getByRole('button', { name: /kirim/i }));
    expect(await screen.findByText('Ini jawabannya.')).toBeTruthy();
    expect(tanyaAmin).toHaveBeenCalledTimes(1);
  });
  it('izin dicabut di Pengaturan akun saat panel terbuka: panel meminta izin lagi dan pertanyaan tidak dikirim', async () => {
    const tanyaAmin = vi.fn();
    const { container } = render(aminDi('#/faq', { repoAkun: repoAkunDari(repoAmin({ tanyaAmin })) }));
    await bukaPanelBerizin(container);
    act(() => kabarkanIzinKonteks(false));
    expect(screen.getByRole('button', { name: /saya setuju/i })).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/pertanyaan/i), { target: { value: 'apa itu waris' } });
    fireEvent.click(screen.getByRole('button', { name: /kirim/i }));
    expect(tanyaAmin).not.toHaveBeenCalled();
  });
  it('izin dicabut di perangkat lain (server PERLU_PERSETUJUAN): panel meminta izin lagi', async () => {
    const tanyaAmin = vi.fn().mockResolvedValue({ ok: false, galat: 'PERLU_PERSETUJUAN' });
    const { container } = render(aminDi('#/faq', { repoAkun: repoAkunDari(repoAmin({ tanyaAmin })) }));
    await bukaPanelBerizin(container);
    fireEvent.change(screen.getByLabelText(/pertanyaan/i), { target: { value: 'apa itu waris' } });
    fireEvent.click(screen.getByRole('button', { name: /kirim/i }));
    expect(await screen.findByRole('button', { name: /saya setuju/i })).toBeTruthy();
  });
  it('jawaban luar_cakupan membawa idPercakapan: pertanyaan berikutnya melanjutkan percakapan itu', async () => {
    const tanyaAmin = vi.fn()
      .mockResolvedValueOnce({ ok: true, jenis: 'luar_cakupan', biaya: 0, saldo: 10, idPercakapan: 'pc-9' })
      .mockResolvedValueOnce({ ok: true, saldo: 9, ...jawaban({ idPercakapan: 'pc-9' }) });
    const { container } = render(aminDi('#/faq', { repoAkun: repoAkunDari(repoAmin({ tanyaAmin })) }));
    await bukaPanelBerizin(container);
    const tanya = async (teks: string) => {
      fireEvent.change(screen.getByLabelText(/pertanyaan/i), { target: { value: teks } });
      fireEvent.click(screen.getByRole('button', { name: /kirim/i }));
    };
    await tanya('resep nasi');
    await waitFor(() => expect(tanyaAmin).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.queryByText(/di luar cakupan/i)).not.toBeNull());
    await tanya('apa itu waris');
    await waitFor(() => expect(tanyaAmin).toHaveBeenCalledTimes(2));
    expect(tanyaAmin.mock.calls[1]![0].idPercakapan).toBe('pc-9');
  });
  it('BELUM_MASUK dari server tampil sebagai ajakan masuk di daftar pesan', async () => {
    const tanyaAmin = vi.fn().mockResolvedValue({ ok: false, galat: 'BELUM_MASUK' });
    const { container } = render(aminDi('#/faq', { repoAkun: repoAkunDari(repoAmin({ tanyaAmin })), saatMasuk: () => {} }));
    await bukaPanelBerizin(container);
    fireEvent.change(screen.getByLabelText(/pertanyaan/i), { target: { value: 'halo' } });
    fireEvent.click(screen.getByRole('button', { name: /kirim/i }));
    expect(await screen.findByRole('button', { name: /masuk dengan google/i })).toBeTruthy();
  });
  it.each([
    ['koin habis (saldo 0)', { ok: false, galat: 'KOIN_HABIS', saldo: 0, terisiPada: '2026-12-02T17:00:00.000Z' }, /koinmu habis untuk hari ini/i],
    ['batas harian padahal koin masih ada', { ok: false, galat: 'KOIN_HABIS', saldo: 7, terisiPada: '2026-12-02T17:00:00.000Z' }, /batas pertanyaan hari ini tercapai/i],
    ['GAGAL_AI: koin tidak terpotong, boleh coba lagi', { ok: false, galat: 'GAGAL_AI', saldo: 7 }, /koinmu tidak terpotong/i],
    ['TIDAK_SAH: minta kalimat lain', { ok: false, galat: 'TIDAK_SAH' }, /kalimat lain/i],
  ])('galat server tampil dengan pesan yang tidak menyesatkan: %s', async (_nama, balasan, pola) => {
    const tanyaAmin = vi.fn().mockResolvedValue(balasan);
    const { container } = render(aminDi('#/faq', { repoAkun: repoAkunDari(repoAmin({ tanyaAmin })), saatMasuk: () => {} }));
    await bukaPanelBerizin(container);
    fireEvent.change(screen.getByLabelText(/pertanyaan/i), { target: { value: 'halo' } });
    fireEvent.click(screen.getByRole('button', { name: /kirim/i }));
    expect(await screen.findByText(pola)).toBeTruthy();
  });
  it('tautan lanjutan tidak bisa diklik berulang saat menunggu', async () => {
    let selesai: (nilai: unknown) => void = () => {};
    const tanyaAmin = vi.fn()
      .mockResolvedValueOnce({ ok: true, saldo: 9, ...jawaban({ lanjutan: ['lebih_rinci'] }) })
      .mockImplementationOnce(() => new Promise(terima => { selesai = terima; }));
    const { container } = render(aminDi('#/faq', { repoAkun: repoAkunDari(repoAmin({ tanyaAmin })) }));
    await bukaPanelBerizin(container);
    fireEvent.change(screen.getByLabelText(/pertanyaan/i), { target: { value: 'halo' } });
    fireEvent.click(screen.getByRole('button', { name: /kirim/i }));
    const lanjut = await screen.findByRole('button', { name: /lebih rinci/i });
    fireEvent.click(lanjut);
    expect(screen.queryByRole('button', { name: /lebih rinci/i })).toBeNull();
    expect(tanyaAmin).toHaveBeenCalledTimes(2);
    await act(async () => { selesai({ ok: true, saldo: 8, ...jawaban() }); });
  });
});

describe('idKasus', () => {
  it('kasus berbeda = penanda berbeda; halaman tanpa kasus kosong', () => {
    expect(idKasus(bacaRute('#/hitung/abc/hasil'))).not.toBe(idKasus(bacaRute('#/hitung/xyz/hasil')));
    expect(idKasus(bacaRute('#/k/abcdefghijklmnop'))).toBe('abcdefghijklmnop');
    expect(idKasus(bacaRute('#/faq'))).toBe('');
  });
});

describe('<PanelAmin/>', () => {
  const props = () => ({
    saldo: 10, konteks: { jenis: 'halaman' as const, judul: 'Halaman' }, placeholder: 'Tanya…', pesan: [
      { kunci: 'a', jenis: 'jawab' as const, jawaban: jawaban(), nilai: 1 as const },
    ], menunggu: false, perluMasuk: false, kutipan: null, saatHapusKutipan: vi.fn(), saatTanya: vi.fn(), saatLanjutan: vi.fn(), saatNilai: vi.fn(),
    saatBukaContoh: vi.fn(), izinKonteks: true, saatIzinKonteks: vi.fn(), saatMasuk: undefined, saatTutup: vi.fn(),
  });
  it('fokus ke kolom tulis saat terpasang, Esc menutup', () => {
    const p = props();
    render(<PanelAmin {...p} />);
    expect(document.activeElement).toBe(screen.getByLabelText(/pertanyaan/i));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(p.saatTutup).toHaveBeenCalled();
  });
  it('jempol memakai aria-pressed dan tombol Kirim tidak dinonaktifkan', () => {
    render(<PanelAmin {...props()} />);
    expect(screen.getByRole('button', { name: /^membantu/i }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: /kurang membantu/i }).getAttribute('aria-pressed')).toBe('false');
    expect((screen.getByRole('button', { name: /kirim/i }) as HTMLButtonElement).disabled).toBe(false);
  });
  it('kutipan tampil dan bisa dihapus', () => {
    const p = { ...props(), kutipan: 'teks pilihan' };
    render(<PanelAmin {...p} />);
    expect(screen.getByText('teks pilihan')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /hapus kutipan/i }));
    expect(p.saatHapusKutipan).toHaveBeenCalled();
  });
});

describe('<MenuSorot/>', () => {
  const sorot = (id: string) => act(() => { window.getSelection()!.selectAllChildren(document.getElementById(id)!); document.dispatchEvent(new Event('selectionchange')); });
  it('sorotan di dalam kartu soal tanpa menu; di luarnya ada', () => {
    Range.prototype.getBoundingClientRect = () => ({ left: 10, top: 100, width: 50, height: 10, right: 60, bottom: 110, x: 10, y: 100, toJSON: () => ({}) });
    render(<><p id="biasa">paragraf materi</p><fieldset data-kartu-soal=""><p id="soal">pertanyaan kuis</p></fieldset><MenuSorot saatTanya={vi.fn()} /></>);
    sorot('soal');
    expect(screen.queryByRole('toolbar')).toBeNull();
    sorot('biasa');
    expect(screen.getByRole('toolbar')).toBeTruthy();
  });
  it('aksi jalan pada pointerdown (sebelum sorotan hilang di layar sentuh)', () => {
    Range.prototype.getBoundingClientRect = () => ({ left: 10, top: 100, width: 50, height: 10, right: 60, bottom: 110, x: 10, y: 100, toJSON: () => ({}) });
    const saatTanya = vi.fn();
    render(<><p id="isi">teks yang disorot</p><MenuSorot saatTanya={saatTanya} /></>);
    act(() => { window.getSelection()!.selectAllChildren(document.getElementById('isi')!); document.dispatchEvent(new Event('selectionchange')); });
    expect(screen.getByRole('toolbar')).toBeTruthy();
    fireEvent.pointerDown(screen.getByRole('button', { name: /tanya amin/i }));
    expect(saatTanya).toHaveBeenCalledWith('teks yang disorot');
  });
});

describe('halaman Percakapan AMIN', () => {
  it('AMIN dimatikan: percakapan lama tetap bisa dihapus, koin tidak ditawarkan, dan keadaannya disebut', async () => {
    await muatSaklarAmin(async () => false);
    const ringkas = { id: 'pc', halaman: 'umum', judulHalaman: 'FAQ', dibuatPada: '', diperbaruiPada: new Date().toISOString(), pertanyaanPertama: 'apa?', jumlahPertanyaan: 1, adaContoh: false };
    const repo = repoAmin({ bacaDaftarPercakapanAmin: vi.fn().mockResolvedValue([ringkas]) });
    render(<HalamanPercakapan sesi={sesi} repoAkun={repoAkunDari(repo)} saatMasuk={undefined} />);
    expect(screen.getByRole('note').textContent).toMatch(/dinonaktifkan sementara/);
    fireEvent.click(await screen.findByRole('button', { name: /hapus semua/i }));
    fireEvent.click(screen.getByRole('button', { name: /ya, hapus/i }));
    await waitFor(() => expect(repo.hapusPercakapanAmin).toHaveBeenCalled());
    expect(screen.queryByRole('heading', { name: /koin/i })).toBeNull();
  });
  it('biaya diambil dari baris pesan walau isi jawaban tidak memuatnya', async () => {
    const { biaya: _tanpa, ...isiTanpaBiaya } = jawaban();
    const percakapan: PercakapanAmin = {
      id: 'pc', halaman: 'umum', judulHalaman: 'FAQ', dibuatPada: '', diperbaruiPada: new Date().toISOString(), pertanyaanPertama: 'apa?', jumlahPertanyaan: 1, adaContoh: false,
      pesan: [{ id: 'm1', peran: 'amin', pada: '', biaya: 3, nilai: null, isi: isiTanpaBiaya as unknown as JawabanAmin }],
    };
    const repo = repoAmin({ bacaDaftarPercakapanAmin: vi.fn().mockResolvedValue([percakapan]), bacaPercakapanAmin: vi.fn().mockResolvedValue(percakapan) });
    render(<HalamanPercakapan sesi={sesi} repoAkun={repoAkunDari(repo)} saatMasuk={undefined} />);
    fireEvent.click(await screen.findByRole('button', { name: /^buka$/i }));
    expect(await screen.findByText(/3 koin/)).toBeTruthy();
  });
  it('hapus satu percakapan minta konfirmasi dulu; gagal hapus menampilkan galat', async () => {
    const ringkas = { id: 'pc', halaman: 'umum', judulHalaman: 'FAQ', dibuatPada: '', diperbaruiPada: new Date().toISOString(), pertanyaanPertama: 'apa?', jumlahPertanyaan: 1, adaContoh: false };
    const hapusPercakapanAmin = vi.fn().mockRejectedValue(new Error('x'));
    const repo = repoAmin({ bacaDaftarPercakapanAmin: vi.fn().mockResolvedValue([ringkas]), bacaPercakapanAmin: vi.fn().mockResolvedValue({ ...ringkas, pesan: [] }), hapusPercakapanAmin });
    render(<HalamanPercakapan sesi={sesi} repoAkun={repoAkunDari(repo)} saatMasuk={undefined} />);
    fireEvent.click(await screen.findByRole('button', { name: /^buka$/i }));
    fireEvent.click(await screen.findByRole('button', { name: /^hapus$/i }));
    expect(hapusPercakapanAmin).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /ya, hapus/i }));
    await waitFor(() => expect(hapusPercakapanAmin).toHaveBeenCalledWith('pc'));
    expect(await screen.findByRole('alert')).toBeTruthy();
  });
});

describe('penanda kartu soal terlihat', () => {
  const asli = globalThis.IntersectionObserver;
  afterEach(() => { globalThis.IntersectionObserver = asli; });
  it('hanya terhitung selama terlihat; dua kartu tidak saling menghapus', () => {
    const pengamat: Array<(masuk: IntersectionObserverEntry[]) => void> = [];
    globalThis.IntersectionObserver = class { constructor(fn: (m: IntersectionObserverEntry[]) => void) { pengamat.push(fn); } observe() {} disconnect() {} } as unknown as typeof IntersectionObserver;
    function Kartu() { const ref = useTandaiLayarSoal<HTMLDivElement>(); return <div ref={ref} />; }
    const { container } = render(<>{aminDi('#/belajar/1-1-apa-itu-faraidh')}<Kartu /><Kartu /></>);
    const ada = () => container.querySelector('.amin-pintu') !== null;
    expect(ada()).toBe(true);
    act(() => pengamat[0]!([{ isIntersecting: true } as IntersectionObserverEntry]));
    act(() => pengamat[1]!([{ isIntersecting: true } as IntersectionObserverEntry]));
    expect(ada()).toBe(false);
    act(() => pengamat[0]!([{ isIntersecting: false } as IntersectionObserverEntry]));
    expect(ada()).toBe(false);
    act(() => pengamat[1]!([{ isIntersecting: false } as IntersectionObserverEntry]));
    expect(ada()).toBe(true);
  });
});
