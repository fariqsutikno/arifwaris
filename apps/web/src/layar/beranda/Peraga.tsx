// Peraga di atas tiga kartu "Lanjutkan" Beranda: hiasan yang menunjukkan isi tiap tujuan (pohon contoh, avatar ahli waris
// kasus pengguna, jalur pelajaran, tabel isian kosong). Semuanya aria-hidden; keterangan yang perlu dibaca ada di teks kartu.
// Tidak ada aturan fikih di sini: angka pohon contoh dari jalankan() + ringkas().

import { useMemo } from 'react';
import { jalankan, kasusDariSoal } from '@waris/latihan';
import { hitungIsian, jenisDari } from '../../checklist';
import type { Kasus } from '../../kasus';
import { daftarPelajaran } from '../../konten/sumber';
import { AvatarOrang } from '../../hasil/AvatarOrang';
import { bisaDiringkas, pecahanTeks, ringkas } from '../../hasil/ringkasan';
import { angka, t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';

const JUMLAH_PELAJARAN_DI_JALUR = 3;
const AVATAR_MAKS = 5;
const BARIS_PENERIMA_MAKS = 3;
const UKURAN_AVATAR = 52;
const BARIS_TABEL = [0, 1];

/** Keluarga ayah, ibu, satu anak laki-laki; sengaja beda dari contoh di hero. */
export function PohonContoh() {
  const penerima = useMemo(() => {
    const kasus = kasusDariSoal({ pewaris: 'L', ahliWaris: ['AYAH', 'IBU', 'ANAK_LK'], harta: 1n, harapan: { saham: {}, ashlAkhir: 0n } });
    const ringkasan = ringkas(kasus, jalankan(kasus));
    return ringkasan.penerima.map(orang => ({ ...orang, pecahan: pecahanTeks(orang.saham, ringkasan.penyebut, 'sederhana') }));
  }, []);
  const simpul = (kunci: string, x: number, y: number) => {
    const orang = penerima.find(satu => satu.kunci === kunci);
    return orang && (
      <g>
        <rect x={x - 62} y={y} width="124" height="58" rx="10" />
        <text x={x} y={y + 22}>{orang.nama}</text>
        <text className="angka" x={x} y={y + 46}>{orang.pecahan}</text>
      </g>
    );
  };
  return (
    <span className="br-peraga" aria-hidden="true">
      <svg className="br-pohon" viewBox="0 0 320 222">
        <path d="M142 29H178M160 29V88M160 128V164" />
        {simpul('AYAH', 80, 0)}{simpul('IBU', 240, 0)}
        <g className="mati"><rect x="98" y="88" width="124" height="40" rx="10" /><text x="160" y="113">{t('hitung.almarhum')}</text></g>
        {simpul('ANAK_LK', 160, 164)}
      </svg>
    </span>
  );
}

/** Bagian tiap ahli waris dari kasus pengguna; bila belum bisa dihitung pasti, cukup avatar inisialnya. */
export function PeragaKasus({ kasus, lengkap }: { kasus: Kasus; lengkap: boolean }) {
  const penerima = useMemo(() => (lengkap ? penerimaPasti(kasus) : []), [kasus, lengkap]);
  if (penerima.length === 0) return <AvatarKasus kasus={kasus} />;
  const lebihnya = penerima.length - BARIS_PENERIMA_MAKS;
  return (
    <span className="br-peraga" aria-hidden="true">
      <span className="br-penerima">
        {penerima.slice(0, BARIS_PENERIMA_MAKS).map(orang => (
          <span key={orang.id}><AvatarOrang nama={orang.nama} ukuran={36} /><span>{orang.nama}</span><b>{angka(orang.pecahan)}</b></span>
        ))}
      </span>
      {lebihnya > 0 && <span className="br-lebihnya">{t('beranda.orang_lainnya', { jumlah: angka(String(lebihnya)) })}</span>}
    </span>
  );
}

function penerimaPasti(kasus: Kasus) {
  const hasil = jalankan(kasus);
  if (!bisaDiringkas(hasil)) return [];
  const ringkasan = ringkas(kasus, hasil);
  return ringkasan.penerima.map(orang => ({ id: orang.id, nama: orang.nama, pecahan: pecahanTeks(orang.saham, ringkasan.penyebut, 'sederhana') }));
}

/** Ahli waris kasus pengguna sebagai avatar inisial; kosong (belum diisi) = tanpa peraga. */
function AvatarKasus({ kasus }: { kasus: Kasus }) {
  const label = Object.entries(hitungIsian(kasus.graf, kasus.graf.idPewaris))
    .flatMap(([kunci, orang]) => orang!.map(id => ({ id, nama: jenisDari(kunci as Parameters<typeof jenisDari>[0])?.label ?? kunci })));
  if (label.length === 0) return null;
  return (
    <span className="br-peraga br-peraga-avatar" aria-hidden="true">
      <span className="lab-avatar-deret">
        {label.slice(0, AVATAR_MAKS).map(orang => <AvatarOrang key={orang.id} nama={orang.nama} ukuran={UKURAN_AVATAR} />)}
      </span>
      {label.length > AVATAR_MAKS && <b>+{angka(String(label.length - AVATAR_MAKS))}</b>}
    </span>
  );
}

/** Tiga pelajaran di sekitar pelajaran berikutnya; yang sudah selesai bercentang. */
export function JalurPelajaran({ berikutnya, selesai }: { berikutnya: string; selesai: ReadonlySet<string> }) {
  const semua = daftarPelajaran();
  const posisi = semua.findIndex(pelajaran => pelajaran.slug === berikutnya);
  const awal = Math.max(0, Math.min(posisi - 1, semua.length - JUMLAH_PELAJARAN_DI_JALUR));
  return (
    <span className="br-peraga br-peraga-ringkas" aria-hidden="true">
      <span className="br-jalur">
        {semua.slice(awal, awal + JUMLAH_PELAJARAN_DI_JALUR).map((pelajaran, urutan) => {
          const sudah = selesai.has(pelajaran.slug);
          return (
            <span key={pelajaran.slug} className={sudah ? 'lewat' : pelajaran.slug === berikutnya ? 'kini' : undefined}>
              <i>{sudah ? <Ikon nama="benar" ukuran={16} /> : angka(String(awal + urutan + 1))}</i>
              <span>{pelajaran.judul}</span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

/** Tabel latihan kosong: tidak boleh memuat ahli waris atau susunan soal (isi soal rahasia). `terisi` hanya untuk soal terputus. */
export function TabelKosong({ terisi, total = 0 }: { terisi?: number; total?: number }) {
  return (
    <span className={total > 0 ? 'br-peraga' : 'br-peraga br-peraga-ringkas'} aria-hidden="true">
      <span className="br-tabel">
        {[t('hitung.ahli_waris'), t('hitung.bagian'), t('hitung.asal_masalah')].map(judul => <b key={judul}>{judul}</b>)}
        {BARIS_TABEL.flatMap(baris => [0, 1, 2].map(kolom => <i key={`${baris}-${kolom}`} />))}
      </span>
      {total > 0 && <span className="br-bilah"><i style={{ width: `${(100 * (terisi ?? 0)) / total}%` }} /></span>}
    </span>
  );
}
