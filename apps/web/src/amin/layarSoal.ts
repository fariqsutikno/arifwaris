// Penanda "ada kartu soal TERLIHAT di layar": kartu soal memasangnya lewat ref, <Amin/> membacanya. Tanpa prop drilling
// lewat Materi; hitungan, bukan boolean, supaya beberapa kartu soal tidak saling menghapus tanda. Kartu di luar layar
// atau di dalam <details> tertutup tidak dihitung, jadi AMIN tetap ada di halaman materi (spec AMIN 3.1).

import { useEffect, useRef, useSyncExternalStore, type RefObject } from 'react';

/** Bagian kartu yang harus terlihat sebelum dianggap sedang dikerjakan. */
const AMBANG_TERLIHAT = 0.3;
/** Atribut penanda kartu soal; MenuSorot memakainya untuk tidak memunculkan menu di dalam kartu. */
export const ATRIBUT_KARTU_SOAL = 'data-kartu-soal';

let jumlahSoalTampil = 0;
const pendengar = new Set<() => void>();
const kabari = () => pendengar.forEach(panggil => panggil());
const langgan = (panggil: () => void) => { pendengar.add(panggil); return () => { pendengar.delete(panggil); }; };

/** Dipasang di elemen kartu soal; terhitung selama elemen itu terlihat. */
export function useTandaiLayarSoal<T extends Element>(): RefObject<T> {
  const ref = useRef<T>(null);
  useEffect(() => {
    let terhitung = false;
    const atur = (terlihat: boolean) => {
      if (terlihat === terhitung) return;
      terhitung = terlihat;
      jumlahSoalTampil += terlihat ? 1 : -1;
      kabari();
    };
    // Tanpa IntersectionObserver anggap terlihat: AMIN mati, sisi aman.
    if (!ref.current || typeof IntersectionObserver === 'undefined') { atur(true); return () => atur(false); }
    const pengamat = new IntersectionObserver(([isi]) => atur(isi!.isIntersecting), { threshold: AMBANG_TERLIHAT });
    pengamat.observe(ref.current);
    return () => { pengamat.disconnect(); atur(false); };
  }, []);
  return ref;
}

export const useSoalMateriTampil = (): boolean => useSyncExternalStore(langgan, () => jumlahSoalTampil > 0);
