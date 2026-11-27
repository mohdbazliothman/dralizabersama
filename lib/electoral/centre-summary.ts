import { data, sum, votes, type Stream } from './data';

// Canonical early-voting centres are identified by the source's UNDI AWAL
// classification across election years, not by whether 2026 results exist.
const earlyCentres = new Set(data.streams.filter(r => r.district === 'UNDI AWAL').map(r => r.centre));
export const ordinaryCentres = Array.from(new Set(data.streams
  .filter(r => r.year === 2026 && !earlyCentres.has(r.centre)).map(r => r.centre)));
export function centreStreams(centre: string) {
  return data.streams.filter(r => r.year === 2026 && r.centre === centre).sort((a, b) => a.stream - b.stream);
}
export function votePercentage(count: number | null | undefined, valid: number | null) {
  return count != null && valid != null && valid > 0 ? count / valid * 100 : null;
}
export function summariseCentre(rows: Stream[]) {
  const count = votes(rows, 'BERSAMA');
  const valid = sum(rows, 'valid');
  return { count, valid, percentage: votePercentage(count, valid), incomplete: rows.some(r => !r.complete) };
}
export const centrePerformance = ordinaryCentres.map(centre => ({ centre, ...summariseCentre(centreStreams(centre)) }))
  .sort((a, b) => (b.percentage ?? -1) - (a.percentage ?? -1));
// Shared rounded scale, with 10% as the readable minimum. Never scale each row separately.
export const performanceScale = Math.max(10, Math.ceil(Math.max(...centrePerformance.map(r => r.percentage ?? 0)) / 5) * 5);
