import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Kasus } from '../kasus';
import { KanvasKeluarga } from '../layar/keluarga/KanvasKeluarga';
import { isian, type Awal } from './fixtures/isian';

const ALASAN = 'Saudara bisa mengurangi bagian ibu, walau tidak mewarisi.';
const diSaudara = (awal: Awal): Kasus => {
  const kasus = isian(awal);
  return { ...kasus, kelompokDijawab: { PEWARIS: ['pasangan', 'anak', 'orangTua', 'kakekNenek'] } };
};
const layar = (kasus: Kasus) => render(<KanvasKeluarga kasus={kasus} ubah={() => undefined} tandaiKurang={false} saatSelesai={() => undefined} />);

describe('alasan pertanyaan saudara di layar [R06-6]', () => {
  it('tampil bila saudara hanya mengurangi', () => {
    layar(diSaudara({}));
    expect(screen.getByRole('heading', { level: 2 }).textContent).toContain('kakak');
    expect(screen.getByText(ALASAN)).toBeTruthy();
  });

  it('tidak tampil bila saudara bisa menerima', () => {
    layar(diSaudara({ ayah: 'wafat' }));
    expect(screen.queryByText(ALASAN)).toBeNull();
  });
});
