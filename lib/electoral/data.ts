import raw from '@/data/electoral/aggregate.json';
export type Stream={year:number;district:string;centre:string;stream:number;votes:Record<string,number|null>;valid:number|null;ballots:number|null;rejected:number|null;registered:number|null;registerSnapshot:number|null;complete:boolean;source:string;locator:string};
export const data={...raw,streams:raw.streams as unknown as Stream[]};
export const parties=['PH','BN','PAS','PN','BERSAMA','BEBAS','GTA'];
export function color(p:string,year:number){return ({PH:'#DC2626',BN:'#2563EB',PAS:'#16A34A',PN:year===2026?'#1D4ED8':'#16A34A',BERSAMA:'#FACC15',BEBAS:'#9CA3AF',GTA:'#8B5CF6'} as Record<string,string>)[p]||'#38bdf8'}
export function sum(rows:Stream[],key:'valid'|'registered'|'ballots'|'rejected'){const values=rows.map(r=>r[key]).filter((x):x is number=>x!==null);return values.length?values.reduce((a,b)=>a+b,0):null}
export function votes(rows:Stream[],party:string){const values=rows.map(r=>r.votes[party]).filter((x):x is number=>typeof x==='number');return values.length?values.reduce((a,b)=>a+b,0):null}
export function turnout(rows:Stream[]){const covered=rows.filter(r=>r.ballots!==null&&r.registered!==null&&r.registered>0);return {value:covered.length?sum(covered,'ballots')!/sum(covered,'registered')!*100:null,covered:covered.length}}
export function format(x:number|null|undefined,d=0){return x==null?'N/A':x.toLocaleString('en-MY',{maximumFractionDigits:d})}
export function csv(rows:Record<string,unknown>[],name:string){if(!rows.length)return;const keys=Object.keys(rows[0]);const quote=(v:unknown)=>'"'+String(v??'N/A').replaceAll('"','""')+'"';const text=[keys.map(quote).join(','),...rows.map(r=>keys.map(k=>quote(r[k])).join(','))].join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download=name+'.csv';a.click();URL.revokeObjectURL(url)}
