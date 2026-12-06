import Link from 'next/link';
import PublicShell from '@/components/PublicShell';
import { doubtSession } from '@/lib/community';
import { cohortStart, dueEnd, finalDeadline, fmtDate } from '@/lib/schedule';

export const metadata = { title: 'FAQ · Altrion', description: 'Answers to common questions about Altrion Winter Cohort 01: sign-in, the AI tutor, weekly submissions, reviews, deadlines and certificates.' };

type QA = { q: string; a: React.ReactNode };

export default function HelpPage() {
  const start = fmtDate(cohortStart());
  const w4 = fmtDate(dueEnd(3));
  const final = fmtDate(finalDeadline());

  const SECTIONS: { id: string; title: string; items: QA[] }[] = [
    {
      id: 'start',
      title: 'Getting started',
      items: [
        { q: 'What is Winter Cohort 01?', a: <>A free 4-week program where you build one real project, one milestone a week, with an AI tutor and reviews. It runs from {start} to {w4}, with a grace week until {final}.</> },
        { q: 'How do I sign in?', a: <>Click <b>Continue with Google</b> and use the same email you registered with on the form. That’s the fastest and most reliable way.</> },
        { q: 'Google showed a “supabase.co” address / sent a “You shared Google Account data” email. Is it safe?', a: <>Yes. Altrion’s sign-in runs on <b>Supabase</b>, a trusted login and database service, so Google shows its address and sends that standard notice. Altrion only receives your name, email and profile photo, never your password. You can remove access anytime at myaccount.google.com → Security → Your connections to third-party apps (you’ll just need to sign in again).</> },
        { q: 'It says my account is not approved.', a: <>You’re signed in with a different email from the one on your registration, or you’re not on this cohort’s list yet. Try your other Google account, or email <a href="mailto:altrionhq@gmail.com">altrionhq@gmail.com</a> with your name and registered email.</> },
        { q: 'How do I choose my project?', a: <>After your first sign-in you’ll see the projects for your track. Read the outcome, tools and setup, then pick one. You can switch any time <b>before you submit Week 1</b>: open <b>My project</b> and click <b>Change project</b>. After your Week 1 submission, the project is fixed.</> },
        { q: 'Do I need to buy hardware?', a: <>No. Every project can be done on a laptop with free tools and simulators such as Google Colab, Wokwi, Tinkercad and Icarus Verilog. See the <Link href="/guide">Guide</Link>.</> },
        { q: 'Where do I get the data, files and tools for my project?', a: <>Every ML, VLSI, ROS and EV software project has a <b>Before you start: data &amp; tools</b> section on its Project page: where the dataset or files come from, what to install (or the browser option), and a backup if the first option fails. Setup errors? Tap “Setup error” there and paste the message to the tutor.</> },
        { q: 'Which parts do I use and how do I wire them?', a: <>Every embedded, robotics and EV hardware project has a <b>Parts &amp; wiring</b> section on its Project page: the exact part names to search in Wokwi or Tinkercad, a pin-by-pin wiring table, and common mistakes. Real hardware uses the same pins. Still unsure? Tap “Check my wiring” there and the tutor checks your connections one by one. If a task can’t be done in the simulator, the week shows a “Simulating without a kit?” note with what to do instead, and reviewers accept it.</> },
        { q: 'Is it really free?', a: <>Yes. The cohort, reviews and certificate are free. The AI tutor uses your own free Google Gemini key, so it costs you nothing too.</> },
      ],
    },
    {
      id: 'tutor',
      title: 'AI tutor and Gemini key',
      items: [
        { q: 'Why do I need my own Gemini key?', a: <>The tutor runs on Google’s Gemini. With your own free key you get your own daily limit instead of sharing one with every student. It takes 2 minutes and no card: open <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">aistudio.google.com/apikey</a>, click <b>Create API key</b>, copy it, and paste it in the tutor panel.</> },
        { q: 'Is my key safe?', a: <>It’s stored encrypted, used only for your tutor chats and the AI review of your own submissions, and never shown again (only the last 4 characters). You can remove it anytime in <Link href="/settings">Settings</Link>. Never post it in WhatsApp or on GitHub, and never turn on billing in that Google project.</> },
        { q: 'It says “free limit reached”. What now?', a: <>That’s normal: it’s Google’s free daily limit, and it resets. Meanwhile, tap <b>“Limit reached? Use another AI”</b> in the tutor panel: it copies a ready prompt with your project, this week’s tasks and your pin map, so you can keep going in ChatGPT, Gemini, Claude or Copilot. Put more detail into each message to make your daily limit last.</> },
        { q: 'It says my key isn’t valid.', a: <>You probably copied only part of it. Use the copy button next to the key in AI Studio and paste it again. If you deleted the key there, create a new one.</> },
        { q: 'Will the tutor write my code?', a: <>It gives hints, explanations and small examples, and helps you debug, but it won’t hand you the full solution. Mentors may ask you to explain your code, so make sure you understand it.</> },
        { q: 'I’m under 18. Can I use the tutor?', a: <>Google’s API terms ask users to be 18 or older, so you can’t connect your own key. Use <b>“Use another AI”</b> in the tutor panel with an AI app you’re allowed to use, plus the Guide and the YouTube links on each week.</> },
      ],
    },
    {
      id: 'work',
      title: 'Weekly work and GitHub',
      items: [
        { q: 'What do I submit each week?', a: <>A link to that week’s folder in your <b>public</b> GitHub repo (for example <code>github.com/you/project/tree/main/week1</code>) and a short note on what you did. The <Link href="/guide#github">GitHub guide</Link> shows how, even without installing Git.</> },
        { q: 'How should I organise my repo?', a: <>One repo for the project, one folder per week: <code>week1</code>, <code>week2</code>, <code>week3</code>, <code>week4</code>. Put code, notebooks, screenshots and waveforms in the week’s folder, and a short README describing results.</> },
        { q: 'Who reviews my work and how long does it take?', a: <>An AI reviewer checks your files first; anything unclear goes to a mentor, and Week 4 is always approved by a mentor because it unlocks your certificate. <b>Please allow up to 24 hours for approval.</b> You get an email when it’s reviewed. Not reviewed after 24 hours? Email <a href="mailto:altrionhq@gmail.com">altrionhq@gmail.com</a> with your name, project and week.</> },
        { q: 'My week came back with “changes requested”.', a: <>Read the feedback on your Project page, fix those points in the same folder, commit, and submit the same link again. There’s no limit on resubmissions.</> },
        { q: 'Can I work ahead?', a: <>Yes. The next week unlocks as soon as the current one is approved, so you can finish faster than the weekly dates.</> },
        { q: 'Can I copy from someone or from the internet?', a: <>Learning from tutorials is fine; submitting someone else’s work is not. Reused links and work that looks copied are flagged for a mentor, don’t count, and can lead to a revoked certificate.</> },
      ],
    },
    {
      id: 'deadlines',
      title: 'Deadlines',
      items: [
        { q: 'What are the dates?', a: <>Suggested pace: Week 1 by {fmtDate(dueEnd(0))}, Week 2 by {fmtDate(dueEnd(1))}, Week 3 by {fmtDate(dueEnd(2))}, Week 4 by {w4} (11:59 pm each). <b>Final deadline: {final}, 11:59 pm.</b> Your dashboard shows a live countdown.</> },
        { q: 'What if I miss a weekly date?', a: <>Keep going. Weekly dates keep you on pace and trigger reminders, but what counts for the certificate is having all four weeks submitted by the final deadline ({final}).</> },
        { q: 'What happens after the final deadline?', a: <>Submissions close. Work you submitted before the deadline is still reviewed, and you can claim your certificate once all four weeks are approved.</> },
      ],
    },
    {
      id: 'certificate',
      title: 'Certificate',
      items: [
        { q: 'How do I get my certificate?', a: <>When all four weeks are approved, open <Link href="/certificate">Certificate</Link>, give a quick rating of the cohort, type your name exactly as you want it printed, and claim it. You can download a PDF, add it to LinkedIn and share a verify link.</> },
        { q: 'What is “with Distinction”?', a: <>It’s added when your average review score across the four weeks is 85 or more.</> },
        { q: 'How do others know it’s real?', a: <>Each certificate has a unique ID and QR code that opens a public verify page showing your name, project and repository.</> },
        { q: 'My name on the certificate is wrong.', a: <>Email <a href="mailto:altrionhq@gmail.com">altrionhq@gmail.com</a> with your certificate ID and the correct spelling.</> },
      ],
    },
    {
      id: 'contact',
      title: 'Still stuck?',
      items: [
        { q: 'Is there live help?', a: <>Yes: a <b>doubt session every week in the Altrion WhatsApp group</b>. {doubtSession().when} Post your errors with a screenshot, wiring doubts and review questions during the session. The group link is on your dashboard.</> },
        { q: 'How do I get help?', a: <>For project questions, ask the AI tutor first, or bring it to the weekly doubt session. For anything else (sign-in, a review not done after 24 hours, your certificate, or anything not working), email <a href="mailto:altrionhq@gmail.com">altrionhq@gmail.com</a> with your registered email, your project and a screenshot. Announcements come in the WhatsApp group.</> },
      ],
    },
  ];

  return (
    <PublicShell>
      <section>
        <h1 className="rv-title">Frequently asked questions</h1>
        <p className="muted" style={{ marginTop: 6, maxWidth: 680 }}>Everything about Winter Cohort 01 in one place. Final deadline: <b>{final}, 11:59 pm</b>. New to the portal? <a href="/altrion-student-guide.pdf" target="_blank" rel="noreferrer">Download the student guide (PDF)</a> with screenshots.</p>
        <nav className="faq-toc" aria-label="Sections">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`}>{s.title}</a>
          ))}
        </nav>
      </section>
      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} className="card faq-sec">
          <h2>{s.title}</h2>
          {s.items.map((it) => (
            <details key={it.q} className="faq-item">
              <summary>{it.q}</summary>
              <div className="faq-a">{it.a}</div>
            </details>
          ))}
        </section>
      ))}
    </PublicShell>
  );
}
