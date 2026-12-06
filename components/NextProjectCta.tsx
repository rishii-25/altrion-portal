'use client';
import { useRef, useState } from 'react';
import NextProjectPay, { type PayProps } from './NextProjectPay';

/** "Build your next project" card: the button opens the payment section right below it. */
export default function NextProjectCta({ pending, className = '', ...pay }: PayProps & { pending?: { utr: string | null } | null; className?: string }) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  if (pending) {
    return (
      <section className={`card next-cta ${className}`}>
        <div style={{ flex: '1 1 280px' }}>
          <b>Your next project is on its way</b>
          <p className="muted small" style={{ marginTop: 4 }}>We’ve got your payment details (UTR {pending.utr}) and will unlock it soon, usually within 24 hours. You’ll get an email.</p>
        </div>
        <span className="badge blue">Waiting for approval</span>
      </section>
    );
  }

  return (
    <div className={`stack ${className}`} style={{ gap: 14 }}>
      <section className="card next-cta">
        <div style={{ flex: '1 1 280px' }}>
          <b>Want to build your next project?</b>
          <p className="muted small" style={{ marginTop: 4 }}>Another 4-week project in any track, with the tutor, reviews and a new certificate. ₹{pay.price} one-time.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          aria-expanded={open}
          aria-controls="next-pay"
          onClick={() => {
            setOpen((o) => !o);
            if (!open) setTimeout(() => panel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
          }}
        >
          {open ? 'Hide' : 'Build your next project →'}
        </button>
      </section>
      <div id="next-pay" ref={panel} hidden={!open} style={{ scrollMarginTop: 90 }}>
        <NextProjectPay {...pay} />
      </div>
    </div>
  );
}
