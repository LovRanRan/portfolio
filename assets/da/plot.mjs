import { pct } from './analysis.mjs';

// The line chart and its keyboard-accessible columns share one coordinate system.
export function drawChart(area,rows,selected) {
  const width=area.clientWidth, height=area.clientHeight;
  if(!width || !height) return;
  const step=(width-31)/rows.length;
  const x=i=>31+(i+.5)*step;
  const y=r=>height-29-(height-43)*r/.8;
  const scale=[0,.2,.4,.6,.8];
  const series=(field,color)=>{
    const points=rows.map((r,i)=>[x(i),y(r[field])]);
    const line=points.map(p=>p.join(',')).join(' ');
    return `${field==='coverage'?`<polygon points="${x(0)},${y(0)} ${line} ${x(5)},${y(0)}" fill="url(#fade)"/>`:''}
      <polyline points="${line}" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" fill="none"/>
      ${points.map(([cx,cy],i)=>`<circle cx="${cx}" cy="${cy}" r="${i===selected?5.6:3.8}" fill="${i===selected?color:'#fff'}" stroke="${i===selected?'white':color}" stroke-width="2.2"/>`).join('')}`;
  };
  const focused=area.contains(document.activeElement)?document.activeElement.dataset.window:null;
  area.innerHTML=`<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
    <defs><linearGradient id="fade" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#2458f1" stop-opacity=".13"/><stop offset="1" stop-color="#2458f1" stop-opacity=".005"/></linearGradient></defs>
    ${scale.map(v=>`<path d="M33 ${y(v)}H${width-2}" fill="none" stroke="#d9e0ec" stroke-dasharray="${v?'4 4':'none'}"/><text x="25" y="${y(v)+4}" fill="#60718b" font-size="11" text-anchor="end">${Math.round(v*100)}%</text>`).join('')}
    <path d="M${x(selected)} ${y(.8)}V${y(0)}" fill="none" stroke="#8ba9fa" stroke-dasharray="4,4"/>
    ${series('coverage','#2355e7')}${series('workload','#008b81')}
    </svg>${rows.map((r,i)=>`<button type="button" class="point" style="left:${x(i)-step/2}px;width:${step}px" data-window="${i}" aria-pressed="${selected===i}"
       aria-label="${r.months}-month window, ${pct(r.coverage)} of defaults, ${pct(r.workload)} of cardholders"><span>${r.months}${width>274?' mo':'m'}</span></button>`).join('')}
       <div class="tooltip" aria-hidden="true" hidden></div>`;
  const tooltip=area.querySelector('.tooltip');
  const hide=()=>{tooltip.hidden=true};
  area.querySelectorAll('.point').forEach((button,i)=>{
    function show() {
      const r=rows[i];
      tooltip.innerHTML=`<b>${r.period}</b><div>Coverage <span>${pct(r.coverage)}</span></div><div>Workload <span>${pct(r.workload)}</span></div>`;
      tooltip.hidden=false;
      const left=x(i)+12+tooltip.offsetWidth>width?x(i)-tooltip.offsetWidth-12:x(i)+12;
      tooltip.style.left=Math.max(0,left)+'px';
    }
    button.onpointerenter=e=>{if(e.pointerType==='mouse')show()};
    button.onpointerleave=hide;
    button.onfocus=()=>{if(button.matches(':focus-visible'))show()};
    button.onblur=hide;
    button.onkeydown=e=>{if(e.key==='Escape'&&!tooltip.hidden){hide();e.stopPropagation();e.preventDefault()}};
    if(focused===String(i)) button.focus({preventScroll:true});
  });
}
