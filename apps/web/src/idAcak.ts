// Id acak untuk baris antrean. crypto.randomUUID tak ada di Safari < 15.4 dan di konteks tanpa HTTPS (uji lewat IP LAN);
// cadangannya cukup unik untuk id baris antrean, bukan rahasia (KIN-008).
export function idAcak(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bita = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') crypto.getRandomValues(bita);
  else for (let i = 0; i < bita.length; i++) bita[i] = Math.floor(Math.random() * 256);
  bita[6] = (bita[6]! & 0x0f) | 0x40; // versi 4
  bita[8] = (bita[8]! & 0x3f) | 0x80; // varian RFC 4122
  const heks = [...bita].map(b => b.toString(16).padStart(2, '0')).join('');
  return `${heks.slice(0, 8)}-${heks.slice(8, 12)}-${heks.slice(12, 16)}-${heks.slice(16, 20)}-${heks.slice(20)}`;
}
