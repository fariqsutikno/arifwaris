// Gambar kartu 1200x630 untuk og:image. Pribadi dan nama tak ada = 404 yang sama.
import { ImageResponse } from '@vercel/og';
import { pohonKartu, UKURAN_KARTU } from './_profil/pohonKartu';
import { dataKartu, HEADER_KARTU, type Lingkungan } from './_profil/tanggapan';

export async function GET(request: Request): Promise<Response> {
  const isi = await dataKartu(request, process.env as Lingkungan);
  if (!isi) return new Response(null, { status: 404 });
  return new ImageResponse(pohonKartu(isi) as never, { ...UKURAN_KARTU, headers: HEADER_KARTU });
}
