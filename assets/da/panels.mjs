import data from './data/projects.mjs';
import { num, pct, bands, months, groups, retail, records, amount, per, risk } from './analysis.mjs';
import { icon } from './icons.mjs';

const external=(url,label)=>`<a href="${url}" target="_blank" rel="noopener">${label}</a>`;
const select=(key,label,options,value,symbol='filter')=>
  `<label class="selection">${icon(symbol)}<select data-key="${key}" aria-label="${label}">${options.map((s,i)=>
    `<option value="${i}"${i===value?' selected':''}>${s.replaceAll('<','&lt;')}</option>`).join('')}</select>${icon('chevron')}</label>`;
const stats=items=>`<div class="stats">${items.map(([symbol,label,value,text])=>`<div class="stat">
  <div class="eyebrow">${icon(symbol)}${label}</div><strong>${value}</strong><small>${text}</small></div>`).join('')}</div>`;
const keys=(a,b)=>`<div class="keys"><span class="key">${a}</span><span class="key alt">${b}</span></div>`;
const donut=(ratio,count,detail)=>`<div class="readout"><div class="donut" style="--level:${pct(ratio)}"><b>${pct(ratio)}</b></div><p><strong>${count}</strong>${detail}</p></div>`;
const bar=(ratio,label)=>`<span class="bar-cell"><span class="bar-track"><i style="width:${pct(ratio)}"></i></span><b>${label}</b></span>`;

export function credit({band,windowIndex}) {
  const rows=risk(band), d=rows[windowIndex];
  const comparison=windowIndex
    ? `Adding ${months[windowIndex]} brings <strong>${num(d.added)} more people</strong> into review, including <strong>${num(d.extra)} more defaults</strong> than the ${windowIndex}-month window.`
    : `Adding August would bring <strong>${num(rows[1].added)} more people</strong> into review and cover <strong>${num(rows[1].extra)} more defaults</strong>.`;
  return {
    title:'Credit card risk',
    subtitle:'How much payment history should a credit team review?',
    controls:select('band','Credit limit in NT dollars',bands,band)+
      select('windowIndex','Payment history',months.map((_,i)=>i===0?'1 month':(i+1)+' months'),windowIndex,'calendar'),
    body:stats([
      ['users','Cardholders',num(d.total),'In selected group'],
      ['flag','Flagged for review',num(d.flagged),pct(d.workload)+' of cardholders'],
      ['target','Defaults covered',num(d.included),'Of '+num(d.defaults)+' total defaults'],
      ['ring','Default coverage',pct(d.coverage),(windowIndex ? months[windowIndex].slice(0,3)+' – ' : '')+'Sep 2005']
    ])+`<div class="panels">
      <div class="plot"><h4>Coverage vs. review workload</h4>${keys('Share of defaults','Share of cardholders')}
        <div class="plotarea" role="group" aria-label="Select a lookback window in months"></div>
      </div>
      <div class="story"><h4>Default rate among flagged clients</h4>
        ${donut(d.rate, num(d.included)+' of '+num(d.flagged),'flagged cardholders defaulted the following month.')}
        <p class="insight">${comparison}</p>
      </div></div>`,
    rows, highlight:windowIndex,
    summary:`${d.months}-month lookback. ${num(d.flagged)} flagged, covering ${pct(d.coverage)} of defaults.`,
    table:[['Lookback','Clients','Flagged','Workload','Defaults','Covered','Coverage','Flagged default rate'],
      ...rows.map(r=>[r.months+' mo',num(r.total),num(r.flagged),pct(r.workload),num(r.defaults),num(r.included),pct(r.coverage),pct(r.rate)])],
    csv:[['credit_limit_NTD','months','clients','flagged','workload_share','defaults','covered_defaults','coverage_share','flagged_default_rate','added_clients','added_defaults'],
      ...rows.map(r=>[bands[band],r.months,r.total,r.flagged,r.workload,r.defaults,r.included,r.coverage,r.rate,r.added,r.extra])],
    filename:'credit-risk-band-'+band,
    links:[['SQL',data.credit.source+'/tree/main/sql'],['Tableau',data.credit.source+'/tree/main/tableau']],
    method:`<p>I used PostgreSQL to reshape 180,000 monthly payment records. I flagged a cardholder once if any payment was at least two months late during the selected window. All six windows end in September 2005. Credit limits are in NT dollars.</p>
      <p>Coverage divides flagged defaults by all next-month defaults in the selected group. Workload divides flagged clients by all clients in that group. The default rate uses flagged clients as the denominator. Across the full sample, cardholders below the threshold in September defaulted at 32.4% if they had an earlier delay of two months or more, versus 12.7% if they did not. This sample covers one outcome month in Taiwan. It cannot tell us how many defaults a review would prevent.</p>
      <p>Aggregated from I. Yeh (2009), ${external(data.credit.data,'Default of Credit Card Clients')}, UCI Machine Learning Repository, ${external(data.credit.license,'CC BY 4.0')}. I grouped clients by credit limit and calculated rates from counts.</p>`
  };
}

const experiments = {
  'High frequency':'Test a loyalty benefit with a holdout group. Compare repeat orders and margin per customer before rolling it out.',
  'Established':'Test a reorder reminder. Measure incremental purchases in the next 30 days against a holdout group.',
  'Inactive':'Start with a small win-back test. Compare gross profit after discounts with the cost of reaching this group.',
  'Recent':'Test a follow-up after the first order. Track the share of new customers who buy again within 30 days.'
};
export function customers({segment}) {
  const d=retail[segment], source=data.retail;
  return {
    title:'Customer segmentation & retention',
    subtitle:'Which shoppers account for the most sales, and how could we retain them?',
    controls:select('segment','Customer segment',retail.map(r=>r.label),segment,'users'),
    body:stats([
      ['users','Customers',num(d.customers),pct(d.customerShare)+' of '+num(source.customers)],
      ['chart','Gross sales','£'+per(d.grossGBP),pct(d.salesShare)+' of sales'],
      ['card','Orders per customer',d.avgOrders.toFixed(1),num(d.orders)+' orders'],
      ['clock','Days since purchase',d.avgDaysSinceLastOrder.toFixed(1),'Average at Dec 9, 2011']
    ])+`<div class="panels">
      <div class="plot"><h4>Customer share vs. gross sales share</h4>${keys('Customers','Gross sales')}
        <div class="bars">${retail.map((r,i)=>`<button class="bar-row" data-segment="${i}" aria-pressed="${i===segment}"
          aria-label="${r.label}, ${pct(r.customerShare)} of customers, ${pct(r.salesShare)} of gross sales">
          ${r.label}<span>${bar(r.customerShare,pct(r.customerShare))}${bar(r.salesShare,pct(r.salesShare))}</span></button>`).join('')}</div>
      </div>
      <div class="story"><h4>${d.label} shoppers</h4>
        ${donut(d.salesShare,amount(d.avgGrossGBP),'per customer, '+(d.salesShare/d.customerShare).toFixed(2)+'× the overall average.')}
        <p class="insight"><strong>Retention idea.</strong> ${experiments[d.label]}</p>
      </div></div>`,
    summary:`${d.label}. ${pct(d.customerShare)} of customers generated ${pct(d.salesShare)} of sales.`,
    highlight:segment,
    table:[['Segment','Customers','Customer share','Orders','Avg. days since order','Gross sales','Sales share'],
      ...retail.map(r=>[r.label,num(r.customers),pct(r.customerShare),num(r.orders),r.avgDaysSinceLastOrder.toFixed(1),amount(r.grossGBP),pct(r.salesShare)])],
    csv:[['segment','customers','customer_share','orders','avg_days_since_order','gross_sales_GBP','sales_share'],
      ...retail.map(r=>[r.label,r.customers,r.customerShare,r.orders,r.avgDaysSinceLastOrder,r.grossGBP,r.salesShare])],
    filename:'retail-segments',
    links:[['Python notebook',source.source]],
    method:`<p>I cleaned ${num(source.lineItems)} purchase lines with customer IDs, positive quantities and positive prices, from December 2010 to December 2011. Gross sales exclude returns. I grouped customers using K-means on log-transformed, standardized recency, frequency and monetary value.</p>
      <p>I reconstructed customer counts and order totals from the published cluster averages and sample size. Sales are estimates based on the rounded averages. Segment labels describe purchasing patterns. The proposed retention tests have not been run.</p>
      <p>In a separate analysis, I defined churn as no purchase within 30 days after November 9, 2011. The XGBoost model reached 86% recall and 74% precision on 1,221 held-out customers.</p>
      <p>Derived from D. Chen (2015), ${external(source.data,'Online Retail')}, UCI Machine Learning Repository, ${external(data.credit.license,'CC BY 4.0')}.</p>`
  };
}

const duration=v=>v.toFixed(1)+'s';
export function performancePanel({task}) {
  const {wayfinder:w,baseline:b}=records[task];
  const measures=[
    ['Completion',w.completed/w.attempts,b.completed/b.attempts,1,pct],
    ['Factual score',w.factualScore,b.factualScore,1,n=>n.toFixed(3)],
    ['Citation score',w.citationScore,b.citationScore,1,n=>n.toFixed(3)],
    ['Median time',w.p50CompletedSec,b.p50CompletedSec,Math.max(b.p50CompletedSec,w.p50CompletedSec),duration]
  ];
  const note=b.attempts>b.completed
    ? 'ReAct hit its step limit on six bug localization tasks. Scores and timing exclude failed attempts, so the two averages cover different sets of answers.'
    : 'Both systems finished every task in this group. ReAct scored higher on factual accuracy. I would inspect the missed facts before choosing a faster system.';
  return {
    title:'Wayfinder product analytics',
    subtitle:'How do speed and answer quality compare on the same coding tasks?',
    controls:select('task','Task type',groups,task,'cpu'),
    body:stats([
      ['target','Matched tasks',w.attempts,'Across 10 repositories'],
      ['flag','Wayfinder finished',w.completed+' / '+w.attempts, b.completed+' / '+b.attempts+' for ReAct'],
      ['clock','Median time',duration(w.p50CompletedSec),duration(b.p50CompletedSec)+' for ReAct'],
      ['chart','95th percentile',duration(w.p95CompletedSec),duration(b.p95CompletedSec)+' for ReAct']
    ])+`<div class="panels">
      <div class="plot"><h4>Completion, quality and response time</h4>${keys('Wayfinder','ReAct baseline')}
        <div class="bars">${measures.map(([label,a,c,scale,fmt])=>`<div class="bar-row">${label}<span>${bar(a/scale,fmt(a))}${bar(c/scale,fmt(c))}</span></div>`).join('')}</div>
      </div>
      <div class="story"><h4>Speed and accuracy</h4>
        <p class="compare"><b>${pct(1-w.p50CompletedSec/b.p50CompletedSec)} less time</b>at the median for completed answers. Wayfinder’s mean factual score was <strong>${w.factualScore.toFixed(3)}</strong> compared with <strong>${b.factualScore.toFixed(3)}</strong> for ReAct.</p>
        <p class="insight">${note}</p>
      </div></div>`,
    summary:`${groups[task]}. Wayfinder finished ${w.completed} and ReAct finished ${b.completed} of ${w.attempts}.`,
    table:[['System','Attempts','Completed','Factual score','Citation score','Median time','95th percentile'],
      ...[w,b].map((r,i)=>[i?'ReAct':'Wayfinder',r.attempts,r.completed,r.factualScore.toFixed(3),r.citationScore.toFixed(3),duration(r.p50CompletedSec),duration(r.p95CompletedSec)])],
    csv:[['group','system','attempts','completed','factual_score','citation_score','median_seconds','p95_seconds'],
      ...[w,b].map((r,i)=>[groups[task],i?'ReAct':'Wayfinder',r.attempts,r.completed,r.factualScore,r.citationScore,r.p50CompletedSec,r.p95CompletedSec])],
    filename:'wayfinder-'+records[task].bucket,
    links:[['Evaluation report',data.wayfinder.source],['AI Engineering','/engineering/']],
    method:`<p>I evaluated two agent designs on 40 matched tasks across 10 repositories. There was one run per system for each task. The completion rate includes all attempts. Quality and latency include completed answers only.</p>
      <p>Factual and citation scores are average judge scores on a 0–1 scale. The time bars use the slower median as their maximum. Lower time is better. Six ReAct runs failed and recorded zero tokens, so I excluded cost comparisons.</p>
      <p>Source data from my ${external(data.wayfinder.data,'Wayfinder evaluation runs')} on June 15, 2026.</p>`
  };
}
