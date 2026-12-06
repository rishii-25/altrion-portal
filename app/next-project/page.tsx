import Link from 'next/link';
import { redirect } from 'next/navigation';
import NextProjectPay from '@/components/NextProjectPay';
import Shell from '@/components/Shell';
import { nextProjectState, payProps } from '@/lib/next-project';
import { requireProfile } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Your next project · Altrion' };

export default async function NextProjectPage() {
  const profile = await requireProfile(['student']);
  if (!profile.project_id) redirect('/onboarding');
  const st = await nextProjectState(profile);

  return (
    <Shell profile={profile} active="/certificate">
      <div className="stack" style={{ maxWidth: 920 }}>
        <div>
          <h1 style={{ fontSize: 'clamp(26px,3.4vw,36px)' }}>Build your next project</h1>
          <p className="muted" style={{ marginTop: 6, maxWidth: '62ch' }}>
            Same as your first one: 4 weekly milestones, the AI tutor and reviews, and a new certificate at the end. Pick any track, including a different one. Your 4 weeks start the day you choose the project.
          </p>
        </div>

        {!st.eligible ? (
          <section className="card">
            <h2 style={{ fontSize: 20 }}>Finish your current project first</h2>
            <p className="muted" style={{ marginTop: 6 }}>
              {st.complete ? 'All 4 weeks are approved: claim your certificate, then come back here.' : 'Get all 4 weeks approved and claim your certificate, then you can unlock your next project.'}
            </p>
            <p style={{ marginTop: 12 }}>
              <Link className="btn btn-primary" href={st.complete ? '/certificate' : '/project'}>{st.complete ? 'Claim my certificate' : 'Continue my project'}</Link>
            </p>
          </section>
        ) : st.pending ? (
          <section className="card">
            <span className="badge blue">Waiting for approval</span>
            <h2 style={{ fontSize: 20, marginTop: 10 }}>We’ve got your payment details</h2>
            <p className="muted" style={{ marginTop: 6 }}>
              UTR <b>{st.pending.utr}</b> · sent {new Date(st.pending.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })}. We’ll check it and unlock your next project, usually within 24 hours. You’ll get an email when it’s ready.
            </p>
          </section>
        ) : (
          <NextProjectPay {...payProps(profile, st.rejected)} />
        )}
      </div>
    </Shell>
  );
}
