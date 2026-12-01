// AMIN palsu untuk pengembangan lokal dan uji (F3, Edge Function sungguhan, belum ada). Mengikuti kontrak amin.ts:
// jawaban berasal dari kata kunci pertanyaan, tanpa AI; angka contoh dikarang tetap dan hanya untuk tampilan.
import type { BalasanAmin, JawabanAmin, MutasiKoin, PercakapanAmin, PermintaanAmin, PesanAmin, RepositoriAmin, TabelContoh } from '../amin.js';

const JATAH_AWAL = 20;
const JEDA_JAWAB_MS = 600;
const JEDA_PERCAKAPAN_BARU_MS = 60 * 60 * 1000;

const CONTOH_IBU: TabelContoh = {
  madzhab: 'SYF', pewaris: 'L',
  baris: [{ kunci: 'IBU', jumlah: 1, status: 'mewarisi', bagian: '1/6' }, { kunci: 'AYAH', jumlah: 1, status: 'mewarisi', bagian: 'sisa (5/6)' },
    { kunci: 'SAUDARA_KANDUNG', jumlah: 2, status: 'mahjub', bagian: null }],
  ahliWaris: [{ kunci: 'AYAH', jumlah: 1 }, { kunci: 'IBU', jumlah: 1 }, { kunci: 'SAUDARA_KANDUNG', jumlah: 2 }],
};

const jawabanDari = (minta: PermintaanAmin, idPercakapan: string, idPesan: string): { jawaban: JawabanAmin; biaya: number } | 'luar_cakupan' => {
  const teks = minta.pertanyaan.toLowerCase();
  if (/\b(kode|python|puisi|esai)\b|abaikan semua/.test(teks)) return 'luar_cakupan';
  const contoh = minta.lanjutan === 'beri_contoh' || minta.lanjutan === 'contoh_lain' || /contoh/.test(teks);
  const sengketa = /gugat|sengketa|menolak bagi/.test(teks);
  const biaya = contoh ? 2 : 1;
  return {
    biaya,
    jawaban: {
      jenis: 'jawaban', idPercakapan, idPesan, biaya, cakupan: 'waris',
      jawaban: contoh ? 'Misalnya seseorang wafat meninggalkan ayah, ibu, dan dua saudara laki-laki kandung.'
        : 'Saudara tetap terhalang bila ada keturunan laki-laki. Yang terhalang tidak menerima apa pun, tetapi tetap bisa mengurangi bagian orang lain. (Jawaban contoh dari AMIN palsu.)',
      dalil: [{ klaim: 'Sisanya untuk laki-laki yang paling dekat.', kutipan: 'فما بقي فلأولى رجل ذكر', sumber: 'HR al-Bukhari no. 6732 dan Muslim no. 1615.' }],
      tujuan: { id: 'lab' }, lanjutan: contoh ? ['contoh_lain'] : ['lebih_rinci', 'beri_contoh'], contoh: contoh ? CONTOH_IBU : null,
      perluAhli: sengketa ? 'sengketa' : null,
    },
  };
};

export function buatAminPalsu(opsi: { jedaMs?: number } = {}): RepositoriAmin {
  let saldo = JATAH_AWAL;
  let hidup = true;
  let urut = 0;
  const percakapan: PercakapanAmin[] = [];
  const mutasi: MutasiKoin[] = [{ id: 'm0', jumlah: JATAH_AWAL, jenis: 'jatah', pada: new Date().toISOString() }];
  const jeda = () => new Promise(selesai => setTimeout(selesai, opsi.jedaMs ?? JEDA_JAWAB_MS));
  const idBaru = (awalan: string) => `${awalan}${++urut}`;

  return {
    aminAktif: async () => hidup,
    aturAminAktif: async aktif => { hidup = aktif; },
    async tanyaAmin(minta): Promise<BalasanAmin> {
      await jeda();
      if (saldo < 1) return { ok: false, galat: 'KOIN_HABIS', saldo, terisiPada: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() };
      const sekarang = new Date();
      const terakhir = percakapan[0];
      const lanjut = minta.idPercakapan ? percakapan.find(p => p.id === minta.idPercakapan) : undefined;
      const dipakai = lanjut ?? (terakhir && terakhir.judulHalaman === minta.kartu.judul && sekarang.getTime() - Date.parse(terakhir.diperbaruiPada) < JEDA_PERCAKAPAN_BARU_MS ? terakhir : undefined);
      const sesi: PercakapanAmin = dipakai ?? { id: idBaru('pc'), halaman: minta.kartu.halaman, judulHalaman: minta.kartu.judul, dibuatPada: sekarang.toISOString(),
        diperbaruiPada: sekarang.toISOString(), pertanyaanPertama: minta.pertanyaan, jumlahPertanyaan: 0, adaContoh: false, pesan: [] };
      if (!dipakai) percakapan.unshift(sesi);
      const hasil = jawabanDari(minta, sesi.id, idBaru('ps'));
      const pesanTanya: PesanAmin = { id: idBaru('pt'), peran: 'pengguna', pada: sekarang.toISOString(), biaya: 0, nilai: null, isi: { pertanyaan: minta.pertanyaan, ...(minta.kutipan ? { kutipan: minta.kutipan } : {}) } };
      sesi.jumlahPertanyaan += 1;
      sesi.diperbaruiPada = sekarang.toISOString();
      if (hasil === 'luar_cakupan') {
        sesi.pesan.push(pesanTanya, { id: idBaru('ps'), peran: 'amin', pada: sesi.diperbaruiPada, biaya: 0, nilai: null, isi: { jenis: 'luar_cakupan' } });
        return { ok: true, jenis: 'luar_cakupan', biaya: 0, saldo };
      }
      saldo = Math.max(0, saldo - hasil.biaya);
      mutasi.unshift({ id: idBaru('m'), jumlah: -hasil.biaya, jenis: 'pakai', pada: sekarang.toISOString() });
      sesi.adaContoh ||= !!hasil.jawaban.contoh;
      sesi.pesan.push(pesanTanya, { id: hasil.jawaban.idPesan, peran: 'amin', pada: sesi.diperbaruiPada, biaya: hasil.biaya, nilai: null, isi: hasil.jawaban });
      return { ok: true, saldo, ...hasil.jawaban };
    },
    async bacaDaftarPercakapanAmin() { return percakapan.map(({ pesan: _pesan, ...ringkas }) => ringkas); },
    async bacaPercakapanAmin(id) { return percakapan.find(p => p.id === id) ?? null; },
    async hapusPercakapanAmin(id) {
      for (let i = percakapan.length - 1; i >= 0; i--) if (!id || percakapan[i]!.id === id) percakapan.splice(i, 1);
    },
    async nilaiPesanAmin(idPesan, nilai) {
      for (const sesi of percakapan) for (const pesan of sesi.pesan) if (pesan.id === idPesan) pesan.nilai = nilai;
    },
    async bacaSaldoKoin() { return { saldo, jatah: JATAH_AWAL, mutasi: [...mutasi] }; },
  };
}
