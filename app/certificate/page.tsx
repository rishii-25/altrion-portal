import { redirect } from 'next/navigation';
import { Logo } from '@/components/Logo';
import Shell from '@/components/Shell';
import { getProject, TRACKS } from '@/content/projects';
import { loadProgress } from '@/lib/progress';
import { requireProfile } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function Certificate() {
  const profile = await requireProfile(['student']);
  const project = getProject(profile.project_id);
  if (!project) redirect('/onboarding');
  const progress = await loadProgress(profile.id, project.id);
  if (!progress.complete) redirect('/dashboard');

  const lastReview = progress.rows.map((r) => r.reviewed_at).filter(Boolean).sort().pop();
  const date = new Date(lastReview || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <Shell profile={profile} active="/dashboard">
      <div className="cert">
        <div style={{ display: 'flex', justifyContent: 'center' }}><Logo dark={false} /></div>
        <p className="muted" style={{ marginTop: 28 }}>Certificate of completion</p>
        <h1>{profile.full_name || profile.email}</h1>
        <p style={{ fontSize: 18 }}>
          completed the <strong>{project.title}</strong> project in the {TRACKS[project.track].name} track,
          finishing all four milestones with mentor review.
        </p>
        <p className="muted" style={{ marginTop: 28 }}>Issued {date} · Altrion · altrionhq.vercel.app</p>
      </div>
      <p className="noprint" style={{ textAlign: 'center' }}>
        Use your browser's Print (Ctrl+P) and choose "Save as PDF" to download it.
      </p>
    </Shell>
  );
}
