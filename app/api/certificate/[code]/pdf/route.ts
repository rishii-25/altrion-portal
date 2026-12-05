import { PDFDocument } from 'pdf-lib';
import { CERT_SIZE, renderCertificate } from '@/lib/cert-image';
import { getCertificateByCode } from '@/lib/certificates';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/** The certificate as a one-page landscape PDF, edge to edge (no margins, no browser header). Public, like the verify page. */
export async function GET(_req: Request, { params }: { params: { code: string } }) {
  const img = await renderCertificate(params.code, 2, true);
  if (!img) return new Response('Certificate not found.', { status: 404 });
  const png = new Uint8Array(await img.arrayBuffer());

  const pdf = await PDFDocument.create();
  const cert = await getCertificateByCode(decodeURIComponent(params.code).trim().toUpperCase()).catch(() => null);
  pdf.setTitle(`Altrion certificate${cert ? `: ${cert.full_name}` : ''}`);
  pdf.setAuthor('Altrion');
  // 1200×630 px drawn as 900×472.5 pt (12.5 × 6.6 in): the page is exactly the certificate.
  const w = (CERT_SIZE.width * 3) / 4;
  const h = (CERT_SIZE.height * 3) / 4;
  const page = pdf.addPage([w, h]);
  const image = await pdf.embedPng(png);
  page.drawImage(image, { x: 0, y: 0, width: w, height: h });
  const bytes = await pdf.save();

  const name = (cert?.full_name || 'certificate').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return new Response(Buffer.from(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="Altrion-Certificate-${name}.pdf"`,
      'Cache-Control': 'private, max-age=300',
    },
  });
}
