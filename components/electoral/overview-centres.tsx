'use client';
import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useControls } from './controls';
import { format } from '@/lib/electoral/data';
import { ordinaryCentres, centreStreams, summariseCentre, centrePerformance, performanceScale, votePercentage } from '@/lib/electoral/centre-summary';
const CentreStreamChart = dynamic(() => import('./centre-stream-chart'), { ssr: false,
  loading: () => <div className="centre-summary-chart loading" aria-busy="true">…</div> });

export default function OverviewCentres() {
  const { ms, light } = useControls();
  const t = (en: string, bm: string) => ms ? bm : en;
  const [centre, setCentre] = useState(ordinaryCentres[0]);
  const [percent, setPercent] = useState(false);
  const [alone, setAlone] = useState(false);
  const rows = useMemo(() => centreStreams(centre), [centre]);
  const summary = summariseCentre(rows);
  const missing = rows.filter(r => !r.complete).map(r => 'S' + r.stream).join(', ');
  const parties = alone ? ['BERSAMA'] : ['PH', 'PN', 'BERSAMA', 'BEBAS'];
  return <div className="overview-centres">
    <section className="panel centre-explorer" aria-labelledby="centre-explorer-title">
      <div className="panel-heading"><p className="centre-kicker">PRN 2026 · {t('Ordinary polling centres', 'Pusat mengundi biasa')}</p>
        <h2 id="centre-explorer-title">{t('Bar chart: results at each polling centre', 'Bar Chart Keputusan Setiap Pusat Mengundi')}</h2>
        <p>{t('Explore all ordinary centres. These two charts are independent of the summary filters above.', 'Terokai semua pusat biasa. Dua carta ini tidak terikat pada penapis ringkasan di atas.')}</p></div>
      <label className="centre-picker" htmlFor="overview-centre">{t('Choose polling centre', 'Pilih pusat mengundi')} ({ordinaryCentres.length} {t('centres', 'pusat')})
        <select id="overview-centre" value={centre} onChange={e => setCentre(e.target.value)}>
          {ordinaryCentres.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <div className="centre-display-toggle" role="group" aria-label={t('Chart display', 'Paparan carta')}>
        <button type="button" aria-pressed={!percent} onClick={() => setPercent(false)}>{t('Vote counts', 'Jumlah undi')}</button>
        <button type="button" aria-pressed={percent} onClick={() => setPercent(true)}>{t('Vote percentages', 'Peratus undi')}</button>
      </div>
      <fieldset className="centre-party-choice"><legend className="sr-only">{t('Party selection', 'Pilihan parti')}</legend>
        <label><input type="radio" name="overview-party" checked={!alone} onChange={() => setAlone(false)} />{t('All parties', 'Semua parti')}</label>
        <label><input type="radio" name="overview-party" checked={alone} onChange={() => setAlone(true)} />{t('Dr Aliza only', 'Dr Aliza sahaja')}</label>
      </fieldset>
      <div className="centre-selected" aria-live="polite"><h3>{centre}{summary.incomplete ? '*' : ''}</h3>
        <p>{rows.length} {t('streams', 'saluran')} · {format(summary.count)} {t('recorded BERSAMA votes', 'undi BERSAMA direkodkan')}</p></div>
      <CentreStreamChart rows={rows} percent={percent} alone={alone} light={light} ms={ms} />
      <p className="centre-note">{t('N/A = result unavailable, not zero votes.', 'N/A = keputusan belum tersedia, bukan sifar undi.')}{missing && ` * ${missing}: N/A.`}</p>
      <p className="centre-note">{t('Percentages use available valid votes per stream. PN (2026) denotes BN + PN cooperation, as supplied in project context.', 'Peratus berdasarkan undi sah tersedia bagi setiap saluran. PN (2026) mewakili kerjasama BN + PN menurut konteks projek yang dibekalkan.')}</p>
      <details className="centre-values"><summary>{t('View exact values', 'Lihat nilai tepat')}</summary>
        <div className="table-wrap"><table><caption className="sr-only">{centre}</caption><thead><tr><th>{t('Stream', 'Saluran')}</th>{parties.map(p => <th key={p}>{p}</th>)}</tr></thead><tbody>
          {rows.map(r => <tr key={r.stream}><th scope="row">S{r.stream}{r.complete ? '' : '*'}</th>{parties.map(p => { const pct = votePercentage(r.votes[p], r.valid); return <td key={p}>{format(r.votes[p])} {t('votes', 'undi')}<br />{pct == null ? 'N/A' : pct.toFixed(2) + '%'}</td>; })}</tr>)}
        </tbody></table></div>
      </details>
    </section>
    <section className="panel centre-performance" aria-labelledby="centre-performance-title">
      <div className="panel-heading"><p className="centre-kicker">BERSAMA · PRN 2026</p>
        <h2 id="centre-performance-title">{t('Dr Aliza’s performance by polling centre', 'Prestasi Dr Aliza Mengikut Pusat Mengundi')}</h2>
        <p>{t('Percentage of available valid votes at each centre.', 'Peratus daripada undi sah yang tersedia di setiap pusat.')}</p></div>
      <div className="centre-scale"><span>{t('Shared scale', 'Skala seragam')}: 0–{performanceScale}%</span><span>{t('Highest percentage first', 'Peratus tertinggi dahulu')}</span></div>
      <ol className="centre-ranking">{centrePerformance.map(r => <li key={r.centre}>
        <div className="centre-ranking-label"><span>{r.centre}{r.incomplete ? '*' : ''}</span><strong>{r.percentage == null ? 'N/A' : r.percentage.toFixed(2) + '%'}</strong></div>
        <div className="centre-bar-track" aria-hidden="true"><div style={{ width: `${(r.percentage ?? 0) / performanceScale * 100}%` }} /></div>
        <p>{format(r.count)} {t('votes', 'undi')}</p>
      </li>)}</ol>
      <p className="centre-note">{t('* Incomplete results: percentages reflect only available valid votes. Early-voting centres are excluded.', '* Keputusan tidak lengkap: peratus hanya merangkumi undi sah tersedia. Pusat undi awal tidak disertakan.')}</p>
      <p className="centre-note">Scoresheet_N17_v1.xlsx · PACA_tempat</p>
    </section>
  </div>;
}
