// `/@nama` untuk bot pratinjau (WhatsApp, Telegram, dst.) → halaman meta Open Graph. Manusia tidak lewat sini (vercel.json).
import { tanggapiMeta, type Lingkungan } from './_profil/tanggapan';

export const GET = (request: Request): Promise<Response> => tanggapiMeta(request, process.env as Lingkungan);
