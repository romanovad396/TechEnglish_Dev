// These drafts live only in memory. Do not send personal portfolio details to analytics or AI.
window.Portfolio=(()=>{
 const drafts={cv:{},project:{}};
 const escape=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const cv=[
  ['name','Name','Alex Rivera'],
  ['role','Target role','Junior frontend developer'],
  ['links','Contact and portfolio','Email · GitHub · Portfolio'],
  ['profile','Profile','I build accessible interfaces with TypeScript and React. I am looking for a role in a product team.',3],
  ['skills','Technical skills','TypeScript, HTML, CSS, Git, Playwright'],
  ['work','Experience and projects','Built a keyboard-friendly revision app for my study group. Added offline practice so learners could review on the train.',5],
  ['education','Education','BSc in Computer Science · Expected 2028',2],
  ['languages','Languages','English — intermediate · Spanish — native']
 ];
 const project=[
  ['title','App name','Debug Deck'],
  ['audience','Who is it for?','New teammates preparing for their first code review.'],
  ['problem','What will it help them do?','Learn the difference between review terms before opening a pull request.',2],
  ['pairs','Write at least three cards, one per line','patch | A small code change\nreview | Feedback on a proposed change\nmerge | Combine two branches',6],
  ['decision','Design decision','I chose a single HTML file so it can run offline. Progress resets when the page reloads.',3],
  ['test','Test report','I tested the last card. After I marked it as known, the app showed my score.',3],
  ['pitch','Your 30-second demo','Introduce the user, show one card, explain the result and name one improvement.',4]
 ];
 const deck=d=>(d.pairs||'').split(/\r?\n/).filter(s=>s.trim()).map(s=>s.split('|').map(p=>p.trim()));
 function valid(cards){
  return cards.length>=3&&cards.every(x=>x.length===2&&x.every(Boolean))&&new Set(cards.map(([x])=>x.toLowerCase())).size===cards.length;
 }
 function readme(d){
  return '# '+d.title+'\n\n'+d.problem+'\n\n## Audience\n'+d.audience+'\n\n## Run locally\nOpen index.html in a browser. No installation is needed. Reveal each definition, then mark the card as known or for review. Restart to try again.\n\n## Design\n'+d.decision+'\n\n## Test report\n'+d.test+'\n\n## Demo script\n'+d.pitch+'\n';
 }
 function resume(d,html){
  return cv.filter(([key])=>d[key]?.trim()).map(([key,label],i)=>{
   const value=d[key].trim(),heading=['name','role','links'].includes(key)?'':label;
   if(!html)return (heading?heading.toUpperCase()+'\n':'')+value;
   return (heading?'<h3>'+heading+'</h3>':'')+(key==='name'?'<h2>'+escape(value)+'</h2>':'<p>'+escape(value)+'</p>');
  }).join(html?'':'\n\n');
 }
 // Only fixed source is executed. All authored content is escaped as HTML text.
 function studyDeck(){
  const cards=[...document.querySelectorAll('li')],find=id=>document.getElementById(id);
  let index=0,score=0;
  function draw(){
   const end=index===cards.length;
   find('count').textContent=end?score+' / '+index+' known':(index+1)+' / '+cards.length;
   find('term').textContent=end?'Deck complete':cards[index].firstElementChild.textContent;
   find('meaning').textContent=end?'Try the deck again.':cards[index].lastElementChild.textContent;
   find('meaning').hidden=!end;
   find('flip').hidden=end;find('restart').hidden=!end;find('rate').hidden=true;
  }
  find('flip').onclick=()=>{find('meaning').hidden=false;find('flip').hidden=true;find('rate').hidden=false;find('yes').focus()};
  function rate(known){score+=Number(known);index++;draw();find(index===cards.length?'restart':'flip').focus()}
  find('yes').onclick=()=>rate(true);find('no').onclick=()=>rate(false);
  find('restart').onclick=()=>{index=0;score=0;draw();find('flip').focus()};
  draw();
 }
 function app(d){
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(d.title)}</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(ellipse at top,#343165,#0c1429);color:white;font:17px/1.5 system-ui;text-align:center;overflow-wrap:anywhere}main{padding:20px;width:min(100%,32rem)}b{color:#b6edff}h1{font-size:1.2rem}h2{margin:.5em 0}button{padding:12px 18px;border:0;border-radius:12px;background:#c2fa8b;color:#1a2736;font:inherit;cursor:pointer;margin:6px}#no{background:#d6ceff}</style></head>
<body><main><h1>${escape(d.title)}</h1><b id="count"></b><h2 id="term"></h2><p id="meaning"></p><button id="flip">Show definition</button><div id="rate"><button id="yes">I know it</button><button id="no">Review</button></div><button id="restart">Restart</button>
<ul hidden>${deck(d).map(([a,b])=>'<li><b>'+escape(a)+'</b><span>'+escape(b)+'</span></li>').join('')}</ul></main><script>(${studyDeck.toString()})();<\/script></body></html>`;
 }
 function download(name,content,type){
  const a=document.createElement('a');a.download=name;
  a.href=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}));a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 }
 function mount(host,mode,level){
  const isCV=mode==='cv',fields=isCV?cv:project,d=drafts[mode],simple=level[0]==='A';
  const title=isCV?'Developer résumé':'Build a flashcard app';
  const help=isCV?(simple?'Write your name, your skills and one thing you made.':'Choose a target role. For each project, explain what you built, how it worked and what changed. Use only evidence you can defend.'):(simple?'Name your app. Add three English words and their meanings. Test your app.':'Build an offline vocabulary deck for a specific audience. Test the scoring flow, document your design decisions and rehearse a live demo.');
  const button=(id,label)=>'<button type="button" class="wl-btn" data-output="'+id+'">'+label+'</button>';
  host.innerHTML=`<div class="wl-welcome"><div><small>PORTFOLIO / ${level}</small><h1>${title}</h1><p>${help}</p></div>${window.ByteArt(1,'type')}</div>
   <p class="wl-muted">Drafts stay in this tab until you reload or leave the page. Download your work before leaving. Examples are fictional.</p>
   <div class="wl-grid"><div class="wl-box">${fields.map(([name,label,placeholder,rows])=>`<label class="wl-field" data-nav>${label}${name==='pairs'?'<small>term | definition</small>':''}
   ${rows?`<textarea maxlength="4000" rows="${rows}" name="${name}" placeholder="${escape(placeholder)}">${escape(d[name])}</textarea>`:`<input type="text" maxlength="200" name="${name}" value="${escape(d[name])}" placeholder="${escape(placeholder)}">`}</label>`).join('')}</div>
   <div><section class="wl-box"><h2>${isCV?'Review your résumé':'Test your build'}</h2><div class="wl-checks" aria-live="polite"></div>
   <div class="wl-actions">${isCV?button('txt','Download résumé')+button('print','Print / PDF'):button('preview','Preview')+button('app','Download app')+button('doc','Download README')}</div>
   <p role="status"></p><div class="wl-preview"></div></section></div></div>`;
  const find=s=>host.querySelector(s),preview=find('.wl-preview');
  function update(){
   const cards=deck(d),ready=valid(cards)&&!!d.title?.trim();
   const all=keys=>keys.every(key=>d[key]?.trim());
   const checks=isCV?[
    [all(['name','role','links']),'Add your name, target role and contact details.'],
    [all(['skills','education']),'List relevant skills and education.'],
    [/\b(built|designed|created|tested|improved|fixed|reduced|developed|implemented|wrote|added|led|automated|maintained|delivered|launched)\b/i.test(d.work),'Use an action verb such as built, tested or improved.'],
    [all(['work'])&&d.work.trim().split(/\s+/).length>=12,'Describe a project in at least 12 words. Check the result yourself.']
   ]:[
    [ready,'Name the app and write at least three unique term | definition pairs.'],
    [all(['problem','audience']),'Describe the user and the problem.'],
    [all(['decision','test']),'Try a mix of known and missed cards, check the final score and restart. Document the test and your design choice.'],
    [all(['pitch']),'Write a short English pitch.']
   ];
   find('.wl-checks').innerHTML=checks.map(([yes,t])=>'<p>'+(yes?'✓ ':'○ ')+'<span data-nav>'+t+'</span></p>').join('')+'<small>Writing prompts only. Check accuracy and grammar yourself.</small>';
   find('[role=status]').textContent='';
   if(isCV){const output=resume(d,true);preview.innerHTML='<section id="resume-print" lang="en"'+(output?' data-no-i18n':'')+'>'+(output||'<span data-nav>Start writing to see your résumé.</span>')+'</section>';}
   else{
    find('[data-output=preview]').disabled=find('[data-output=app]').disabled=!ready;
    find('[data-output=doc]').disabled=!checks.every(([yes])=>yes);
    if(preview.firstChild&&preview.dataset.deck!==JSON.stringify([d.title,d.pairs]))preview.replaceChildren();
   }
  }
  host.oninput=e=>{if(e.target.name){d[e.target.name]=e.target.value;update()}};
  host.onclick=e=>{
   const id=e.target.dataset.output;if(!id)return;
   if(isCV&&!d.name?.trim()){find('[role=status]').textContent='Add your name first.';find('[name=name]').focus();return}
   if(id==='print')return window.print();
   if(id==='txt')return download('resume.txt',resume(d,false),'text/plain');
   if(id==='doc')return download('README.md',readme(d),'text/markdown');
   if(id==='app')return download('index.html',app(d),'text/html');
   if(id==='preview'){
    const frame=document.createElement('iframe');
    frame.title='Your flashcard app';frame.setAttribute('sandbox','allow-scripts');frame.srcdoc=app(d);
    preview.dataset.deck=JSON.stringify([d.title,d.pairs]);preview.replaceChildren(frame);frame.scrollIntoView({block:'nearest'});
   }
  };
  update();
 }
 return {mount,valid,deck,app,resume,readme};
})();
