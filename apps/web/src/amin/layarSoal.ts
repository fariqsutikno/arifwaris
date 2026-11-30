// Penanda "ada kartu soal di layar": kartu soal memasangnya saat tampil, <Amin/> membacanya. Tanpa prop drilling
// lewat Materi; hitungan, bukan boolean, supaya beberapa kartu soal di satu halaman tidak saling menghapus tanda.

import { useEffect, useSyncExternalStore } from 'react';

let jumlahSoalTampil = 0;
const pendengar = new Set<() => void>();
const kabari = () => pendengar.forEach(panggil => panggil());
const langgan = (panggil: () => void) => { pendengar.add(panggil); return () => { pendengar.delete(panggil); }; };

/** Dipanggil komponen kartu soal. */
export function useTandaiLayarSoal(): void {
  useEffect(() => {
    jumlahSoalTampil += 1; kabari();
    return () => { jumlahSoalTampil -= 1; kabari(); };
  }, []);
}

export const useSoalMateriTampil = (): boolean => useSyncExternalStore(langgan, () => jumlahSoalTampil > 0);
