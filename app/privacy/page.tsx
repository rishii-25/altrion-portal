import Link from 'next/link';
import PublicShell from '@/components/PublicShell';

export const metadata = { title: 'Privacy & terms · Altrion', description: 'What data Altrion collects, why, who processes it, and the simple rules of the cohort.' };

const UPDATED = '3 December 2026';

export default function PrivacyPage() {
  return (
    <PublicShell>
      <section>
        <h1 className="rv-title">Privacy &amp; terms</h1>
        <p className="muted" style={{ marginTop: 6 }}>In plain words. Last updated {UPDATED}. Questions: <a href="mailto:altrionhq@gmail.com">altrionhq@gmail.com</a></p>
      </section>

      <section className="card legal">
        <h2>What we collect</h2>
        <ul>
          <li><b>Account:</b> your name and email (from your registration and Google sign-in), your track and the project you pick.</li>
          <li><b>Your work:</b> the GitHub links and notes you submit, review results and comments, and your progress.</li>
          <li><b>AI tutor:</b> the messages you send and the tutor’s replies, so you can continue a conversation, plus a daily message count.</li>
          <li><b>Gemini key:</b> if you connect one, stored encrypted; we never show it again.</li>
          <li><b>Feedback:</b> your ratings and review, the optional “improve” answer, and your college if you add it.</li>
          <li><b>Certificate:</b> the name you choose, project, track, level, repository link, scores and issue date.</li>
        </ul>
        <p>We don’t collect phone numbers, addresses or payment details here, and we don’t use advertising trackers.</p>
      </section>

      <section className="card legal">
        <h2>Why we use it</h2>
        <ul>
          <li>To run the cohort: show your project, review your work, send review results and deadline reminders, and issue your certificate.</li>
          <li>To keep things fair: spot copied or duplicate submissions.</li>
          <li>To improve the next cohort, using feedback and overall numbers (for example average ratings).</li>
        </ul>
        <p>We don’t sell your data or share it for marketing.</p>
      </section>

      <section className="card legal">
        <h2>Services that process it for us</h2>
        <ul>
          <li><b>Supabase</b> stores the database and handles sign-in (that’s why Google’s sign-in screen shows a “supabase.co” address). With Google sign-in we receive only your name, email and profile photo. <b>Vercel</b> hosts the portal.</li>
          <li><b>Google:</b> sign-in with Google, and Gemini. Your tutor chats go to Google using <i>your</i> key, under Google’s terms; on Google’s free tier, Google may use them to improve its products, so don’t share personal details in chats. Your submitted repository files go to Gemini for the AI review, using your own key when you’ve connected one (otherwise Altrion’s key).</li>
          <li><b>GitHub:</b> we read the public repository you submit.</li>
          <li><b>Gmail:</b> we send emails about reviews, reminders and certificates from altrionhq@gmail.com.</li>
        </ul>
      </section>

      <section className="card legal">
        <h2>What is public</h2>
        <ul>
          <li>Your <b>certificate verify page</b> (name, project, track, level, repository link, issue date), so anyone you share it with can check it.</li>
          <li>Your <b>review</b> on the <Link href="/reviews">reviews page</Link>, only if you tick “show my review”. The “improve” answer is never public.</li>
          <li>Everything else (progress, chats, feedback, email) is visible only to you and the Altrion team.</li>
        </ul>
      </section>

      <section className="card legal">
        <h2>Your choices</h2>
        <ul>
          <li>Remove your Gemini key anytime in Settings.</li>
          <li>Email us to get a copy of your data, correct it, withdraw your public review, or delete your account. Deleting your account also removes your certificate and its verify page.</li>
          <li>We keep cohort data for up to 3 years so certificates stay verifiable, then delete or anonymise it.</li>
          <li>If you’re under 18, please tell a parent or guardian that you’re joining and what this page says.</li>
        </ul>
      </section>

      <section className="card legal">
        <h2>Cohort rules (terms)</h2>
        <ul>
          <li>The cohort, reviews and certificate are free.</li>
          <li>Submit your own work. Learning from tutorials and AI is fine; submitting someone else’s project is not. Copied work isn’t approved, and certificates obtained with copied work can be revoked.</li>
          <li>Your project and code belong to you. Keep your repository public during the cohort so it can be reviewed.</li>
          <li>Be respectful in the community and with mentors.</li>
          <li>Review decisions are made by mentors; if you disagree, email us and we’ll take another look.</li>
          <li>Altrion is run as a student initiative and provided as-is. Dates, tools and features may change; we’ll announce changes in the portal and WhatsApp group.</li>
        </ul>
      </section>
    </PublicShell>
  );
}
