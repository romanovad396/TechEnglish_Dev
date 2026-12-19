(() => {
  'use strict';
  const code = [
    {
      title:'Read a cache guard',file:'cache.ts',lines:['const cached = cache.get(key);','if (cached !== undefined) {','  // Return the stored result.','  return cached;','}','return compute(key);'],
      question:'What does this function do when it finds a cached value?',
      choices:['It deletes the cached value.','It returns the stored result.','It computes the result again.'],correct:1,
      note:'Return the stored result означает «вернуть сохранённый результат». Ветка с return завершает вызов до compute(key).',
      source:'Infotech · Unit 24, Program design and computer languages'
    },
    {
      title:'Write a pull request comment',file:'profile.ts',lines:['async function profile(id) {','  // ___ the response before reading it.','  const response = await fetch(url(id));','  return response.json();','}'],
      question:'Вставьте глагол со значением «дождитесь». Используйте повелительную форму.',answers:['Await','Wait for'],
      note:'Await the response и Wait for the response выражают инструкцию. После await дополнение следует сразу, после wait требуется for.',
      source:'Round-Up 5 · Unit 14, Prepositions'
    },
    {
      title:'Explain a code change',file:'users.ts',lines:['// Before: fetch every profile separately.','// Now: fetch all profiles in one request.','const users = await fetchProfiles(ids);'],
      question:'Как кратко описать результат этого изменения в pull request?',
      choices:['The change has reduced the number of requests.','The change has reducing the number of requests.','The change has reduce the number of requests.'],correct:0,
      note:'В Present Perfect после has нужна третья форма глагола. Reduce → reduced. Результат изменения актуален сейчас.',
      source:'Round-Up 5 · Unit 1, Present Forms'
    }

    ,{
      title:'Describe a fallback value',file:'settings.js',lines:['const timeout = config.timeout ?? 5000;','// Keep zero; use the default only for null or undefined.'],
      question:'Which sentence correctly describes the fallback?',
      choices:['The default is used only when the value is null or undefined.','The default is used whenever the value is zero.','The default is always used.'],correct:0,
      note:'Passive voice: is used — используется. The nullish coalescing operator (??) preserves 0 and uses the fallback only for null or undefined.',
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
      note:'A new array is created — создаётся новый массив. Matching tasks are marked — подходящие задачи отмечаются. map does not sort the original array.',
      source:'Original IT example · SDD Appendix B, Round-Up 5 Unit 6 (Passive Voice)'
    }
  ];
  const docs=[
    {
      title:'Read a file as text',file:'pathlib.Path.read_text',excerpt:'Open the file in text mode, read it, and close the file.',
      glossary:[['text mode','текстовый режим'],['close','закрывать']],
      question:'Who closes the file after read_text() finishes?',choices:['The caller must close it manually.','The operating system closes it only on shutdown.','The method closes it.'],correct:2,
      note:'В описании три однородных действия метода — open, read и close. Вызывающему коду отдельно закрывать файл не требуется.',method:'read_text'
    },
    {
      title:'Read a directory listing',file:'pathlib.Path.iterdir',excerpt:"The children are yielded in arbitrary order, and the special entries '.' and '..' are not included.",
      glossary:[['yield','выдавать по одному'],['arbitrary order','произвольный порядок'],['entry','элемент каталога']],
      question:'Какое утверждение следует из описания?',choices:['Entries always appear in alphabetical order.','The order of entries is unspecified.','The listing includes the parent directory entry.'],correct:1,
      note:'Arbitrary order означает, что метод не обещает конкретный порядок. Если нужна сортировка, её нужно выполнить отдельно.',method:'iterdir'
    },
    {
      title:'Replace a file suffix',file:'pathlib.PurePath.with_suffix',excerpt:'Return a new path with the file suffix changed.',
      glossary:[['suffix','расширение файла'],['return a new path','вернуть новый путь']],
      question:'Given Path("report.csv").with_suffix(".json"), what does the method return?',choices:['A new path ending in report.json.','The contents of report.csv as JSON.','A renamed file saved to disk.'],correct:0,
      note:'Return a new path описывает возвращаемое значение. Вызов строит путь report.json. Операции записи или переименования файла здесь нет.',method:'with_suffix'
    },
    {"title":"Read a validation result","file":"schema.safeParse()","excerpt":"a plain result object containing either the successfully parsed data or a ZodError","glossary":[["parsed data","данные после проверки"],["result object","объект с результатом"],["validation","проверка данных"]],"question":"A presentation title fails validation. What does safeParse() return?","choices":["A result object containing a ZodError.","A valid presentation with an empty title.","The ID of the presentation in the database."],"correct":0,"note":"При ошибке safeParse возвращает объект с success: false и полем error. Редактор может проверить результат до отправки данных на сервер.","source":"Zod · Basics · MIT","url":"https://zod.dev/basics#handling-errors"},
    {"title":"Read about a pending request","file":"PocketBase JS SDK","excerpt":"The SDK client will auto cancel duplicated pending requests for you.","glossary":[["pending request","запрос, который ещё не завершён"],["duplicated","повторяющийся"],["cancel","отменять"]],"question":"Two identical list requests overlap under the default settings. What happens to the first pending request?","choices":["It is written to the database as a new record.","It is cancelled by the SDK.","It waits for the second request to finish."],"correct":1,"note":"По умолчанию SDK отменяет предыдущий незавершённый запрос, если новый запрос совпадает с ним. Это не debounce: при debounce отправка откладывается до паузы в действиях пользователя.","source":"PocketBase JavaScript SDK · Auto cancellation · MIT","url":"https://github.com/pocketbase/js-sdk/blob/master/README.md#auto-cancellation"}
  ];
  const interview=[
    {
      title:'Introduce yourself',speaker:'Tell me about yourself and the kind of software you build.',words:['I work on…','My main focus is…','Recently, I…'],
      question:'Представьтесь в 2–4 предложениях. Назовите роль, проект и одну конкретную задачу.',
      model:'I’m a backend developer working on a booking platform. My main focus is API reliability. Recently, I added retries to our notification service.',
      rubric:'Проверьте, есть ли роль, конкретный контекст и пример вашего личного вклада.',source:'Infotech · Unit 26, Jobs in ICT'
    },
    {
      title:'Describe a technical decision',speaker:'How did you choose between caching the results and speeding up the query?',words:['We considered…','The main trade-off was…','We chose… because…'],
      question:'Сравните два подхода и объясните выбор своей команды в 2–4 предложениях.',
      model:'We considered caching the results, but stale data could confuse our users. We optimized the query instead because the dashboard needed fresh numbers.',
      rubric:'Проверьте, названы ли оба варианта, одно ограничение и причина решения.',source:'Round-Up 5 · Unit 12, Comparisons'
    },
    {
      title:'Reflect on an incident',speaker:'Tell me about a production issue. What would you do differently next time?',words:['When we noticed…','I found that…','Next time, I would…'],
      question:'Опишите прошлый инцидент, ваше действие и одно улучшение на будущее.',
      model:'A deployment slowed down our search endpoint. I traced the delay to an unindexed column and rolled back the change. Next time, I would test the query on a larger dataset.',
      rubric:'Для событий прошлого используйте Past Simple. Для гипотетического улучшения подойдёт would + глагол.',source:'Round-Up 5 · Units 2 & 7, Past Forms / Conditionals'
    }
  ];
  const modes = {
    code:{title:'Code in English',icon:'</>',items:code,label:'Редактор кода'},
    interview:{title:'Interview Room',icon:'◉',items:interview,label:'Собеседование'},
    docs:{title:'Docs Reading',icon:'≡',items:docs,label:'Чтение документации'}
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
    if(mode==='docs'){
      const url=item.url||'https://docs.python.org/3.12/library/pathlib.html#pathlib.'+(item.method==='with_suffix'?'PurePath':'Path')+'.'+item.method;
      return '<div class="px-passage"><code>'+esc(item.file+(item.method?'()':''))+'</code><blockquote lang="en">'+esc(item.excerpt)+'</blockquote><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(item.source||'Python 3.12 · pathlib')+'</a></div><details class="px-gloss"><summary>Глоссарий фрагмента</summary><dl>'+item.glossary.map(([w,t])=>'<div><dt lang="en">'+esc(w)+'</dt><dd>'+esc(t)+'</dd></div>').join('')+'</dl></details>';
    }
    return '<div class="px-passage"><span class="px-label">INTERVIEWER</span><blockquote lang="en">'+esc(item.speaker)+'</blockquote></div><details class="px-gloss"><summary>Фразы для ответа</summary><p lang="en">'+item.words.map(esc).join(' &nbsp; · &nbsp; ')+'</p></details>';
  }
  function render(focusTarget){
    const {items,title,icon,label}=modes[mode], done=itemIndex===items.length;
    const item=items[itemIndex], correct=results[itemIndex]?.correct;
    const header='<div class="px-top"><span class="px-identity"><b>'+esc(icon)+'</b>'+esc(title)+'</span><button type="button" class="px-close" data-act="close" aria-label="Закрыть практику">×</button></div>';
    let body='';
    if(done){
      const feedback=mode==='interview'?'Вы подготовили три ответа. Откройте любой из них, чтобы сравнить с примером.':'Правильных ответов: '+results.filter(x=>x.correct).length+' из '+items.length+'.';
      body='<div class="px-body"><div class="px-label">ПРАКТИКА ЗАВЕРШЕНА</div><h2 id="px-title">'+esc(title)+'</h2><p>'+esc(feedback)+'</p>'+(window.ByteGame?.finale(mode==='interview'?'done':results.every(x=>x.correct===true)?'win':'care')||'')+'<div class="px-recap">'+items.map((q,i)=>'<details class="px-gloss"><summary>'+esc(q.title)+'</summary><p>'+esc(results[i]?.answer)+'</p><p>'+esc(q.model||q.note)+'</p></details>').join('')+'</div><div class="px-foot"><button data-act="restart">Повторить</button><button class="px-primary" data-act="close">Готово</button></div></div>';
    }else{
      const source=item.source||(mode==='docs'?'Python Software Foundation · CPython 3.12, pathlib · формат по мотивам Infotech, Unit 24':'');
      const input=item.choices?'<div class="px-options" role="group" aria-label="Варианты ответа">'+item.choices.map((choice,i)=>'<button aria-pressed="'+(selected===i)+'" data-choice="'+i+'" class="'+(selected===i?'px-selected ':'')+(checked&&i===item.correct?'px-good':'')+'" '+(checked?'disabled':'')+'><span>'+String.fromCharCode(65+i)+'</span>'+esc(choice)+'</button>').join('')+'</div>':(mode==='interview'?'<textarea id="px-answer" aria-labelledby="px-question" rows="4" maxlength="3000" lang="en" placeholder="I…" '+(checked?'readonly':'')+'>'+esc(draft)+'</textarea>':'<input id="px-answer" type="text" aria-labelledby="px-question" maxlength="160" autocomplete="off" autocapitalize="off" placeholder="Введите ответ на английском" '+(checked?'readonly':'')+' value="'+esc(draft)+'">');
      const feedback=!checked?'':'<div class="px-feedback" role="status"><strong>'+esc(mode==='interview'?'Пример ответа':correct?'Верно':'Разбор ответа')+'</strong><p>'+esc(mode==='interview'?item.model:item.note)+'</p>'+(mode==='interview'?'<p>'+esc(item.rubric)+'</p>':'<p class="px-reference">Ответ: '+esc(item.choices?item.choices[item.correct]:item.answers[0])+'</p>')+'</div>'+(window.ByteGame?.encouragement(mode==='interview'?'review':correct?'correct':'retry',itemIndex)||'');
      body='<div class="px-meter"><span style="width:'+Math.round(itemIndex/items.length*100)+'%"></span></div><div class="px-body"><div class="px-label">'+esc(label)+' · '+(itemIndex+1)+' / '+items.length+'</div><h2 id="px-title">'+esc(item.title)+'</h2>'+content(item)+'<h3 id="px-question">'+esc(item.question)+'</h3>'+input+feedback+'<div class="px-foot"><button data-act="mentor">✧ Tech Mentor</button><button class="px-primary" data-act="'+(checked?'next':'check')+'" '+(!checked&&(item.choices?selected===null:!draft.trim())?'disabled':'')+'>'+esc(checked?(itemIndex===items.length-1?'Завершить':'Дальше'):(mode==='interview'?'Сравнить с примером':'Проверить'))+'</button></div><p class="px-source">'+esc(source)+'</p></div>';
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
        itemIndex++;checked=false;selected=null;draft='';save();render('[data-act="close"]');panel.children[0].scrollTop=0;break;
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
