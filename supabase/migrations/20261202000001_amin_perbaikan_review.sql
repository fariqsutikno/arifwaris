-- AMIN, perbaikan review F3: (1) cari_kb kata kunci OR + IDF, (2) penanda permintaan gratis-ber-AI di pemakaian_ai.

-- (2) `gratis` = permintaan yang memanggil AI tetapi berakhir 0 koin (di luar cakupan, GAGAL_AI). Fungsi `amin` membatasinya per hari
-- (BATAS_GRATIS_BER_AI_HARIAN) supaya loop yang tak pernah membayar tidak bisa memakai AI tanpa batas.
alter table pemakaian_ai add column gratis boolean not null default false;
create index on pemakaian_ai (user_id, pada) where gratis;

-- (1) cari_kb memakai kata kunci OR dan membuang kata tanya/penghubung umum. Sebelumnya websearch_to_tsquery meng-AND semua
-- kata, sehingga pertanyaan alami ("Berapa bagian istri kalau ada anak?") tidak menemukan apa-apa dan AMIN menjawab tanpa sumber.
-- Peringkat: jumlah bobot IDF kata kunci yang cocok (kata di judul x3), lalu ts_rank. Bila SEMUA kata adalah kata henti, hasilnya
-- kosong (bukan potongan sembarang). Hanya service role (grant tidak berubah).
create or replace function cari_kb(q text, batas int default 5, p_madzhab text default 'SYF')
returns table (id text, bab text, judul text, isi text, refs text[], madzhab text, peringkat real)
language sql stable security invoker set search_path = public as $$
  with kata as (
    select distinct t from regexp_split_to_table(lower(left(coalesce(cari_kb.q, ''), 1000)), '[^[:alnum:]]+') as t where length(t) >= 2
  ), inti as (
    select t from kata where t <> all (array[
      'apa', 'yang', 'dan', 'di', 'ke', 'dari', 'untuk', 'dengan', 'ini', 'itu', 'ada', 'adalah', 'atau', 'pada', 'akan', 'saya', 'aku',
      'kamu', 'dalam', 'juga', 'tidak', 'bisa', 'dapat', 'kalau', 'jika', 'bila', 'bagaimana', 'berapa', 'kenapa', 'mengapa', 'siapa',
      'kapan', 'sih', 'dong', 'tolong', 'jelaskan', 'maksud', 'dimaksud', 'apakah', 'bagaimanakah', 'oleh', 'sebagai', 'agar', 'karena'])
  ), bobot as (
    -- IDF sederhana: kata yang ada di hampir semua potongan (anak, bagian) bernilai kecil; kata langka (ashabah) bernilai besar.
    select i.t, ln((select count(*) from kb_potongan)::float8 / greatest(1, (select count(*) from kb_potongan k where k.tsv @@ to_tsquery('simple', i.t)))) + 0.1 as w from inti i
  ), kueri as (
    select to_tsquery('simple', string_agg(t, ' | ')) as q from inti
  )
  select p.id, p.bab, p.judul, p.isi, p.refs, p.madzhab, ts_rank(p.tsv, kueri.q, 1)
  from kb_potongan p, kueri
  where kueri.q is not null and p.tsv @@ kueri.q and p.madzhab in ('SYF', cari_kb.p_madzhab)
  -- Urut: jumlah bobot kata kunci yang cocok (kata di judul dihitung tiga kali; akhiran "(bagian n)" hasil pemecahan tabel tidak dihitung), lalu ts_rank dengan normalisasi panjang.
  -- OR dengan ts_rank saja memenangkan potongan panjang (glosarium, kasus uji) yang kebetulan sering memuat kata umum.
  order by (select coalesce(sum(b.w * case when to_tsvector('simple', regexp_replace(p.judul, '\(bagian \d+\)', '')) @@ to_tsquery('simple', b.t) then 3 else 1 end), 0)
            from bobot b where p.tsv @@ to_tsquery('simple', b.t)) desc, 7 desc, p.id
  limit greatest(1, least(coalesce(batas, 5), 20))
$$;
