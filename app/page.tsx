import Link from 'next/link';
import { redirect } from 'next/navigation';
import LoginForm from '@/components/LoginForm';
import { Logo, Pinout } from '@/components/Logo';
import { getProfile, homeFor } from '@/lib/session';

export const dynamic = 'force-dynamic';

const ERRORS: Record<string, string> = {
  not_approved: 'That account is not on the Winter Cohort 01 list. Sign in with the Gmail you registered with, or email altrionhq@gmail.com with your name and registered email.',
  link: 'That sign-in link has expired or was already used. Request a new one.',
};

export default async function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  const profile = await getProfile();
  if (profile) redirect(homeFor(profile));

  return (
    <main className="login">
      <section className="login-art">
        <Logo />
        <div>
          <h1>Your track. Your project. Your tutor.</h1>
          <p>Sign in to follow your weekly milestones, submit your work and get help from the Altrion AI tutor whenever you are stuck.</p>
        </div>
        <Pinout />
        <p className="small" style={{ color: '#8F96B0', marginTop: 0 }}>© 2026 Altrion · altrionhq.vercel.app</p>
      </section>
      <section className="login-form">
        <LoginForm initialError={searchParams.error ? ERRORS[searchParams.error] : undefined} />
        <details className="login-why">
          <summary>Google shows a “supabase.co” address. Is that safe?</summary>
          <p>
            Yes. Altrion’s sign-in runs on <b>Supabase</b>, a trusted login and database service, so Google shows its address on the sign-in screen and may send you a “You shared some Google Account data” email afterwards. We only receive your <b>name, email and profile photo</b> (never your password), and you can remove access anytime at myaccount.google.com → Security → Your connections to third-party apps.
          </p>
        </details>
        <p className="small muted login-legal">
          By signing in you agree to our <Link href="/privacy">privacy policy and cohort rules</Link>. New here? Read the <Link href="/help">FAQ</Link> or download the <a href="/altrion-student-guide.pdf" target="_blank" rel="noreferrer">student guide (PDF)</a>.
        </p>
      </section>
    </main>
  );
}
