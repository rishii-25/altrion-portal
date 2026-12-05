import { CERT_SIZE, renderCertificate } from '@/lib/cert-image';

// The picture LinkedIn shows when someone posts their verify link: the same certificate, drawn at 1200×630.
export const size = CERT_SIZE;
export const contentType = 'image/png';
export const alt = 'Altrion certificate of completion';

export default async function Image({ params }: { params: { code: string } }) {
  return (await renderCertificate(params.code))!;
}
