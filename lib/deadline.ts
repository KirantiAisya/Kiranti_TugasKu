export const NEAR_DEADLINE_HOURS = 48;

export type DeadlineStatus =
  | 'aman'
  | 'mendekati_deadline'
  | 'terlewat'
  | 'selesai';

export function getDeadlineStatus(
  deadlineAt: string,
  status: string,
  now = new Date()
): DeadlineStatus {
  if (status === 'selesai') return 'selesai';
  const diffMs = new Date(deadlineAt).getTime() - now.getTime();
  if (diffMs < 0) return 'terlewat';
  if (diffMs <= NEAR_DEADLINE_HOURS * 3600 * 1000) return 'mendekati_deadline';
  return 'aman';
}
