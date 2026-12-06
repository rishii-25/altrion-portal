// "Which part helped you the most?" options on the feedback form (before the certificate is claimed).
// Ids are stored in the database; labels can be reworded safely.

export const MOST_USEFUL: { id: string; label: string }[] = [
  { id: 'tutor', label: 'AI tutor' },
  { id: 'structure', label: 'Weekly structure' },
  { id: 'review', label: 'AI review feedback' },
  { id: 'guide', label: 'Guide and resources' },
  { id: 'interview', label: 'Interview prep' },
  { id: 'certificate', label: 'Certificate' },
];

export const usefulLabel = (id: string | null | undefined) => (id ? MOST_USEFUL.find((h) => h.id === id)?.label ?? id : '');
