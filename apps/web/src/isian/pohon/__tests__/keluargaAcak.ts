// Keluarga acak berbenih untuk menguji lebar pohon: dua sisi orang tua sampai saudara kakek, beberapa pasangan, keturunan, dan dzawil arham jalur atas.
import type { GrafKeluarga, IdOrang } from '@waris/engine';

type Kelamin = 'L' | 'P';

export function pembuatKeluarga() {
  const orang: Record<string, object> = {};
  const pernikahan: object[] = [];
  const lahir = (id: IdOrang, jenisKelamin: Kelamin, idAyah?: IdOrang, idIbu?: IdOrang) => {
    orang[id] = { id, jenisKelamin, statusHidup: 'hidup', agama: 'islam', ...(idAyah ? { idAyah } : {}), ...(idIbu ? { idIbu } : {}) };
    return id;
  };
  const nikah = (idSuami: IdOrang, idIstri: IdOrang) => pernikahan.push({ idSuami, idIstri, status: 'utuh' });
  const graf = () => ({ idPewaris: 'P', orang, pernikahan }) as unknown as GrafKeluarga;
  return { lahir, nikah, graf };
}

/** `denganIpar`: pasangan yang masuk lewat pernikahan juga punya orang tua, saudara, atau pasangan lain, berantai. */
export function keluargaAcak(benih: number, denganIpar = false): GrafKeluarga {
  let keadaan = benih * 7919 + 17;
  const acak = (n: number) => { keadaan = (keadaan * 1103515245 + 12345) % 2147483648; return Math.floor(keadaan / 2147483648 * n); };
  const { lahir, nikah, graf } = pembuatKeluarga();
  const kelamin = (): Kelamin => (acak(2) ? 'L' : 'P');
  let nomor = 0;
  /** Anak dari satu orang, kadang dengan pasangan yang tercatat, sampai `dalam` keturunan ke bawah. */
  const beranak = (id: IdOrang, jenis: Kelamin, dalam: number) => {
    if (dalam <= 0 || !acak(2)) return;
    const daftarPasangan = Array.from({ length: acak(jenis === 'L' ? 3 : 2) }, () => lahir(`M${nomor++}`, jenis === 'L' ? 'P' : 'L'));
    for (const lain of daftarPasangan) if (jenis === 'L') nikah(id, lain); else nikah(lain, id);
    for (let i = acak(4); i--;) {
      const lain = daftarPasangan[acak(daftarPasangan.length + 1)];
      const jenisAnak = kelamin();
      beranak(jenis === 'L' ? lahir(`K${nomor++}`, jenisAnak, id, lain) : lahir(`K${nomor++}`, jenisAnak, lain, id), jenisAnak, dalam - 1);
    }
  };
  /** Orang tua, saudara, dan keturunan saudara, naik sampai `sisa` tingkat; satu dari dua orang tua kadang tidak tercatat. */
  const beratas = (id: IdOrang, jenis: Kelamin, sisa: number) => {
    const ada = sisa > 0 ? acak(4) : 3;
    const [ayah, ibu] = [ada < 3 ? `${id}a` : undefined, ada < 2 ? `${id}i` : undefined];
    lahir(id, jenis, ayah, ibu);
    if (!ayah) return;
    for (let i = acak(3); i--;) { const jenisSaudara = kelamin(); beranak(lahir(`${id}s${i}`, jenisSaudara, ayah, ibu), jenisSaudara, acak(3)); }
    beratas(ayah, 'L', sisa - 1);
    if (ibu) beratas(ibu, 'P', sisa - 1);
    if (!acak(6)) nikah(ayah, lahir(`${id}t`, 'P'));
  };
  const jenisPewaris = kelamin();
  beratas('P', jenisPewaris, 1 + acak(3));
  for (let i = acak(3); i--;) { const lain = lahir(`S${i}`, jenisPewaris === 'L' ? 'P' : 'L'); if (jenisPewaris === 'L') nikah('P', lain); else nikah(lain, 'P'); }
  beranak('P', jenisPewaris, 3);
  if (!denganIpar) return graf();
  const { orang, pernikahan } = graf();
  const antrean = pernikahan.flatMap(n => [n.idSuami, n.idIstri]).filter(id => id !== 'P' && !orang[id]!.idAyah && !orang[id]!.idIbu);
  // Pasangan lain ikut masuk antrean, jadi iparnya berantai.
  for (const id of antrean) {
    const jenis = orang[id]!.jenisKelamin as Kelamin;
    if (!acak(3)) {
      const [ayah, ibu] = [lahir(`X${nomor++}`, 'L'), acak(2) ? lahir(`X${nomor++}`, 'P') : undefined];
      lahir(id, jenis, ayah, ibu);
      if (acak(2)) lahir(`X${nomor++}`, kelamin(), ayah, ibu);
    }
    if (!acak(3)) {
      const lain = lahir(`X${nomor++}`, jenis === 'L' ? 'P' : 'L');
      if (jenis === 'L') nikah(id, lain); else nikah(lain, id);
      antrean.push(lain);
    }
  }
  return graf();
}
