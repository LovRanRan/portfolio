import { icon } from './icons.mjs';
import { landscape } from './terrain.mjs';
import { credit, customers, performancePanel } from './panels.mjs';
import { formatCSV } from './analysis.mjs';
import { drawChart } from './plot.mjs';

const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
if (['#writing','#ask','#stack','#about','#skills'].includes(location.hash)) {
  location.replace('/engineering/'+location.hash);
}
$$('[data-icon]').forEach(node=>{node.outerHTML=icon(node.dataset.icon)});

const toggle=$('.toggle');
function menu(open){
  $('#nav').classList.toggle('open',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.innerHTML=icon(open?'close':'menu');
}
toggle.onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('click',event=>{
  if($('#nav').classList.contains('open')&&!toggle.contains(event.target)&&!event.composedPath().includes(toggle))menu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('#nav').classList.contains('open')){menu(false);toggle.focus()}
});
matchMedia('(max-width:760px)').onchange=()=>menu(false);

const contact=$('#contact-dialog');
$('#get-in-touch').onclick=e=>{
  e.preventDefault();
  $('#copy-state').textContent='';
  contact.showModal();
};
$('[data-close]').onclick=()=>contact.close();
$('#copy').onclick=async()=>{
  const state=$('#copy-state');
  try{
    await navigator.clipboard.writeText('davidzhou0716@gmail.com');
    state.textContent='Email address copied';
  } catch {
    const range=document.createRange();
    range.selectNodeContents($('.emailrow a'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    state.textContent='Email selected. Copy it with Ctrl+C or ⌘C.';
  }
};
for(const dialog of $$('dialog')) {
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
}

const projectTabs=$$('[role="tab"]');
const panel=$('#dashboard'), expanded=$('#expanded');
const projects={credit,retail:customers,ai:performancePanel};
const permalinks={credit:'#credit-risk',retail:'#customer-segmentation',ai:'#ai-performance'};
const state={windowIndex:3,band:0,segment:0,task:0};
let current='credit', view, showData=false;
const sizeObserver=new ResizeObserver(([entry])=>{
  if(entry.target.isConnected && current==='credit') drawChart(entry.target,view.rows,state.windowIndex);
});
function fullscreenButton() {
  const label=expanded.open?'Close full screen':'Expand dashboard';
  const button=$('[data-expand]');
  button.title=label;
  button.setAttribute('aria-label',label);
  button.innerHTML=icon(expanded.open?'close':'expand');
}
function renderHeader(){
  $('#dash-title').textContent=view.title;
  $('#subtitle').textContent=view.subtitle;
  $('#controls').innerHTML=view.controls+'<button class="icon-btn" data-expand></button>';
  fullscreenButton();
}
function renderData(){
  const [headers,...rows]=view.table;
  $('#panel-footer').innerHTML=`<div class="panel-foot">
    <button class="inline-row" aria-expanded="${showData}" aria-controls="method" data-method>${icon('info')}Data &amp; methodology ${icon('chevron')}</button>
    <div class="foot-links">
      ${view.links.map(([label,url])=>`<a class="link" href="${url}" target="_blank" rel="noopener">${label} ${icon('diagonal')}</a>`).join('')}
      <button class="link" data-csv>Download CSV ${icon('download')}</button>
    </div></div>
    <section id="method" class="method" ${showData?'':'hidden'}>
      <h4>How I measured it</h4>${view.method}
      <div class="table-scroll" tabindex="0" role="region" aria-label="${view.title} data">
        <table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((row,i)=>`<tr class="${i===view.highlight?'highlight':''}">${row.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>
      </div>
    </section>`;
}
function update(newTab=false){
  view=projects[current](state);
  if(newTab)renderHeader();
  else for(const el of $$('select[data-key]'))el.value=state[el.dataset.key];
  sizeObserver.disconnect();
  $('#content').innerHTML=view.body;
  const chart=$('.plotarea');
  if(chart) {
    drawChart(chart,view.rows,state.windowIndex);
    sizeObserver.observe(chart);
  }
  renderData();
  $('#live').textContent=view.summary;
}
function choose(tab,link=true){
  if(tab.id===current)return;
  current=tab.id;
  if(link)history.replaceState(null,'',permalinks[current]);
  for(const el of projectTabs){
    el.setAttribute('aria-selected',String(el===tab));
    el.tabIndex=el===tab?0:-1;
  }
  showData=false;
  panel.setAttribute('aria-labelledby',current);
  update(true);
}
projectTabs.forEach((tab,i)=>{
  tab.onclick=()=>choose(tab);
  tab.onkeydown=e=>{
    const next={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
    if(next==null) return;
    e.preventDefault();
    projectTabs[next].focus();
    choose(projectTabs[next]);
  };
});

panel.addEventListener('change',e=>{
  const el=e.target;
  if(!el.matches('select[data-key]'))return;
  state[el.dataset.key]=Number(el.value);
  update();
});
panel.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn) return;
  if(btn.hasAttribute('data-method')){
    showData=!showData;
    btn.setAttribute('aria-expanded',String(showData));
    $('#method').hidden=!showData;
  } else if(btn.hasAttribute('data-expand')){
    if(expanded.open){expanded.close();return}
    $('#panel-slot').style.minHeight=panel.offsetHeight+'px';
    expanded.append(panel);
    expanded.showModal();
    fullscreenButton();
    btn.focus({preventScroll:true});
  } else if(btn.hasAttribute('data-csv')){
    const csv=new Blob(['\ufeff',formatCSV(view.csv)],{type:'text/csv;charset=utf-8'});
    const download=document.createElement('a');
    download.download='david-zhou-'+view.filename+'.csv';
    const url=URL.createObjectURL(csv);
    download.href=url;
    document.body.append(download);
    download.click();
    download.remove();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
  } else if(btn.hasAttribute('data-window')||btn.hasAttribute('data-segment')){
    const byMonth=btn.hasAttribute('data-window');
    const n=Number(byMonth?btn.dataset.window:btn.dataset.segment);
    state[byMonth?'windowIndex':'segment']=n;
    update();
    if(!e.detail) $(byMonth?`[data-window="${n}"]`:`[data-segment="${n}"]`).focus({preventScroll:true});
  }
});
expanded.onclose=()=>{
  $('#panel-slot').append(panel);
  $('#panel-slot').style.minHeight='';
  fullscreenButton();
  $('[data-expand]').focus({preventScroll:true});
};
update(true);
function openLinkedProject(){
  const tab=projectTabs.find(t=>permalinks[t.id]===location.hash);
  if(!tab)return;
  choose(tab,false);
  $('#projects').scrollIntoView({behavior:'instant'});
}
window.addEventListener('hashchange',openLinkedProject);
openLinkedProject();
landscape($('#terrain'));
