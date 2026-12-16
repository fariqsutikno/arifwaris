// Teks pratinjau diambil dari diksi terbit di snapshot web (satu sumber dengan layar; kunci `profil.og_*`).
// Fungsi di Vercel tidak punya portal/DB diksi, jadi membaca snapshot yang ikut terbundel.
import snapshot from '../../apps/web/src/snapshot.json';

const DIKSI = new Map((snapshot.diksi as Array<{ kunci: string; id: string }>).filter(d => d.kunci.startsWith('profil.og_')).map(d => [d.kunci, d.id]));

export function teks(kunci: string, sisipan: Record<string, string | number> = {}): string {
  return (DIKSI.get(kunci) ?? kunci).replace(/\{(\w+)\}/g, (utuh, nama: string) => (nama in sisipan ? String(sisipan[nama]) : utuh));
}
