// Orang tak bernama disebut di Hasil sama seperti di isian, bukan "Kerabat N".
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { jelaskanOrang, susunLinimasa } from '@waris/explain';
import { jalankan } from '@waris/latihan';
import { opsiNarasi } from '../konten/kamusNarasi';
import { namaOrang } from '../format';
import { hapusAhliWaris } from '../checklist';
import { selesaikanJalur } from '../hubunganPohon';
import { tambahBaris, tambahDzawilArham } from '../isianBagian';
import type { Kasus } from '../kasus';
import { jawabLanjutan, pilihKeadaan } from '../keadaanBaris';
import { tambahJanin, terapkanKeadaan } from '../keadaanOrang';
import { peranMenurut } from '@waris/latihan';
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
const istriDari = (kasus: Kasus) => kasus.graf.pernikahan.find(n => n.idSuami === 'PEWARIS')!.idIstri;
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
const TEKS_JSON = (_k: string, nilai: unknown) => (typeof nilai === 'bigint' ? `${nilai}` : _k === 'refs' ? undefined : nilai);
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
    expect(narasi(kasus)).not.toMatch(TEKNIS[0]!);
    render(<Hasil kasus={kasus} idSesi="uji" tujuan={null} kirim={() => {}} />);
    fireEvent.click(screen.getAllByRole('button', { name: /Bibi dari ayah/ })[0]!);
    expect(screen.getByRole('dialog').textContent).toMatch(/bibi dari ayah/);
    expect(screen.getByRole('dialog').textContent).not.toMatch(TEKNIS[0]!);
  });
});

const TEKNIS = [/Kerabat (\d|ke-\d|pertama|kedua|ketiga|keempat|kelima|keenam|ketujuh|kedelapan|kesembilan|kesepuluh)/i, /\[(SYF|HNB|HNF|MLK)\]/, /R\d\d-\d/, /→ tanzil/, /Sabq global|Qismah at-tirkah(?! \()/];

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

/** Istri + dua bibi; yang kedua diberi keadaan lain. */
function duaBibi(ubah: (kasus: Kasus, id: string) => Kasus, nama?: string): Kasus {
  const kedua = selesaikanJalur(istriDanBibi().graf, 'PEWARIS', 'bibiDariAyah', {});
  if (!('graf' in kedua)) throw new Error('bibi gagal dibuat');
  const kasus = pilihKeadaan(tambahDzawilArham(istriDanBibi(), kedua.graf), kedua.idBaru, 'hidup', 'PEWARIS');
  if (nama) kasus.graf.orang[kedua.idBaru]!.nama = nama;
  return ubah(kasus, kedua.idBaru);
}

describe.each([
  ['munasakhat', 'munasakhat', () => duaBibi((kasus, id) => jawabLanjutan(pilihKeadaan(kasus, id, 'wafat', 'PEWARIS'), id, 'PEWARIS', { jenis: 'wafat', waktu: 'sesudah' }))],
  ['orang hilang', 'taqdir', () => duaBibi((kasus, id) => terapkanKeadaan(kasus, id, { jenis: 'hilang' }))],
  ['gharqa', 'gharqa', () => duaBibi((kasus, id) => terapkanKeadaan(kasus, id, { jenis: 'bersamaan', keadaan: 'tidakDiketahui', tirkah: kasus.tirkah }))],
  // Janin bersama dzawil arham sedang menggalatkan engine, jadi janin disapu tanpa bibi.
  ['janin', 'taqdir', () => { const kasus = istriDanBibi(); const bibi = Object.keys(kasus.graf.orang).at(-1)!; return tambahJanin({ ...kasus, graf: hapusAhliWaris(kasus.graf, bibi) }, istriDari(kasus), 'PEWARIS'); }],
  // [R14-4] sabq: sepupu lewat bibi kalah oleh bibinya sendiri.
  ['dzawil arham terhalang', 'biasa', () => duaBibi((kasus, id) => {
    const sepupu = selesaikanJalur(kasus.graf, 'PEWARIS', 'sepupu', { jenisKelamin: 'L', pilihan: ['ayah', id] });
    if (!('graf' in sepupu)) throw new Error(JSON.stringify(sepupu));
    return pilihKeadaan(tambahDzawilArham(kasus, sepupu.graf), sepupu.idBaru, 'hidup', 'PEWARIS');
  })],
] as const)('sapuan teks Hasil: %s', (nama, jenis, buat) => {
  it('layar dan narasi tidak menyebut "kerabat" bernomor atau menulis "saudara" untuk dzawil arham', () => {
    const kasus = buat();
    expect(jalankan(kasus).jenis).toBe(jenis);
    const layar = render(<Hasil kasus={kasus} idSesi="uji" tujuan={null} kirim={() => {}} />);
    const teks = layar.container.textContent! + JSON.stringify(daftarBabDari(kasus, jalankan(kasus)), TEKS_JSON);
    expect(teks.match(new RegExp(`.{0,60}${TEKNIS[0]!.source}.{0,30}`, 'gi'))).toBeNull();
    if (nama !== 'janin') expect(teks).toMatch(/bibi dari ayah/i);
    expect([...layar.container.querySelectorAll('.orang-sel small')].map(simpul => simpul.textContent)).not.toContain('saudara');
    cleanup();
  });
});

it('nama bersama sebutan berkurung tidak menumpuk kurung', () => {
  const awal = selesaikanJalur(istriDanBibi().graf, 'PEWARIS', 'bibiDariIbu', {});
  if (!('graf' in awal)) throw new Error('bibi gagal dibuat');
  awal.graf.orang[awal.idBaru]!.nama = 'Siti';
  expect(namaOrang(awal.graf, {}, awal.idBaru)).toBe('Siti (Bibi dari ibu, khalah)');
});

it('peran diturunkan sekali per graf dan almarhum', () => {
  const { graf } = istriDanBibi();
  expect(peranMenurut(graf, 'PEWARIS')).toBe(peranMenurut(graf, 'PEWARIS'));
  expect(peranMenurut({ ...graf }, 'PEWARIS')).not.toBe(peranMenurut(graf, 'PEWARIS'));
});
