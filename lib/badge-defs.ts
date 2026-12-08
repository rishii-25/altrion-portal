/** Badge definitions, safe to import in the browser. Earning rules live in lib/badges.ts. */
export type BadgeTier = 'blue' | 'sky' | 'violet' | 'gold';
export type BadgeDef = { id: string; tier: BadgeTier; icon: 'flame' | 'mark' | 'trophy'; big: string; small: string; name: string; how: string };

/** The eight Altrion badges: four login streaks and the four project milestones. */
export const BADGES: BadgeDef[] = [
  { id: 'streak3', tier: 'blue', icon: 'flame', big: '3 DAYS', small: 'STREAK', name: '3-day streak', how: 'Open the portal 3 days in a row' },
  { id: 'streak7', tier: 'sky', icon: 'flame', big: '7 DAYS', small: 'STREAK', name: 'Week streak', how: '7 days in a row' },
  { id: 'streak15', tier: 'violet', icon: 'flame', big: '15 DAYS', small: 'STREAK', name: '15-day streak', how: '15 days in a row' },
  { id: 'streak30', tier: 'gold', icon: 'flame', big: '30 DAYS', small: 'STREAK', name: 'Month streak', how: '30 days in a row' },
  { id: 'week1', tier: 'blue', icon: 'mark', big: 'WEEK 1', small: 'COMPLETE', name: 'Week 1', how: 'Week 1 approved' },
  { id: 'week2', tier: 'blue', icon: 'mark', big: 'WEEK 2', small: 'COMPLETE', name: 'Week 2', how: 'Week 2 approved' },
  { id: 'week3', tier: 'blue', icon: 'mark', big: 'WEEK 3', small: 'COMPLETE', name: 'Week 3', how: 'Week 3 approved' },
  { id: 'week4', tier: 'gold', icon: 'trophy', big: 'PROJECT', small: 'COMPLETE', name: 'Project done', how: 'All 4 weeks approved' },
];

export const STREAK_STEPS = [3, 7, 15, 30] as const;
