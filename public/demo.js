const tasks=[...document.querySelectorAll('article[data-answer]')];
tasks[0]?.insertAdjacentHTML('beforebegin','<div class="demo-voice-bar">'+window.Voice.button()+window.Voice.quick()+'</div>');
document.addEventListener('click',event=>{
 const button=event.target.closest('article[data-answer] button');if(!button)return;
 const task=button.closest('article'),ok=button.textContent===task.dataset.answer;
 const message=task.querySelector('[role=status]');
 message.innerHTML=window.ByteArt(1,ok?'happy':'care');
 const feedback=document.createElement('span');feedback.dataset.nav='';feedback.textContent=ok?'Correct!':'Try again. Open the hint to see the rule.';message.append(feedback);
 if(ok){const example=document.createElement('span');example.lang='en';example.dataset.noI18n='';example.textContent=' '+task.querySelector('p').textContent.replace('_____',button.textContent);message.append(example);}
 if(ok){task.dataset.done='1';task.querySelectorAll('button').forEach(b=>b.disabled=true);}
 const done=tasks.filter(t=>t.dataset.done).length;
 const result=document.querySelector('#result');
 result.textContent=done+' / '+tasks.length;
 if(done===tasks.length&&!document.querySelector('.bf')){
  window.StudyChip?.complete();
  result.insertAdjacentHTML('afterend',window.byteFinale({mood:'demo',english:true}));
  result.scrollIntoView({block:'nearest'});
  window.Voice.react('finished',document.querySelector('.bf'));
 }else window.Voice.react(ok?'correct':'retry',message);
});
