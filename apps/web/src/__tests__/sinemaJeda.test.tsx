// T172c: Jeda/Putar di Sinema (HSL-077) tidak boleh membuat film macet atau meneruskan ucapan yang tak boleh bersuara.
import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { simpanSuara } from '../tampilan';
import { LangkahDemiLangkah } from '../hasil/LangkahDemiLangkah';

vi.mock('../hasil/TampilanSinema', () => ({ TampilanSinema: () => null }));
vi.mock('@waris/explain', async importAsli => ({ ...(await importAsli<object>()), keTeksBiasa: (teks: string) => teks }));

const linimasa = { tabel: [], tahap: [{ id: 'x', judul: 'Tahap', langkah: [{ narasi: 'Satu.', papan: 'Satu.' }, { narasi: 'Dua.', papan: 'Dua.' }] }] } as never;

describe('Sinema: Jeda lalu Putar (T172c)', () => {
  let mesin: { speak: ReturnType<typeof vi.fn>; cancel: ReturnType<typeof vi.fn>; pause: ReturnType<typeof vi.fn>; resume: ReturnType<typeof vi.fn> };
  let ucapan: { onend?: () => void };

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.setItem('arif-waris:langkah-tampilan', 'sinema');
    simpanSuara('nyala');
    mesin = { speak: vi.fn(), cancel: vi.fn(), pause: vi.fn(), resume: vi.fn() };
    vi.stubGlobal('speechSynthesis', { ...mesin, getVoices: () => [{ lang: 'id-ID' }] });
    vi.stubGlobal('SpeechSynthesisUtterance', class { onend?: () => void; constructor() { ucapan = this; } });
    window.speechSynthesis.speak = mesin.speak; window.speechSynthesis.cancel = mesin.cancel;
    window.speechSynthesis.pause = mesin.pause; window.speechSynthesis.resume = mesin.resume;
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); localStorage.clear(); });

  const tampil = () => render(<LangkahDemiLangkah linimasa={linimasa} babak={[]} ringkasanAkhir={{} as never} dataPeran={{} as never} sembunyiNominal={false} pohon={null} saatTutup={() => undefined} />);
  const putar = (_?: unknown) => fireEvent.click(document.body.querySelector('.tombol-putar')!);

  it('Jeda di jeda antar-langkah (ucapan sudah tuntas): Putar tetap melanjutkan film', () => {
    const { container } = tampil();
    putar(container);
    act(() => { ucapan.onend!(); }); // ucapan langkah 1 tuntas, sekarang menunggu jeda antar-langkah
    putar(container); // Jeda
    mesin.speak.mockClear();
    putar(container); // Putar lagi
    expect(mesin.speak).toHaveBeenCalledTimes(1); // bicara lagi, bukan diam macet
    act(() => { ucapan.onend!(); vi.advanceTimersByTime(2000); });
    expect(mesin.speak).toHaveBeenCalledTimes(2); // langkah berikutnya dibacakan
  });

  it('Jeda lalu suara dimatikan: Putar tidak me-resume ucapan yang ditahan', () => {
    const { container } = tampil();
    putar(container);
    putar(container); // Jeda di tengah ucapan: ditahan
    expect(mesin.pause).toHaveBeenCalled();
    fireEvent.click(document.body.querySelector('[aria-label="Suara"]')!);
    mesin.resume.mockClear(); mesin.speak.mockClear();
    putar(container);
    expect(mesin.resume).not.toHaveBeenCalled();
    expect(mesin.speak).not.toHaveBeenCalled();
  });
});
