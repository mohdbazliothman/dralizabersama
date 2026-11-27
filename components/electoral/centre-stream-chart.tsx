'use client';
import { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent, AriaComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { color, format, type Stream } from '@/lib/electoral/data';
import { votePercentage } from '@/lib/electoral/centre-summary';
echarts.use([BarChart, GridComponent, TooltipComponent, LegendComponent, AriaComponent, CanvasRenderer]);

export default function CentreStreamChart({ rows, percent, alone, light, ms }: {
  rows: Stream[]; percent: boolean; alone: boolean; light: boolean; ms: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const chart = echarts.init(ref.current);
    const parties = alone ? ['BERSAMA'] : ['PH', 'PN', 'BERSAMA', 'BEBAS'];
    const ink = light ? '#334155' : '#cbd5e1';
    chart.setOption({
      animation: false, aria: { enabled: true },
      grid: { left: 46, right: 12, top: 36, bottom: 72 },
      legend: { bottom: 0, itemWidth: 13, itemHeight: 10, textStyle: { color: ink, fontSize: 11 } },
      tooltip: {
        trigger: 'axis', confine: true, renderMode: 'richText',
        formatter: (params: unknown) => {
          const items = params as { dataIndex: number }[];
          const row = rows[items[0]?.dataIndex];
          if (!row) return '';
          return ['S' + row.stream, ...parties.map(p => {
            const count = row.votes[p];
            const pct = votePercentage(count, row.valid);
            return `${p}: ${format(count)} ${ms ? 'undi' : 'votes'} · ${pct == null ? 'N/A' : pct.toFixed(2) + '%'}`;
          })].join('\n');
        },
      },
      xAxis: { type: 'category', data: rows.map(r => 'S' + r.stream + (r.complete ? '' : '*')), axisLabel: { interval: 0, color: ink, fontSize: 11 }, axisLine: { lineStyle: { color: light ? '#cbd5e1' : '#475569' } } },
      yAxis: { type: 'value', min: 0, minInterval: percent ? undefined : 1,
        name: percent ? '%' : ms ? 'Undi' : 'Votes', nameTextStyle: { color: ink },
        axisLabel: { color: ink, fontSize: 11, formatter: percent ? '{value}%' : '{value}' },
        splitLine: { lineStyle: { color: light ? '#e2e8f0' : '#29374a' } } },
      series: parties.map(p => ({ name: p, type: 'bar', barMaxWidth: 34,
        itemStyle: { color: color(p, 2026), borderRadius: [3, 3, 0, 0] },
        data: rows.map(r => percent ? votePercentage(r.votes[p], r.valid) : r.votes[p] ?? null) })),
    });
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(ref.current);
    return () => { observer.disconnect(); chart.dispose(); };
  }, [rows, percent, alone, light, ms]);
  return <div className="centre-summary-chart" ref={ref} role="img" aria-label={ms ? 'Keputusan setiap saluran di pusat terpilih' : 'Stream results at selected centre'} />;
}
