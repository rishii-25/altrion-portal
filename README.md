# Altrion Portal

The student portal for Altrion: invite-only login, one project per student from their track, weekly milestones with proof-based progress, an AI tutor that gives hints instead of answers, a mentor review queue, an admin approval list and a daily progress monitor.

## What is inside

| Area | Where | What it does |
| --- | --- | --- |
| Login | `app/page.tsx`, `components/LoginForm.tsx` | Google sign-in or an email sign-in link. Only approved emails get in. |
| Onboarding | `app/onboarding` | Shows only the student's track and its 4 projects; they pick one. |
| Dashboard | `app/dashboard` | Name, progress ring, milestone strip, this week's tasks, tutor nudges. |
| Project page | `app/project` | All 4 milestones, resources, proof submission, mentor comments. |
| AI tutor | `components/TutorChat.tsx`, `app/api/chat`, `lib/tutor.ts` | Knows the student's project and progress; hint ladder (nudge, concept, steps, small fragment); daily cap; flags mentors when a student is stuck. |
| Mentor view | `app/mentor` | Review queue (approve or request changes), tutor flags, all students. |
| Admin view | `app/admin` | Approve emails with role and track, remove access, let a student re-pick. |
| Monitor | `app/api/cron/monitor` | Daily: students inactive 3+ days get a nudge, mentors get a flag. |
| Certificate | `app/certificate` | Appears when all 4 milestones are approved; print to PDF. |
| Projects | `content/projects.ts` | 16 projects (4 per track), each with 4 weekly milestones, tasks, deliverables and tutor notes. Edit freely. |
| Database | `supabase/schema.sql` | Tables, row-level security and the usage counter. |

## Setup (about 30 minutes)

### 1. Supabase (login and database, free tier)
1. Create a project at supabase.com.
2. **SQL Editor → New query**: paste all of `supabase/schema.sql` and click **Run**.
3. **Project Settings → API**: copy the Project URL, the `anon` key and the `service_role` key.
4. **Authentication → URL Configuration**:
   - Site URL: your portal address, e.g. `https://altrion-portal.vercel.app`
   - Redirect URLs: add `https://altrion-portal.vercel.app/auth/callback` and `http://localhost:3000/auth/callback`
5. **Authentication → Providers**:
   - Email: on (it is by default). The sign-in link uses this.
   - Google (optional but recommended): create an OAuth client in Google Cloud Console (type: Web application), add the callback URL Supabase shows you as an authorized redirect URI, and paste the client ID and secret into Supabase.

### 2. AI key
- Gemini (has a free tier): create a key at aistudio.google.com, set `AI_PROVIDER=gemini` and `GEMINI_API_KEY`.
- Or Claude: set `AI_PROVIDER=anthropic` and `ANTHROPIC_API_KEY`.
- `AI_MODEL` picks the model; check the provider's current model list if a name stops working.

### 3. Deploy on Vercel
1. Push this folder to a GitHub repo and import it at vercel.com/new (framework: Next.js, detected automatically).
2. Add every variable from `.env.example` under **Settings → Environment Variables**. Use your real values; `CRON_SECRET` can be any long random string.
3. Deploy. Then put the final URL into Supabase's Site URL and Redirect URLs (step 1.4) if it changed.

### 4. First sign-in
1. Open the portal and sign in with the `ADMIN_EMAIL` address (altrionhq@gmail.com). You land on **Admin**.
2. Approve people: email, name, role (student or mentor) and, for students, a track.
3. Students sign in with that email, pick one of their track's 4 projects and start.

## Run locally
```bash
cp .env.example .env.local   # fill in real values
npm install
npm run dev                  # http://localhost:3000
```

## How the tutor stays honest
- The system prompt is built on the server from the student's project, current milestone and progress (`lib/tutor.ts`). Students cannot change it.
- Hint level rises with the number of questions on the current milestone: 0–2 nudge, 3–5 concept, 6–9 steps, 10+ a fragment of at most 10 lines with TODO gaps. It never writes a full solution.
- `DAILY_MESSAGE_LIMIT` caps messages per student per day (resets at midnight IST).
- After 12 questions on one milestone without submitting, the mentor gets a "stuck" flag.

## Security notes
- The service-role key is only used on the server, after checking who the user is. Never expose it in the browser or commit `.env` files.
- Row-level security is on for every table; the browser key can only read a user's own rows.
- Removing someone from the admin list ends their access on their next page load; their work stays stored.
