import Link from 'next/link';
import { redirect } from 'next/navigation';
import { chooseProject } from '@/app/actions/student';
import Shell from '@/components/Shell';
import { getProject, projectsForTrack, TRACKS, type TrackId } from '@/content/projects';
import { canSwitchProject } from '@/lib/progress';
import { stretchFor } from '@/content/stretch';
import { firstName, requireProfile } from '@/lib/session';
import { completedProjectIds } from '@/lib/next-project';

export const dynamic = 'force-dynamic';

const LEVEL_BADGE = (l: string) => (l === 'Beginner' ? 'ok' : l === 'Advanced' ? 'warn' : 'blue');

export default async function Onboarding({ searchParams }: { searchParams: { pick?: string; change?: string } }) {
  const profile = await requireProfile(['student']);
  const changing = Boolean(profile.project_id);
  // Switching is allowed until the student submits anything.
  if (changing && !(searchParams.change === '1' && (await canSwitchProject(profile.id, profile.project_id)))) redirect('/dashboard');
  const q = changing ? 'change=1&' : '';

  if (!profile.track) {
    return (
      <Shell profile={profile} active="/dashboard">
        <div className="card" style={{ maxWidth: 640 }}>
          <h1 style={{ fontSize: 28 }}>Welcome, {firstName(profile)}</h1>
          <p className="muted" style={{ marginTop: 10 }}>
            Your track has not been assigned yet. We will set it up after your week-0 call. Questions? Write to altrionhq@gmail.com.
          </p>
        </div>
      </Shell>
    );
  }

  const track = TRACKS[profile.track as TrackId];
  const projects = projectsForTrack(profile.track);
  // A next project: projects they already finished are shown as done and can't be picked again.
  const done = new Set(await completedProjectIds(profile.id));
  const nextRound = (profile.round ?? 1) > 1;
  const picked = searchParams.pick && !done.has(searchParams.pick) ? getProject(searchParams.pick) : null;

  // Step 2: confirm the choice.
  if (picked && picked.track === profile.track) {
    return (
      <Shell profile={profile} active="/dashboard">
        <div className="stack" style={{ maxWidth: 820 }}>
          <Link href={`/onboarding?${q}`} className="small">← Back to all projects</Link>
          <section className="card confirm-card">
            <span className={`badge ${LEVEL_BADGE(picked.level)}`}>{picked.level}</span>
            <h1 style={{ fontSize: 'clamp(24px,3vw,32px)', marginTop: 8 }}>{picked.title}</h1>
            <p className="muted" style={{ marginTop: 6 }}>{picked.summary}</p>
            <div className="kv" style={{ marginTop: 16 }}>
              <strong>You’ll finish with</strong><span>{picked.outcome}</span>
              <strong>Tools</strong><span>{picked.tools.join(', ')}</span>
              <strong>You need</strong><span>{picked.setup}</span>
            </div>
            {stretchFor(picked.id).length > 0 && (
              <>
                <h2 style={{ fontSize: 18, marginTop: 20 }}>Want more challenge?</h2>
                <p className="small muted" style={{ marginTop: 4 }}>Optional extras you can add once the weekly tasks are done:</p>
                <ul className="confirm-stretch">
                  {stretchFor(picked.id).map((x) => <li key={x}>{x}</li>)}
                </ul>
              </>
            )}
            <h2 style={{ fontSize: 18, marginTop: 20 }}>Your four weeks</h2>
            <ol className="confirm-weeks">
              {picked.milestones.map((m, i) => (
                <li key={i}><b>Week {i + 1}: {m.title}</b><span className="muted">{m.goal}</span></li>
              ))}
            </ol>
            <p className="alert info" style={{ marginTop: 16 }}>
              You can change your project until you submit Week 1. After that it stays fixed, so pick the one you can finish in four weeks.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
              <form action={chooseProject}>
                <input type="hidden" name="project_id" value={picked.id} />
                <button className="btn btn-primary" type="submit">{changing ? 'Switch to this project' : 'Yes, start this project'}</button>
              </form>
              <Link className="btn btn-line" href={`/onboarding?${q}`}>See other projects</Link>
            </div>
          </section>
        </div>
      </Shell>
    );
  }

  return (
    <Shell profile={profile} active="/dashboard">
      <div className="page-head">
        <div>
          <p className="muted">{changing ? 'Change project' : nextRound ? `Project ${profile.round} · welcome back, ${firstName(profile)}` : `Welcome, ${firstName(profile)}`}</p>
          <h1>{nextRound && !changing ? `Choose your next ${track.name} project` : `Choose your ${track.name} project`}</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            {track.tagline} Pick the one that excites you most. You will build it over four weekly milestones
            {nextRound ? ', starting the day you pick it.' : '.'}
          </p>
          <p className="small" style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: '6px 14px' }}>
            <span><span className="badge ok">Beginner</span> new to this track</span>
            <span><span className="badge blue">Intermediate</span> you know the basics</span>
            <span><span className="badge warn">Advanced</span> you have built projects before</span>
          </p>
        </div>
        {changing && <Link className="btn btn-line" href="/dashboard">Keep my current project</Link>}
      </div>
      <div className="projects">
        {projects.map((p) => done.has(p.id) ? (
          <div key={p.id} className="pick" style={{ opacity: 0.55, cursor: 'default' }}>
            <span className="badge ok">Completed ✓</span>
            <h3>{p.title}</h3>
            <span className="muted">{p.summary}</span>
            <span className="small muted">You’ve already built this one. Pick a different project.</span>
          </div>
        ) : (
          <Link key={p.id} href={`/onboarding?${q}pick=${p.id}`} className="pick" aria-current={p.id === profile.project_id ? 'true' : undefined}>
            <span className={`badge ${LEVEL_BADGE(p.level)}`}>{p.level}{p.id === profile.project_id ? ' · current' : ''}</span>
            <h3>{p.title}</h3>
            <span className="muted">{p.summary}</span>
            <span className="small"><strong>You will finish with:</strong> {p.outcome}</span>
            <span className="small muted"><strong>Tools:</strong> {p.tools.join(', ')}</span>
            <span className="small muted"><strong>You need:</strong> {p.setup}</span>
            <span className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start', marginTop: 4 }}>See details</span>
          </Link>
        ))}
      </div>
      <p className="small muted" style={{ marginTop: 16 }}>You can change your project until you submit Week 1.</p>
    </Shell>
  );
}
