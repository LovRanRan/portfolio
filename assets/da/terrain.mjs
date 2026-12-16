// A parametric dot surface, drawn in layers from the distant hills to the near ridge.
// This is decorative artwork, separate from the measured series in the case studies.
const clamp = n=>Math.max(0,Math.min(1,n));
const bump = (v,m,s)=>Math.exp(-(((v-m)/s)**2));
function height(x,z) {
  const ridge = .677 - z*.19+.04*Math.cos(z*5);
  const peak = 222 * bump(x, ridge, .128+.035*z) * bump(z,.37,.32);
  const shoulder = 94 * bump(x, .388-z*.053, .14) * bump(z, .29, .3);
  const right = 140 * bump(x, .97-z*.17, .16) * bump(z, .65, .36);
  const near = 98 * bump(x,.54+z*.29,.21) * bump(z,.88,.24);
  return peak + shoulder + right + near +
     18*Math.sin(x*14+z*7.8) + 12*Math.sin(x*28-z*8) + 8*Math.sin(x*8-z*20);
}
export function drawTerrain(draw) {
  const W=880;
  const crests=[];
  for(let row=0;row<103;row++){
    const z=row/102;
    const points=[];
    for(let col=-36;col<=202;col++){
      const x=.50+(col/178-.50)*(.98+.25*z)+.04*Math.sin(5*z)-.03*z;
      if(x<0||x>1.01) continue;
      const h=height(x,z);
      const y=222+z*224-h;
      const light=clamp(.6+(height(x+.01,z)-h)*.04-z*.34);
      const a=clamp(.13+.99*bump(z,.5,.35)+.25*bump(z,.86,.16))*
          clamp((x-.035)/.29)*clamp((445-y)/96);
      const r=(.78+z*.89+light*.29)*(.38+.62*clamp((x-.09)/.32));
      const color=[Math.round(17+47*light),Math.round(57+75*light),Math.round(176+78*light)];
      if(a>.01) points.push([x*W,y,r,color,a]);
    }
    if(row===26||row===53||row===76)crests.push([row,points]);
    draw.line(points,row);
  }
  for(const [i,zone] of [[0,[.29,.43]],[1,[.50,.74]],[2,[.81,.96]]]){
    const peak=crests[i][1].filter(p=>p[0]/W>=zone[0] && p[0]/W<=zone[1]).sort((a,b)=>a[1]-b[1])[0];
    draw.mark(peak[0],peak[1]);
  }
}
export function landscape(canvas){
  const ctx=canvas.getContext('2d');
  const render=()=>{
    const width=canvas.clientWidth;
    if(!width) return;
    const scale=Math.min(3,Math.max(1.5,window.devicePixelRatio))*width/880;
    canvas.width=Math.round(880*scale);canvas.height=Math.round(450*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=c;ctx.fill()};
    drawTerrain({
      line(points,row) {
        // Let the back of each ridge fade away behind the next.
        if(row%3===0 && points.length){
          ctx.beginPath();
          for(const [x,y] of points)ctx.lineTo(x,y+1);
          ctx.lineTo(900,460);ctx.lineTo(0,460);ctx.closePath();
          ctx.globalCompositeOperation='destination-out';ctx.fillStyle='rgba(0,0,0,.117)';ctx.fill();
          ctx.globalCompositeOperation='source-over';
        }
        for(const [x,y,r,c,a] of points)dot(x,y,r,'rgba('+c.join(',')+','+a+')');
      },
      mark(x,y){
        ctx.lineWidth=1;ctx.strokeStyle='#285efe77';ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(x,y-45);ctx.lineTo(x,y+38);ctx.stroke();ctx.setLineDash([]);
        dot(x,y,12,'#2759FF28');dot(x,y,6.3,'white');dot(x,y,4.3,'#174bee');
      }
    });
  };
  let last=0;
  const observer=new ResizeObserver(()=>{ if(canvas.clientWidth!==last){last=canvas.clientWidth;render()} });
  observer.observe(canvas);
  render();
}
