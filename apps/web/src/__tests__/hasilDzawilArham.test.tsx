// Orang tak bernama disebut di Hasil sama seperti di isian, bukan "Kerabat N".
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { jelaskanOrang, susunLinimasa } from '@waris/explain';
import { jalankan } from '@waris/latihan';
import { opsiNarasi } from '../konten/kamusNarasi';
import { namaOrang } from '../format';
import { selesaikanJalur } from '../hubunganPohon';
import { tambahBaris, tambahDzawilArham } from '../isianBagian';
import type { Kasus } from '../kasus';
import { pilihKeadaan } from '../keadaanBaris';
import { buatBagian } from '../kelompok';
import { Hasil } from '../layar/Hasil';
import { daftarBabDari } from '../layar/Penjelasan';
import { ringkasKasus } from '../riwayat';
import { isian, jawabSisanya, orangBaru, tambahOrang } from './fixtures/isian';

function denganBibi(awal: Kasus): Kasus {
  const hasil = selesaikanJalur(awal.graf, 'PEWARIS', 'bibiDariAyah', {});
  if (!('graf' in hasil)) throw new Error('bibi gagal dibuat');
  const kasus = pilihKeadaan(tambahDzawilArham(awal, hasil.graf), hasil.idBaru, 'hidup', 'PEWARIS');
  return { ...kasus, tirkah: { ...kasus.tirkah, kotor: 1_000_000n }, saya: null, pintu: 'baru' };
}
const YATIM = { ayah: 'wafat', ibu: 'wafat' } as const;
function cucuDanBibi(): Kasus {
  const putri = tambahOrang(isian(YATIM), 'anak', 'ANAK_PR', 'wafat');
  const sesudah = tambahBaris(putri.kasus, buatBagian('anak', putri.id), 'ANAK_LK');
  return denganBibi(jawabSisanya(pilihKeadaan(sesudah, orangBaru(putri.kasus, sesudah), 'hidup', putri.id)));
}
const istriDanBibi = () => denganBibi(jawabSisanya(isian({ ...YATIM, pasangan: true })));

/** Saudari/saudara yang sudah wafat, anak laki-laki dan perempuannya hidup. */
function lewatSaudara(kunci: 'SAUDARI_KANDUNG' | 'SAUDARA_SEIBU'): Kasus {
  const saudara = tambahOrang(isian(YATIM), 'saudara', kunci, 'wafat');
  let kasus = saudara.kasus;
  for (const anak of ['ANAK_LK', 'ANAK_PR'] as const) {
    const sesudah = tambahBaris(kasus, buatBagian('anak', saudara.id), anak);
    kasus = pilihKeadaan(sesudah, orangBaru(kasus, sesudah), 'hidup', saudara.id);
  }
  kasus = jawabSisanya(kasus);
  return { ...kasus, tirkah: { ...kasus.tirkah, kotor: 1_000_000n }, saya: null, pintu: 'baru' };
}

const CUCU = 'Anak laki-laki dari anak perempuan';
/** Semua teks narasi (penjelasan lengkap) dalam satu untai. */
const narasi = (kasus: Kasus) => daftarBabDari(kasus, jalankan(kasus))
  .flatMap(({ bab }) => bab.daftarBaris.flatMap(baris => baris.daftarPotongan.map(potongan => potongan.teks))).join('');

describe.each([
  ['cucu dari anak perempuan + bibi', cucuDanBibi, [CUCU, 'Bibi dari ayah'], ['Ayah', 'Ibu', 'Anak perempuan']],
  ['istri + bibi', istriDanBibi, ['Istri', 'Bibi dari ayah'], ['Ayah', 'Ibu']],
])('Hasil: %s', (_, buat, penerima, diPohon) => {
  it('menyebut tiap orang seperti di isian', () => {
    const { container } = render(<Hasil kasus={buat()} idSesi="uji" tujuan={null} kirim={() => {}} />);
    const teks = container.textContent!;
    expect(teks).not.toMatch(/Kerabat \d|Belum ada ahli waris/);
    for (const sebutan of [...penerima, ...diPohon]) expect(teks).toContain(sebutan);
  });

  it('judul kasus menyebut penerimanya', () => {
    const { judul } = ringkasKasus(buat());
    for (const sebutan of penerima) expect(judul).toContain(sebutan);
  });

  it('penjelasan dan penjelasan per orang memakai sebutan itu', () => {
    const kasus = buat();
    expect(narasi(kasus)).toContain('bibi dari ayah');
    expect(narasi(kasus)).not.toMatch(/kerabat (pertama|kedua)/i);
    render(<Hasil kasus={kasus} idSesi="uji" tujuan={null} kirim={() => {}} />);
    fireEvent.click(screen.getAllByRole('button', { name: /Bibi dari ayah/ })[0]!);
    expect(screen.getByRole('dialog').textContent).toMatch(/bibi dari ayah/);
    expect(screen.getByRole('dialog').textContent).not.toMatch(/kerabat (pertama|kedua)/i);
  });
});

const TEKNIS = [/Kerabat (\d|pertama|kedua|ketiga)/i, /\[(SYF|HNB|HNF|MLK)\]/, /R\d\d-\d/, /→ tanzil/, /Sabq global|Qismah at-tirkah(?! \()/];

describe.each([
  ['cucu dari anak perempuan + bibi', cucuDanBibi],
  ['istri + bibi', istriDanBibi],
  ['anak-anak saudari', () => lewatSaudara('SAUDARI_KANDUNG')],
  ['anak-anak saudara seibu', () => lewatSaudara('SAUDARA_SEIBU')],
])('sapuan teks Hasil: %s', (_, buat) => {
  it('layar, semua langkah, dan tiap jendela penjelasan bebas teks teknis', () => {
    const kasus = buat();
    const hasil = jalankan(kasus);
    if (hasil.jenis !== 'biasa' || hasil.hasil.status !== 'OK') throw new Error('bukan hasil biasa');
    const layar = render(<Hasil kasus={kasus} idSesi="uji" tujuan={null} kirim={() => {}} />);
    let teks = layar.container.textContent!;
    let jendelaDibuka = 0;
    for (const tombol of [...layar.container.querySelectorAll('.tabel-faraidh tbody tr[tabindex], tbody tr[tabindex]')]) {
      fireEvent.click(tombol);
      const jendela = screen.queryByRole('dialog');
      if (!jendela) continue;
      teks += jendela.textContent;
      jendelaDibuka++;
      fireEvent.keyDown(document, { key: 'Escape' });
    }
    teks += JSON.stringify(susunLinimasa(hasil.hasil, kasus.graf, opsiNarasi(kasus.graf)), (_k, nilai) => (typeof nilai === 'bigint' ? `${nilai}` : _k === 'refs' ? undefined : nilai));
    teks += narasi(kasus);
    for (const id of Object.keys(kasus.graf.orang)) {
      const orang = jelaskanOrang(hasil.hasil, kasus.graf, id, opsiNarasi(kasus.graf));
      teks += JSON.stringify(orang, (_k, nilai) => (typeof nilai === 'bigint' ? `${nilai}` : _k === 'refs' ? undefined : nilai));
    }
    expect([...new Set(TEKNIS.flatMap(pola => teks.match(new RegExp(`.{0,80}(?:${pola.source}).{0,40}`, pola.flags + 'g')) ?? []))]).toEqual([]);
    expect(jendelaDibuka).toBeGreaterThan(1);
    // Dzawil arham tidak punya kelompok di tabel: subjudul "saudara" salah untuk cucu.
    expect([...layar.container.querySelectorAll('.orang-sel small')].map(simpul => simpul.textContent)).not.toContain('saudara');
    expect(teks).toMatch(/Jenis kasus\s*Dzawil arham/i);
  });
});

it('dua orang dengan hubungan yang sama tetap bisa dibedakan', () => {
  let kasus = isian(YATIM);
  for (let ke = 0; ke < 2; ke++) kasus = tambahOrang(kasus, 'anak', 'ANAK_PR', 'wafat').kasus;
  const sebutan = Object.keys(kasus.graf.orang).filter(id => kasus.graf.orang[id]!.idAyah === 'PEWARIS')
    .map(id => namaOrang(kasus.graf, {}, id));
  expect(sebutan).toEqual(['Anak perempuan 1', 'Anak perempuan 2']);
});
