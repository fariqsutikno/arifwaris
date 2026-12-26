// Langkah Keluarga, satu kartu per almarhum: menekan tombol yang benar-benar ada, lewat Wizard. Yang dijaga: pilihan yang
// ditekan terpilih atau menjelaskan kenapa tidak bisa, tidak ada yang hilang diam-diam, dan tidak ada nama kunci yang bocor.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import type { KunciAhliWaris } from '@waris/engine';
import { beforeEach, expect, test } from 'vitest';
import { ubahNama } from '../checklist';
import { bolehDiHasil, penahanKeluarga } from '../layar/wizard/validasi';
import { kasusLama } from '../../../../packages/latihan/src/__tests__/fixtures/kasusV5';
import { ringkasKelengkapan } from '../isian/pertanyaan';
import { dariJson, kasusBaru, keJson, TANDA_DARI_LUAR, type Kasus } from '../kasus';
import { keadaanAwal, pengurangKeadaan, type Aksi, type KeadaanAplikasi } from '../keadaan';
import { daftarKartu } from '../isian/pertanyaan';
import { aturKeadaan, aturTetap, aturWaktu, jawabAda, jawabPilihan, rapikanOrang, tambahOrang } from '../isian/perubahan';
import { centangHamil, isi, lengkapi, susun } from '../isian/__tests__/keluargaUji';
import { jalankan as hitung } from '@waris/latihan';
import { Wizard } from '../layar/Wizard';
import { t } from '../terjemah';
import { tambah as tambahDiGraf } from './fixtures/kanvas';

beforeEach(() => { localStorage.clear(); localStorage.setItem('arif-waris:tur:wizard', '1'); });

// ─── Menyusun keadaan awal, lewat fungsi yang sama dengan ketukan ─────────────

type Langkah = (kasus: Kasus) => Kasus;
const cari = (kasus: Kasus, awalan: string) => daftarKartu(kasus).flatMap(k => k.daftar).find(p => p.id.startsWith(awalan));
const jalankan = (awal: Kasus, langkah: Langkah[]) => langkah.reduce((kasus, satu) => satu(kasus), awal);
const jawabDulu = (awalan: string, nilai: string): Langkah => kasus => {
  const p = cari(kasus, awalan);
  if (!p) return kasus;
  return p.bentuk === 'orang' ? jawabAda(kasus, p, nilai === 'ya') : jawabPilihan(kasus, p, nilai);
};
const namai = (kasus: Kasus, lama: Kasus, nama: string): Kasus => {
  const id = Object.keys(kasus.graf.orang).find(satu => !lama.graf.orang[satu] && !kasus.graf.orang[satu]!.penghubung)!;
  return { ...kasus, graf: ubahNama(kasus.graf, id, nama) };
};
const orangTuaDiisi = (kunci: KunciAhliWaris, keadaan: 'hidup' | 'wafat', nama: string, waktu: 'sebelum' | 'sesudah' = 'sebelum'): Langkah => kasus => {
  const p = cari(kasus, 'orangTua:')!;
  const sesudah = namai(aturTetap(kasus, p, kunci, keadaan), kasus, nama);
  const id = Object.keys(sesudah.graf.orang).find(satu => sesudah.graf.orang[satu]!.nama === nama)!;
  return keadaan === 'wafat' ? aturWaktu(sesudah, p, id, waktu) : sesudah;
};
const orangBaru = (awalan: string, kunci: KunciAhliWaris, nama: string, keadaan: 'hidup' | 'wafat' = 'hidup'): Langkah => kasus => {
  const sesudah = namai(tambahOrang(kasus, cari(kasus, awalan)!, kunci), kasus, nama);
  const id = Object.keys(sesudah.graf.orang).find(satu => sesudah.graf.orang[satu]!.nama === nama)!;
  const p = cari(sesudah, awalan)!;
  const berkeadaan = aturKeadaan(sesudah, p, id, keadaan);
  return keadaan === 'wafat' ? aturWaktu(berkeadaan, p, id, 'sebelum') : berkeadaan;
};

const ahmad = (): Kasus => {
  const kasus = kasusBaru('L');
  return { ...kasus, pintu: 'baru', tirkah: { ...kasus.tirkah, kotor: 1_000_000n }, graf: ubahNama(kasus.graf, 'PEWARIS', 'Ahmad') };
};
const ayahWafatBelakangan = () => jalankan(ahmad(), [
  orangBaru('pasangan:', 'ISTRI', 'Siti'), jawabDulu('anak:', 'tidak'), orangTuaDiisi('AYAH', 'wafat', 'Hasan', 'sesudah'), orangTuaDiisi('IBU', 'hidup', 'Aminah'),
  jawabDulu('saudara:', 'tidak'), jawabDulu('hamilLain:', 'tidak'), jawabDulu('agama:PEWARIS', 'ya'), jawabDulu('sebab:PEWARIS', 'tidak')]);
const tanpaKerabat = () => jalankan(ahmad(), [
  jawabDulu('pasangan:', 'tidak'), jawabDulu('anak:', 'tidak'), k => lengkapi(k)]);
const denganAliBercucu = () => {
  const dasar = jalankan(ahmad(), [jawabDulu('pasangan:', 'tidak'), orangBaru('anak:', 'ANAK_LK', 'Ali', 'wafat')]);
  const ali = Object.values(dasar.graf.orang).find(o => o.nama === 'Ali')!.id;
  const p = cari(dasar, `anak:${ali}`)!;
  return tambahOrang(dasar, p, 'ANAK_LK');
};

// ─── Layar ────────────────────────────────────────────────────────────────────

let kini: Kasus;
function Papan({ kasus, fokus }: { kasus: Kasus; fokus?: string | undefined }) {
  const [keadaan, setKeadaan] = useState<KeadaanAplikasi>(() =>
    pengurangKeadaan(keadaanAwal(kasus, null), { jenis: 'KE_LANGKAH', langkah: 3, ...(fokus ? { fokusTanya: fokus } : {}) }));
  kini = keadaan.kasus!;
  return <Wizard keadaan={keadaan} kirim={(aksi: Aksi) => setKeadaan(k => pengurangKeadaan(k, aksi))} />;
}
const buka = (kasus: Kasus = ahmad(), fokus?: string) => render(<Papan kasus={kasus} fokus={fokus} />);

const tekan = (tombol: Element) => fireEvent.click(tombol);
const tombol = (nama: string | RegExp) => screen.getByRole('button', { name: nama });
const orang = (sebutan: string) => document.querySelector<HTMLElement>(`.orang[aria-label="${sebutan}"]`)!;
const pilihan = (di: HTMLElement, nama: string | RegExp) => {
  const bukaBaris = di.querySelector('.buka-baris');
  if (bukaBaris) tekan(bukaBaris);
  return within(di).getByRole('radio', { name: nama });
};
const beriNama = (siapa: string, nama: string) => {
  tekan(within(orang(siapa)).getByRole('button', { name: /^(Beri|Ubah) nama/ }));
  fireEvent.change(within(orang(siapa)).getByRole('textbox'), { target: { value: nama } });
  fireEvent.blur(within(orang(nama)).getByRole('textbox'));
};
const terbuka = () => document.querySelector<HTMLElement>('.tanya-terbuka');
const jawab = (nama: string) => tekan(within(terbuka()!).getByRole('radio', { name: nama }));
const keOrangTua = () => { jawab('Tidak'); jawab('Tidak'); };
const wafat = (siapa: string, kapan: string) => { tekan(pilihan(orang(siapa), 'Sudah wafat')); tekan(pilihan(orang(siapa), kapan)); };
const tambah = (jenis: string) => tekan(within(terbuka()!).getByRole('button', { name: `Tambah ${jenis}` }));
const bar = () => document.querySelector('.bar-bawah [role=status]')!.textContent;
const dialog = () => screen.queryByRole('alertdialog');
const kaki = () => terbuka()!.querySelector('.kaki-grup button')!;

test.each(['Ayah', 'Ibu'])('%s: tiap jawaban waktu wafat bisa dipilih dan diganti', siapa => {
  buka(); keOrangTua();
  for (const kapan of ['Sesudah Ahmad', 'Bersamaan', 'Sesudah Ahmad', 'Tidak ada yang tahu', 'Lebih dulu dari Ahmad', 'Sesudah Ahmad']) {
    wafat(siapa, kapan);
    expect(pilihan(orang(siapa), kapan).getAttribute('aria-checked')).toBe('true');
  }
});

// Satu kelompok dibagi dengan satu keadaan [R13-10]; "lebih dulu" dan "sesudah" selalu bisa dipilih.
test.each([['Bersamaan', 'Tidak ada yang tahu'], ['Tidak ada yang tahu', 'Bersamaan']])('Ayah "%s" lalu Ibu "%s": tidak diam-diam gagal', (ayah, ibu) => {
  buka(); keOrangTua();
  wafat('Ayah', ayah);
  wafat('Ibu', ibu);
  const satu = pilihan(orang('Ibu'), ibu);
  expect(satu.getAttribute('aria-disabled')).toBe('true');
  expect(document.getElementById(satu.getAttribute('aria-describedby')!)!.textContent).toContain('Ayah');
  tekan(satu);
  expect(orang('Ibu').querySelector('.alasan-kunci.salah')!.textContent).toContain('Ayah');
  expect(within(orang('Ibu')).getAllByRole('radio').length).toBe(3 + 4);
});

test('jenis saudara tidak hilang sesudah saudara kandung ditambahkan, dan diberi alasan', () => {
  buka(); keOrangTua();
  wafat('Ayah', 'Lebih dulu dari Ahmad'); wafat('Ibu', 'Lebih dulu dari Ahmad');
  tekan(tombol('Lanjut'));
  while (!terbuka()!.textContent!.includes('punya saudara')) {
    for (const baris of within(terbuka()!).getAllByRole('group')) tekan(pilihan(baris, 'Sudah wafat'));
    for (const baris of within(terbuka()!).getAllByRole('group')) tekan(pilihan(baris, 'Lebih dulu dari Ahmad'));
    tekan(tombol('Lanjut'));
  }
  jawab('Ya');
  const jenis = () => [...terbuka()!.querySelectorAll('.nama-kontrol')].map(satu => satu.firstChild!.textContent);
  const awal = jenis();
  expect(awal).toContain('Saudara laki-laki sebapak');
  tambah('Saudara laki-laki kandung');
  tekan(pilihan(orang('Saudara laki-laki kandung'), 'Masih hidup'));
  expect(jenis()).toEqual(awal);
  expect(terbuka()!.textContent).toMatch(/Tidak mendapat bagian karena ada saudara laki-laki kandung/i);
  tambah('Saudara laki-laki sebapak');
  expect(terbuka()!.textContent).toMatch(/Tidak mendapat bagian karena ada saudara laki-laki kandung/i);
});

test('nama orang tua bisa diisi sebelum keadaannya dipilih', () => {
  buka(); keOrangTua();
  beriNama('Ayah', 'Hasan');
  expect(within(orang('Hasan')).getAllByRole('radio').some(satu => satu.getAttribute('aria-checked') === 'true')).toBe(false);
  tekan(pilihan(orang('Hasan'), 'Masih hidup'));
  expect(pilihan(orang('Hasan'), 'Masih hidup').getAttribute('aria-checked')).toBe('true');
});

test('dua istri: diminta nama, boleh dilewati, sebutannya jelas', () => {
  buka(); jawab('Ya');
  expect(document.querySelector('.beri-nama.minta')).toBeNull();
  tambah('Istri');
  expect(orang('Istri ke-2').querySelector('.beri-nama.minta')).not.toBeNull();
  beriNama('Istri ke-1', 'Siti');
  expect(orang('Siti').querySelector('.beri-nama.minta')).toBeNull();
  for (const siapa of ['Siti', 'Istri ke-2']) tekan(pilihan(orang(siapa), 'Masih hidup'));
  tekan(tombol('Lanjut'));
  expect([...document.querySelectorAll('.terjawab .daftar-ringkas li')].map(satu => [satu.querySelector('b'), satu.querySelector('.peran'), satu.querySelector('.keadaan-orang')].map(isian => isian?.textContent)))
    .toEqual([['Siti', 'Istri ke-1', 'masih hidup'], ['Istri ke-2', undefined, 'masih hidup']]);
});

test('ganti ke orang yang wafat belakangan juga meminta nama', () => {
  buka(); jawab('Ya');
  wafat('Istri', 'Sesudah Ahmad');
  expect(orang('Istri').querySelector('.beri-nama.minta')).not.toBeNull();
});

test('mengubah jawaban lama: pertanyaan tambahan menjorok, diberi sebab, dan jawaban lain tetap ada', () => {
  buka(); jawab('Tidak'); jawab('Ya');
  tambah('Anak laki-laki');
  tekan(pilihan(orang('Anak laki-laki'), 'Masih hidup'));
  tekan(tombol('Lanjut'));
  for (const siapa of ['Ayah', 'Ibu']) tekan(pilihan(orang(siapa), 'Masih hidup'));
  tekan(kaki());
  tekan(tombol('Ubah jawaban: Apakah Ahmad punya anak?'));
  wafat('Anak laki-laki', 'Lebih dulu dari Ahmad');
  expect(bar()).toContain('Ada 1 pertanyaan baru dari perubahanmu');
  tekan(kaki());
  expect(terbuka()!.closest('li')!.className).toContain('susulan');
  expect(terbuka()!.textContent).toContain('Karena Anak laki-laki wafat lebih dulu');
  expect([...document.querySelectorAll('.terjawab')].some(satu => /Ayah\s*masih hidup/.test(satu.textContent!))).toBe(true);
  jawab('Tidak');
  expect(bar()).not.toContain('pertanyaan baru dari perubahanmu');
});

test('hanya satu orang terbuka; yang lengkap menyusut dan bisa dibuka lagi', () => {
  buka(); jawab('Tidak'); jawab('Ya');
  tambah('Anak laki-laki'); tambah('Anak laki-laki'); tambah('Anak perempuan');
  const terbukaSekarang = () => [...document.querySelectorAll('.isi-terbuka')].map(satu => satu.getAttribute('aria-label'));
  expect(terbukaSekarang()).toEqual(['Anak laki-laki ke-1']);
  tekan(pilihan(orang('Anak laki-laki ke-1'), 'Masih hidup'));
  expect(terbukaSekarang()).toEqual(['Anak laki-laki ke-2']);
  expect(orang('Anak laki-laki ke-1').textContent).toContain('masih hidup');
  tekan(pilihan(orang('Anak laki-laki ke-2'), 'Sudah wafat'));
  expect(terbukaSekarang()).toEqual(['Anak laki-laki ke-2']);
  tekan(pilihan(orang('Anak laki-laki ke-2'), /^Lebih dulu/));
  expect(terbukaSekarang()).toEqual(['Anak perempuan']);
  tekan(within(orang('Anak laki-laki ke-1')).getByRole('button', { name: 'Ubah Anak laki-laki ke-1' }));
  expect(terbukaSekarang()).toEqual(['Anak laki-laki ke-1']);
});

test('orang tua dan nenek ditanya walau ada anak: alasannya ditulis', () => {
  buka(); jawab('Tidak'); jawab('Ya'); tambah('Anak laki-laki'); tekan(pilihan(orang('Anak laki-laki'), 'Masih hidup')); tekan(kaki());
  expect(terbuka()!.textContent).toContain('Ayah dan ibu bisa mewarisi walaupun ada anak.');
  tekan(pilihan(orang('Ayah'), 'Masih hidup')); wafat('Ibu', 'Lebih dulu dari Ahmad'); tekan(kaki());
  expect(terbuka()!.querySelector('h3')!.textContent).toBe('Apakah nenek Ahmad dari pihak ibu masih hidup?');
  expect(terbuka()!.textContent).toContain('Ditanya karena ibu Ahmad sudah wafat. Nenek bisa mewarisi walaupun ada anak.');
});

test('satu istri tidak dianggap ibu semua anak: ditanya begitu ia wafat belakangan', () => {
  buka(); jawab('Ya'); wafat('Istri', 'Sesudah Ahmad'); tekan(kaki());
  jawab('Ya'); tambah('Anak laki-laki'); tekan(pilihan(orang('Anak laki-laki'), 'Masih hidup'));
  tekan(kaki());
  for (const siapa of ['Ayah', 'Ibu']) tekan(pilihan(orang(siapa), 'Masih hidup'));
  tekan(kaki());
  for (let langkah = 0; langkah < 8 && !terbuka()!.textContent!.includes('anak kandung'); langkah++) tekan(within(terbuka()!).queryByRole('radio', { name: 'Tidak' }) ?? within(terbuka()!).getAllByRole('radio')[0]!);
  expect(terbuka()!.querySelector('h3')!.textContent).toBe('Siapa saja yang anak kandung Istri?');
});

test('kartu almarhum kedua: diberi nomor, sebab, dan kemajuan di bar bawah', () => {
  buka(ayahWafatBelakangan());
  expect(document.querySelector('.grup .label')!.textContent).toBe('Almarhum 2 dari 2');
  expect(document.querySelector('.sebab-kartu')!.textContent).toBe('Bagiannya dari harta Ahmad diteruskan ke keluarganya.');
  expect(document.querySelector('.kartu-almarhum.beres')!.textContent).toContain('Keluarga Ahmad');
  expect(document.querySelector('.kemajuan')!.textContent).toMatch(/^Hasan\d+ dari \d+$/);
});

// ─── Menghapus ────────────────────────────────────────────────────────────────

async function bukaHapusAli() {
  buka(denganAliBercucu());
  tekan(tombol('Ubah jawaban: Apakah Ahmad punya anak?'));
  tekan(tombol('Ubah Ali'));
  tekan(tombol('Hapus Ali'));
}

test('Batal di dialog: kasus persis seperti sebelumnya', async () => {
  await bukaHapusAli();
  const sebelum = kini;
  expect(dialog()!.textContent).toContain('Yang ikut terhapus: Cucu laki-laki.');
  tekan(tombol('Batal'));
  expect(kini).toBe(sebelum);
  expect(orang('Ali')).not.toBeNull();
});

test('disetujui di dialog: orangnya dan yang ikut terhapus hilang', async () => {
  await bukaHapusAli();
  tekan(tombol('Ya, hapus'));
  expect(Object.values(kini.graf.orang).filter(o => !o.penghubung).map(o => o.id)).toEqual(['PEWARIS']);
});

test('janin ikut terhapus disebut sebagai kehamilan; menjawab ulang "hamil" sendiri tidak memicu dialog', () => {
  const dasar = jalankan(ahmad(), [orangBaru('pasangan:', 'ISTRI', 'Siti'), jawabDulu('anak:', 'tidak')]);
  const hamil = lengkapi(dasar);
  const tanya = cari(hamil, 'hamilLain:PEWARIS')!;
  // "Kamu siapanya" sudah dijawab, supaya kartunya menyusut sesudah semua beres.
  const siti = Object.values(hamil.graf.orang).find(o => o.nama === 'Siti')!.id;
  buka({ ...centangHamil(hamil, 'PEWARIS', siti), saya: null });
  const ubahHamil = () => { tekan(tombol('Ubah keluarga Ahmad')); tekan(tombol(`Ubah jawaban: ${tanya.teks}`)); };
  const adaJanin = () => Object.values(kini.graf.orang).some(o => o.statusHidup === 'dalamKandungan');
  expect(adaJanin()).toBe(true);
  ubahHamil();
  jawab('Tidak ada');
  expect(dialog()).toBeNull();
  expect(adaJanin()).toBe(false);
  ubahHamil();
  jawab('Ada');
  tekan(document.querySelector<HTMLElement>('.centang-anak input')!);
  tekan(tombol('Selesai'));
  tekan(tombol('Ubah keluarga Ahmad'));
  tekan(pilihan(orang('Siti'), 'Sudah wafat'));
  expect(dialog()!.textContent).toContain('Kehamilan Siti');
});

test('centang di kartu pertama mengosongkan jawaban kartu berikutnya: pertanyaannya berkata perlu dijawab lagi', () => {
  const { kasus: awal, id: [hasan, , saudari] } = susun(ahmad(), ['PEWARIS', 'AYAH', 'sebelum', { nama: 'Hasan' }], ['PEWARIS', 'IBU', 'hidup', { nama: 'Aminah' }],
    ['PEWARIS', 'SAUDARI_KANDUNG', 'sesudah', { nama: 'Dewi' }]);
  const dasar = lengkapi(awal);
  buka({ ...rapikanOrang(dasar, centangHamil(dasar, saudari!, hasan!)).kasus, saya: null });
  tekan(tombol('Ubah keluarga Ahmad'));
  tekan(tombol('Ubah jawaban: Waktu Ahmad wafat, adakah keluarga yang sedang hamil?'));
  jawab('Ada');
  tekan(within(terbuka()!).getByRole('checkbox', { name: 'Istri lain mendiang Hasan' }));
  tekan(kaki());
  expect(terbuka()!.querySelector('h3')!.textContent).toBe('Waktu Dewi wafat, adakah keluarga yang sedang hamil?');
  expect(terbuka()!.textContent).toContain('Perlu dijawab lagi, karena jawaban tentang kehamilan berubah');
  jawab('Tidak ada');
  expect(penahanKeluarga(kini)).toBeNull();
});

test('ibu janin yang tidak tercatat tidak ditandai belum diisi di pohon', () => {
  const { kasus, id: [hasan] } = susun(ahmad(), ['PEWARIS', 'AYAH', 'sebelum', { nama: 'Hasan' }], ['PEWARIS', 'IBU', 'hidup', { nama: 'Aminah' }]);
  const dasar = lengkapi(kasus);
  const hamil = rapikanOrang(dasar, centangHamil(dasar, 'PEWARIS', hasan!)).kasus;
  const simpul = () => [...document.querySelectorAll('.simpul')].map(satu => satu.textContent!);
  buka({ ...hamil, saya: null });
  const ibuJanin = simpul().find(teks => teks.includes('Istri lain mendiang Hasan'));
  expect(ibuJanin).toBeDefined();
  expect(ibuJanin).not.toContain('Kerabat');
  expect(ibuJanin).not.toMatch(/belum/i);
  expect(document.querySelector('.legenda-pohon')!.textContent).not.toContain('Belum lengkap');
});

test('mengganti waktu wafat yang menghilangkan penyebab wafat disebut di dialog', () => {
  const dasar = lengkapi(ayahWafatBelakangan());
  const hasan = Object.values(dasar.graf.orang).find(o => o.nama === 'Hasan')!.id;
  const aminah = Object.values(dasar.graf.orang).find(o => o.nama === 'Aminah')!.id;
  buka({ ...dasar, penyebabWafat: { [hasan]: [aminah] } });
  tekan(tombol('Ubah keluarga Ahmad'));
  tekan(tombol(/^Ubah jawaban: Apakah ayah dan ibu/));
  wafat('Hasan', 'Lebih dulu dari Ahmad');
  expect(dialog()!.textContent).toContain('penyebab wafat Hasan');
});

test('mengganti waktu wafat yang menghilangkan harta yang wafat bersamaan disebut di dialog', () => {
  const dasar = jalankan(ahmad(), [jawabDulu('pasangan:', 'tidak'), jawabDulu('anak:', 'tidak'), orangTuaDiisi('AYAH', 'wafat', 'Hasan'), k => {
    const p = cari(k, 'orangTua:')!;
    return aturWaktu(k, p, Object.values(k.graf.orang).find(o => o.nama === 'Hasan')!.id, 'serentak');
  }]);
  const hasan = dasar.gharqa!.anggota.find(id => id !== 'PEWARIS')!;
  buka(lengkapi({ ...dasar, gharqa: { ...dasar.gharqa!, tirkah: { [hasan]: { ...dasar.tirkah, kotor: 5_000n } } } }));
  tekan(tombol('Ubah keluarga Ahmad'));
  tekan(tombol(/^Ubah jawaban: Apakah ayah dan ibu/));
  wafat('Hasan', 'Lebih dulu dari Ahmad');
  expect(dialog()!.textContent).toContain('harta Hasan');
});

// Bibi (dzawil arham) tidak lenyap karena jawaban lain; ia hanya terhapus lewat pertanyaannya sendiri, dan itu ditanya dulu.
test('bibi tidak dihapus diam-diam', () => {
  const { kasus, id: ayah } = tambahDiGraf(ahmad(), 'PEWARIS', 'AYAH', { statusHidup: 'wafat' });
  const { kasus: berbibi, id: bibi } = isi(kasus, ayah, 'SAUDARI_KANDUNG', 'hidup', { nama: 'Bibi' });
  buka(berbibi);
  expect(kini.graf.orang[bibi]).toBeDefined();
  jawab('Tidak');
  expect(dialog()).toBeNull();
  expect(kini.graf.orang[bibi]).toBeDefined();
  tekan(tombol(/^Ubah jawaban: Apakah .*dzawil arham/));
  jawab('Tidak');
  expect(dialog()!.textContent).toContain('Bibi');
  tekan(tombol('Batal'));
  expect(kini.graf.orang[bibi]).toBeDefined();
});

// ─── Muat ulang, Lanjut, tombol ───────────────────────────────────────────────

test('dimuat ulang di tengah isian: jawaban dan pertanyaan yang terbuka sama', () => {
  const layar = buka();
  jawab('Tidak'); jawab('Ya');   // istri "Tidak", anak "Ya" tanpa orang
  const sebelum = document.querySelector('.kanvas-keluarga')!.textContent;
  const tersimpan = dariJson(keJson(kini));
  if (!tersimpan.berhasil) throw new Error('tidak terbaca');
  layar.unmount();
  buka(tersimpan.kasus);
  expect(document.querySelector('.kanvas-keluarga')!.textContent).toBe(sebelum);
});

test('"Lanjut: Periksa" yang belum bisa: menjelaskan dan pindah ke pertanyaan pertama yang kosong', () => {
  buka();
  const jumlah = daftarKartu(kini)[0]!.daftar.filter(p => p.kurang !== null).length;
  tekan(tombol(/^Lanjut: Periksa/));
  expect(bar()).toContain(t('hitung.isian.bar.tertahan', { n: jumlah }));
  expect(document.activeElement).toBe(document.getElementById('tanya-aktif'));
});

test('A6: tanpa kerabat yang hidup boleh lanjut', () => {
  buka(tanpaKerabat());
  expect(bar()).toBe('Belum ada kerabat yang masih hidup. Kalau memang tidak ada, lanjutkan.');
  tekan(tombol(/^Lanjut: Periksa/));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(t('hitung.periksa_pertanyaan'));
});

test('semua terjawab: Periksa tidak menagih Keluarga lagi', () => {
  buka(lengkapi(ayahWafatBelakangan()));
  expect(bar()).toBe('Semua pertanyaan sudah dijawab.');
  tekan(tombol(/^Lanjut: Periksa/));
  expect(screen.queryByRole('button', { name: t('hitung.periksa.lihat_di_keluarga') })).toBeNull();
});

test('tidak ada tombol nonaktif, dan tombol "−" tanpa sasaran tidak tampil', () => {
  buka(); jawab('Ya'); tekan(pilihan(orang('Istri'), 'Masih hidup'));
  expect(document.querySelectorAll('.kanvas-keluarga button:disabled')).toHaveLength(0);
  expect(document.querySelector<HTMLButtonElement>('[aria-label="Kurangi Istri"]')!.hidden).toBe(true);
});

test.each([1, 2, 3, 4, 5, 6])('klik acak %i: yang tampil tidak hilang, yang ditekan berubah, tidak ada kunci bocor', benih => {
  // Separuhnya dimulai dari keluarga yang sudah punya almarhum kedua; dari awal, klik acak jarang sampai ke sana.
  buka(benih % 2 === 0 ? ayahWafatBelakangan() : ahmad());
  const dasar = benih;
  const r = () => { benih = (benih * 1103515245 + 12345) % 2147483648; return benih / 2147483648; };
  const sidik = () => ({
    tanya: terbuka()?.id,
    jenis: [...document.querySelectorAll('.tanya-terbuka .nama-kontrol')].map(satu => satu.firstChild!.textContent),
    baris: new Map([...document.querySelectorAll<HTMLElement>('.tanya-terbuka .orang[id]')].map(satu => [satu.id, satu.querySelectorAll('.kapan [role=radio]').length])),
  });
  for (let langkah = 0; langkah < 60; langkah++) {
    const kotak = terbuka();
    if (!kotak) break;
    const sebelum = sidik();
    const calon = [...kotak.querySelectorAll<HTMLElement>('[role=radio],[aria-label^="Tambah"],.buka-baris,.kaki-grup button')];
    const sasaran = calon[Math.floor(r() * calon.length)]!;
    const radio = sasaran.getAttribute('role') === 'radio';
    const terkunci = sasaran.getAttribute('aria-disabled') === 'true';
    tekan(sasaran);
    const konfirmasi = document.querySelector('[data-batal]');
    // Kadang dibatalkan, kadang disetujui; yang disetujui memang menghapus baris.
    if (konfirmasi) { tekan((dasar + langkah) % 2 ? konfirmasi : konfirmasi.parentElement!.querySelector('button:not([data-batal])')!); continue; }
    const sesudah = sidik();
    const sebutan = [...document.querySelectorAll('.tanya-terbuka .orang')].map(satu => satu.getAttribute('aria-label'));
    const jejak = `langkah ${langkah}: ${sebelum.tanya} → ${sasaran.textContent || sasaran.getAttribute('aria-label')}`;
    expect(document.body.textContent, jejak).not.toMatch(/\b(narasi|hitung|umum|hasil)\.[a-z_]+/);
    expect(new Set(sebutan).size, `${jejak}: sebutan kembar ${sebutan}`).toBe(sebutan.length);
    if (sesudah.tanya !== sebelum.tanya) continue;
    if (radio && sasaran.isConnected && !terkunci) expect(sasaran.getAttribute('aria-checked'), jejak).toBe('true');
    if (radio && terkunci) expect(document.getElementById(sasaran.getAttribute('aria-describedby')!)?.textContent, jejak).toBeTruthy();
    expect(sesudah.jenis, jejak).toEqual(expect.arrayContaining(sebelum.jenis));
    for (const [id, banyak] of sebelum.baris) {
      expect(sesudah.baris.has(id), `${jejak}: baris ${id} hilang`).toBe(true);
      if (banyak === 4 && sesudah.baris.get(id)! > 2) expect(sesudah.baris.get(id), jejak).toBe(4);
    }
  }
}, 60000);

// ─── Putaran 1 ────────────────────────────────────────────────────────────────

/** Kasus yang datang dari berkas versi 4: pasangan dan anak tidak ada, ayah dan ibu hidup, tanpa jawaban pertanyaan baru. */
function lengkapLama(): Kasus {
  const kasus = isi(isi(ahmad(), 'PEWARIS', 'AYAH').kasus, 'PEWARIS', 'IBU').kasus;
  return { ...kasus, jawaban: { [TANDA_DARI_LUAR]: 'ya' } };
}
const muatUlang = (kasus: Kasus): Kasus => {
  const baca = dariJson(keJson(kasus));
  if (!baca.berhasil) throw new Error(baca.pesan);
  return baca.kasus;
};

test('kasus lama yang lengkap tidak ditahan, juga sesudah dimuat ulang', () => {
  expect(penahanKeluarga(lengkapLama())).toBeNull();
  expect(penahanKeluarga(muatUlang(lengkapLama()))).toBeNull();
});

test('kasus lama yang diubah di layar baru ditahan menurut aturan baru, juga sesudah dimuat ulang', () => {
  buka(lengkapLama());
  jawab('Tidak'); jawab('Tidak');
  while (!terbuka()!.textContent!.includes('beragama Islam')) {
    const tidak = within(terbuka()!).queryByRole('radio', { name: /^Tidak( ada)?$/ });
    tekan(tidak ?? kaki());
  }
  tekan(within(terbuka()!).getAllByRole('radio')[1]!);   // "Tidak semuanya", tanpa mencentang siapa pun
  expect(penahanKeluarga(kini)).not.toBeNull();
  expect(penahanKeluarga(muatUlang(kini))).not.toBeNull();
});

test('mengubah keadaan orang saja sudah membuat aturan baru berlaku sesudah muat ulang', () => {
  buka(lengkapLama());
  tekan(within(terbuka()!).getByRole('radio', { name: 'Tidak' }));
  expect(penahanKeluarga(muatUlang(kini))).not.toBeNull();
});

const tekanSungguhan = (sasaran: HTMLElement) => { sasaran.focus(); tekan(sasaran); };
const anakLaki = () => { buka(); jawab('Tidak'); jawab('Ya'); tambah('Anak laki-laki'); };

test('menghapus orang terakhir: fokus pindah ke pertanyaannya', () => {
  anakLaki();
  tekanSungguhan(tombol('Hapus Anak laki-laki'));
  expect(document.activeElement?.id).toBe('tanya-aktif');
});

test('menghapus lewat dialog: fokus pindah ke pertanyaannya', () => {
  buka(denganAliBercucu());
  tekan(tombol('Ubah jawaban: Apakah Ahmad punya anak?'));
  tekan(tombol('Ubah Ali'));
  tekanSungguhan(tombol('Hapus Ali'));
  tekanSungguhan(tombol('Ya, hapus'));
  expect(document.activeElement?.id).toBe('tanya-aktif');
});

test('"−" yang jadi tersembunyi: fokus tidak tertinggal di sana', () => {
  anakLaki(); tekan(pilihan(orang('Anak laki-laki'), 'Masih hidup')); tambah('Anak laki-laki');
  tekanSungguhan(tombol('Kurangi Anak laki-laki'));
  expect(document.activeElement?.closest('[hidden]')).toBeNull();
  expect(document.activeElement).not.toBe(document.body);
});

test('menekan pilihan terkunci mengubah isi status', () => {
  buka(); keOrangTua(); wafat('Ayah', 'Bersamaan'); wafat('Ibu', 'Sesudah Ahmad');
  const status = () => [...orang('Ibu').querySelectorAll('[role=status]')].map(satu => satu.textContent).join('|');
  const terkunci = pilihan(orang('Ibu'), 'Tidak ada yang tahu');   // membuka barisnya dulu
  const sebelum = status();
  tekan(terkunci);
  expect(status()).not.toBe(sebelum);
  expect(status()).toContain('Ayah');
});

test('kartu pertama yang belum lengkap tidak menyebut "sesudah keluarga" tanpa nama', () => {
  const dasar = lengkapi(ayahWafatBelakangan());
  const { 'sebab:PEWARIS': _lama, ...jawaban } = dasar.jawaban!;
  buka({ ...dasar, jawaban });
  const ubahHasan = screen.queryByRole('button', { name: 'Ubah keluarga Hasan' });
  tekan(ubahHasan!);
  expect(document.querySelector('.kartu-almarhum.menunggu .isi')!.textContent).not.toContain('Ditanyakan sesudah keluarga');
});

test('CSS: pilihan terkunci di Ya/Tidak tampak terkunci, tanpa aturan mati', () => {
  const css = readFileSync(join(__dirname, '..', 'gaya', 'isian.css'), 'utf8');
  expect(css).toMatch(/\.ya-tidak button\[aria-disabled=true\]/);
  expect(css).not.toMatch(/\.kanvas-keluarga (html|\.kanvas-keluarga)/);
});

// ─── Tugas 14 ─────────────────────────────────────────────────────────────────

const bertanda = (kasus: Kasus): Kasus => ({ ...kasus, jawaban: { ...kasus.jawaban, layarBaru: 'ya' } });
const sesudahMuat = (kasus: Kasus) => pengurangKeadaan(keadaanAwal(null, null), { jenis: 'MUAT', kasus });

test('kasus yang belum selesai di layar baru tidak sampai ke Hasil, juga lewat muat', () => {
  const kurang = bertanda(jalankan(ahmad(), [orangBaru('pasangan:', 'ISTRI', 'Siti')]));
  expect(bolehDiHasil(kurang)).toBe(false);
  expect(sesudahMuat(kurang)).toMatchObject({ layar: 'wizard', langkah: 3 });
});

test('kasus lama yang tak tersentuh tetap boleh ke Hasil walau kurang', () => {
  const isian = jalankan(ahmad(), [orangBaru('pasangan:', 'ISTRI', 'Siti')]);
  const lama = { ...isian, jawaban: { ...isian.jawaban, [TANDA_DARI_LUAR]: 'ya' } };
  expect(bolehDiHasil(lama)).toBe(true);
  expect(sesudahMuat(lama).layar).toBe('hasil');
});

test('keluarga tanpa kerabat hidup yang sudah dijawab sampai ke Hasil, juga sesudah dimuat ulang', () => {
  const sendirian = bertanda(tanpaKerabat());
  expect(bolehDiHasil(sendirian)).toBe(true);
  expect(bolehDiHasil(muatUlang(sendirian))).toBe(true);
  expect(hitung(muatUlang(sendirian)).jenis).not.toBe('galat');
});

test('kasus lama yang diubah menyimpan jawaban seperti yang tampil di layar (F3)', () => {
  // "Ya" hasil migrasi pada pertanyaan yang orangnya tercatat di kartu lain tidak boleh berubah jadi tagihan.
  const lama = lengkapLama();
  buka({ ...lama, jawaban: { ...lama.jawaban, 'pasangan:PEWARIS': 'ya' } }, 'orangTua:PEWARIS');
  tekan(pilihan(orang('Ayah'), 'Sudah wafat'));
  expect(kini.jawaban?.[TANDA_DARI_LUAR]).toBeUndefined();
  expect(kini.jawaban?.['pasangan:PEWARIS']).toBe('tidak');
});

test('menekan pilihan yang sudah terpilih tidak menandai kasus lama', () => {
  buka(lengkapLama());
  tekan(tombol(/^Ubah jawaban: .*masih hidup/));
  tekan(pilihan(orang('Ayah'), 'Masih hidup'));
  expect(kini.jawaban?.[TANDA_DARI_LUAR]).toBe('ya');
});

test('menamai posisi yang masih kosong melepas penanda kasus lama, karena orangnya baru ditambahkan', () => {
  buka(jalankan(ahmad(), [jawabDulu('pasangan:', 'tidak'), jawabDulu('anak:', 'tidak')]));
  beriNama('Ayah', 'Hasan');
  expect(kini.jawaban?.[TANDA_DARI_LUAR]).toBeUndefined();
});

test('dialog menyebut catatan pernikahan yang ikut hilang', () => {
  const dasar = jalankan(ayahWafatBelakangan(), []);
  const id = (nama: string) => Object.values(dasar.graf.orang).find(o => o.nama === nama)!.id;
  const p = cari(dasar, 'orangTua:')!;
  const duaWafat = aturWaktu(aturKeadaan(dasar, p, id('Aminah'), 'wafat'), p, id('Aminah'), 'sesudah');
  buka({ ...duaWafat,
    peristiwa: [{ jenis: 'cerai', idOrang: id('Siti'), idPasangan: 'PEWARIS', sesudahWafat: id('Hasan') }] }, 'orangTua:PEWARIS');
  tekan(pilihan(orang('Hasan'), 'Masih hidup'));
  expect(dialog()!.textContent).toContain('catatan pernikahan atau perceraian Siti');
}, 60000);

test('kasus versi 4: urutan yang "belum tahu" ditanya lagi, dan Hasil tetap bisa dibuka', () => {
  const baca = dariJson(kasusLama({ urutanWafat: ['ALI', 'DEDI'], belumPasti: [{ jenis: 'urutan', a: 'ALI', b: 'DEDI', bersamaan: false }] }));
  if (!baca.berhasil) throw new Error(baca.pesan);
  expect(cari(baca.kasus, 'urutan:ALI:DEDI')!.kurang).not.toBeNull();
  expect(bolehDiHasil({ ...baca.kasus, pintu: 'lama' })).toBe(true);
  expect(ringkasKelengkapan(baca.kasus).sisa).toBeGreaterThan(0);
});
