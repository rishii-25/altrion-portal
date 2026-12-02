import { redirect } from 'next/navigation';
import { chooseProject } from '@/app/actions/student';
import Shell from '@/components/Shell';
import { projectsForTrack, TRACKS, type TrackId } from '@/content/projects';
import { firstName, requireProfile } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function Onboarding() {
  const profile = await requireProfile(['student']);
  if (profile.project_id) redirect('/dashboard');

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

  return (
    <Shell profile={profile} active="/dashboard">
      <div className="page-head">
        <div>
          <p className="muted">Welcome, {firstName(profile)}</p>
          <h1>Choose your {track.name} project</h1>
          <p className="muted" style={{ marginTop: 6 }}>{track.tagline} Pick the one that excites you most. You will build it over four weekly milestones.</p>
          <p className="small" style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: '6px 14px' }}>
            <span><span className="badge ok">Beginner</span> new to this track</span>
            <span><span className="badge blue">Intermediate</span> you know the basics</span>
            <span><span className="badge warn">Advanced</span> you have built projects before</span>
          </p>
        </div>
      </div>
      <div className="projects">
        {projects.map((p) => (
          <form key={p.id} action={chooseProject}>
            <input type="hidden" name="project_id" value={p.id} />
            <button className="pick" type="submit" style={{ width: '100%', height: '100%' }}>
              <span className={`badge ${p.level === 'Beginner' ? 'ok' : p.level === 'Advanced' ? 'warn' : 'blue'}`}>{p.level}</span>
              <h3>{p.title}</h3>
              <span className="muted">{p.summary}</span>
              <span className="small"><strong>You will finish with:</strong> {p.outcome}</span>
              <span className="small muted"><strong>Tools:</strong> {p.tools.join(', ')}</span>
              <span className="small muted"><strong>You need:</strong> {p.setup}</span>
              <span className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start', marginTop: 4 }}>Start this project</span>
            </button>
          </form>
        ))}
      </div>
      <p className="small muted" style={{ marginTop: 16 }}>Once you start, changing projects needs your mentor's approval.</p>
    </Shell>
  );
}
