import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from './Logo';

/** Header and footer for pages anyone can open (FAQ, privacy, reviews). */
export default function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="verify">
      <header className="verify-top pub-top">
        <Link href="/" aria-label="Altrion portal"><Logo /></Link>
        <nav className="pub-nav" aria-label="Pages">
          <Link href="/help">FAQ</Link>
          <Link href="/reviews">Reviews</Link>
          <Link href="/privacy">Privacy &amp; terms</Link>
          <Link className="btn btn-primary btn-sm" href="/">Open portal</Link>
        </nav>
      </header>
      <main className="verify-main pub-main">{children}</main>
      <footer className="pub-foot">
        © 2026 Altrion · <a href="mailto:altrionhq@gmail.com">altrionhq@gmail.com</a> · <Link href="/privacy">Privacy &amp; terms</Link>
      </footer>
    </div>
  );
}
