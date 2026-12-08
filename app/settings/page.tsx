import Link from 'next/link';
import { removeGeminiKey } from '@/app/actions/keys';
import KeyForm from '@/components/KeyForm';
import Shell from '@/components/Shell';
import ThemePicker from '@/components/ThemePicker';
import { FREE_MESSAGES, freeUsedToday, getOwnKeyInfo } from '@/lib/own-key';
import { requireProfile } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Settings · Altrion' };

const STATUS = {
  ok: { label: 'Working', cls: 'ok' },
  quota: { label: 'Google’s free limit reached for now (it resets daily)', cls: 'warn' },
  invalid: { label: 'Not working: replace it below', cls: 'bad' },
} as const;

export default async function SettingsPage() {
  const profile = await requireProfile();
  const [key, used] = await Promise.all([getOwnKeyInfo(profile.id), freeUsedToday(profile.id)]);
  const free = FREE_MESSAGES();
  const left = Math.max(0, free - used);

  return (
    <Shell profile={profile} active="/settings">
      <div className="stack" style={{ maxWidth: 820 }}>
        <h1 style={{ fontSize: 'clamp(26px,3vw,34px)' }}>Settings</h1>

        <section className="card">
          <h2 style={{ fontSize: 22 }}>Appearance</h2>
          <p className="muted" style={{ margin: '6px 0 18px' }}>Choose how the portal looks on this device.</p>
          <ThemePicker />
        </section>

        <section id="tutor-key" className="card key-card">
          <h2 style={{ fontSize: 22 }}>AI tutor messages</h2>
          <p className="muted">The tutor runs on your own free Gemini key. Connect it once and chat as much as Google’s free limit allows.</p>
          <div className="key-status">
            {free > 0 && (
              <div>
                <p className="key-label">Free messages</p>
                <p className="key-value">
                  {left} of {free} left today
                </p>
                <p className="small muted">Reset at midnight.</p>
              </div>
            )}
            <div>
              <p className="key-label">Your own Gemini key</p>
              {key ? (
                <>
                  <p className="key-value">Connected ••••{key.last4}</p>
                  <p className={`key-pill ${STATUS[key.status].cls}`}>{STATUS[key.status].label}</p>
                </>
              ) : (
                <>
                  <p className="key-value">Not connected</p>
                  <p className="small muted">Connect one to start chatting with the tutor.</p>
                </>
              )}
            </div>
          </div>

          <KeyForm replace={Boolean(key)} />
          {key && (
            <form action={removeGeminiKey}>
              <button className="btn btn-line btn-sm" type="submit">
                Remove my key
              </button>
            </form>
          )}
        </section>

        <section className="card key-card">
          <h2 style={{ fontSize: 22 }}>Get your free key in 2 minutes</h2>
          <ol className="steps-list">
            <li>
              Open{' '}
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
                aistudio.google.com/apikey
              </a>{' '}
              and sign in with your Google account.
            </li>
            <li>
              Click <b>Create API key</b>. If it asks for a project, pick the default one or create a new one.
            </li>
            <li>Click the copy button next to the new key.</li>
            <li>
              Come back here, paste it in the box above and click <b>Connect key</b>.
            </li>
          </ol>
          <ul className="key-notes">
            <li>
              <b>It’s free.</b> No card needed. Don’t turn on billing in that Google project, so it can never cost you anything.
            </li>
            <li>
              <b>Keep it private.</b> Don’t share your key with anyone. We store it encrypted, use it only for your tutor chats and the AI review of your own submissions, and you can remove it anytime.
            </li>
            <li>
              <b>Google’s free tier:</b> Google may use what you send to improve its products, so don’t paste personal details in the chat. Google’s terms ask that you’re 18 or older to use the API.
            </li>
            <li>If you see “free limit reached”, wait a few hours: Google’s limit resets daily.</li>
          </ul>
          <p>
            <Link className="btn btn-line" href="/project">
              Back to my project
            </Link>
          </p>
        </section>
      </div>
    </Shell>
  );
}
