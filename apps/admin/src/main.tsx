// Titik masuk portal admin. Tanpa env Supabase → pesan galat (portal tak bisa jalan tanpa DB, beda dari web yang
// punya snapshot bawaan). Ada env → repo Supabase (sesi dipersist bawaan supabase-js) diteruskan ke <Portal/>.
import './admin.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { buatRepositoriSupabase } from '@waris/data';
import { NAMA_APLIKASI } from '@waris/web/terjemah';
import { Portal } from './Portal';

document.title = `${NAMA_APLIKASI} — Portal`;

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const kunci = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const akar = createRoot(document.getElementById('akar')!);
if (!url || !kunci) {
  akar.render(<StrictMode>
    <div className="grid min-h-svh place-items-center p-4">
      <p role="alert" className="max-w-sm rounded-lg border p-4 text-sm">
        Portal belum bisa dibuka karena sambungan ke basis data belum diatur di server ini. Beri tahu pengelola aplikasi.
      </p>
    </div>
  </StrictMode>);
} else {
  const repo = buatRepositoriSupabase(createClient(url, kunci));
  akar.render(<StrictMode><Portal repo={repo} /></StrictMode>);
}
