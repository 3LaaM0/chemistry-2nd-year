export interface SubjectIn { name: string; lectures: number }
export interface PlanTask { id: string; label: string }
export interface PlanDay { date: string; review: boolean; tasks: PlanTask[] }
export interface Plan { days: PlanDay[]; note?: 'tight' }

const addDays = (d: string, n: number) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const diffDays = (a: string, b: string) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);

// Study days = from startDate through the day before the exam. Last 1-2 days are review days (if enough days).
// Each lecture is assumed to take ~1.5 study hours (study + notes), so lectures/day = floor(hours / 1.5), min 1.
export function buildPlan(subjects: SubjectIn[], startDate: string, examDate: string, hoursPerDay: number, word = 'Lecture', reviewWord = 'Review'): Plan | null {
  const n = diffDays(startDate, examDate);
  if (n < 1) return null;
  const perDay = Math.max(1, Math.floor(hoursPerDay / 1.5));
  const queue: { subject: string; no: number }[] = [];
  const left = subjects.map((s) => ({ name: s.name, rest: s.lectures, no: 1 }));
  // interleave subjects round-robin so every subject advances evenly
  while (left.some((s) => s.rest > 0)) {
    for (const s of left) if (s.rest > 0) { queue.push({ subject: s.name, no: s.no++ }); s.rest--; }
  }
  const reviewDays = n >= 6 ? 2 : n >= 3 ? 1 : 0;
  const studyDays = n - reviewDays;
  const needed = Math.ceil(queue.length / perDay);
  const days: PlanDay[] = [];
  const spread = Math.min(studyDays, Math.max(needed, 1));
  const base = Math.floor(queue.length / spread);
  let extra = queue.length % spread;
  let qi = 0;
  const tight = needed > studyDays;
  for (let i = 0; i < studyDays; i++) {
    const date = addDays(startDate, i);
    // spread evenly across all available study days (never exceed what is possible)
    const cnt = i < spread ? base + (extra > 0 ? 1 : 0) : 0;
    if (i < spread && extra > 0) extra--;
    const tasks: PlanTask[] = [];
    for (let k = 0; k < cnt && qi < queue.length; k++, qi++) {
      const q = queue[qi];
      tasks.push({ id: `${date}-${qi}`, label: `${q.subject} - ${word} ${q.no}` });
    }
    if (tasks.length) days.push({ date, review: false, tasks });
  }
  const names = subjects.map((s) => s.name);
  for (let r = 0; r < reviewDays; r++) {
    const date = addDays(startDate, studyDays + r);
    days.push({ date, review: true, tasks: names.map((nm, i) => ({ id: `${date}-r${i}`, label: `${reviewWord} ${nm}` })) });
  }
  return { days, note: tight ? 'tight' : undefined };
}
