// Isian tahun (kejadian dalam keluarga) yang boleh kosong. Menerima nilai TanggalKira; menyerahkan TanggalKira baru
// atau undefined bila dikosongkan. Hanya angka yang diterima; tahun tidak pernah dikirim ke engine (spec kanvas 9.1).
// ponytail: kiraKira selalu false dari isian ini; penanda "kira-kira" menunggu panel Periksa.

import { useState } from 'react';
import type { TanggalKira } from '../../kasus';
import { angkaLatin, t } from '../../terjemah';

const PANJANG_TAHUN = 4;
const TAHUN_TERAWAL = 1900;

interface Props { label: string; petunjuk?: string; contoh?: string; fokus?: boolean; nilai: TanggalKira | undefined; saatUbah: (tanggal: TanggalKira | undefined) => void }

export function IsianTahun({ label, petunjuk, contoh, fokus, nilai, saatUbah }: Props) {
  const [teks, setTeks] = useState(nilai ? String(nilai.tahun) : '');
  const ubahTeks = (mentah: string) => {
    const angka = angkaLatin(mentah).replace(/\D/g, '').slice(0, PANJANG_TAHUN);
    setTeks(angka);
    saatUbah(tahunWajar(angka) ? { tahun: Number(angka), kiraKira: false } : undefined);
  };
  const [ditinggalkan, setDitinggalkan] = useState(false);
  // Tahun tak wajar (LAB-037) dan tahun setengah jadi tidak disimpan, jadi harus dikatakan. Yang setengah jadi baru
  // ditegur sesudah kotaknya ditinggalkan supaya tidak menyela ketikan.
  const galat = teks.length === PANJANG_TAHUN
    ? !tahunWajar(teks) && t('hitung.kanvas.tahun_di_luar_rentang', { awal: String(TAHUN_TERAWAL), akhir: String(new Date().getFullYear()) })
    : teks.length > 0 && ditinggalkan && t('hitung.kanvas.tahun_kurang_angka');
  return (
    <label className="isian isian-tahun">
      <span>{label}{petunjuk && <> <span className="opsional">{petunjuk}</span></>}</span>
      <input autoFocus={fokus} inputMode="numeric" autoComplete="off" value={teks} {...(contoh ? { placeholder: contoh } : {})} aria-invalid={galat ? true : undefined} onChange={event => ubahTeks(event.target.value)}
        onFocus={() => setDitinggalkan(false)} onBlur={() => setDitinggalkan(true)} />
      {galat && <span className="isian-salah" role="alert">{galat}</span>}
    </label>
  );
}

const tahunWajar = (angka: string) => angka.length === PANJANG_TAHUN && Number(angka) >= TAHUN_TERAWAL && Number(angka) <= new Date().getFullYear();
