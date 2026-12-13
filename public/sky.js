(()=>{
 const body=document.body, quiet=body.dataset.sky==='quiet';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const isDay=()=>body.classList.contains('light');
 let toggle;
 if(!quiet){
   toggle=document.createElement('button');
   toggle.id='sky-theme';
   toggle.type='button';
   document.querySelector('header nav').append(toggle);
   try{body.classList.toggle('light',localStorage.getItem('te-sky')==='light')}catch{}
   toggle.onclick=()=>body.classList.toggle('light');
 }
 function theme(){
   const light=isDay();
   if(toggle){
     toggle.setAttribute('aria-label',light?'Включить тёмную тему':'Включить светлую тему');
     toggle.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">'+
       (light?'<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>')+'</svg>';
   }
   if(!quiet||document.querySelector('.shell:not([hidden])')){
     try{localStorage.setItem('te-sky',light?'light':'dark')}catch{}
   }
 }
 theme();
 const sky=document.createElement('canvas');
 sky.id='sky';
 sky.setAttribute('aria-hidden','true');
 body.prepend(sky);
 const ctx=sky.getContext('2d');
 if(!ctx)return;
 let stars,links,w,h,frame,time=0,last=0,seed;
 const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 const mouse={x:0,y:0,active:false};
 // Normalized paths for Cassiopeia, the Dipper and Orion.
 const shapes=[
   [[0,0],[.19,.28],[.42,.12],[.65,.36],[1,.06]],
   [[0,0],[.22,.02],[.37,.15],[.55,.16],[.62,.43],[.95,.4],[1,.1],[.55,.16]],
   [[.08,0],[.86,.12],[.56,.49],[.44,.53],[.32,.57],[.08,0],[.32,.57],[0,1],[.85,.93],[.56,.49]]
 ];
 function star(x,y,r,bright=false){
   const p={x,y,r,bright,phase:rand()*6.28,depth:.25+rand()*.75,dx:0,dy:0};
   stars.push(p);return p;
 }
 function group(index,x,y,span,angle){
   let prev;
   const nodes=new Map();
   for(const [u,v] of shapes[index]){
     const key=u+","+v;
     const a=nodes.get(key)||star(x+span*(u*Math.cos(angle)-v*Math.sin(angle)),y+span*(u*Math.sin(angle)+v*Math.cos(angle)),1.6+rand(),true);
     nodes.set(key,a);
     if(prev&&!links.some(([from,to])=>from===a&&to===prev))links.push([prev,a]);
     prev=a;
   }
 }
 function resize(){
   w=innerWidth;h=innerHeight;
   const scale=Math.min(devicePixelRatio||1,2);
   sky.width=w*scale;sky.height=h*scale;ctx.setTransform(scale,0,0,scale,0,0);
   seed=497;stars=[];links=[];
   const count=Math.min(520,Math.round(w*h/(quiet?4400:2450)));
   for(let i=0;i<count;i++)star(rand()*w,rand()*h,.4+rand()**3*1.25);
   const unit=Math.min(w*.27,h*.32,286);
   group(0,w*.48,h*.12,unit,-.19);
   group(1,w*.05,h*.72,unit,.16);
   group(2,w*.96-unit*.68,h*(body.dataset.sky==='entry' ? .32:.60),unit*.64,-.14);
   if(w>800)group(1,w*.76,h*.19,unit*.84,-.26);
   restart();
 }
 function line(a,b,alpha){
   ctx.globalAlpha=alpha;ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke();
 }
 function draw(dt){
   ctx.clearRect(0,0,w,h);
   const light=isDay(), motion=reduced.matches?0:quiet ? .45:1;
   const radius=Math.min(w*.36,quiet?145:215);
   const near=[];
   for(const p of stars){
     const k=motion*p.depth, phase=time*.38+p.phase;
     const x=p.x+Math.cos(phase)*k*13,y=p.y+Math.sin(phase*.87)*k*10;
     const dx=mouse.x-x,dy=mouse.y-y,d=Math.hypot(dx,dy);
     const pull=mouse.active?Math.max(0,1-d/radius):0;
     const ease=1-Math.exp(-dt*(pull?9:4));
     p.dx+=(dx*pull*k*.95-p.dx)*ease;
     p.dy+=(dy*pull*k*.95-p.dy)*ease;
     p.sx=x+p.dx*(motion?1:0);p.sy=y+p.dy*(motion?1:0);p.pull=pull;
     if(pull>.33&&motion)near.push(p);
   }
   ctx.strokeStyle=light?'#5853ab':'#96caff';ctx.lineWidth=1;
   for(const [a,b] of links)line(a,b,.34+.34*a.pull);
   // Connect nearby stars to each other, keeping the cursor itself free.
   near.sort((a,b)=>b.pull-a.pull);
   for(let i=1;i<Math.min(near.length,12);i++){
     const a=near[i];let closest,dist=radius*.46;
     for(let j=0;j<i;j++){
       const b=near[j],d=Math.hypot(a.sx-b.sx,a.sy-b.sy);
       if(d<dist){closest=b;dist=d}
     }
     if(closest)line(a,closest,(a.pull-.33)*.76*motion);
   }
   for(const p of stars){
     const x=p.sx,y=p.sy,r=p.r+motion*p.pull*1.25;
     const color=light?(p.depth>.6?'#435ab2':'#7946b4'):(p.depth>.6?'#cbf6ff':'#d9cdff');
     if(p.bright||r>1.95){
       const glow=ctx.createRadialGradient(x,y,0,x,y,r*6);
       glow.addColorStop(0,light?'#8866ef77':'#86cfff99');glow.addColorStop(1,'#809fff00');
       ctx.globalAlpha=.95;ctx.fillStyle=glow;ctx.fillRect(x-r*6,y-r*6,r*12,r*12);
       ctx.fillStyle=light?color:'#fff';
       ctx.beginPath();
       for(let j=0;j<8;j++){
         const len=r*(j%2 ? .55:2.6);
         ctx.lineTo(x+Math.cos(j*Math.PI/4)*len,y+Math.sin(j*Math.PI/4)*len);
       }
       ctx.closePath();ctx.fill();
     }
     ctx.fillStyle=color;ctx.globalAlpha=p.bright?1:Math.min(1,.27+.4*p.depth+.16*Math.sin(time*1.2+p.phase)+p.pull);
     ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
   }
 }
 function loop(now){
   if(now-last>=(quiet?40:22)){
     const dt=Math.min(.06,(now-last)/1000);time+=dt;last=now;draw(dt);
   }
   frame=requestAnimationFrame(loop);
 }
 function restart(){
   cancelAnimationFrame(frame);
   if(document.hidden)return;
   mouse.active=false;draw(0);
   if(!reduced.matches)frame=requestAnimationFrame(loop);
 }
 addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.active=true},{passive:true});
 const leave=()=>mouse.active=false;
 addEventListener('pointerout',e=>{if(!e.relatedTarget)leave()});
 addEventListener('pointercancel',leave);
 addEventListener('pointerup',e=>{if(e.pointerType==='touch')leave()});
 addEventListener('blur',leave);
 addEventListener('resize',resize);
 document.addEventListener('visibilitychange',restart);
 reduced.addEventListener('change',restart);
 new MutationObserver(()=>{theme();restart()}).observe(body,{attributes:true,attributeFilter:['class']});
 resize();
})();
