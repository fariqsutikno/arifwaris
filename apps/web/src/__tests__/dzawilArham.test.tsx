// Dzawil arham ditanyakan bila sisa atau seluruh harta bisa jatuh kepada mereka (KB 14.2–14.5).
import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { hapusBaris, jawabAdaTidak, tambahDzawilArham } from '../isianBagian';
import { pilihKeadaan } from '../keadaanBaris';
import { selesaikanJalur, type Jawaban, type KunciHubungan } from '../hubunganPohon';
import { dariJson, keJson, rapikanKeadaan, type Kasus } from '../kasus';
import { anggotaBagian, bagianLengkap } from '../kelompok';
import { labelBawaan } from '../checklist';
import { KanvasKeluarga } from '../layar/keluarga/KanvasKeluarga';
import { angka, bagian, isian, jawabSisanya, orangBaru, tambahOrang, tampil, type Awal } from './fixtures/isian';

const YATIM: Awal = { ayah: 'wafat', ibu: 'wafat' };
const siap = (awal: Awal) => jawabSisanya(isian(awal));

function tambahHubungan(kasus: Kasus, hubungan: KunciHubungan, jawaban: Jawaban = {}) {
  const hasil = selesaikanJalur(kasus.graf, 'PEWARIS', hubungan, jawaban);
  if (!('graf' in hasil)) throw new Error(JSON.stringify(hasil));
  const sesudah = tambahDzawilArham(kasus, hasil.graf);
  const id = orangBaru(kasus, sesudah);
  return { kasus: pilihKeadaan(sesudah, id, 'hidup', 'PEWARIS'), id };
}
const istriDari = (kasus: Kasus) => kasus.graf.pernikahan.find(n => n.idSuami === 'PEWARIS')!.idIstri;

describe('dzawil arham di isian [R14-5]', () => {
  it('istri + bibi: istri 1/4, bibi 3/4 [R14-12]', () => {
    const awal = siap({ ...YATIM, pasangan: true });
    expect(tampil(awal, 'dzawilArham')).toBe(true);
    const { kasus, id } = tambahHubungan(awal, 'bibiDariAyah');
    expect(angka(kasus)).toEqual({ [istriDari(kasus)]: '1/4', [id]: '3/4' });
    expect(bagianLengkap(kasus, bagian('dzawilArham'))).toBe(true);
    expect(labelBawaan(kasus.graf, 'PEWARIS', id)).toBe('Saudari ayah');
  });

  it('tak ada siapa pun + bibi: 1/1 [R14-9]', () => {
    const awal = siap(YATIM);
    expect(tampil(awal, 'dzawilArham')).toBe(true);
    const { kasus, id } = tambahHubungan(awal, 'bibiDariAyah');
    expect(angka(kasus)).toEqual({ [id]: '1/1' });
  });

  it('cucu dari anak perempuan + bibi: 1/2 dan 1/2 [R14-7]', () => {
    let awal = isian(YATIM);
    awal = tambahOrang(awal, 'anak', 'ANAK_PR', 'wafat').kasus;
    const cucu = tambahHubungan(jawabSisanya(awal), 'cucu', { jenisKelamin: 'P' });
    const bibi = tambahHubungan(cucu.kasus, 'bibiDariAyah');
    expect(angka(bibi.kasus)).toEqual({ [cucu.id]: '1/2', [bibi.id]: '1/2' });
    expect(labelBawaan(bibi.kasus.graf, 'PEWARIS', cucu.id)).toBe('Anak perempuan dari anak perempuan');
  });

  it('istri tanpa kerabat lain: ditanya; "Tidak" membiarkan sisa ke baitul mal', () => {
    const awal = siap({ ...YATIM, pasangan: true });
    const kasus = jawabAdaTidak(awal, bagian('dzawilArham'), false);
    expect(tampil(kasus, 'dzawilArham')).toBe(true);
    expect(angka(kasus)).toEqual({ [istriDari(kasus)]: '1/4' });
  });

  it.each<[string, Awal]>([
    ['ada anak perempuan', { ...YATIM, anak: ['ANAK_PR'] }],
    ['ada ayah', {}],
    ['ada ibu (radd)', { ayah: 'wafat' }],
  ])('tidak ditanya: %s', (_, awal) => {
    expect(tampil(siap(awal), 'dzawilArham')).toBe(false);
  });

  it('belum ditanya selama bagian sebelumnya belum dijawab', () => {
    expect(tampil(isian(YATIM), 'dzawilArham')).toBe(false);
  });

  it('bisa lebih dari satu dan dihapus; keluarga penghubungnya ikut bersih', () => {
    const awal = siap(YATIM);
    const satu = tambahHubungan(awal, 'bibiDariAyah');
    const dua = tambahHubungan(satu.kasus, 'pamanDariIbu');
    expect(anggotaBagian(dua.kasus, bagian('dzawilArham'))).toEqual([satu.id, dua.id]);
    // [R14-5] 'ammah sebagai ayah (ashabah), khal sebagai ibu (1/3).
    expect(angka(dua.kasus)).toEqual({ [satu.id]: '2/3', [dua.id]: '1/3' });
    const kosong = hapusBaris(hapusBaris(dua.kasus, satu.id), dua.id);
    expect(anggotaBagian(kosong, bagian('dzawilArham'))).toEqual([]);
    expect(bagianLengkap(kosong, bagian('dzawilArham'))).toBe(false);
    const tidak = jawabAdaTidak(dua.kasus, bagian('dzawilArham'), false);
    expect(anggotaBagian(tidak, bagian('dzawilArham'))).toEqual([]);
    expect(tampil(tidak, 'dzawilArham')).toBe(true);
  });

  it('bibi seibu bisa dipilih jalurnya; simpanan terbaca lagi', () => {
    const { kasus } = tambahHubungan(siap(YATIM), 'bibiDariAyah', { jalur: 'seibu' });
    const dibaca = dariJson(keJson(kasus));
    expect(dibaca.berhasil && dibaca.kasus.kelompokDijawab?.PEWARIS).toContain('dzawilArham');
  });

  it('simpanan lama (v3) tidak menganggap dzawil arham sudah dijawab', () => {
    const { kelompokDijawab: _k, jenisKasus: _j, pintu: _p, saya: _s, ...lama } = siap(YATIM);
    const dibaca = dariJson(keJson({ ...lama, versi: 3 } as unknown as Kasus));
    expect(dibaca.berhasil && dibaca.kasus.kelompokDijawab?.PEWARIS).not.toContain('dzawilArham');
  });
});

let terakhir: Kasus;
function Uji({ awal }: { awal: Kasus }) {
  const [kasus, setKasus] = useState(awal);
  terakhir = kasus;
  return <KanvasKeluarga kasus={kasus} ubah={f => setKasus(k => rapikanKeadaan(f(k)))} tandaiKurang={false} saatSelesai={() => undefined} />;
}
const radio = (nama: string) => screen.getByRole('radio', { name: nama });
const anggota = () => anggotaBagian(terakhir, bagian('dzawilArham'));

describe('bagian dzawil arham di layar', () => {
  it('dari Ya sampai bibi tercatat, dihapus, lalu Tidak', () => {
    render(<Uji awal={siap({ ...YATIM, pasangan: true })} />);
    expect(screen.getByRole('heading', { level: 2 }).textContent).toContain('dzawil arham');
    fireEvent.click(radio('Ya'));
    fireEvent.click(screen.getByRole('button', { name: 'Tambah kerabat dzawil arham' }));
    fireEvent.click(screen.getByRole('button', { name: 'Bibi dari ayah' }));
    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Simpan' }));
    expect(anggota()).toHaveLength(1);
    const baris = screen.getByRole('group', { name: 'Saudari ayah' });
    fireEvent.click(within(baris).getByRole('radio', { name: 'Masih hidup' }));
    expect(angka(terakhir)[anggota()[0]!]).toBe('3/4');
    fireEvent.click(screen.getByRole('button', { name: 'Hapus Saudari ayah' }));
    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Hapus' }));
    expect(anggota()).toEqual([]);
    fireEvent.click(radio('Tidak'));
    expect(bagianLengkap(terakhir, bagian('dzawilArham'))).toBe(true);
    expect(radio('Tidak').getAttribute('aria-checked')).toBe('true');
  });
});
