import Link from 'next/link';
import { redirect } from 'next/navigation';
import { dismissNudge } from '@/app/actions/student';
import Ring from '@/components/Ring';
import Shell from '@/components/Shell';
import SplitView from '@/components/SplitView';
import DeadlineCard from '@/components/DeadlineCard';
import GettingStarted from '@/components/GettingStarted';
import SupportCard from '@/components/SupportCard';
import TutorChat from '@/components/TutorChat';
import { otherAiPrompt } from '@/lib/tutor';
import { FREE_MESSAGES, hasWorkingKey } from '@/lib/own-key';
import WeekFlow from '@/components/WeekFlow';
import { cohortWeek, daysUntilDue, dueDate, fmtDate, startFor } from '@/lib/schedule';
import { getProject, TRACKS } from '@/content/projects';
import { loadProgress, STATE_BADGE, STATE_LABEL } from '@/lib/progress';
import { aiWaiting } from '@/lib/review';
import AutoReview from '@/components/AutoReview';
import { firstName, requireProfile, touchActivity } from '@/lib/session';
import { createSupabaseAdmin } from '@/lib/supabase/server';
import { getCertificateForUser } from '@/lib/certificates';
import { nextProjectState, payProps } from '@/lib/next-project';
import NextProjectCta from '@/components/NextProjectCta';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const profile = await requireProfile(['student']);
  const project = getProject(profile.project_id);
  if (!project) redirect('/onboarding');

  const admin = createSupabaseAdmin();
  const [progress, nudgesRes, chatRes] = await Promise.all([
    loadProgress(profile.id, project.id),
    admin.from('nudges').select('id, message, created_at').eq('user_id', profile.id).eq('dismissed', false).order('created_at', { ascending: false }).limit(3),
    admin.from('chat_messages').select('role, content').eq('user_id', profile.id).eq('project_id', project.id).order('id', { ascending: false }).limit(20),
  ]);
  await touchActivity(profile.id);

  const name = firstName(profile);
  const idx = Math.min(progress.current, 3);
  const m = project.milestones[idx];
  const nudges = nudgesRes.data ?? [];
  const keyOk = await hasWorkingKey(profile.id);
  const needsKey = FREE_MESSAGES() === 0 && !keyOk;
  const history = ((chatRes.data ?? []) as { role: 'user' | 'assistant'; content: string }[]).reverse();
  const allSubmitted = progress.current >= 4;
  const claimed = progress.complete ? Boolean(await getCertificateForUser(profile.id, project.id)) : false;
  const next = claimed ? await nextProjectState(profile) : null;
  const start = startFor(profile);
  const pendingAi = progress.rows.find(aiWaiting);

  return (
    <Shell profile={profile} active="/dashboard" split>
      <SplitView tutor={<TutorChat name={name} milestoneTitle={m.title} initial={history} needsKey={needsKey} altPrompt={otherAiPrompt(project, Math.min(progress.current, 3))} />}>
        <div className="stack">
          <AutoReview waiting={Boolean(pendingAi)} submittedAt={pendingAi?.submitted_at ?? null} />
          <section className="card hero-card">
            <Ring done={progress.approved} />
            <div style={{ flex: '1 1 260px' }}>
              <p className="muted">Welcome back, {name}</p>
              <h1 style={{ fontSize: 'clamp(24px,3vw,32px)', margin: '4px 0 8px' }}>{project.title}</h1>
              <p className="muted">{TRACKS[project.track].name} track · {project.level}</p>
            </div>
            {progress.complete && (
              <Link className="btn btn-primary" href="/certificate">{claimed ? 'View your certificate' : 'Get your certificate'}</Link>
            )}
          </section>
          {next?.tableReady && <NextProjectCta pending={next.pending} {...payProps(profile, next.rejected)} />}

          <GettingStarted keyConnected={keyOk} week1Submitted={progress.rows.length > 0} />
          <DeadlineCard approved={progress.approved} complete={progress.complete} start={start} />
          <SupportCard />

          {nudges.length > 0 && (
            <section className="stack" aria-label="Messages from your tutor">
              {nudges.map((n) => (
                <div key={n.id} className="alert info" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <span>{n.message}</span>
                  <form action={dismissNudge}>
                    <input type="hidden" name="id" value={n.id} />
                    <button className="btn btn-line btn-sm" type="submit">Dismiss</button>
                  </form>
                </div>
              ))}
            </section>
          )}

          <section className="card">
            <h2 style={{ fontSize: 20, marginBottom: 16 }}>Your milestones</h2>
            <ol className="steps">
              {project.milestones.map((ms, i) => {
                const s = progress.states[i];
                const cls = s === 'approved' ? 'done' : s === 'submitted' ? 'sub' : s === 'current' ? 'now' : s === 'changes_requested' ? 'fix' : '';
                return (
                  <li key={i} className={cls}>
                    <span className="wk">Week {i + 1}</span>
                    <p style={{ fontWeight: 600, margin: '2px 0 6px' }}>{ms.title}</p>
                    <span className={`badge ${STATE_BADGE[s]}`}>{STATE_LABEL[s]}</span>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="card">
            {allSubmitted ? (
              <>
                <h2 style={{ fontSize: 20 }}>All four milestones approved</h2>
                <p className="muted" style={{ marginTop: 8 }}>
                  {progress.complete
                    ? 'Every milestone is approved. Your certificate is unlocked: claim it now.'
                    : 'Your mentor is reviewing your work. Meanwhile, polish your README and demo video.'}
                </p>
              </>
            ) : (
              <>
                <div className="ms-head">
                  <div>
                    <p className="muted small">This week · Week {idx + 1}</p>
                    <h2 style={{ fontSize: 22, marginTop: 2 }}>{m.title}</h2>
                    {cohortWeek(Date.now(), start) >= 0 && (
                      <p className={`small ${daysUntilDue(idx, Date.now(), start) < 0 ? 'due-late' : daysUntilDue(idx, Date.now(), start) <= 2 ? 'due-soon' : 'muted'}`} style={{ marginTop: 4 }}>
                        {daysUntilDue(idx, Date.now(), start) < 0
                          ? `Was due ${fmtDate(dueDate(idx, start))}: catch up when you can`
                          : daysUntilDue(idx, Date.now(), start) === 0
                            ? `Due today (${fmtDate(dueDate(idx, start))})`
                            : `Due ${fmtDate(dueDate(idx, start))} · ${daysUntilDue(idx, Date.now(), start)} day${daysUntilDue(idx, Date.now(), start) === 1 ? '' : 's'} left`}
                      </p>
                    )}
                  </div>
                  <span className={`badge ${STATE_BADGE[progress.states[idx]]}`}>{STATE_LABEL[progress.states[idx]]}</span>
                </div>
                <p style={{ marginTop: 10 }}>{m.goal}</p>
                <WeekFlow projectId={project.id} week={idx} m={m} />
                <div style={{ marginTop: 16 }}>
                  <Link className="btn btn-primary" href={`/project#submit-week-${idx + 1}`}>Done? Go to step 5: submit</Link>
                </div>
              </>
            )}
          </section>
        </div>
      </SplitView>
    </Shell>
  );
}
