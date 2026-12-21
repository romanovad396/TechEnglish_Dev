(()=>{
 const body=document.body, quiet=body.dataset.sky==='quiet';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const coarse=matchMedia('(pointer: coarse)');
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
     toggle.setAttribute('aria-label',light?'Use dark theme':'Use light theme');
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
 // Reuse two small glow textures instead of allocating a gradient for every bright star on every frame.
 const glows=[false,true].map(light=>{
   const sprite=document.createElement('canvas');sprite.width=sprite.height=64;
   const g=sprite.getContext('2d');
   const glow=g.createRadialGradient(32,32,0,32,32,32);
   glow.addColorStop(0,light?'#8866ef77':'#86cfff99');glow.addColorStop(1,'#809fff00');
   g.fillStyle=glow;g.fillRect(0,0,64,64);return sprite;
 });
 let stars,links,w,h,frame,time=0,last=0,seed;
 const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 const mouse={x:0,y:0,active:false,touch:false,strength:0};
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
   // The mobile address bar changes innerHeight during a swipe.
   const width=sky.clientWidth,height=sky.clientHeight;
   const scale=Math.min(devicePixelRatio||1,coarse.matches?1.5:2);
   if(w===width&&h===height&&sky.width===Math.floor(width*scale)&&sky.height===Math.floor(height*scale))return;
   w=width;h=height;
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
   const radius=mouse.touch?(quiet?160:195):Math.min(w*.36,quiet?145:215);
   mouse.strength+=((mouse.active?1:0)-mouse.strength)*(1-Math.exp(-dt*(mouse.active?23:6)));
   const near=[];
   for(const p of stars){
     const k=motion*p.depth, phase=time*.38+p.phase;
     const x=p.x+Math.cos(phase)*k*13,y=p.y+Math.sin(phase*.87)*k*10;
     const dx=mouse.x-x,dy=mouse.y-y,d=Math.hypot(dx,dy);
     const pull=mouse.strength*Math.max(0,1-d/radius);
     const gain=mouse.touch?1.55:.95;
     const ease=1-Math.exp(-dt*(pull>.05?(mouse.touch?17:9):4));
     p.dx+=(dx*pull*k*gain-p.dx)*ease;
     p.dy+=(dy*pull*k*gain-p.dy)*ease;
     p.sx=x+p.dx*(motion?1:0);p.sy=y+p.dy*(motion?1:0);p.pull=pull;
     if(pull>.33&&motion)near.push(p);
   }
   ctx.strokeStyle=light?'#5853ab':'#96caff';ctx.lineWidth=1;
   for(const [a,b] of links)line(a,b,.34+.34*a.pull);
   // Connect nearby stars to each other, keeping the cursor itself free.
   if(mouse.touch&&mouse.strength>.015&&motion){
     // A small constellation follows the fingertip even in a sparse patch.
     const points=[];
     for(let i=0;i<5;i++){
       const angle=i*1.26+time*.45;
       const radius=(i%2?52:34)*mouse.strength;
       const pt={sx:mouse.x+Math.cos(angle)*radius,sy:mouse.y+Math.sin(angle)*radius};
       if(i)line(points[i-1],pt,.5*mouse.strength);
       points.push(pt);
       ctx.globalAlpha=mouse.strength;
       ctx.fillStyle=light?'#6151b0':'#cefaff';
       ctx.beginPath();ctx.arc(pt.sx,pt.sy,1.9,0,Math.PI*2);ctx.fill();
     }
   }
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
       ctx.globalAlpha=.95;ctx.drawImage(glows[light?1:0],x-r*6,y-r*6,r*12,r*12);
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
   // On touch devices render fewer idle frames; animate more often while following the finger.
   const interval=coarse.matches?(mouse.active||mouse.strength>.03?30:75):(quiet?40:22);
   if(now-last>=interval){
     const dt=Math.min(.12,(now-last)/1000);time+=dt;last=now;draw(dt);
   }
   frame=requestAnimationFrame(loop);
 }
 function restart(){
   cancelAnimationFrame(frame);
   if(document.hidden)return;
   mouse.active=false;mouse.strength=0;last=performance.now();draw(0);
   if(!reduced.matches)frame=requestAnimationFrame(loop);
 }
 function follow(point,touch){
   if(reduced.matches)return;
   mouse.x=point.clientX;mouse.y=point.clientY;
   mouse.touch=touch;mouse.active=true;
 }
 const leave=()=>mouse.active=false;
 // Native scrolling cancels pointer streams. Passive touch events keep tracking
 // the finger without preventing scrolling, tapping or pinch zoom.
 const touch=e=>e.touches.length===1?follow(e.touches[0],true):leave();
 for(const type of ['touchstart','touchmove','touchend','touchcancel']){
   addEventListener(type,touch,{passive:true,capture:true});
 }
 addEventListener('pointermove',e=>{if(e.pointerType!=='touch')follow(e,false)},{passive:true});
 addEventListener('pointerout',e=>{if(e.pointerType!=='touch'&&!e.relatedTarget)leave()});
 addEventListener('pointercancel',e=>{if(e.pointerType!=='touch')leave()});
 addEventListener('blur',leave);
 addEventListener('resize',resize);
 document.addEventListener('visibilitychange',restart);
 reduced.addEventListener('change',restart);
 coarse.addEventListener('change',resize);
 let day=isDay();
 new MutationObserver(()=>{if(isDay()!==day){day=isDay();theme();restart()}}).observe(body,{attributes:true,attributeFilter:['class']});
 resize();
})();
