import { redirect } from 'next/navigation';
import LoginForm from '@/components/LoginForm';
import { Logo, Pinout } from '@/components/Logo';
import { getProfile, homeFor } from '@/lib/session';

export const dynamic = 'force-dynamic';

const ERRORS: Record<string, string> = {
  not_approved: 'That account is not approved yet. If you applied, you will hear from altrionhq@gmail.com.',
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
      </section>
    </main>
  );
}
