-- AMIN, peningkatan pencarian KB tingkat A (docs/design/amin-pencarian-ukur.md): peringkat cari_kb diganti BM25.
-- Sebelumnya peringkat = jumlah bobot IDF kata yang cocok, sehingga potongan PANJANG (glosarium, kasus uji) yang kebetulan memuat
-- banyak kata biasa mengalahkan potongan pendek yang memuat kata kunci sebenarnya ("ayah dapat berapa" → bab 11 bukan bab 04.5).
-- BM25: tiap kata kunci bernilai IDF x saturasi frekuensi (k1 = 1,2) x normalisasi panjang potongan (b = 0,75). Kata di judul
-- dihitung 3x, di isi 1x, kata tambahan (akar, pertanyaan contoh) 0,5x; kata yang ada di judul juga mendapat bonus tetap 2 x IDF
-- (hasil sapuan 0-6 pada kumpulan ukur: 2 terbaik). Kata henti ditambah beberapa kata isi percakapan (punya, masih, sudah...); penyaring madzhab tidak berubah.
-- Hanya service role (grant tidak berubah). `peringkat` sekarang = skor BM25.
create or replace function cari_kb(q text, batas int default 5, p_madzhab text default 'SYF')
returns table (id text, bab text, judul text, isi text, refs text[], madzhab text, peringkat real)
language sql stable security invoker set search_path = public as $$
  with kata as (
    select distinct t from regexp_split_to_table(lower(left(coalesce(cari_kb.q, ''), 1000)), '[^[:alnum:]]+') as t where length(t) >= 2
  ), inti as (
    select t from kata where t <> all (array[
      'apa', 'yang', 'dan', 'di', 'ke', 'dari', 'untuk', 'dengan', 'ini', 'itu', 'ada', 'adalah', 'atau', 'pada', 'akan', 'saya', 'aku',
      'kamu', 'dalam', 'juga', 'tidak', 'bisa', 'dapat', 'kalau', 'jika', 'bila', 'bagaimana', 'berapa', 'kenapa', 'mengapa', 'siapa',
      'kapan', 'sih', 'dong', 'tolong', 'jelaskan', 'maksud', 'dimaksud', 'apakah', 'bagaimanakah', 'oleh', 'sebagai', 'agar', 'karena', 'punya', 'masih', 'sudah', 'belum', 'nggak', 'gak', 'saja', 'lebih', 'mana', 'jadi', 'dulu', 'lagi'])
  ), panjang as (
    select p.id, sum(cardinality(u.positions))::float8 as dl from kb_potongan p, unnest(p.tsv) as u group by p.id
  ), korpus as (
    select count(*)::float8 as n, avg(dl) as rata from panjang
  ), frekuensi as (
    -- tf berbobot per (potongan, kata kunci): posisi berbobot A (judul) = 3, D (pertanyaan contoh) = 2, B (isi) = 1, selebihnya (akar) 0,5.
    select p.id, u.lexeme as t,
           sum(case w when 'A' then 3.0 when 'B' then 1.0 when 'D' then 2.0 else 0.5 end) as tf, bool_or(w = 'A') as di_judul
    from kb_potongan p, unnest(p.tsv) as u, unnest(u.weights) as w
    where u.lexeme in (select t from inti)
    group by p.id, u.lexeme
  ), jumlah_potongan as (
    select t, count(*)::float8 as df from frekuensi group by t
  ), skor as (
    select f.id, sum(ln(1 + (korpus.n - j.df + 0.5) / (j.df + 0.5)) * ((f.tf * 2.2) / (f.tf + 1.2 * (0.25 + 0.75 * d.dl / korpus.rata)) + case when f.di_judul then 2.0 else 0 end)) as nilai
    from frekuensi f
    join jumlah_potongan j on j.t = f.t
    join panjang d on d.id = f.id
    cross join korpus
    group by f.id
  )
  select p.id, p.bab, p.judul, p.isi, p.refs, p.madzhab, s.nilai::real
  from skor s join kb_potongan p on p.id = s.id
  where p.madzhab in ('SYF', cari_kb.p_madzhab)
  order by s.nilai desc, p.id
  limit greatest(1, least(coalesce(batas, 5), 20))
$$;
