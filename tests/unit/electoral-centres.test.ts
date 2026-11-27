import test from 'node:test';
import assert from 'node:assert/strict';
import { ordinaryCentres, centreStreams, summariseCentre, centrePerformance, votePercentage, performanceScale } from '../../lib/electoral/centre-summary';
import { data, color } from '../../lib/electoral/data';

test('ordinary centres exclude early voting and reconcile recorded BERSAMA total', () => {
  assert.equal(ordinaryCentres.length, 11);
  assert.ok(!ordinaryCentres.includes('Dewan Sri Beruang'));
  assert.ok(!ordinaryCentres.includes('Balai Polis Bukit Baru'));
  assert.equal(centrePerformance.reduce((s, r) => s + (r.count ?? 0), 0), 1057);
  assert.equal(data.reportedFinal.BERSAMA, 1119);
});
test('centre counts and percentages use available valid ballots, never the reported final', () => {
  const rows = centreStreams('SMK Bukit Baru');
  assert.equal(rows.length, 5);
  assert.equal(summariseCentre(rows).count, 94);
  assert.equal(summariseCentre(rows).percentage, 94 / 2005 * 100);
  const partial = summariseCentre(centreStreams('SRA JAIM Padang Jambu'));
  assert.equal(partial.count, 89);
  assert.equal(partial.valid, 1616);
  assert.equal(partial.incomplete, true);
  assert.equal(centrePerformance.filter(r => r.incomplete).length, 2);
});
test('missing values stay null, recorded zeros stay zero and all bars share one scale', () => {
  assert.equal(votePercentage(null, 100), null);
  assert.equal(votePercentage(0, 100), 0);
  assert.equal(votePercentage(0, 0), null);
  const missing = centreStreams('SRA JAIM Padang Jambu')[0];
  assert.equal(missing.votes.BERSAMA, null);
  assert.equal(votePercentage(missing.votes.BERSAMA, missing.valid), null);
  assert.equal(performanceScale, 10);
  assert.equal(centrePerformance[0].centre, 'SJK (C) Keh Seng');
  assert.equal(centrePerformance[0].percentage?.toFixed(2), '6.00');
});
test('party colours preserve separate historical parties and 2026 context', () => {
  assert.equal(color('PN', 2022), '#16A34A');
  assert.equal(color('PN', 2026), '#1D4ED8');
  assert.equal(color('BN', 2022), '#2563EB');
  assert.equal(color('PH', 2026), '#DC2626');
  assert.equal(color('BERSAMA', 2026), '#FACC15');
});
