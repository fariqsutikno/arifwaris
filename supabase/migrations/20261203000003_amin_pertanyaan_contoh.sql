-- AMIN, peningkatan pencarian KB tingkat B (docs/design/amin-pencarian-ukur.md): kolom `pertanyaan_contoh` = 5-10 pertanyaan gaya awam
-- per potongan (satu per baris), dari scripts/amin-kb/pertanyaan-contoh.json lewat `pnpm amin:kb --upsert`. Hanya dipakai untuk peringkat
-- (tidak pernah dikirim ke AI atau pengguna), jadi bukan sumber hukum. Masuk tsv berbobot D; cari_kb memberi D bobot 2 (antara isi dan judul).
-- tsv kolom generated: dibuang dan dibuat ulang bersama indeksnya; kolom akar tetap.
alter table kb_potongan drop column tsv;
alter table kb_potongan add column pertanyaan_contoh text not null default '';
alter table kb_potongan add column tsv tsvector generated always as (
  setweight(to_tsvector('simple', judul), 'A') || setweight(to_tsvector('simple', isi), 'B') || setweight(to_tsvector('simple', akar), 'C')
  || setweight(to_tsvector('simple', pertanyaan_contoh), 'D')
) stored;
create index kb_potongan_tsv on kb_potongan using gin (tsv);
