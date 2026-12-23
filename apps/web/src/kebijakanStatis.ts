// Halaman kebijakan privasi statis (SEC-036): penyedia login dan mesin pencari butuh URL yang terbaca tanpa JavaScript.
// Menerima butir diksi snapshot + sisipan identitas; menyerahkan satu dokumen HTML utuh. Dipanggil plugin build di vite.config.ts.
// Urutan bagian sama dengan layar/Privasi.tsx (dua salinan daftar kunci, sengaja: Privasi.tsx menulis kunci literal untuk uji cakupan diksi).

const BAGIAN_PRIVASI = ['data', 'tujuan', 'amin', 'pakai', 'retensi', 'lokasi', 'prosesor', 'hak', 'keamanan', 'anak', 'perubahan', 'kontak'] as const;

type Sisipan = Record<string, string | number>;

export function halamanKebijakanStatis(diksi: ReadonlyArray<{ kunci: string; id: string }>, sisipan: Sisipan, alamatAplikasi: string): string {
  const teks = new Map(diksi.map(butir => [butir.kunci, butir.id]));
  const ambil = (kunci: string) => {
    const mentah = teks.get(kunci);
    if (mentah === undefined) throw new Error(`diksi tidak ada: ${kunci}`);
    return lolos(mentah.replace(/\{(\w+)\}/g, (utuh, nama: string) => (nama in sisipan ? String(sisipan[nama]) : utuh)));
  };
  const bagian = BAGIAN_PRIVASI.map(id => `<section id="${id}"><h2>${ambil(`privasi.${id}_judul`)}</h2>\n${
    ambil(`privasi.${id}_isi`).split('\n\n').map(paragraf => `<p>${denganTautan(paragraf).replace(/\n/g, '<br>')}</p>`).join('\n')}</section>`);
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${ambil('privasi.judul')}</title>
<style>body{font:16px/1.6 system-ui,sans-serif;max-width:46rem;margin:0 auto;padding:1.5rem;color:#0a2326}h2{margin-top:2rem}</style>
</head>
<body>
<p><a href="${alamatAplikasi}">${lolos(String(sisipan.platform))}</a></p>
<p>${ambil('privasi.versi')}</p>
<h1>${ambil('privasi.judul')}</h1>
${bagian.join('\n')}
</body>
</html>
`;
}

const lolos = (teks: string) => teks.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Sama dengan HalamanHukum: alamat https:// dijadikan tautan, tanda baca penutup tidak ikut. Teks sudah di-escape.
const denganTautan = (teks: string) => teks.replace(/(https:\/\/[^\s)]+[^\s).,;])/g, alamat => `<a href="${alamat}">${alamat}</a>`);
