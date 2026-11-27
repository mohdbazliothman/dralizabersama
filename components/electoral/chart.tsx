'use client';
import { useEffect,useRef } from 'react';
import * as echarts from 'echarts/core';
import { BarChart,LineChart } from 'echarts/charts';
import { GridComponent,TooltipComponent,LegendComponent,ToolboxComponent,AriaComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { Button } from './ui/button';
echarts.use([BarChart,LineChart,GridComponent,TooltipComponent,LegendComponent,ToolboxComponent,AriaComponent,CanvasRenderer]);
export type Series={name:string;values:(number|null)[];color:string};
export default function Chart({labels,series,percent=false,stacked=false,line=false,title,light=false}:{labels:string[];series:Series[];percent?:boolean;stacked?:boolean;line?:boolean;title:string;light?:boolean}){
 const element=useRef<HTMLDivElement>(null),instance=useRef<echarts.EChartsType|null>(null);
 useEffect(()=>{if(!element.current)return;const c=echarts.init(element.current);instance.current=c;
 c.setOption({animation:false,aria:{enabled:true},tooltip:{trigger:'axis'},legend:{type:'scroll',top:0,textStyle:{color:light?'#334155':'#b9c6d9'}},grid:{left:60,right:22,top:55,bottom:90},xAxis:{type:'category',data:labels,axisLabel:{color:light?'#334155':'#aebbd0',rotate:labels.length>5?25:0,width:110,overflow:'truncate'},axisLine:{lineStyle:{color:'#475569'}}},yAxis:{type:'value',max:percent?100:undefined,axisLabel:{color:light?'#334155':'#aebbd0',formatter:percent?'{value}%':undefined},splitLine:{lineStyle:{color:light?'#e2e8f0':'#233047'}}},series:series.map(s=>({name:s.name,type:line?'line':'bar',data:s.values,itemStyle:{color:s.color},stack:stacked?'votes':undefined,barMaxWidth:48,connectNulls:false}))});
 const observer=new ResizeObserver(()=>c.resize());observer.observe(element.current);return()=>{observer.disconnect();c.dispose()};},[labels,series,percent,stacked,line,light]);
 return <div><div className="chart" ref={element} role="img" aria-label={title}/><Button size="sm" onClick={()=>{const a=document.createElement('a');a.download='chart.png';a.href=instance.current?.getDataURL({pixelRatio:2,backgroundColor:light?'#fff':'#101c30'})||'';a.click()}}>PNG ↓</Button></div>
}
