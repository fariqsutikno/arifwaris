// Uji keserentakan koin AMIN pada basis LOKAL (`pnpm db:tes:serentak`, perlu `pnpm db:mulai`). pgTAP berjalan dalam satu transaksi
// yang di-rollback sehingga tidak bisa menguji sesi paralel; di sini tiap panggilan = satu proses psql (satu koneksi) terpisah.
// Data uji dibuat dan dibersihkan sendiri. Keluar non-nol bila ada pelanggaran.
import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';

const SALDO_AWAL = 5;
const SESI_PAKAI = 10;
const BIAYA_PAKAI = 2;
const SESI_JATAH = 8;
const PENGGUNA_PAKAI = '00000000-0000-0000-0000-0000000000aa';
const PENGGUNA_JATAH = '00000000-0000-0000-0000-0000000000ab';

const env = Object.fromEntries(execFileSync('supabase', ['status', '-o', 'env'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  .trim().split('\n').map(baris => { const [k, ...v] = baris.split('='); return [k, v.join('=').replace(/^"|"$/g, '')]; }));
const psqlAsinkron = promisify(execFile);
const psql = (sql) => psqlAsinkron('psql', [env.DB_URL, '-v', 'ON_ERROR_STOP=1', '-qtA', '-c', sql]).then(h => h.stdout.trim());

async function bersihkan() {
  await psql(`delete from auth.users where id in ('${PENGGUNA_PAKAI}', '${PENGGUNA_JATAH}')`);
}

await bersihkan();
try {
  await psql(`insert into auth.users (id, email) values ('${PENGGUNA_PAKAI}', 'serentak-a@tes.local'), ('${PENGGUNA_JATAH}', 'serentak-b@tes.local')`);

  // (a) pakai_koin: 10 sesi x 2 koin atas saldo 5 -> total terpotong tepat 5, saldo 0, tidak pernah minus.
  await psql(`select isi_jatah('${PENGGUNA_PAKAI}', ${SALDO_AWAL})`);
  const hasil = await Promise.all(Array.from({ length: SESI_PAKAI }, () =>
    psql(`select dibayar from pakai_koin('${PENGGUNA_PAKAI}', ${BIAYA_PAKAI})`).then(Number)));
  const dibayarTotal = hasil.reduce((a, b) => a + b, 0);
  const saldoAkhir = Number(await psql(`select saldo from saldo_koin where user_id = '${PENGGUNA_PAKAI}'`));
  const mutasiPakai = Number(await psql(`select coalesce(-sum(jumlah), 0) from mutasi_koin where user_id = '${PENGGUNA_PAKAI}' and jenis = 'pakai'`));
  assert.equal(dibayarTotal, SALDO_AWAL, `jumlah dibayar semua sesi ${dibayarTotal}, harusnya ${SALDO_AWAL}`);
  assert.equal(saldoAkhir, 0, `saldo akhir ${saldoAkhir}, harusnya 0`);
  assert.equal(mutasiPakai, dibayarTotal, 'mutasi pakai tidak sama dengan jumlah yang dilaporkan dibayar');
  assert.ok(hasil.every(d => d >= 0 && d <= BIAYA_PAKAI), `dibayar di luar 0..${BIAYA_PAKAI}: ${hasil}`);
  console.log(`ok pakai_koin: ${SESI_PAKAI} sesi, dibayar ${hasil.join(',')} (total ${dibayarTotal}), saldo akhir ${saldoAkhir}`);

  // (b) isi_jatah: 8 sesi bersamaan -> tepat satu mutasi jatah dan saldo = jatah.
  await Promise.all(Array.from({ length: SESI_JATAH }, () => psql(`select isi_jatah('${PENGGUNA_JATAH}', 20)`)));
  const mutasiJatah = Number(await psql(`select count(*) from mutasi_koin where user_id = '${PENGGUNA_JATAH}' and jenis = 'jatah'`));
  const saldoJatah = Number(await psql(`select saldo from saldo_koin where user_id = '${PENGGUNA_JATAH}'`));
  assert.equal(mutasiJatah, 1, `mutasi jatah ${mutasiJatah}, harusnya tepat 1`);
  assert.equal(saldoJatah, 20, `saldo setelah jatah ${saldoJatah}, harusnya 20`);
  console.log(`ok isi_jatah: ${SESI_JATAH} sesi, ${mutasiJatah} mutasi, saldo ${saldoJatah}`);
} finally {
  await bersihkan();
}
