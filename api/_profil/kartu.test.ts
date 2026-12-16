import { describe, expect, it } from 'vitest';
import { adalahBotPratinjau, POLA_BOT, ringkasKartu, metaProfil, htmlMeta, type ProfilKartu } from './kartu';

const profil: ProfilKartu = {
  namaLengkap: 'Siti <Aminah>', namaPengguna: 'siti', peran: 'mahasiswa', institusi: 'UIN',
  rekap: { perModul: [{ selesai: 4 }, { selesai: 6 }], capaianBab: [{ modul: 1, tingkat: 4 }, { modul: 2, tingkat: 3 }, { modul: 2, tingkat: 2 }, { modul: 3, tingkat: 2 }] },
};

describe('ringkasKartu', () => {
  it('tingkat per bab = capaian tertinggi, 0 bila belum; mahir = tingkat >= 3', () => {
    const r = ringkasKartu(profil);
    expect(r.tingkatPerBab).toHaveLength(15);
    expect(r.tingkatPerBab.slice(0, 4)).toEqual([4, 3, 2, 0]);
    expect(r.babMahir).toBe(2);
    expect(r.soalSelesai).toBe(10);
  });
});

describe('metaProfil', () => {
  it('profil publik: judul, deskripsi, gambar per nama', () => {
    const m = metaProfil(profil, 'https://arif.id');
    expect(m.judul).toBe('Siti <Aminah> di Arif Waris');
    expect(m.deskripsi).toBe('2 dari 15 bab sudah Mahir ke atas, 10 soal hitung selesai.');
    expect(m.gambar).toBe('https://arif.id/api/profil-kartu?nama=siti');
    expect(m.url).toBe('https://arif.id/@siti');
  });
  it('null (pribadi atau tak ada) = meta umum tanpa gambar dan tanpa nama', () => {
    const m = metaProfil(null, 'https://arif.id');
    expect(m).toEqual({ judul: 'Arif Waris', deskripsi: 'Belajar dan menghitung waris dengan runut, langkah demi langkah.', gambar: null, url: 'https://arif.id' });
    expect(JSON.stringify(m)).not.toContain('siti');
  });
  it('nama lengkap kosong memakai @nama', () => {
    expect(metaProfil({ ...profil, namaLengkap: null }, 'https://x.id').judul).toBe('@siti di Arif Waris');
  });
});

describe('htmlMeta', () => {
  it('meng-escape isi dan memuat og + twitter', () => {
    const html = htmlMeta(metaProfil(profil, 'https://arif.id'));
    expect(html).toContain('og:title" content="Siti &lt;Aminah&gt; di Arif Waris"');
    expect(html).toContain('og:image" content="https://arif.id/api/profil-kartu?nama=siti"');
    expect(html).toContain('twitter:card" content="summary_large_image"');
    expect(html).not.toContain('<Aminah>');
  });
  it('tanpa gambar: tidak ada og:image', () => {
    expect(htmlMeta(metaProfil(null, 'https://x.id'))).not.toContain('og:image');
  });
});

describe('adalahBotPratinjau', () => {
  it.each(['WhatsApp/2.23', 'facebookexternalhit/1.1', 'TelegramBot (like TwitterBot)', 'Twitterbot/1.0', 'Slackbot-LinkExpanding', 'Discordbot/2.0'])('%s', ua => expect(adalahBotPratinjau(ua)).toBe(true));
  it('peramban biasa bukan bot', () => expect(adalahBotPratinjau('Mozilla/5.0 (X11; Linux) Chrome/120')).toBe(false));
});

describe('vercel.json', () => {
  it('rewrite bot memakai pola yang sama dengan POLA_BOT dan mendahului rewrite manusia', async () => {
    const { rewrites } = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../../vercel.json', import.meta.url), 'utf8'));
    const [bot, manusia] = rewrites;
    expect(bot.destination).toBe('/api/profil?nama=:nama');
    expect(manusia.destination).toBe('/index.html');
    const dariJson = new RegExp(bot.has[0].value.replace(/^\(\?i\)/, ''), 'i');
    for (const ua of ['WhatsApp/2.23', 'TelegramBot', 'Mozilla/5.0 Chrome/120', 'LinkedInBot/1.0', 'Facebot'])
      expect(dariJson.test(ua)).toBe(POLA_BOT.test(ua));
  });
});
