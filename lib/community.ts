// Support details shown to students. The weekly doubt session happens in the WhatsApp group.
// Set DOUBT_SESSION_TIME in Vercel once you fix the slot; WHATSAPP_GROUP_LINK overrides the group link.
export const SUPPORT_EMAIL = 'altrionhq@gmail.com';
export const REVIEW_HOURS = 24;

export function doubtSession(): { when: string; link: string | null } {
  return {
    when: process.env.DOUBT_SESSION_TIME || 'Every week in the Altrion WhatsApp group. The day and time are announced there.',
    // Shown only on the dashboard (signed-in students), never on public pages.
    link: process.env.WHATSAPP_GROUP_LINK || 'https://chat.whatsapp.com/HG0Emd8FEwLHU6PpfmAWqU',
  };
}
