'use client';
import { useState } from 'react';

const LinkedInIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
  </svg>
);

export default function CertActions({ addUrl, postUrl, postText, code }: { addUrl: string; postUrl: string; postText: string; code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="noprint">
      <div className="cert-actions">
        <a
          className="btn btn-linkedin"
          href={postUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => {
            // Also copy the text, in case LinkedIn opens an empty post box.
            navigator.clipboard?.writeText(postText).then(() => setCopied(true), () => {});
          }}
        >
          <LinkedInIcon /> Post on LinkedIn
        </a>
        <a className="btn btn-line" href={addUrl} target="_blank" rel="noreferrer">
          Add to LinkedIn profile
        </a>
        <a className="btn btn-line" href={`/api/certificate/${encodeURIComponent(code)}/pdf`} download>
          Download PDF
        </a>
      </div>
      <p className="cert-tag-tip">
        In your post, type <b>@Altrion</b> and pick our company page from the list to tag us.
        {copied && ' The post text is also copied: if the box opens empty, just paste it.'}
      </p>
    </div>
  );
}
