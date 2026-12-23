-- AMIN, tingkat C (docs/design/amin-pencarian-ukur.md): panggilan cadangan kata kunci (maks 1 per permintaan, hanya saat pencarian KB lemah)
-- dicatat di pemakaian_ai sebagai fitur 'amin_kata_kunci'. Baris ini tidak ditagih koin dan tidak dihitung batas permintaan harian
-- (hitungan itu hanya fitur 'amin'), seperti 'amin_contoh'.
alter table pemakaian_ai drop constraint pemakaian_ai_fitur_check;
alter table pemakaian_ai add constraint pemakaian_ai_fitur_check
  check (fitur in ('rapikan', 'drafKuis', 'saran', 'amin', 'amin_contoh', 'amin_kata_kunci'));
