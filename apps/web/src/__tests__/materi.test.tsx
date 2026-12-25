import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { type ContohKasus } from '@waris/content';
import { daftarPelajaran } from '../konten/sumber';
import { hitungHarapan } from '../layar/belajar/contoh';
import { Belajar } from '../layar/belajar/Belajar';
import { Materi } from '../layar/belajar/Materi';
import { Sebaris } from '../layar/belajar/Sebaris';
import { bacaPelajaranSelesai } from '../progres';

const semuaContoh = daftarPelajaran().flatMap(pelajaran => pelajaran.blok.flatMap((blok, urutan) =>
  blok.jenis === 'kasus' ? [[`${pelajaran.slug} #${urutan}`, blok.kasus] as [string, ContohKasus]] : []));

describe('contoh kasus di materi = hasil engine', () => {
  it('setiap pelajaran yang punya contoh ikut diuji', () => expect(semuaContoh.length).toBeGreaterThan(0));

  it.each(semuaContoh)('%s', (_nama, contoh) => {
    expect(hitungHarapan(contoh)).toEqual({ ok: true, harapan: contoh.harapan });
  });
});

describe('tanda baca sesudah kotak sebaris (T330)', () => {
  it('titik penutup melekat pada tautan pelajaran, isi kalimat tidak berubah', () => {
    const { container } = render(<p><Sebaris isi={[
      { jenis: 'teks', teks: 'Dibahas dalam ' }, { jenis: 'tautanPelajaran', slug: '1-2-harta-dibereskan-dulu', teks: 'harta' }, { jenis: 'teks', teks: '). Lalu ' },
      { jenis: 'rujukan', kode: 'R01-8' }, { jenis: 'teks', teks: ' lanjut.' },
    ]} /></p>);
    expect([...container.querySelectorAll('.lekat-tanda-baca')].map(satu => satu.textContent)).toEqual(['harta).']);
    expect(container.textContent).toMatch(/^Dibahas dalam harta\)\. Lalu .+ lanjut\.$/);
  });
});

describe('halaman belajar', () => {
  it('beranda belajar: lanjutkan pelajaran pertama, empat tahap modul, lalu soal dan cari tahu (Cheatsheet hanya bila ada berkasnya)', () => {
    render(<Belajar />);
    const pertama = daftarPelajaran()[0]!;
    const [lanjut] = screen.getAllByRole('link', { name: new RegExp(pertama.judul) });
    expect(lanjut!.getAttribute('href')).toBe(`#/belajar/${pertama.slug}`);
    expect(screen.getAllByRole('heading', { level: 2 }).map(judul => judul.textContent))
      .toEqual(['Dasar', 'Siapa dapat berapa', 'Menghitung', 'Kasus khusus', 'Sudah belajar? Coba soalnya', 'Cari tahu']);   // BLJ-013: lembar tanpa berkas tak dirender
    expect(within(screen.getByRole('region', { name: 'Sudah belajar? Coba soalnya' })).getAllByRole('link')).toHaveLength(2);
    expect(document.querySelectorAll('details[open]')).toHaveLength(1);
    expect(document.querySelectorAll('.bj-pelajaran a')).toHaveLength(56);
    expect(screen.queryByText(/^Segera hadir:/)).toBeNull();
    expect(daftarPelajaran()).toHaveLength(56);
  });

  it('pelajaran dengan contoh: tabel dari engine, tautan dalil, dan selesai tersimpan', () => {
    const pelajaran = daftarPelajaran().find(isi => isi.blok.some(blok => blok.jenis === 'kasus'))!;
    render(<Materi slug={pelajaran.slug} />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(pelajaran.judul);
    expect(document.querySelector('table.faraidh')).toBeTruthy();
    // Chip dalil membuka lembar di halaman yang sama, bukan pindah ke Rujukan.
    fireEvent.click(document.querySelector<HTMLButtonElement>('button.chip-dalil')!);
    const lembar = screen.getByRole('dialog');
    expect(within(lembar).getByRole('link', { name: 'Buka di Rujukan' }).getAttribute('href')).toMatch(/^#\/rujukan\/R/);
    fireEvent.keyDown(lembar, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getAllByRole('link', { name: 'Lihat langkah lengkapnya di Lab' })[0]!.getAttribute('href')).toMatch(/^#\/lab\/contoh\/[^/]+\/\d+$/);
    expect(screen.queryByRole('button', { name: 'Buka di Hitung' })).toBeNull();
    const navigasi = screen.getByRole('navigation', { name: 'Navigasi pelajaran' });
    expect(within(navigasi).getByRole('link', { name: 'Beranda belajar' }).getAttribute('href')).toBe('#/belajar');
    // Keputusan pemilik 2026-12-23 (T297): selesai saat menekan Berikutnya; "Sebelumnya" dan tombol terpisah tidak ada.
    const sebelumnya = within(navigasi).queryByRole('link', { name: /Sebelumnya/ });
    if (sebelumnya) fireEvent.click(sebelumnya);
    expect(bacaPelajaranSelesai().has(pelajaran.slug)).toBe(false);
    expect(screen.queryByRole('button', { name: 'Tandai pelajaran ini selesai' })).toBeNull();
    fireEvent.click(within(navigasi).getByRole('link', { name: /Berikutnya/ }));
    expect(bacaPelajaranSelesai().has(pelajaran.slug)).toBe(true);
  });

  it('pelajaran terakhir ditandai lewat tombol Selesai di posisi Berikutnya (T297)', () => {
    const terakhir = daftarPelajaran().at(-1)!;
    render(<Materi slug={terakhir.slug} />);
    const navigasi = screen.getByRole('navigation', { name: 'Navigasi pelajaran' });
    fireEvent.click(within(navigasi).getByRole('button', { name: 'Selesai' }));
    expect(bacaPelajaranSelesai().has(terakhir.slug)).toBe(true);
    expect(screen.getByText('Pelajaran ini sudah kamu tandai selesai.')).toBeTruthy();
  });

  it('jawaban kuis di pelajaran dipulihkan setelah halaman dibuka lagi (BLJ-009)', () => {
    const pelajaran = daftarPelajaran().find(isi => isi.blok.some(blok => blok.jenis === 'soal'))!;
    const pertama = render(<Materi slug={pelajaran.slug} />);
    fireEvent.click(within(document.querySelector('fieldset.kartu-kuis') as HTMLElement).getByRole('button', { name: /^A\. / }));
    fireEvent.click(within(document.querySelector('fieldset.kartu-kuis') as HTMLElement).getByRole('button', { name: 'Periksa' }));
    pertama.unmount();
    render(<Materi slug={pelajaran.slug} />);
    expect(within(document.querySelector('fieldset.kartu-kuis') as HTMLElement).getByRole('status').textContent).toMatch(/Benar|Belum tepat/);
  });

  it('cek pemahaman di materi: pilihan berhuruf, pembahasan muncul setelah memilih', () => {
    const pelajaran = daftarPelajaran().find(isi => isi.blok.some(blok => blok.jenis === 'soal'))!;
    render(<Materi slug={pelajaran.slug} />);
    const kartu = document.querySelector('fieldset.kartu-kuis') as HTMLElement;
    fireEvent.click(within(kartu).getByRole('button', { name: /^A\. / }));
    const periksa = within(kartu).queryByRole('button', { name: 'Periksa' });   // jawaban tes sebelumnya bisa sudah dipulihkan
    if (periksa) fireEvent.click(periksa);
    expect(within(kartu).getByRole('status').textContent).toMatch(/Benar|Belum tepat/);
  });

  it('slug tak dikenal tidak membuat halaman rusak', () => {
    render(<Materi slug="tidak-ada" />);
    expect(screen.getByRole('alert').textContent).toMatch(/tidak ditemukan/);
  });
});
