// Cakupan dan metode: satu halaman yang menyebut apa yang dihitung, apa yang belum, sumber tiap madzhab, dan cara hitungan diuji.
// Teks lewat diksi `cakupan.*`; daftar "belum dihitung" harus ikut berubah saat engine mendukung kasus baru.

import { t } from '../terjemah';

export function Cakupan() {
  return (
    <main className="halaman tumpuk">
      <header className="tumpuk-rapat">
        <h1>{t('cakupan.judul')}</h1>
        <p className="catatan-info">{t('cakupan.pembuka')}</p>
      </header>
      {bagian().map(({ id, judul, isi }) => (
        <section key={id} className="tumpuk-rapat" aria-labelledby={`cakupan-${id}`}>
          <h2 id={`cakupan-${id}`}>{judul}</h2>
          {isi.split('\n\n').map(paragraf => <p key={paragraf}>{paragraf}</p>)}
        </section>
      ))}
    </main>
  );
}

// Kunci ditulis literal supaya uji cakupan diksi bisa memeriksanya.
const bagian = () => [
  { id: 'didukung', judul: t('cakupan.didukung_judul'), isi: t('cakupan.didukung_isi') },
  { id: 'belum', judul: t('cakupan.belum_judul'), isi: t('cakupan.belum_isi') },
  { id: 'madzhab', judul: t('cakupan.madzhab_judul'), isi: t('cakupan.madzhab_isi') },
  { id: 'metode', judul: t('cakupan.metode_judul'), isi: t('cakupan.metode_isi') },
  { id: 'batas', judul: t('cakupan.batas_judul'), isi: t('cakupan.batas_isi') },
];
