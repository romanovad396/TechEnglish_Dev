(() => {
  'use strict';
  const code = [
    {
      title:'Read a cache guard',file:'cache.ts',lines:['const cached = cache.get(key);','if (cached !== undefined) {','  // Return the stored result.','  return cached;','}','return compute(key);'],
      question:'What does this function do when it finds a cached value?',
      choices:['It deletes the cached value.','It returns the stored result.','It computes the result again.'],correct:1,
      note:'The return statement ends the call before compute(key) runs.',
      source:'Infotech · Unit 24, Program design and computer languages'
    },
    {
      title:'Write a pull request comment',file:'profile.ts',lines:['async function profile(id) {','  // ___ the response before reading it.','  const response = await fetch(url(id));','  return response.json();','}'],
      question:'Complete the instruction with a verb or phrase meaning to stay until the result arrives.',answers:['Await','Wait for'],
      note:'Use await with a direct object or wait for with an object.',
      source:'Round-Up 5 · Unit 14, Prepositions'
    },
    {
      title:'Explain a code change',file:'users.ts',lines:['// Before: fetch every profile separately.','// Now: fetch all profiles in one request.','const users = await fetchProfiles(ids);'],
      question:'Which pull request summary explains the effect of the change?',
      choices:['The change has reduced the number of requests.','The change has reducing the number of requests.','The change has reduce the number of requests.'],correct:0,
      note:'Use has with the past participle reduced to describe a result that matters now.',
      source:'Round-Up 5 · Unit 1, Present Forms'
    }

    ,{
      title:'Describe a fallback value',file:'settings.js',lines:['const timeout = config.timeout ?? 5000;','// Keep zero; use the default only for null or undefined.'],
      question:'Which sentence correctly describes the fallback?',
      choices:['The default is used only when the value is null or undefined.','The default is used whenever the value is zero.','The default is always used.'],correct:0,
      note:'The operator ?? keeps zero and uses the fallback only for null or undefined.',
      source:'Original IT example · SDD Appendix B, Round-Up 5 Unit 6 (Passive Voice)'
    },
    {
      title:'Describe a validation rule',file:'validation.js',lines:['const isValid = email.includes("@");','// Reject the input if the check fails.'],
      question:'Complete the sentence: The input is ___ if the check fails. (reject)',
      answers:['rejected'],
      note:'Present Simple Passive: is + past participle. Reject → rejected. This is a simplified check, not complete email validation.',
      source:'Original IT example · SDD Appendix B, Round-Up 5 Unit 6 (Passive Voice)'
    },
    {
      title:'Read an immutable update',file:'tasks.js',lines:['const updated = tasks.map(task =>','  task.id === id ? { ...task, done: true } : task',');'],
      question:'Which description is accurate?',
      choices:['Every task is marked as done.','A new array is created, and matching tasks are marked as done.','The original array is sorted.'],correct:1,
      note:'The function maps each item into a new array. Only matching tasks change.',
      source:'Original IT example · SDD Appendix B, Round-Up 5 Unit 6 (Passive Voice)'
    }
  ];
  const docs=[
    {
      title:'Read a file as text',file:'pathlib.Path.read_text',excerpt:'Open the file in text mode, read it, and close the file.',
      glossary:[['text mode','reading characters instead of raw bytes'],['close','release a file after using it']],
      question:'Who closes the file after read_text() finishes?',choices:['The caller must close it manually.','The operating system closes it only on shutdown.','The method closes it.'],correct:2,
      note:'The method opens, reads and closes the file. The caller does not need a separate close operation.',method:'read_text'
    },
    {
      title:'Read a directory listing',file:'pathlib.Path.iterdir',excerpt:"The children are yielded in arbitrary order, and the special entries '.' and '..' are not included.",
      glossary:[['yield','produce one item at a time'],['arbitrary order','no particular sequence'],['entry','an item inside a directory']],
      question:'Which statement follows from this description?',choices:['Entries always appear in alphabetical order.','The order of entries is unspecified.','The listing includes the parent directory entry.'],correct:1,
      note:'Arbitrary order means the method makes no promises about the order. Sort the items separately if you need to.',method:'iterdir'
    },
    {
      title:'Replace a file suffix',file:'pathlib.PurePath.with_suffix',excerpt:'Return a new path with the file suffix changed.',
      glossary:[['suffix','file extension'],['return a new path','produce a new path value']],
      question:'Given Path("report.csv").with_suffix(".json"), what does the method return?',choices:['A new path ending in report.json.','The contents of report.csv as JSON.','A renamed file saved to disk.'],correct:0,
      note:'The call returns a path ending in report.json. It neither writes nor renames a file on disk.',method:'with_suffix'
    }
  ];
  const interview=[
    {
      title:'Introduce yourself',speaker:'Tell me about yourself and the kind of software you build.',words:['I work on…','My main focus is…','Recently, I…'],
      question:'Introduce yourself in two to four sentences. Name your role, project and one task.',
      model:'I’m a backend developer working on a booking platform. My main focus is API reliability. Recently, I added retries to our notification service.',
      rubric:'Mention your role and show what you personally contributed.',source:'Infotech · Unit 26, Jobs in ICT'
    },
    {
      title:'Describe a technical decision',speaker:'How did you choose between caching the results and speeding up the query?',words:['We considered…','The main trade-off was…','We chose… because…'],
      question:'Compare two approaches and explain your choice in two to four sentences.',
      model:'We considered caching the results, but stale data could confuse our users. We optimized the query instead because the dashboard needed fresh numbers.',
      rubric:'Include both options, a constraint and your reason for choosing one option.',source:'Round-Up 5 · Unit 12, Comparisons'
    },
    {
      title:'Reflect on an incident',speaker:'Tell me about a production issue. What would you do differently next time?',words:['When we noticed…','I found that…','Next time, I would…'],
      question:'Describe a past incident, your response and one improvement you would make.',
      model:'A deployment slowed down our search endpoint. I traced the delay to an unindexed column and rolled back the change. Next time, I would test the query on a larger dataset.',
      rubric:'Use the past simple for the incident and would with a base verb for a proposed improvement.',source:'Round-Up 5 · Units 2 & 7, Past Forms / Conditionals'
    }
  ];
  // Append only. Existing users keep their saved answers and cursor.
  code.push(
    {
      title:'Read an early return',file:'draft.ts',lines:['function save(title: string) {','  if (!title.trim()) return false;','  return store(title);','}'],
      question:'What happens when the title contains only spaces?',
      choices:['The function stores an empty title.','The function stops before calling store.','The function removes spaces and stores the result.'],correct:1,
      note:'The guard returns false for a blank title. The call to store is skipped.'
    },
    {
      title:'Make a precise comparison',file:'plans.js',lines:['const eligible = members.filter(m => m.days >= 30);'],
      question:'Complete the comment with two words. Include members with ___ thirty days of activity. The boundary is included.',
      answers:['at least','no fewer than','a minimum of'],note:'At least includes exactly thirty. More than would exclude that boundary.'
    },
    {
      title:'Explain a failing test',file:'cart.test.js',lines:['const total = prices => prices.reduce((a, b) => a + b);','expect(total([])).toBe(0);'],
      question:'Choose the most useful review comment for this test.',
      choices:['The function already returns zero for an empty list.','Please remove this case because empty lists never matter.','Could we pass zero as the initial value so an empty list has a defined total?'],correct:2,
      note:'An empty array has no first value for reduce to use. Suggest a concrete fix and explain which case it covers.'
    },
    {
      title:'Read a data query',file:'recent.sql',lines:['SELECT team, COUNT(*) AS resolved','FROM issues','WHERE status = \'closed\'','GROUP BY team','HAVING COUNT(*) >= 5;'],
      question:'Which sentence would you put above this dashboard?',
      choices:['Teams with at least five closed issues, with their closed issue counts.','The five teams with the most open issues.','All teams, including those with no resolved issues.'],correct:0,
      note:'The filter keeps closed issues, then the grouped count selects teams. There is no top-five limit.'
    }
  );
  docs.push(
    {
      title:'Follow a cursor',file:'GET /tasks',excerpt:'Read next_cursor from each response. Pass it unchanged as cursor in the next request. Stop only when next_cursor is null. A page may contain no items.',
      glossary:[['cursor','a marker for the next page'],['unchanged','without editing the value']],
      question:'The result is empty but next_cursor is abc. What should the client do?',
      choices:['Stop because the page is empty.','Fetch the next page with cursor=abc.','Restart from the first page.'],correct:1,
      note:'Only a null cursor signals the end. The number of items on one page is independent of that signal.'
    },
    {
      title:'Read a job receipt',file:'POST /reports',excerpt:'On acceptance the endpoint returns a job ID. Poll the status URL until the state becomes ready or failed. A download link appears only in the ready state.',
      glossary:[['poll','check repeatedly'],['receipt','confirmation that a request was received']],
      question:'What does receiving a job ID guarantee?',
      choices:['The report is ready.','The report will eventually succeed.','The request has been accepted.'],correct:2,
      note:'Acceptance is the first step. Generation can still fail before a link is available.'
    },
    {
      title:'Respect a configuration override',file:'CONFIG.md',excerpt:'A command-line flag overrides the environment variable. The configuration file is consulted only if neither is present. The default output format is text.',
      glossary:[['override','take precedence over another value'],['neither','not one and not the other']],
      question:'The file says csv, the environment says json and there is no flag. What format will the tool use?',
      answers:['json'],note:'Without a flag, the environment variable wins over the file and the default.'
    },
    {
      title:'Reason about compatibility',file:'CHANGELOG.md',excerpt:'Version 3 adds optional labels. Readers must ignore unrecognised fields. Writers must include a unit for new measurements. Historical records may omit units.',
      glossary:[['omit','leave out'],['historical','created before this version']],
      question:'Which requirement should appear in the migration checklist?',
      choices:['Reject older records with no unit.','Require units on new measurements and tolerate old records without them.','Require every writer to supply a label.'],correct:1,
      note:'Must marks a requirement. May allows the exception for historical records. Optional labels remain optional.'
    }
  );
  docs.push(
    {"title":"Read a validation result","file":"schema.safeParse()","excerpt":"a plain result object containing either the successfully parsed data or a ZodError","glossary":[["parsed data","data that passed validation"],["result object","an object that reports success or failure"],["validation","checking data against rules"]],"question":"A presentation title fails validation. What does safeParse() return?","choices":["A result object containing a ZodError.","A valid presentation with an empty title.","The ID of the presentation in the database."],"correct":0,"note":"When validation fails, safeParse returns success: false and an error. The editor can check that result before sending data to the server.","source":"Zod · Basics · MIT","url":"https://zod.dev/basics#handling-errors"},
    {"title":"Read about a pending request","file":"PocketBase JS SDK","excerpt":"The SDK client will auto cancel duplicated pending requests for you.","glossary":[["pending request","a request that has not finished yet"],["duplicated","sent again while the earlier request is still running"],["cancel","stop before completion"]],"question":"Two identical list requests overlap under the default settings. What happens to the first pending request?","choices":["It is written to the database as a new record.","It is cancelled by the SDK.","It waits for the second request to finish."],"correct":1,"note":"By default, the SDK cancels an earlier matching request that is still running. Debouncing is different: it waits for a pause before sending a request.","source":"PocketBase JavaScript SDK · Auto cancellation · MIT","url":"https://github.com/pocketbase/js-sdk/blob/master/README.md#auto-cancellation"}
  );
  interview.push(
    {
      title:'Explain your first project',speaker:'You have no industry experience yet. What did you build during your studies?',
      words:['For a class project…','I was responsible for…','I tested it by…'],
      question:'Choose a real project. Explain the user need, your own contribution and how you tested it.',
      model:'My classmates wanted to review terms on the bus. I built an offline card deck and checked that it worked with the network switched off.',
      rubric:'A small, verifiable contribution is enough. Name the user, the change you made and one check.'
    },
    {
      title:'Defend a résumé bullet',speaker:'Your résumé says you improved performance. How did you measure the improvement?',
      words:['The baseline was…','I kept … constant.','One limitation was…'],
      question:'Describe the comparison and one limitation. If you lack measurements, explain what you could test.',
      model:'I removed a duplicate request and verified the request count in the browser. I did not measure page load time, so I would avoid claiming a speedup.',
      rubric:'Separate a measured fact from an expected benefit. Do not invent numbers.'
    },
    {
      title:'Disagree constructively',speaker:'Tell me about a review comment you initially disagreed with.',
      words:['My concern was…','We compared…','I changed my mind when…'],
      question:'Explain both positions, the evidence you used and the resulting decision.',
      model:'I wanted one shared form. A teammate warned that two teams needed different validation rules. We compared the requirements and shared only the input controls.',
      rubric:'Show how new evidence influenced the decision. Focus on behaviour rather than personalities.'
    },
    {
      title:'Present a project in a minute',speaker:'Imagine I am a customer. Why should I try your application?',
      words:['You can…','For example…','One limitation is…'],
      question:'Give a short pitch. Describe a user, demonstrate a feature, name a limitation and invite a question.',
      model:'If you review English before a meeting, this deck lets you practise without a connection. Reveal a card and rate it to see your score. Scores reset on reload. Which topics would you like to add?',
      rubric:'Use plain language. Give the listener an action they could try immediately.'
    }
  );
  const modes = {
    code:{title:'Code in English',icon:'</>',items:code,label:'Code editor'},
    interview:{title:'Interview Room',icon:'◉',items:interview,label:'Interview'},
    docs:{title:'Docs Reading',icon:'≡',items:docs,label:'Documentation'}
  };
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=s=>s.toLowerCase().trim().replace(/[.!?]+$/,'').replace(/\s+/g,' ');
  let panel,mode,itemIndex=0,selected=null,checked=false,prevFocus,results=[],draft='',previousOverflow='';
  const prefix='techenglish.practice.v1.';
  function save(){
    try{window.studyStore.setItem(prefix+mode,JSON.stringify({itemIndex,selected,checked,results,draft}));}catch{}
  }
  function restore(){
    let state;
    try{state=JSON.parse(window.studyStore.getItem(prefix+mode));}catch{}
    const valid=state && Number.isInteger(state.itemIndex) && state.itemIndex>=0 && state.itemIndex<=modes[mode].items.length && Array.isArray(state.results);
    itemIndex=valid?state.itemIndex:0;results=valid?state.results:[];
    selected=valid&&Number.isInteger(state.selected)?state.selected:null;
    checked=valid&&state.checked===true;draft=valid&&typeof state.draft==='string'?state.draft:'';
  }
  function close(){
    if(!panel)return;
    save();panel.remove();panel=null;
    document.body.style.overflow=previousOverflow;prevFocus?.focus();
    document.removeEventListener('keydown',onKey);
  }
  function onKey(evt){
    if(!panel || panel.hidden || !panel.contains(document.activeElement))return;
    if(evt.key==='Escape'){evt.preventDefault();close();return;}
    if(evt.key!=='Tab')return;
    const controls=[...panel.querySelectorAll('button:not(:disabled),a[href],textarea,input,summary')].filter(el=>el.offsetParent!==null);
    if(controls.length && evt.shiftKey && document.activeElement===controls[0]){evt.preventDefault();controls.at(-1).focus();}
    else if(controls.length && !evt.shiftKey && document.activeElement===controls.at(-1)){evt.preventDefault();controls[0].focus();}
  }
  function highlight(line){
    if(line.trim().startsWith('//'))return '<i>'+esc(line)+'</i>';
    return esc(line).replace(/\b(const|if|return|async|function|await)\b/g,'<b>$1</b>').replace(/\b(undefined)\b/g,'<em>$1</em>');
  }
  function content(item){
    if(mode==='code')return '<div class="px-code"><div class="px-file">⌘ &nbsp;'+esc(item.file)+'</div><pre>'+item.lines.map((line,i)=>'<span class="px-codeline"><span aria-hidden="true">'+(i+1)+'</span><code>'+highlight(line)+'</code></span>').join('')+'</pre></div>';
    if(mode==='docs'&&!item.method)return '<div class="px-passage"><code>'+esc(item.file)+'</code><blockquote lang="en">'+esc(item.excerpt)+'</blockquote>'+(item.url?'<a href="'+esc(item.url)+'" target="_blank" rel="noopener noreferrer">'+esc(item.source)+'</a>':'')+'</div><details class="px-gloss"><summary>Key words</summary><dl>'+item.glossary.map(([w,t])=>'<div><dt>'+esc(w)+'</dt><dd>'+esc(t)+'</dd></div>').join('')+'</dl></details>';
    if(mode==='docs')return '<div class="px-passage"><code>'+esc(item.file)+'()</code><blockquote lang="en">'+esc(item.excerpt)+'</blockquote><a href="https://docs.python.org/3.12/library/pathlib.html#pathlib.'+(item.method==='with_suffix'?'PurePath':'Path')+'.'+item.method+'" target="_blank" rel="noopener noreferrer">Python 3.12 · pathlib</a></div><details class="px-gloss"><summary>Key words</summary><dl>'+item.glossary.map(([w,t])=>'<div><dt lang="en">'+esc(w)+'</dt><dd>'+esc(t)+'</dd></div>').join('')+'</dl></details>';
    return '<div class="px-passage"><span class="px-label">INTERVIEWER</span><blockquote lang="en">'+esc(item.speaker)+'</blockquote></div><details class="px-gloss"><summary>Useful phrases</summary><p lang="en">'+item.words.map(esc).join(' &nbsp; · &nbsp; ')+'</p></details>';
  }
  function render(focusTarget){
    const {items,title,icon,label}=modes[mode], done=itemIndex===items.length;
    const item=items[itemIndex], correct=results[itemIndex]?.correct;
    const header='<div class="px-top"><span class="px-identity"><b>'+esc(icon)+'</b>'+esc(title)+'</span>'+(window.Voice?.quick()||'')+'<button type="button" class="px-close" data-act="close" aria-label="Close practice">×</button></div>';
    let body='';
    if(done){
      const feedback=mode==='interview'?'You have prepared your interview answers. Open any answer to compare it with an example.':'Correct answers · '+results.filter(x=>x.correct).length+' of '+items.length+'.';
      body='<div class="px-body"><div class="px-label">PRACTICE COMPLETE</div><h2 id="px-title" data-nav>'+esc(title)+'</h2><p>'+esc(feedback)+'</p>'+(window.ByteGame?.finale(mode==='interview'?'done':results.every(x=>x.correct===true)?'win':'care')||'')+'<div class="px-recap">'+items.map((q,i)=>'<details class="px-gloss"><summary>'+esc(q.title)+'</summary><p>'+esc(results[i]?.answer)+'</p><p>'+esc(q.model||q.note)+'</p></details>').join('')+'</div><div class="px-foot"><button data-act="restart">Try again</button><button class="px-primary" data-act="close">Close</button></div></div>';
    }else{
      const source=mode==='docs'&&item.method?'Python Software Foundation · CPython 3.12, pathlib · inspired by Infotech, Unit 24':item.source||'TechEnglish · Original practice scenario';
      const input=item.choices?'<div class="px-options" role="group" aria-label="Possible answers">'+item.choices.map((choice,i)=>'<button aria-pressed="'+(selected===i)+'" data-choice="'+i+'" class="'+(selected===i?'px-selected ':'')+(checked&&i===item.correct?'px-good':'')+'" '+(checked?'disabled':'')+'><span>'+String.fromCharCode(65+i)+'</span>'+esc(choice)+'</button>').join('')+'</div>':(mode==='interview'?'<textarea id="px-answer" aria-labelledby="px-question" rows="4" maxlength="3000" lang="en" placeholder="I…" '+(checked?'readonly':'')+'>'+esc(draft)+'</textarea>':'<input id="px-answer" lang="en" type="text" aria-labelledby="px-question" maxlength="160" autocomplete="off" autocapitalize="off" placeholder="Write in English" '+(checked?'readonly':'')+' value="'+esc(draft)+'">');
      const feedback=!checked?'':'<div class="px-feedback" role="status"><strong>'+esc(mode==='interview'?'Sample answer':correct?'Correct':'Review')+'</strong><p lang="en">'+esc(mode==='interview'?item.model:item.note)+'</p>'+(mode==='interview'?'<p>'+esc(item.rubric)+'</p>':'<p class="px-reference"><span lang="en">Answer · </span>'+esc(item.choices?item.choices[item.correct]:item.answers[0])+'</p>')+'</div>'+(window.ByteGame?.encouragement(mode==='interview'?'review':correct?'correct':'retry',itemIndex)||'');
      body='<div class="px-meter"><span style="width:'+Math.round(itemIndex/items.length*100)+'%"></span></div><div class="px-body"><div class="px-label"><span data-nav>'+esc(label)+'</span> · '+(itemIndex+1)+' / '+items.length+'</div><h2 id="px-title" lang="en">'+esc(item.title)+'</h2>'+content(item)+'<h3 id="px-question" lang="en">'+esc(item.question)+'</h3>'+input+feedback+'<div class="px-foot"><button data-act="mentor">✧ Tech Mentor</button><button class="px-primary" data-act="'+(checked?'next':'check')+'" '+(!checked&&(item.choices?selected===null:!draft.trim())?'disabled':'')+'>'+esc(checked?(itemIndex===items.length-1?'Finish':'Next'):(mode==='interview'?'Compare':'Check'))+'</button></div><p class="px-source">'+esc(source)+'</p></div>';
    }
    panel.children[0].innerHTML=header+body;
    if(focusTarget){const target=panel.querySelector(focusTarget);if(target)target.focus({preventScroll:true});}
  }
  function click(event){
    const b=event.target.closest('button');
    if(event.target===panel){close();return;}
    if(!b||b.disabled)return;
    const item=modes[mode].items[itemIndex];
    if(b.hasAttribute('data-choice')){selected=Number(b.dataset.choice);save();render('[data-choice="'+selected+'"]');return;}
    switch(b.dataset.act){
      case 'close':close();break;
      case 'restart':itemIndex=0;checked=false;selected=null;draft='';results=[];save();render('[data-act="close"]');break;
      case 'mentor':
        if(window.openMentor){
          const detail=(item.excerpt||item.speaker||item.lines?.join('\n')||'');
          window.openMentor([modes[mode].title,item.title,detail,item.question,draft||item.choices?.[selected]||'',item.rubric||''].filter(Boolean).join('\n'));
        }break;
      case 'check':
        if(checked || (item.choices?selected===null:!draft.trim()))return;
        results[itemIndex]={answer:item.choices?item.choices[selected]:draft,correct:item.choices?selected===item.correct:item.answers?item.answers.some(a=>norm(a)===norm(draft)):null};
        checked=true;save();render('[data-act="next"]');break;
      case 'next':
        if(!checked)return;
        itemIndex++;if(itemIndex===modes[mode].items.length)window.StudyChip?.complete();checked=false;selected=null;draft='';save();render('[data-act="close"]');panel.children[0].scrollTop=0;break;
    }
  }
  function open(which){
    if(!Object.hasOwn(modes,which))return;
    if(panel)close();
    mode=which;restore();prevFocus=document.activeElement;previousOverflow=document.body.style.overflow;
    panel=document.createElement('div');panel.className='px-overlay px-'+which;panel.innerHTML='<section class="px-dialog" role="dialog" aria-modal="true" aria-labelledby="px-title"></section>';
    document.body.appendChild(panel);document.body.style.overflow='hidden';
    panel.addEventListener('click',click);
    panel.addEventListener('input',event=>{if(event.target.id==='px-answer'){draft=event.target.value;panel.querySelector('[data-act="check"]').disabled=!draft.trim();save();}});
    panel.addEventListener('keydown',event=>{if(event.key==='Enter'&&event.target.matches('input#px-answer')&&!checked){event.preventDefault();panel.querySelector('[data-act="check"]').click();}});
    document.addEventListener('keydown',onKey);render('[data-act="close"]');
  }
  window.Practice=Object.freeze({open});
})();
