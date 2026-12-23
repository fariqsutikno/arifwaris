-- AMIN, peningkatan pencarian KB tingkat A (docs/design/amin-pencarian-ukur.md): kolom `akar` = akar kata turunan + kata pecahan
-- ("1/4" → seperempat) dari isi potongan, dihitung `pnpm amin:kb --upsert` dengan fungsi yang sama dengan perluasan pertanyaan
-- (akarTeks di supabase/functions/amin/logika.ts), supaya "membunuh" dan "pembunuhan" bertemu. Masuk tsv berbobot C.
-- tsv adalah kolom generated: tak bisa diubah, jadi dibuang lalu dibuat ulang (indeks ikut). Isi akar diisi ulang oleh amin:kb --upsert.
alter table kb_potongan drop column tsv;
alter table kb_potongan add column akar text not null default '';
alter table kb_potongan add column tsv tsvector generated always as (
  setweight(to_tsvector('simple', judul), 'A') || setweight(to_tsvector('simple', isi), 'B') || setweight(to_tsvector('simple', akar), 'C')
) stored;
create index kb_potongan_tsv on kb_potongan using gin (tsv);
