// Radar penguasaan per kelompok (spec §9.1 butir 4): SVG buatan sendiri, sumbu sedikit supaya terbaca. Label lebih dari 10 huruf
// dipecah dua baris. `aria-label` memuat semua kelompok beserta tingkatnya (gambar saja tidak cukup untuk pembaca layar).

export interface SumbuRadar { nama: string; nilai: number; aria: string }

const R = 130, PUSAT_X = 200, PUSAT_Y = 175, CINCIN = [1, 2, 3, 4] as const, TINGKAT_MAKS = 4, NILAI_MIN_TAMPIL = 0.15, LABEL_MAKS_HURUF = 10;
const titik = (indeks: number, jumlah: number, jari: number): [number, number] => {
  const sudut = -Math.PI / 2 + (indeks * 2 * Math.PI) / jumlah;
  return [PUSAT_X + jari * Math.cos(sudut), PUSAT_Y + jari * Math.sin(sudut)];
};
const poligon = (jumlah: number, jariDari: (indeks: number) => number) =>
  Array.from({ length: jumlah }, (_, indeks) => titik(indeks, jumlah, jariDari(indeks)).join(',')).join(' ');

export function Radar({ sumbu, aria }: { sumbu: readonly SumbuRadar[]; aria: string }) {
  const n = sumbu.length;
  return (
    <svg className="pf-radar" viewBox="-80 0 560 350" role="img" aria-label={aria}>
      {CINCIN.map(skala => <polygon key={skala} points={poligon(n, () => (R * skala) / TINGKAT_MAKS)} fill="none" stroke="var(--outline)" />)}
      {sumbu.map((_, indeks) => { const [x, y] = titik(indeks, n, R); return <line key={indeks} x1={PUSAT_X} y1={PUSAT_Y} x2={x} y2={y} stroke="var(--outline)" />; })}
      <polygon points={poligon(n, indeks => (Math.max(sumbu[indeks]!.nilai, NILAI_MIN_TAMPIL) * R) / TINGKAT_MAKS)} fill="rgba(242,104,42,.2)" stroke="var(--aksen)" strokeWidth="2.5" strokeLinejoin="round" />
      {sumbu.map((isi, indeks) => { const [x, y] = titik(indeks, n, (Math.max(isi.nilai, NILAI_MIN_TAMPIL) * R) / TINGKAT_MAKS); return <circle key={indeks} cx={x} cy={y} r="4.5" fill="var(--aksen)" />; })}
      {sumbu.map((isi, indeks) => {
        const [x, y] = titik(indeks, n, R + 20);
        const kata = isi.nama.split(' ');
        const baris = isi.nama.length > LABEL_MAKS_HURUF && kata.length > 1 ? [kata.slice(0, -1).join(' '), kata.at(-1)!] : [isi.nama];
        const naik = (baris.length - 1) * (y < PUSAT_Y - 8 ? 1.05 : y > PUSAT_Y + 8 ? 0 : 0.52);
        return (
          <text key={indeks} x={x} y={y + 5} textAnchor={Math.abs(x - PUSAT_X) < 8 ? 'middle' : x > PUSAT_X ? 'start' : 'end'}>
            {baris.map((teks, urut) => <tspan key={urut} x={x} dy={`${urut ? 1.05 : -naik}em`}>{teks}</tspan>)}
          </text>
        );
      })}
    </svg>
  );
}
