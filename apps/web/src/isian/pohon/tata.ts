// Tata letak pohon: graf → posisi kotak + garis. Tiap pasangan berada tepat di atas anak-anaknya; baris tidak pernah dilipat,
// sehingga garis tidak menembus kotak. Suami-istri selalu bersebelahan. Bila lebih lebar dari `lebarMaks` (panel sempit), anak-cucu pewaris
// disusun sebagai daftar ke bawah; `tumpuk` = susunan itu yang dipakai.
import type { GrafKeluarga, IdOrang } from '@waris/engine';
import { tataLetak } from '../../hasil/tataLetak';

export interface Ukuran { lebar: number; tinggi: number }
/** `milik` = siapa saja yang disambung ruas ini; dipakai uji untuk memastikan garis hanya menyentuh kotaknya sendiri. */
export interface Ruas { titik: [number, number, number, number]; milik: string }
export interface Tata { kotak: Map<IdOrang, { x: number; y: number } & Ukuran>; ruas: Ruas[]; cincin: Array<[number, number]>; lebar: number; tinggi: number; tinggiKotak: number; baris: Array<{ generasi: number; y: number }>; tumpuk: boolean }

const JARAK = 26;
const JARAK_NIKAH = 32;
const JARAK_JALUR = 12;
const RUANG_BARIS = 38;
const INDEN = 20;
const JARAK_TUMPUK = 12;
const PUTARAN = 250;
/** Berhenti lebih awal begitu tidak ada kotak yang bergeser lebih dari ini (px). */
const GESER_DIABAIKAN = 0.05;
const TOLERANSI_LURUS = 4;
/** Seberapa kuat orang yang tidak tersambung ke orang tua atau anak menahan tetangganya; kecil, supaya ia yang mengalah. */
const BOBOT_TAK_TERIKAT = 0.05;

interface Keluarga { orangTua: IdOrang[]; anak: IdOrang[] }
const rata = (angka: number[]) => angka.reduce((a, b) => a + b, 0) / angka.length;

function daftarKeluarga(graf: GrafKeluarga): Keluarga[] {
  const menurut = new Map<string, Keluarga>();
  for (const o of Object.values(graf.orang)) {
    const orangTua = [o.idAyah, o.idIbu].filter((id): id is IdOrang => !!id && !!graf.orang[id]);
    if (!orangTua.length) continue;
    const ada = menurut.get(orangTua.join('|')) ?? { orangTua, anak: [] };
    ada.anak.push(o.id);
    menurut.set(orangTua.join('|'), ada);
  }
  return [...menurut.values()];
}
function daftarPasangan(graf: GrafKeluarga, keluarga: Keluarga[]): Array<[IdOrang, IdOrang]> {
  const semua = [...graf.pernikahan.map(n => [n.idSuami, n.idIstri]), ...keluarga.map(k => k.orangTua).filter(o => o.length === 2)] as Array<[IdOrang, IdOrang]>;
  return [...new Map(semua.filter(([a, b]) => graf.orang[a] && graf.orang[b]).map(p => [p.join('|'), p])).values()];
}

/** Urutan tiap baris; istri/suami yang lebih dari satu mengapit orangnya, lalu keturunan mengikuti urutan orang tuanya. */
function urutanBaris(graf: GrafKeluarga, pasangan: Array<[IdOrang, IdOrang]>): IdOrang[][] {
  const { baris, rel } = tataLetak(graf, true);
  const digantung = new Set(rel.flatMap(r => r.pasangan));
  const hasil = baris.filter(deret => !deret.every(id => digantung.has(id))).map(deret => [...deret]);
  for (const { induk, pasangan: daftar } of rel) {
    const deret = hasil.find(satu => satu.includes(induk))!;
    const kiri = Math.floor(daftar.length / 2);
    deret.splice(deret.indexOf(induk), 1, ...daftar.slice(0, kiri), induk, ...daftar.slice(kiri));
  }
  const mulai = hasil.findIndex(deret => deret.includes(graf.idPewaris)) + 1;
  for (let r = mulai; r < hasil.length; r++) {
    const gugus: IdOrang[][] = [];
    for (const id of hasil[r]!) {
      const terakhir = gugus.at(-1);
      if (terakhir && pasangan.some(p => p.includes(id) && p.includes(terakhir.at(-1)!))) terakhir.push(id); else gugus.push([id]);
    }
    const letak = (id: IdOrang) => [graf.orang[id]!.idAyah, graf.orang[id]!.idIbu].map(o => (o ? hasil[r - 1]!.indexOf(o) : -1)).filter(i => i >= 0);
    const kunci = (satu: IdOrang[]) => { const semua = satu.flatMap(letak); return semua.length ? rata(semua) : Infinity; };
    hasil[r] = gugus.map(satu => ({ satu, k: kunci(satu) })).sort((a, b) => (a.k === b.k ? 0 : a.k - b.k)).flatMap(({ satu }) => satu);
  }
  return hasil;
}

/** Posisi terdekat ke `ingin` tanpa mengubah urutan dan tanpa bertumpuk (regresi monoton). */
function rapatkan(ingin: number[], bobot: number[], jarak: number[]): number[] {
  const geser = [0];
  for (const satu of jarak) geser.push(geser.at(-1)! + satu);
  const blok: Array<{ nilai: number; bobot: number; banyak: number }> = [];
  ingin.forEach((x, i) => {
    let baru = { nilai: x - geser[i]!, bobot: bobot[i]!, banyak: 1 };
    while (blok.length && blok.at(-1)!.nilai > baru.nilai) {
      const lama = blok.pop()!;
      const total = lama.bobot + baru.bobot;
      baru = { nilai: (lama.nilai * lama.bobot + baru.nilai * baru.bobot) / total, bobot: total, banyak: lama.banyak + baru.banyak };
    }
    blok.push(baru);
  });
  return blok.flatMap(b => Array<number>(b.banyak).fill(b.nilai)).map((nilai, i) => nilai + geser[i]!);
}

/** Jalur mendatar yang rentangnya bertemu mendapat ketinggian berbeda. */
function tingkatkan(rentang: Array<[number, number]>): number[] {
  const tingkat: Array<Array<[number, number]>> = [];
  return rentang.map(([a, b]) => {
    let t = tingkat.findIndex(isi => isi.every(([c, d]) => b < c - JARAK_JALUR || a > d + JARAK_JALUR));
    if (t < 0) t = tingkat.push([]) - 1;
    tingkat[t]!.push([a, b]);
    return t;
  });
}

export function tataPohon(graf: GrafKeluarga, ukuran: Ukuran, lebarMaks = Infinity): Tata {
  const melebar = susun(graf, ukuran, false, lebarMaks)!;
  if (melebar.lebar <= lebarMaks) return melebar;
  const menurun = susun(graf, ukuran, true, lebarMaks);
  return menurun && menurun.lebar < melebar.lebar ? menurun : melebar;
}

/** null = keturunan pewaris tidak bisa dijadikan daftar ke bawah. */
function susun(graf: GrafKeluarga, ukuran: Ukuran, tumpuk: boolean, lebarMaks: number): Tata | null {
  const { lebar: L, tinggi: T } = ukuran;
  const keluarga = daftarKeluarga(graf);
  const pasangan = daftarPasangan(graf, keluarga);
  const semuaBaris = urutanBaris(graf, pasangan);
  const barisPewaris = semuaBaris.findIndex(deret => deret.includes(graf.idPewaris));
  const baris = tumpuk ? semuaBaris.slice(0, barisPewaris + 1) : semuaBaris;
  const keturunan = tumpuk ? susunKeturunan(graf, keluarga, pasangan, semuaBaris.slice(barisPewaris + 1).flat()) : [];
  if (!keturunan) return null;
  const nomorBaris = new Map(baris.flatMap((deret, r) => deret.map(id => [id, r] as const)));
  const sebelah = (a: IdOrang, b: IdOrang) => nomorBaris.get(a) === nomorBaris.get(b) && Math.abs(baris[nomorBaris.get(a)!]!.indexOf(a) - baris[nomorBaris.get(b)!]!.indexOf(b)) === 1;
  const kunciNikah = new Set(pasangan.flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`]));
  const menikah = (a: IdOrang, b: IdOrang) => kunciNikah.has(`${a}|${b}`);
  /** Yang digantungi anak: tengah pasangan bila bersebelahan; bila tidak, bawah kotak yang pasangannya lebih sedikit. */
  const jumlahPasangan = new Map<IdOrang, number>();
  for (const id of pasangan.flat()) jumlahPasangan.set(id, (jumlahPasangan.get(id) ?? 0) + 1);
  const banyakPasangan = (id: IdOrang) => jumlahPasangan.get(id) ?? 0;
  const gantungan = (orangTua: IdOrang[]) => (orangTua.length < 2 || sebelah(orangTua[0]!, orangTua[1]!) ? orangTua : [[...orangTua].sort((a, b) => banyakPasangan(a) - banyakPasangan(b))[0]!]);

  const x = new Map<IdOrang, number>();
  baris.forEach(deret => deret.forEach((id, i) => x.set(id, (i - (deret.length - 1) / 2) * (L + JARAK))));
  const tampil = keluarga.map(k => ({ ...k, anak: k.anak.filter(id => nomorBaris.has(id)) })).filter(k => k.anak.length && k.orangTua.every(id => nomorBaris.has(id)));
  const semuaTerikat = new Set(tampil.flatMap(k => [...k.anak, ...k.orangTua]));
  const terikat = (id: IdOrang) => semuaTerikat.has(id);
  // Pernikahan antargenerasi bisa menaruh orang tua sebaris dengan anaknya; ia tidak mungkin tepat di atasnya, jadi tidak ditarik.
  const ikatan = tampil.map(({ orangTua, anak }) => {
    const induk = gantungan(orangTua);
    return { induk, anak: anak.filter(id => induk.every(atas => nomorBaris.get(atas) !== nomorBaris.get(id))) };
  }).filter(k => k.anak.length);
  /** Dihitung sekali: keluarga yang disentuh tiap baris. */
  const ikatanBaris = baris.map((_, r) => ikatan.flatMap(({ induk, anak }) => {
    const sebaris = (id: IdOrang) => nomorBaris.get(id) === r;
    const [indukSebaris, anakSebaris] = [induk.filter(sebaris), anak.filter(sebaris)];
    return indukSebaris.length || anakSebaris.length ? [{ induk, anak, indukSebaris, anakSebaris }] : [];
  }));
  const berorangTua = new Set(tampil.flatMap(k => k.anak));
  const renggangWajar = 2 * (L + JARAK_NIKAH);
  const pasanganSebelah = baris.map(deret => deret.slice(1).map((id, i) => [deret[i]!, id] as const).filter(([a, b]) => menikah(a, b))
    .map(([kiri, kanan]) => {
      // Yang tidak punya orang tua atau anak di pohon menempel ke pasangannya, bukan tertinggal di pinggir.
      if (!terikat(kiri) || !terikat(kanan)) return { kiri, kanan, bobot: BOBOT_TAK_TERIKAT, renggangMaks: L + JARAK_NIKAH };
      // Pasangan yang masing-masing punya orang tua di pohon boleh berjauhan: di atasnya berdiri dua keluarga besar.
      return { kiri, kanan, bobot: 1, renggangMaks: berorangTua.has(kiri) && berorangTua.has(kanan) ? Infinity : renggangWajar };
    }));
  const jarakBaris = baris.map(deret => deret.slice(1).map((id, i) => L + (menikah(id, deret[i]!) ? JARAK_NIKAH : JARAK)));
  let geserTerjauh = 0;
  const pusat = (ids: IdOrang[]) => rata(ids.map(id => x.get(id)!));
  /**
   * Orang tua dan anak menarik baris ini bersamaan, sama kuat ke dua arah. Kalau bergantian, tuntutan yang tak bisa dipenuhi bersama
   * (mis. anak seibu di samping anak sekandung) tidak pernah saling meniadakan: tiap putaran mendorong sebagian pohon menjauh tanpa henti.
   * Karena itu setiap tarikan di sini berbalas: yang menarik ikut tertarik sama kuat.
   */
  const seimbangkan = (deret: IdOrang[], r: number) => {
    const tarikan = new Map<IdOrang, { gaya: number; bobot: number }>();
    const tarik = (id: IdOrang, selisih: number, bobot: number) => {
      const ada = tarikan.get(id) ?? { gaya: 0, bobot: 0 };
      tarikan.set(id, { gaya: ada.gaya + selisih * bobot, bobot: ada.bobot + bobot });
    };
    for (const { induk, anak, indukSebaris, anakSebaris } of ikatanBaris[r]!) {
      // Seluruh yang bergerak bersama menutup selisihnya tepat sekali; kalau melampaui, simpangannya membesar tiap putaran.
      const porsi = anakSebaris.length / anak.length + indukSebaris.length / induk.length;
      const selisih = (pusat(induk) - pusat(anak)) / porsi;
      for (const id of anakSebaris) tarik(id, selisih, porsi / anak.length);
      for (const id of indukSebaris) tarik(id, -selisih, porsi / induk.length);
    }
    for (const { kiri, kanan, renggangMaks, bobot } of pasanganSebelah[r]!) {
      const lebih = x.get(kanan)! - x.get(kiri)! - renggangMaks;
      // Keduanya bergerak, jadi masing-masing menempuh separuhnya.
      if (lebih > 0) { tarik(kiri, lebih / 2, 2 * bobot); tarik(kanan, -lebih / 2, 2 * bobot); }
    }
    const ingin = deret.map(id => { const satu = tarikan.get(id); return x.get(id)! + (satu ? satu.gaya / satu.bobot : 0); });
    rapatkan(ingin, deret.map(id => tarikan.get(id)?.bobot ?? BOBOT_TAK_TERIKAT), jarakBaris[r]!)
      .forEach((posisi, i) => { geserTerjauh = Math.max(geserTerjauh, Math.abs(posisi - x.get(deret[i]!)!)); x.set(deret[i]!, posisi); });
  };
  for (let putaran = 0; putaran < PUTARAN; putaran++) {
    geserTerjauh = 0;
    for (let r = 1; r < baris.length; r++) seimbangkan(baris[r]!, r);
    for (let r = baris.length - 2; r >= 0; r--) seimbangkan(baris[r]!, r);
    if (geserTerjauh < GESER_DIABAIKAN) break;
  }

  // Terlalu lebar: baris yang menjorok digeser utuh ke dalam rentang baris terlebar. Garisnya boleh berbelok, asal muat.
  if (Math.max(...x.values()) - Math.min(...x.values()) + L > lebarMaks) {
    const rentang = baris.map(deret => [x.get(deret[0]!)!, x.get(deret.at(-1)!)!] as const);
    const [awal, akhir] = rentang.reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a));
    baris.forEach((deret, r) => {
      const [a, b] = rentang[r]!;
      const geser = a < awal ? awal - a : b > akhir ? akhir - b : 0;
      for (const id of deret) x.set(id, x.get(id)! + geser);
    });
  }

  const ruas: Ruas[] = [];
  const cincin: Tata['cincin'] = [];
  const y: number[] = [];
  let bawah = 0;
  let sumberPewaris: Sumber[] = [];
  baris.forEach((deret, r) => {
    y.push(bawah);
    const lompat = pasangan.filter(([a, b]) => deret.includes(a) && deret.includes(b) && !sebelah(a, b))
      .map(p => [...p].sort((a, b) => banyakPasangan(b) - banyakPasangan(a)) as [IdOrang, IdOrang]);
    // Garis nikah yang melompati orang lain lewat di bawah kotak, berangkat dari sisi yang searah supaya tidak memotong batang anak.
    const rentangLompat = lompat.map(([a, b]): [number, number] => { const [p, q] = [x.get(a)!, x.get(b)!]; return p < q ? [p + INDEN, q] : [q, p - INDEN]; });
    const tingkatLompat = tingkatkan(rentangLompat);
    const dasar = bawah + T;
    const yLompat = tingkatLompat.map(t => dasar + JARAK_JALUR * (t + 1));
    lompat.forEach(([a, b], i) => {
      const [kiri, kanan] = rentangLompat[i]!;
      const milik = `${a}|${b}`;
      ruas.push({ titik: [kiri, dasar, kiri, yLompat[i]!], milik }, { titik: [kiri, yLompat[i]!, kanan, yLompat[i]!], milik }, { titik: [kanan, yLompat[i]!, kanan, dasar], milik });
    });
    for (const [a, b] of pasangan.filter(([p, q]) => deret.includes(p) && deret.includes(q) && sebelah(p, q))) {
      const [kiri, kanan] = [x.get(a)!, x.get(b)!].sort((p, q) => p - q) as [number, number];
      ruas.push({ titik: [kiri + L / 2, bawah + T / 2, kanan - L / 2, bawah + T / 2], milik: `${a}|${b}` });
      cincin.push([(kiri + kanan) / 2, bawah + T / 2]);
    }
    const turun = tampil.filter(k => deret.includes(k.orangTua[0]!));
    const berangkat = (k: Pick<Keluarga, 'orangTua'>): [number, number] => {
      const induk = gantungan(k.orangTua);
      if (induk.length === 2) return [pusat(induk), bawah + T / 2];
      const i = lompat.findIndex(p => k.orangTua.length === 2 && k.orangTua.every(id => p.includes(id)));
      return [pusat(induk), i < 0 ? dasar : yLompat[i]!];
    };
    const awal = turun.map(berangkat);
    if (r === barisPewaris) sumberPewaris = keturunan.map(k => ({ ...k, titik: berangkat(k) }));
    // Anak yang nyaris lurus dengan orang tuanya digambar lurus, bukan patah satu dua piksel.
    const lurus = (k: Keluarga, i: number) => k.anak.length === 1 && Math.abs(x.get(k.anak[0]!)! - awal[i]![0]) < TOLERANSI_LURUS;
    const tingkat = tingkatkan(turun.map((k, i) => { const semua = [awal[i]![0], ...k.anak.map(id => x.get(id)!)]; return [Math.min(...semua), Math.max(...semua)]; }));
    const banyakLompat = Math.max(-1, ...tingkatLompat) + 1;
    bawah = dasar + RUANG_BARIS + JARAK_JALUR * (banyakLompat + Math.max(0, ...tingkat));
    turun.forEach((k, i) => {
      const milik = [...k.orangTua, ...k.anak].join('|');
      const [xAwal, yAwal] = awal[i]!;
      if (lurus(k, i)) { ruas.push({ titik: [xAwal, yAwal, xAwal, bawah], milik }); return; }
      const yCabang = bawah - RUANG_BARIS / 2 - JARAK_JALUR * tingkat[i]!;
      const semua = [xAwal, ...k.anak.map(id => x.get(id)!)];
      ruas.push({ titik: [xAwal, yAwal, xAwal, yCabang], milik }, { titik: [Math.min(...semua), yCabang, Math.max(...semua), yCabang], milik });
      for (const id of k.anak) ruas.push({ titik: [x.get(id)!, yCabang, x.get(id)!, bawah], milik });
    });
    if (r === baris.length - 1) bawah = dasar + (banyakLompat ? JARAK_JALUR * (banyakLompat + 1) : 0);
  });

  const kotak = new Map(baris.flatMap((deret, r) => deret.map(id => [id, { x: x.get(id)! - L / 2, y: y[r]!, ...ukuran }] as const)));
  /** Anak-anak sebagai daftar: garisnya turun dari orang tuanya ke jalur di kiri, lalu bercabang ke tiap anak. Sumber paling kanan lebih dulu supaya jalurnya tidak bersilangan. */
  const gantungkan = (sumber: Sumber[], kiri: number) => {
    const urut = [...sumber].sort((a, b) => b.titik[0] - a.titik[0]);
    const dasar = bawah;
    const kiriKotak = kiri + JARAK_JALUR * (urut.length - 1) + INDEN;
    bawah += JARAK_JALUR * (urut.length + 1);
    urut.forEach(({ titik: [xAwal, yAwal], orangTua, anak }, i) => {
      const jalur = kiri + JARAK_JALUR * (urut.length - 1 - i);
      const yJalur = dasar + JARAK_JALUR * (urut.length - i);
      const milik = [...orangTua, ...anak.map(a => a.id)].join('|');
      let akhir = yJalur;
      for (const { id, pasangannya, isi } of anak) {
        akhir = bawah + T / 2;
        kotak.set(id, { x: kiriKotak, y: bawah, ...ukuran });
        ruas.push({ titik: [jalur, akhir, kiriKotak, akhir], milik });
        const tengahPasangan = kiriKotak + L + JARAK_NIKAH / 2;
        if (pasangannya) {
          kotak.set(pasangannya, { x: kiriKotak + L + JARAK_NIKAH, y: bawah, ...ukuran });
          ruas.push({ titik: [kiriKotak + L, akhir, kiriKotak + L + JARAK_NIKAH, akhir], milik: `${id}|${pasangannya}` });
          cincin.push([tengahPasangan, akhir]);
        }
        bawah += T;
        const dariAnak = isi.map((k): Sumber => ({ ...k, titik: k.orangTua.length === 2 ? [tengahPasangan, akhir] : [kiriKotak + L / 2, bawah] }));
        if (dariAnak.length) gantungkan(dariAnak, kiriKotak);
        bawah += JARAK_TUMPUK;
      }
      ruas.push({ titik: [xAwal, yAwal, xAwal, yJalur], milik }, { titik: [jalur, yJalur, xAwal, yJalur], milik }, { titik: [jalur, yJalur, jalur, akhir], milik });
    });
    bawah -= JARAK_TUMPUK;
  };
  if (sumberPewaris.length) {
    const sekandung = [graf.idPewaris, ...pasangan.filter(p => p.includes(graf.idPewaris)).flat()].filter(id => nomorBaris.get(id) === barisPewaris);
    gantungkan(sumberPewaris, Math.min(...sekandung.map(id => kotak.get(id)!.x)));
  }
  const kiri = Math.min(...[...kotak.values()].map(k => k.x));
  for (const [id, k] of kotak) kotak.set(id, { ...k, x: k.x - kiri });
  return {
    kotak, tinggi: bawah, tinggiKotak: T, lebar: Math.max(...[...kotak.values()].map(k => k.x + k.lebar)), tumpuk,
    ruas: ruas.map(({ titik: [a, b, c, d], milik }) => ({ titik: [a - kiri, b, c - kiri, d], milik })),
    cincin: cincin.map(([a, b]) => [a - kiri, b]), baris: y.map((satu, r) => ({ generasi: r - barisPewaris, y: satu })),
  };
}

interface KeluargaBawah { orangTua: IdOrang[]; anak: Cabang[] }
interface Cabang { id: IdOrang; pasangannya?: IdOrang; isi: KeluargaBawah[] }
type Sumber = KeluargaBawah & { titik: [number, number] };
/** Keturunan pewaris per pasangan orang tuanya. null = ada yang tidak muat di daftar: beristri dua, menantu yang orang tuanya ikut tampil (garisnya tak tergambar), atau orang di luar garis keturunan pewaris. */
function susunKeturunan(graf: GrafKeluarga, keluarga: Keluarga[], pasangan: Array<[IdOrang, IdOrang]>, bawahnya: IdOrang[]): KeluargaBawah[] | null {
  const sudah = new Set<IdOrang>();
  const pasanganDari = (id: IdOrang) => pasangan.filter(p => p.includes(id)).map(([a, b]) => (a === id ? b : a));
  const keluargaDari = (id: IdOrang): KeluargaBawah[] => keluarga.filter(k => k.orangTua.includes(id)).map(k => ({ orangTua: k.orangTua, anak: k.anak.map(cabang) }));
  function cabang(id: IdOrang): Cabang {
    const [pasangannya] = pasanganDari(id);
    sudah.add(id);
    if (pasangannya) sudah.add(pasangannya);
    return { id, ...(pasangannya ? { pasangannya } : {}), isi: keluargaDari(id) };
  }
  const hasil = keluargaDari(graf.idPewaris);
  const sebagaiAnak = new Set<IdOrang>(keluarga.filter(k => k.orangTua.some(id => id === graf.idPewaris || sudah.has(id))).flatMap(k => k.anak));
  const berorangTua = (id: IdOrang) => keluarga.some(k => k.anak.includes(id));
  const sederhana = bawahnya.every(id => sudah.has(id) && pasanganDari(id).length <= 1 && (sebagaiAnak.has(id) || !berorangTua(id)));
  return sederhana && sudah.size === bawahnya.length ? hasil : null;
}

const AWALAN_LIPAT = 'LIPAT:';
export const adalahLipatan = (id: IdOrang) => id.startsWith(AWALAN_LIPAT);
/** Kakek-nenek ke atas yang sudah wafat lebih dulu dilipat jadi satu kotak; garisnya turun ke semua anak mereka. */
export function lipatYangWafat(graf: GrafKeluarga, sudahWafat: (id: IdOrang) => boolean): { graf: GrafKeluarga; isi: Map<IdOrang, IdOrang[]> } {
  const { orang, idPewaris } = graf;
  const orangTua = (id: IdOrang) => [orang[id]?.idAyah, orang[id]?.idIbu].filter((satu): satu is IdOrang => !!satu && !!orang[satu]);
  const keAtas = (ids: IdOrang[]): IdOrang[] => (ids.length ? [...ids, ...keAtas(ids.flatMap(orangTua))] : []);
  const bawah = orangTua(idPewaris);
  const dilipat = new Set(keAtas(bawah.flatMap(orangTua)).filter(id => orang[id]!.penghubung || sudahWafat(id)));
  const anak = (id: IdOrang) => Object.values(orang).filter(o => o.idAyah === id || o.idIbu === id).map(o => o.id);
  const pasangan = (id: IdOrang) => [...graf.pernikahan.flatMap(n => (n.idSuami === id ? [n.idIstri] : n.idIstri === id ? [n.idSuami] : [])), ...anak(id).flatMap(orangTua)].filter(lain => lain !== id);
  for (let berubah = true; berubah;) {
    berubah = false;
    for (const id of dilipat) {
      // Satu kotak hanya untuk satu pasang orang tua, dan anaknya terlipat semua atau tampil semua: kalau sebagian, saudara yang
      // tampil mendapat kotak yang tak tersambung. Penghubung bersaudara banyak tetap tampil: tanpa kotak, anak-anaknya terputus.
      if (new Set(anak(id).map(satu => orangTua(satu).join())).size > 1 || new Set(anak(id).map(satu => dilipat.has(satu))).size > 1 || (orang[id]!.penghubung && anak(id).length > 1)
        || [...orangTua(id), ...pasangan(id)].some(lain => !dilipat.has(lain))) { dilipat.delete(id); berubah = true; }
    }
  }
  const isi = new Map<IdOrang, IdOrang[]>();
  const sisa = Object.fromEntries(Object.entries(orang).filter(([id]) => !dilipat.has(id)));
  const kotakMenurutOrtu = new Map<string, IdOrang>();
  for (const id of Object.keys(sisa)) {
    const terlipat = keAtas(orangTua(id)).filter(satu => dilipat.has(satu));
    if (!orangTua(id).some(satu => dilipat.has(satu))) continue;
    const { idAyah: _a, idIbu: _i, ...inti } = sisa[id]!;
    const dikenal = terlipat.filter(satu => !orang[satu]!.penghubung);
    if (!dikenal.length) { sisa[id] = inti; continue; }
    const kunci = orangTua(id).join();
    const kotak = kotakMenurutOrtu.get(kunci) ?? `${AWALAN_LIPAT}${id}`;
    kotakMenurutOrtu.set(kunci, kotak);
    isi.set(kotak, dikenal);
    sisa[kotak] = { id: kotak, jenisKelamin: 'L', statusHidup: 'wafat', agama: 'islam' };
    sisa[id] = { ...inti, idAyah: kotak };
  }
  return { isi, graf: { ...graf, orang: sisa, pernikahan: graf.pernikahan.filter(n => sisa[n.idSuami] && sisa[n.idIstri]) } };
}
