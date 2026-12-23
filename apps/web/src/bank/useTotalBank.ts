// Jumlah soal hitung di bank; null selama dimuat atau bila bank tidak terjangkau (teksnya cukup tidak tampil).

import { useEffect, useState } from 'react';
import { muatBankSoal } from './klienBank';

export function useTotalBank(): number | null {
  const [total, setTotal] = useState<number | null>(null);
  useEffect(() => {
    let masihTampil = true;
    void muatBankSoal()
      .then(bank => bank?.ringkasan())
      .then(ringkasan => { if (masihTampil && ringkasan?.total) setTotal(ringkasan.total); })
      .catch(galat => console.warn('jumlah soal bank gagal dimuat:', galat));
    return () => { masihTampil = false; };
  }, []);
  return total;
}
