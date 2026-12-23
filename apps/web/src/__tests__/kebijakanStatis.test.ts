import { describe, expect, it } from 'vitest';
import snapshot from '../snapshot.json';
import { halamanKebijakanStatis } from '../kebijakanStatis';

describe('halaman privasi statis (SEC-036)', () => {
  it('memuat 12 bagian dari diksi, sisipan terisi, HTML di-escape, tautan https jadi <a>', () => {
    const html = halamanKebijakanStatis(snapshot.diksi, { platform: 'LabWaris', pengelola: 'P<x>', email: 'e@x', penyedia_data: 'S', lokasi_data: 'L', penyedia_web: 'V', versi: 9, tanggal: 't' }, './');
    expect(html.match(/<section/g)).toHaveLength(12);
    expect(html).not.toMatch(/\{(pengelola|email|penyedia_data|versi)\}/);
    expect(html).not.toContain('P<x>');
    expect(html).toMatch(/<a href="https:\/\//);
  });
});
