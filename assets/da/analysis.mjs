import data from './data/projects.mjs';
export const num = n => n.toLocaleString('en-US');
export const pct = r => (r*100).toFixed(1)+'%';
export const bands = ['All credit limits','Under 100k','100k to <200k','200k to <300k','300k and up'];
export const months = ['September','August','July','June','May','April'];
export const groups = ['All tasks','Architecture','Function tracing','Claim verification','Bug localization'];
export const retail = [...data.retail.segments].sort((a,b)=>b.salesShare-a.salesShare);
export const records = data.wayfinder.results;
export const amount = n => '£'+Math.round(n).toLocaleString('en-GB');
export const per = n => n>=1000000 ? (n/1e6).toFixed(2)+'M' : n>=10000 ? (n/1000).toFixed(1)+'k' : num(n);
export function risk(band){
  return months.map((label,i)=>{
    const rows=data.credit.rows.filter(r=>r.months===i+1 && (!band||r.limit_band===bands[band]));
    const sum=k=>rows.reduce((acc,r)=>acc+r[k],0);
    const flagged=sum('flagged_clients'), included=sum('flagged_defaults');
    const total=sum('clients'), defaults=sum('defaults');
    return {period:i?label+' – September':'September',months:i+1,total,defaults,flagged,included,
      added:sum('added_clients'),extra:sum('added_defaults'),
      coverage:included/defaults, workload:flagged/total, rate:included/flagged};
  });
}
export function formatCSV(rows){
  return rows.map(row=>row.map(value=>'"'+String(value).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
}
