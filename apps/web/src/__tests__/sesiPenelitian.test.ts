import { beforeEach, expect, it } from 'vitest';
import { simpanLokal, kasusBaru } from '../kasus';
import { ubahNama } from '@waris/latihan';
import { bacaLog, catatLog, kodePesertaSah, logKeCsv, mulaiSesi, namaBerkasLog, sesiAktif, teksKlik } from '../sesiPenelitian';

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

it('kode P3 sah, x dan P123 ditolak', () => {
  expect(kodePesertaSah('P3')).toBe(true);
  expect(kodePesertaSah('P12')).toBe(true);
  expect(kodePesertaSah('x')).toBe(false);
  expect(kodePesertaSah('P123')).toBe(false);
  expect(kodePesertaSah(null)).toBe(false);
});

it('mulai sesi mengosongkan penyimpanan lama lalu menyimpan penanda', async () => {
  localStorage.setItem('arif-waris:nama', 'Budi');
  sessionStorage.setItem('x', '1');
  await mulaiSesi('P3', 1000);
  expect(localStorage.getItem('arif-waris:nama')).toBeNull();
  expect(sessionStorage.length).toBe(0);
  expect(sesiAktif()).toEqual({ peserta: 'P3', mulai: 1000 });
});

it('log memuat waktu relatif dan tanpa isi input', async () => {
  await mulaiSesi('P1', 1000);
  document.body.innerHTML = '<button>Lanjut <b>ya</b></button><input value="Rp 5.000.000"><label>Nama <input value="Budi"></label>';
  catatLog('klik', 3500, '#/hitung', teksKlik(document.querySelector('b')));
  catatLog('klik', 4000, '#/hitung', teksKlik(document.querySelector('input')));
  catatLog('klik', 4100, '#/hitung', teksKlik(document.querySelector('label input')));
  expect(bacaLog()).toEqual([{ t: 2500, rute: '#/hitung', aksi: 'klik', teks: 'Lanjut ya' }, { t: 3000, rute: '#/hitung', aksi: 'klik' }, { t: 3100, rute: '#/hitung', aksi: 'klik' }]);
  expect(JSON.stringify(bacaLog())).not.toMatch(/Budi|5\.000/);
});

it('tanpa sesi tidak mencatat; CSV dan nama berkas rapi', async () => {
  catatLog('rute', 5, '#/');
  expect(bacaLog()).toEqual([]);
  expect(logKeCsv([{ t: 1, rute: '#/a', aksi: 'klik', teks: 'Kata "x"' }])).toBe('t_ms,rute,aksi,teks\n1,"#/a",klik,"Kata ""x"""');
  expect(namaBerkasLog('P3', new Date(2026, 11, 14, 9, 5), 'csv')).toBe('sesi-P3-20261214-0905.csv');
});

it('RIS-001 [T277]: nama peserta di kasus dan nominal tidak masuk log; data-log menang', async () => {
  const dasar = kasusBaru('L', 'nyata');
  simpanLokal({ ...dasar, graf: ubahNama(dasar.graf, dasar.graf.idPewaris, 'Fatimah') });
  document.body.innerHTML = '<button>Hapus Fatimah?</button><button>Rp 40.000.000</button><button aria-label="Ubah 1500000">x</button><div data-log="Tombol hasil"><button>Budi 99</button></div>';
  const teks = [...document.querySelectorAll('button')].map(tombol => teksKlik(tombol));
  expect(teks).toEqual(['Hapus [nama]?', 'Rp …', 'Ubah …', 'Tombol hasil']);
});
