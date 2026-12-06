import NextProjectForm from './NextProjectForm';

export type PayProps = {
  price: number;
  upi: string;
  tracks: { id: string; name: string }[];
  current: string;
  rejected?: { utr: string | null; note: string | null } | null;
};

/** QR + "pay with a UPI app" + the UTR form. Used inline under the button and on /next-project. */
export default function NextProjectPay({ price, upi, tracks, current, rejected }: PayProps) {
  return (
    <div className="np-grid">
      <section className="card np-pay">
        <p className="np-price">₹{price}</p>
        <p className="muted small">one-time, for your next project</p>
        <img src="/next-project-qr.jpg" alt={`UPI QR code to pay ₹${price}`} width={260} height={260} className="np-qr" />
        <p className="small muted">Scan with PhonePe, Google Pay, Paytm or any UPI app.</p>
        <div className="np-phone">
          <p className="small"><b>On your phone?</b></p>
          <a className="btn btn-line btn-sm" href={upi}>Pay ₹{price} with a UPI app</a>
          <a className="small" href="/next-project-qr.jpg" download="altrion-upi-qr.jpg">or save the QR and scan it from your gallery</a>
        </div>
      </section>
      <section className="card">
        <ol className="np-steps">
          <li>Scan the QR and pay <b>₹{price}</b>.</li>
          <li>Open the payment in your UPI app and copy the <b>UTR / reference number</b>.</li>
          <li>Fill in the details below and submit. We’ll unlock your next project and email you.</li>
        </ol>
        {rejected && (
          <p className="alert info" style={{ marginBottom: 12 }}>
            We couldn’t confirm your last payment (UTR {rejected.utr}){rejected.note ? `: ${rejected.note}` : '.'} Please check the number and send it again.
          </p>
        )}
        <NextProjectForm tracks={tracks} current={current} />
        <p className="small muted" style={{ marginTop: 12 }}>Paid but something went wrong? Email altrionhq@gmail.com with a screenshot of the payment.</p>
      </section>
    </div>
  );
}
