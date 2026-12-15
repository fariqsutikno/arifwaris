// Rekam video sinema: Region Capture (CropTarget) memotong tangkapan tab ke satu elemen (panggung + takarir), MediaRecorder
// menyimpan .webm. Hanya peramban berbasis Chromium yang punya CropTarget; yang lain tidak melihat menu rekam (`bisaMerekam`).
// Seluruh perekaman terjadi di perangkat; tidak ada yang diunggah.

const TIPE_VIDEO = 'video/webm';
// Panggung sinema hampir statis (teks dan bidang datar), jadi 1,5 Mbps cukup tajam; 4 Mbps menghasilkan ±120-190 MB per kasus (HSL-044).
const BITRATE_BPS = 1_500_000;

interface CropTargetStatik { fromElement: (elemen: Element) => Promise<unknown> }
type TrackCrop = MediaStreamTrack & { cropTo?: (target: unknown) => Promise<void> };

const cropTarget = (): CropTargetStatik | undefined => (window as unknown as { CropTarget?: CropTargetStatik }).CropTarget;

export const bisaMerekam = (): boolean =>
  typeof window !== 'undefined' && !!cropTarget() && !!navigator.mediaDevices?.getDisplayMedia && typeof MediaRecorder !== 'undefined';

/** Taksiran ukuran berkas (MB) untuk rekaman selama `durasiMs`. */
export const taksiranMb = (durasiMs: number): number => Math.max(1, Math.round((durasiMs / 1000) * BITRATE_BPS / 8 / 1_000_000));

export interface Rekaman { berhenti: () => Promise<Blob> }

/** Meminta izin menangkap tab ini (dialog peramban), memotong ke `elemen`, lalu mulai merekam. Menolak bila pengguna membatalkan.
 *  `saatDihentikanPeramban`: pengguna menekan "Berhenti berbagi" milik peramban (HSL-111). */
export async function mulaiRekam(elemen: HTMLElement, saatDihentikanPeramban?: () => void): Promise<Rekaman> {
  const aliran = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false, preferCurrentTab: true } as DisplayMediaStreamOptions);
  try {
    const [jalur] = aliran.getVideoTracks() as [TrackCrop];
    await jalur.cropTo!(await cropTarget()!.fromElement(elemen));
  } catch (galat) {
    aliran.getTracks().forEach(satu => satu.stop());
    throw galat;
  }
  aliran.getVideoTracks()[0]?.addEventListener('ended', () => saatDihentikanPeramban?.());
  const potongan: Blob[] = [];
  const perekam = new MediaRecorder(aliran, { mimeType: TIPE_VIDEO, videoBitsPerSecond: BITRATE_BPS });
  perekam.ondataavailable = event => { if (event.data.size > 0) potongan.push(event.data); };
  perekam.start();
  return {
    berhenti: () => new Promise<Blob>(selesai => {
      perekam.onstop = () => { aliran.getTracks().forEach(satu => satu.stop()); selesai(new Blob(potongan, { type: TIPE_VIDEO })); };
      if (perekam.state !== 'inactive') perekam.stop(); else perekam.onstop?.(new Event('stop'));
    }),
  };
}

const CABUT_ALAMAT_MS = 1000;

export function unduhVideo(video: Blob, nama: string): void {
  const alamat = URL.createObjectURL(video);
  const tautan = Object.assign(document.createElement('a'), { href: alamat, download: nama });
  tautan.click();
  setTimeout(() => URL.revokeObjectURL(alamat), CABUT_ALAMAT_MS); // HSL-127
}

/** "arif-waris-langkah-2026-12-16-0430.webm": tanggal dan jam membedakan unduhan berulang (HSL-058). */
export const namaBerkasRekaman = (sekarang: Date): string => {
  const iso = sekarang.toISOString();
  return `arif-waris-langkah-${iso.slice(0, 10)}-${iso.slice(11, 16).replace(':', '')}.webm`;
};
