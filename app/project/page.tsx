import { redirect } from 'next/navigation';
import Shell from '@/components/Shell';
import SubmitForm from '@/components/SubmitForm';
import { requestHumanReview } from '@/app/actions/student';
import SplitView from '@/components/SplitView';
import { startFor } from '@/lib/schedule';
import DeadlineStrip from '@/components/DeadlineStrip';
import TutorChat from '@/components/TutorChat';
import { otherAiPrompt } from '@/lib/tutor';
import { FREE_MESSAGES, hasWorkingKey } from '@/lib/own-key';
import WeekFlow, { SubmitHelp } from '@/components/WeekFlow';
import SetupKit from '@/components/SetupKit';
import WiringKit from '@/components/WiringKit';
import { setupFor } from '@/content/setup';
import { hardwareFor } from '@/content/hardware';
import { stretchFor } from '@/content/stretch';
import { careerFor } from '@/content/careers';
import Link from 'next/link';
import { getProject, TRACKS } from '@/content/projects';
import { loadProgress, STATE_BADGE, STATE_LABEL } from '@/lib/progress';
import { aiWaiting } from '@/lib/review';
import AutoReview from '@/components/AutoReview';
import { firstName, requireProfile } from '@/lib/session';
import { createSupabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function ProjectPage() {
  const profile = await requireProfile(['student']);
  const project = getProject(profile.project_id);
  if (!project) redirect('/onboarding');

  const admin = createSupabaseAdmin();
  const [progress, chatRes] = await Promise.all([
    loadProgress(profile.id, project.id),
    admin.from('chat_messages').select('role, content').eq('user_id', profile.id).eq('project_id', project.id).order('id', { ascending: false }).limit(20),
  ]);
  const needsKey = FREE_MESSAGES() === 0 && !(await hasWorkingKey(profile.id));
  const history = ((chatRes.data ?? []) as { role: 'user' | 'assistant'; content: string }[]).reverse();
  const rowFor = (i: number) => progress.rows.find((r) => r.milestone_index === i);
  const idx = Math.min(progress.current, 3);
  const pendingAi = progress.rows.find(aiWaiting);
  const kit = hardwareFor(project.id);
  const setup = setupFor(project.id);
  const stretch = stretchFor(project.id);
  const career = careerFor(project.track);

  return (
    <Shell profile={profile} active="/project" split>
      <SplitView tutor={<TutorChat name={firstName(profile)} milestoneTitle={project.milestones[idx].title} initial={history} needsKey={needsKey} altPrompt={otherAiPrompt(project, Math.min(progress.current, 3))} />}>
        <div className="stack">
          <AutoReview waiting={Boolean(pendingAi)} submittedAt={pendingAi?.submitted_at ?? null} />
          <DeadlineStrip start={startFor(profile)} approved={progress.approved} />
          <section className="card">
            <p className="muted small">{TRACKS[project.track].name} track · {project.level}</p>
            <h1 style={{ fontSize: 'clamp(24px,3vw,32px)', margin: '4px 0 10px' }}>{project.title}</h1>
            {progress.rows.length === 0 && (
              <p className="small muted" style={{ marginBottom: 10 }}>
                Picked the wrong one? <Link href="/onboarding?change=1">Change project</Link> (possible until you submit Week 1).
              </p>
            )}
            <p>{project.summary}</p>
            <div className="kv" style={{ marginTop: 16 }}>
              <strong>Outcome</strong><span>{project.outcome}</span>
              <strong>Tools</strong><span>{project.tools.join(', ')}</span>
              <strong>Setup</strong><span>{project.setup}</span>
              <strong>Resources</strong>
              <span>
                {project.resources.map((r, i) => (
                  <span key={r.url}>
                    <a href={r.url} target="_blank" rel="noreferrer">{r.label}</a>
                    {i < project.resources.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </span>
            </div>
            {stretch.length > 0 && (
              <details className="stretch">
                <summary>Go further (optional): extras if you finish early</summary>
                <ul>
                  {stretch.map((x) => <li key={x}>{x}</li>)}
                </ul>
                <p className="small muted">Never needed for approval. If you do one, show it in your README with evidence; reviewers can credit it in your score.</p>
              </details>
            )}
            {career && (
              <p className="small" style={{ marginTop: 12 }}>
                Where this leads: <Link href={`/guide#career-${project.track}`}>{career.short}</Link>
              </p>
            )}
          </section>
          {kit && <WiringKit kit={kit} open={progress.current === 0} />}
          {!kit && setup && <SetupKit kit={setup} open={progress.current === 0} />}

          {project.milestones.map((m, i) => {
            const s = progress.states[i];
            const row = rowFor(i);
            const locked = s === 'locked';
            return (
              <section key={i} id={`week-${i + 1}`} className={`ms ${locked ? 'locked' : ''}`}>
                <div className="ms-head">
                  <div>
                    <p className="muted small">Week {i + 1}</p>
                    <h2 style={{ fontSize: 21, marginTop: 2 }}>{m.title}</h2>
                  </div>
                  <span className={`badge ${STATE_BADGE[s]}`}>{STATE_LABEL[s]}</span>
                </div>
                {locked ? (
                  <>
                    <p className="muted" style={{ marginTop: 10 }}>Opens after your mentor approves Week {i}. You can get ready now:</p>
                    <WeekFlow projectId={project.id} week={i} m={m} locked />
                  </>
                ) : (
                  <>
                    <p style={{ marginTop: 10 }}>{m.goal}</p>
                    <WeekFlow projectId={project.id} week={i} m={m} />
                    {row && (
                      <div className="small" style={{ marginTop: 12 }}>
                        <p>
                          <strong>Your submission:</strong>{' '}
                          <a href={row.evidence_url} target="_blank" rel="noreferrer">{row.evidence_url}</a>
                        </p>
                        {row.mentor_comment && (
                          <div className={`alert ${s === 'changes_requested' ? 'bad' : 'ok'} review-note`} style={{ marginTop: 8 }}>
                            <strong>{row.reviewed_by_ai ? 'AI reviewer' : 'Mentor'}:</strong>
                            <div style={{ whiteSpace: 'pre-wrap', marginTop: 4 }}>{row.mentor_comment}</div>
                          </div>
                        )}
                        {s === 'changes_requested' && row.reviewed_by_ai && (
                          <form action={requestHumanReview} style={{ marginTop: 8 }}>
                            <input type="hidden" name="milestone_index" value={i} />
                            <button className="btn btn-line btn-sm" type="submit">I think this is wrong: ask a mentor to review</button>
                          </form>
                        )}
                        {s === 'submitted' && <p className="muted" style={{ marginTop: 8 }}>Waiting for review. You’ll get an email.</p>}
                      </div>
                    )}
                    {(s === 'current' || s === 'changes_requested') && (
                      <>
                        <SubmitHelp week={i} projectId={project.id} track={project.track} />
                        <SubmitForm index={i} resubmit={s === 'changes_requested'} />
                      </>
                    )}
                  </>
                )}
              </section>
            );
          })}
        </div>
      </SplitView>
    </Shell>
  );
}
