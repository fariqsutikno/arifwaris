import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { hitungIsian, tambahAhliWaris } from '../checklist';
import { jalankan, type HasilMunasakhatOk } from '@waris/latihan';
import { kasusBaru, type Kasus } from '../kasus';
import { Hasil } from '../layar/Hasil';
import { rantaiMunasakhat } from '../hasil/munasakhat';
import { ringkas } from '../hasil/ringkasan';

const HARTA = 300_000_000n;

/** Pewaris: istri, anak lk (Budi), anak pr (Siti). Budi wafat sebelum pembagian, meninggalkan istri dan anak pr. */
function kasusBerlapis(): Kasus {
  const awal = kasusBaru('L');
  let graf = ['ISTRI', 'ANAK_LK', 'ANAK_PR'].reduce((g, kunci) => tambahAhliWaris(g, 'PEWARIS', kunci as 'ISTRI'), awal.graf);
  const idBudi = hitungIsian(graf, 'PEWARIS').ANAK_LK![0]!;
  // Seperti di aplikasi: mayit munasakhat tetap 'hidup' di graf dan dicatat di urutanWafat (rapikanKeadaan).
  graf = { ...graf, orang: { ...graf.orang, [idBudi]: { ...graf.orang[idBudi]!, nama: 'Budi' } } };
  graf = tambahAhliWaris(tambahAhliWaris(graf, idBudi, 'ISTRI'), idBudi, 'ANAK_PR');
  return { ...awal, graf, urutanWafat: [idBudi], tirkah: { kotor: HARTA, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
}

describe('hasil munasakhat', () => {
  it('PRK-012: kalimat hero menyebut jumlah babak dan tiap babak punya kartu ringkas', () => {
    render(<Hasil kasus={kasusBerlapis()} idSesi="uji-munasakhat-babak" tujuan="hitung" kirim={() => {}} />);
    expect(screen.getByText(/dibagi melalui 2 babak/)).toBeTruthy();
    expect(screen.getByText('Babak 1')).toBeTruthy();
    expect(screen.getByText(/Wafat: Budi/)).toBeTruthy();
    // HSL-144: anak Budi disebut dua sudut, bukan "Anak perempuan" yang relatif ke Budi saja.
    expect(screen.getAllByText(/Cucu perempuan · anak Budi/).length).toBeGreaterThan(0);
  });

  it("panel Hitungan membaca 'aul/radd dari semua tahap (W-10): kasus tanpa penyesuaian = daftar kosong", () => {
    const kasus = kasusBerlapis();
    const { tentang } = ringkas(kasus, jalankan(kasus));
    expect(tentang.tahapPenyesuaian).toEqual([]);
  });

  it('[R13-10] tahap radd anak yang wafat bersamaan memakai satu nomor, sama dengan urutan pembagian', () => {
    const awal = kasusBaru('L');
    let graf = ['ISTRI', 'ANAK_LK', 'ANAK_LK'].reduce((g, kunci) => tambahAhliWaris(g, 'PEWARIS', kunci as 'ISTRI'), awal.graf);
    const anggota = hitungIsian(graf, 'PEWARIS').ANAK_LK!;
    graf = anggota.reduce((g, id) => tambahAhliWaris(g, id, 'ANAK_PR'), graf);
    const kasus: Kasus = { ...awal, graf, urutanWafat: [{ anggota, keadaan: 'serentak' }], tirkah: { kotor: HARTA, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
    expect(ringkas(kasus, jalankan(kasus)).tentang.tahapPenyesuaian).toEqual([{ tahap: 2 }, { tahap: 2 }]);
  });

  it('rantai: kolom jami\'ah terakhir sama dengan engine, harta mengalir ke mayit kedua lalu diteruskan', () => {
    const kasus = kasusBerlapis();
    const tampil = jalankan(kasus);
    expect(tampil.jenis).toBe('munasakhat');
    const hasil = (tampil as { hasil: HasilMunasakhatOk }).hasil;
    expect(hasil.status).toBe('OK');
    const rantai = rantaiMunasakhat(hasil, HARTA, 1n);
    const idBudi = kasus.urutanWafat[0] as string;
    expect(rantai.map(langkah => langkah.mayit)).toEqual(['PEWARIS', idBudi]);
    expect(rantai[0]!.nominalMasuk).toBe(HARTA);
    const keBudi = rantai[0]!.daftarBagian.find(bagian => bagian.id === idBudi)!;
    expect(keBudi.diteruskanDiLangkah).toBe(2);
    expect(rantai[1]!.nominalMasuk).toBe(keBudi.nominal);
    expect(rantai[1]!.dari).toEqual(['PEWARIS']);
    // Jumlah yang dibagikan di langkah Budi tidak melebihi yang masuk kepadanya.
    expect(rantai[1]!.daftarBagian.reduce((jumlah, bagian) => jumlah + bagian.nominal, 0n)).toBeLessThanOrEqual(rantai[1]!.nominalMasuk);
  });

  it('layar: yang dibagi sekarang, wafat sebelum dibagi, urutan pembagian, tabel munasakhat', () => {
    render(<Hasil kasus={kasusBerlapis()} idSesi="uji-munasakhat" tujuan="hitung" kirim={() => {}} />);
    expect(screen.getByText(/Yang dibagi sekarang/)).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Wafat sebelum dibagi/ })).toBeTruthy();
    const urutan = screen.getByRole('region', { name: 'Urutan pembagian' });
    fireEvent.click(within(urutan).getByRole('button', { name: /^2\. Budi/ }));
    expect(within(urutan).getByRole('heading', { name: /Budi .*wafat/ })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Tabel munasakhat' })).toBeTruthy();
    expect(screen.getAllByText(/Jami'ah akhir/).length).toBeGreaterThan(0);
    // PRK-003: pengali kolom punya arti awam di tooltip.
    const pengali = [...document.querySelectorAll('.tabel-munasakhat .pengali')].map(kolom => kolom.closest('.istilah')!);
    expect(pengali.length).toBeGreaterThan(0);
    fireEvent.focus(pengali[0]!);
    expect(screen.getByRole('tooltip').textContent).toMatch(/^dikali \d+ supaya bagian tiap orang bulat$/);
    // PRK-002: istri pewaris juga ibu mayit kedua, dan itu tertulis di daftar.
    expect(screen.getAllByText(/Istri pertama \(juga Ibu dari Budi\)/).length).toBeGreaterThan(0);
    // PRK-012: asal angka orang yang menerima dari dua mayit tertulis di daftar.
    expect(screen.getAllByText(/= \d+ dari pembagian sebelumnya \+ \d+ dari Budi/).length).toBeGreaterThan(0);
  });

  it('langkah demi langkah: tahap per mayit, menyambung bagian, hasil akhir sampai Selesai', () => {
    render(<Hasil kasus={kasusBerlapis()} idSesi="uji-munasakhat-ldl" tujuan="hitung" kirim={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Dari 1 sampai selesai/ }));
    const mode = () => screen.getByRole('dialog', { name: 'Langkah demi langkah' });
    const judul = () => mode().querySelector('h1')!.textContent ?? '';
    const lihat = new Set<string>();
    for (let klik = 0; klik < 200 && !within(mode()).queryByRole('button', { name: 'Selesai' }); klik++) {
      lihat.add(judul());
      fireEvent.click(within(mode()).getByRole('button', { name: /Lanjut/ }));
    }
    expect([...lihat].some(teks => /^Budi/.test(teks))).toBe(true);
    expect([...lihat].some(teks => /sambung|gabung/i.test(teks))).toBe(true);
    expect(judul()).toMatch(/Hasil akhir|akhir/i);
    fireEvent.click(within(mode()).getByRole('button', { name: 'Selesai' }));
    expect(screen.queryByRole('dialog', { name: 'Langkah demi langkah' })).toBeNull();
  });

  it('kartu sisa hak: tersedia, penerima = ahli waris akhir (bukan Budi yang wafat), tirkah awal, nominal tidak berubah', () => {
    const kasus = kasusBerlapis();
    const hasil = (jalankan(kasus) as { hasil: HasilMunasakhatOk }).hasil;
    render(<Hasil kasus={kasus} idSesi="uji-munasakhat-sisa" tujuan="hitung" kirim={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Sudah ada yang menerima sebagian/ }));
    expect(screen.getByText(/Harta yang masih ada untuk dibagi: Rp 300\.000\.000/)).toBeTruthy();
    const idBudi = kasus.urutanWafat[0] as string;
    const [idPenerima, nominal] = Object.entries(hasil.nominal).find(([id, uang]) => id !== idBudi && uang > 0n)!;
    expect(hasil.nominal[idBudi] ?? 0n).toBe(0n);
    const baris = screen.getAllByRole('row').filter(b => b.textContent!.includes(`Rp ${nominal.toLocaleString('id-ID')}`));
    expect(baris.length).toBeGreaterThan(0);
    expect(screen.queryByLabelText('Budi')).toBeNull();
    expect(idPenerima).toBeTruthy();
  });

  it('layar: panel "Apa yang berubah" muncul setelah susunan diubah, tidak muncul di hasil pertama (W-02)', () => {
    const dasar = kasusBaru('L');
    const awal: Kasus = { ...dasar, graf: ['ISTRI', 'ANAK_LK'].reduce((g, kunci) => tambahAhliWaris(g, 'PEWARIS', kunci as 'ISTRI'), dasar.graf), tirkah: { kotor: HARTA, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
    const { rerender } = render(<Hasil kasus={awal} idSesi="uji-perubahan" tujuan="hitung" kirim={() => {}} />);
    expect(screen.queryByRole('heading', { name: 'Apa yang berubah' })).toBeNull();
    rerender(<Hasil kasus={{ ...awal, graf: tambahAhliWaris(awal.graf, 'PEWARIS', 'AYAH') }} idSesi="uji-perubahan" tujuan="hitung" kirim={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Apa yang berubah' })).toBeTruthy();
    expect(screen.getByText(/Anak laki-laki: 7\/8 → 17\/24/)).toBeTruthy();
  });
});
