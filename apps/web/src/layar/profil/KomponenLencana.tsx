// Gambar satu lencana (spec 2026-12-13 §9.2, mockup `gambarLencana`): segi enam logam tingkat, segi enam dalam berwarna, ilustrasi di tengah
// (berkas webp bila ada, ikon garis putih bila belum), pita romawi untuk lencana bertingkat yang sudah didapat. SVG dekoratif (aria-hidden):
// nama dan tingkat dibaca dari teks atau label tombol pembungkusnya.

import { jalurIkon, type NamaIkon } from '../../ui/Ikon';
import { LENCANA_BERILUSTRASI } from './lencana';
import { ROMAWI_TINGKAT } from './teksLencana';
import type { DefinisiLencana } from '@waris/latihan';

const LOGAM = ['Kunci', 'Perunggu', 'Perak', 'Emas'] as const;
const WARNA_DALAM_TERKUNCI = 'var(--lencana-terkunci)';

/** Gradasi logam dipakai bersama semua lencana di halaman: pasang sekali di akar tampilan lencana. */
export function DefinisiLogamLencana() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs>
      <linearGradient id="lgPerunggu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--lencana-perunggu-1)" /><stop offset=".5" stopColor="var(--lencana-perunggu-2)" /><stop offset="1" stopColor="var(--lencana-perunggu-3)" /></linearGradient>
      <linearGradient id="lgPerak" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--lencana-perak-1)" /><stop offset=".5" stopColor="var(--lencana-perak-2)" /><stop offset="1" stopColor="var(--lencana-perak-3)" /></linearGradient>
      <linearGradient id="lgEmas" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--lencana-emas-1)" /><stop offset=".5" stopColor="var(--lencana-emas-2)" /><stop offset="1" stopColor="var(--lencana-emas-3)" /></linearGradient>
      <linearGradient id="lgKunci" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--lencana-kunci-1)" /><stop offset="1" stopColor="var(--lencana-kunci-2)" /></linearGradient>
    </defs></svg>
  );
}

/** `tingkat` 0 = terkunci (belum didapat). Lencana sekali dapat memakai tingkat 1 untuk logam perunggu tanpa pita. */
export function KomponenLencana({ def, tingkat }: { def: DefinisiLencana; tingkat: number }) {
  const logam = LOGAM[tingkat]!;
  const bertingkat = def.batas.length > 1;
  return (
    <svg className="lnc-gambar" viewBox="0 0 100 112" aria-hidden="true">
      <polygon points="50,3 93,27 93,77 50,101 7,77 7,27" fill={`url(#lg${logam})`} />
      <polygon points="50,13 84,32 84,72 50,91 16,72 16,32" fill={tingkat ? def.warnaDalam : WARNA_DALAM_TERKUNCI} />
      <polygon points="50,13 84,32 84,40 50,22 16,40 16,32" fill="var(--putih)" opacity={tingkat ? 0.12 : 0} />
      {LENCANA_BERILUSTRASI.has(def.kunci)
        ? <image href={`/lencana/${def.kunci}.webp`} x="21" y="23" width="58" height="58" className={tingkat ? undefined : 'lnc-terkunci'} />
        : <g transform="translate(31,33) scale(1.6)" fill="none" stroke={tingkat ? 'var(--putih)' : 'var(--lencana-ikon-terkunci)'} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{jalurIkon(def.ikon as NamaIkon)}</g>}
      {tingkat > 0 && bertingkat && (
        <>
          <path d="M30 92h40l-5 9 5 9H30l5-9z" fill={`url(#lg${logam})`} />
          <text x="50" y="105" textAnchor="middle" className="lnc-romawi">{ROMAWI_TINGKAT[tingkat - 1]!()}</text>
        </>
      )}
    </svg>
  );
}
