document.addEventListener('click',event=>{
 const button=event.target.closest('article button');if(!button)return;
 const task=button.closest('article'),ok=button.textContent===task.dataset.answer;
 task.querySelector('[role=status]').textContent=ok?'Верно. '+task.querySelector('p').textContent.replace('_____',button.textContent):'Попробуйте ещё раз. Подсказка объясняет правило.';
 if(ok){task.dataset.done='1';task.querySelectorAll('button').forEach(b=>b.disabled=true);}
 const done=document.querySelectorAll('[data-done]').length;
 document.querySelector('#result').textContent=done===4?'Урок пройден. Решены все четыре задания.':'Решено '+done+' из 4';
 if(done===4&&!document.querySelector('.bf'))document.querySelector('#result').insertAdjacentHTML('afterend',window.byteFinale?.({mood:'demo'})||'');
});