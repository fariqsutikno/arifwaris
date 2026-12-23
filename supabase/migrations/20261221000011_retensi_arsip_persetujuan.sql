-- Keputusan pemilik 2026-12-23: arsip bukti persetujuan berhash disimpan 5 tahun sejak diarsipkan (saat akun dihapus), lalu dihapus.
-- Angka ini tertulis juga di halaman Privasi (diksi privasi.retensi_isi): ubah keduanya bersamaan.
create or replace function hapus_data_kedaluwarsa() returns void
language sql security definer set search_path = public as $$
  delete from kirim_push where dikirim_pada < now() - interval '90 days';
  delete from pemakaian_ai where pada < now() - interval '1 year';
  delete from pesan_amin where pada < now() - interval '12 months';
  delete from kasus_dibagikan where coalesce(dibuka_pada, diubah_pada) < now() - interval '1 year';
  delete from arsip_persetujuan where diarsipkan_pada < now() - interval '5 years';
$$;
