import { redirect } from 'next/navigation';
import Shell from '@/components/Shell';
import SubmitForm from '@/components/SubmitForm';
import SplitView from '@/components/SplitView';
import TutorChat from '@/components/TutorChat';
import WeekLearning from '@/components/WeekLearning';
import Link from 'next/link';
import { learningFor } from '@/content/learning';
import { getProject, TRACKS } from '@/content/projects';
import { loadProgress, STATE_BADGE, STATE_LABEL } from '@/lib/progress';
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
  const history = ((chatRes.data ?? []) as { role: 'user' | 'assistant'; content: string }[]).reverse();
  const rowFor = (i: number) => progress.rows.find((r) => r.milestone_index === i);
  const idx = Math.min(progress.current, 3);

  return (
    <Shell profile={profile} active="/project" split>
      <SplitView tutor={<TutorChat name={firstName(profile)} milestoneTitle={project.milestones[idx].title} initial={history} />}>
        <div className="stack">
          <section className="card">
            <p className="muted small">{TRACKS[project.track].name} track · {project.level}</p>
            <h1 style={{ fontSize: 'clamp(24px,3vw,32px)', margin: '4px 0 10px' }}>{project.title}</h1>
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
          </section>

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
                    {learningFor(project.id, i) && <WeekLearning heading="Get ready for this week" {...learningFor(project.id, i)!} />}
                  </>
                ) : (
                  <>
                    <p style={{ marginTop: 10 }}>{m.goal}</p>
                    {learningFor(project.id, i) && <WeekLearning {...learningFor(project.id, i)!} />}
                    <h3 className="learn-h" style={{ marginTop: 18 }}>Your tasks this week</h3>
                    <ul className="tasks">{m.tasks.map((t) => <li key={t}>{t}</li>)}</ul>
                    <p className="small muted" style={{ marginTop: 12 }}><strong>Deliverable:</strong> {m.deliverable}</p>
                    {row && (
                      <div className="small" style={{ marginTop: 12 }}>
                        <p>
                          <strong>Your submission:</strong>{' '}
                          <a href={row.evidence_url} target="_blank" rel="noreferrer">{row.evidence_url}</a>
                        </p>
                        {row.mentor_comment && (
                          <p className={`alert ${s === 'changes_requested' ? 'bad' : 'ok'}`} style={{ marginTop: 8 }}>
                            <strong>Mentor:</strong> {row.mentor_comment}
                          </p>
                        )}
                      </div>
                    )}
                    {(s === 'current' || s === 'changes_requested') && (
                      <>
                        <p className="alert info small" style={{ marginTop: 16 }}>
                          First time submitting? Follow the <Link href="/guide#github">GitHub guide</Link>: create a repo, upload your files, copy the link and paste it below.
                        </p>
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
