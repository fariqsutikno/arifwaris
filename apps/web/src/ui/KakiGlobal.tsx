// Kaki ringan di bawah semua halaman: tautan hukum yang terlihat tamu sebelum masuk (UU PDP, GAY-005).
import { SISIPAN_KEBIJAKAN } from '../akun/persetujuan';
import { tautanPrivasi, tautanSyarat } from '../rute';
import { t } from '../terjemah';

export function KakiGlobal() {
  return (
    <footer className="kaki-global">
      <a href={tautanPrivasi()}>{t('akun.kebijakan_privasi')}</a>
      <a href={tautanSyarat()}>{t('syarat.judul', SISIPAN_KEBIJAKAN)}</a>
    </footer>
  );
}
