(() => {
'use strict';
const levels = ['A1','A2','B1','B2','C1','C2'];
const modules = [
 ['Рабочее место','В команде'],['Рабочий день','Планирование спринта'],
 ['Статус задач','Чтение документации'],['Ревью и обратная связь','Разбор релиза'],
 ['Архитектурные решения','Технические переговоры'],['Точность формулировок','Публичная коммуникация']
];
// Each entry contains two original examples, distractors, a reading translation and a glossary pair.
const rows = `
Мой рабочий стол|There [is] a keyboard on my desk.|are,am|There [are] two screens in the office.|is,be|На моём столе есть клавиатура.|keyboard|клавиатура
Устройства ввода|A mouse [is] an input device.|are,am|The cameras [are] on the shelf.|is,am|Мышь — это устройство ввода.|input device|устройство ввода
Один файл или несколько|The folder contains two [files].|file,file's|I need one [cable].|cables,cable's|В папке два файла.|folder|папка
Где мой ноутбук?|My laptop is [on] the desk.|during,into|The charger is [in] my bag.|at the,between the|Мой ноутбук на столе.|charger|зарядное устройство
Знакомство с командой|I [am] a developer.|is,are|My teammates [are] designers.|am,is|Я разработчик.|teammate|товарищ по команде
Обычный рабочий день|Mia [writes] code every day.|write,writing|We [check] email every morning.|checks,checking|Миа пишет код каждый день.|code|код
Вопросы на созвоне|[Does] your team use Git?|Do,Is|[Do] you work from home?|Does,Are|Ваша команда использует Git?|team|команда
Инструменты разработчика|This is [an] external drive.|a,two|I use [a] laptop for work.|an,three|Это внешний накопитель.|external drive|внешний накопитель
Вчерашний релиз|We [fixed] the bug yesterday.|fix,fixing|Sam [wrote] the release notes last night.|writes,write|Вчера мы исправили ошибку.|release notes|примечания к выпуску
Что сейчас выполняется?|The tests are [running] right now.|run,runs|I am [checking] the logs now.|check,checks|Сейчас выполняются тесты.|logs|журналы
Сравнение инструментов|This build is [faster] than the last one.|fastest,fast|The new screen is [larger] than mine.|large,largest|Эта сборка быстрее предыдущей.|build|сборка
Инструкции в терминале|[Open] the project folder first.|Opens,Opening|[Save] your changes before you leave.|Saves,Saving|Сначала откройте папку проекта.|project folder|папка проекта
Планы на спринт|We are [going] to update the app.|go,gone|Mia [is] going to test the form.|are,am|Мы собираемся обновить приложение.|update|обновление
Права доступа|Only admins [can] change this setting.|cans,can to|You must [sign] in first.|signs,signing|Только администраторы могут изменить эту настройку.|setting|настройка
Уточняем сроки|The sprint starts [on] Monday.|in,at|Our meeting begins [at] noon.|in,on|Спринт начинается в понедельник.|meeting|встреча
Совет коллеге|You should [restart] the editor.|restarts,to restart|We could [try] another browser.|trying,tried|Вам стоит перезапустить редактор.|editor|редактор
Present Perfect в разработке|We have already [merged] the branch.|merge,merging|The team has [fixed] three bugs so far.|fix,fixing|Мы уже объединили ветку.|branch|ветка
С какого момента?|We have used Git [since] January.|for,during|The service has been online [for] two weeks.|since,by|Мы используем Git с января.|service|сервис
Условие для сборки|If the tests [pass], we will release the update.|will pass,passed|We will retry if the server [responds].|will respond,respond|Если тесты пройдут, мы выпустим обновление.|release|выпуск
Что происходит с запросом?|Each request is [logged] automatically.|log,logging|The backups are [stored] locally.|store,storing|Каждый запрос автоматически записывается в журнал.|request|запрос
Компоненты интерфейса|A tooltip is a label [that] appears on hover.|who,where|An engineer [who] maintains the API joined us.|where,whose|Всплывающая подсказка — это надпись, которая появляется при наведении.|tooltip|всплывающая подсказка
Чтение README|Avoid [editing] generated files.|edit,to edit|Remember [to install] the dependencies before running the app.|install,installed|Избегайте редактирования сгенерированных файлов.|dependency|зависимость
Баг-репорт|The page crashed [while] I was uploading a file.|during,for|The upload failed [during] the migration.|while,since|Страница перестала работать, пока я загружал файл.|upload|загрузка на сервер
Объясняем назначение|The cache is used [to reduce] latency.|reduce,reduced|This flag lets users [disable] animations.|to disable,disabling|Кеш используется для уменьшения задержки.|cache|кеш
Вежливое код-ревью|Would you mind [extracting] this function?|extract,to extract|Could you [clarify] the return type?|clarified,to clarify|Не могли бы вы вынести эту функцию отдельно?|return type|тип возвращаемого значения
Гипотезы на ревью|If we had more memory, we [would] cache the response.|will,have|If the function [were] pure, testing it would be easier.|has been,will be|Если бы у нас было больше памяти, мы бы кешировали ответ.|response|ответ
Пересказ обсуждения|Mia said the build [had] already finished by then.|has,is|Sam asked whether the tests [had] passed before the release.|have,are|Миа сказала, что к тому моменту сборка уже завершилась.|maintainer|сопровождающий проекта
Комментарий к изменению|The patch, [which] adds validation, is ready for review.|what,whose|The engineer [whose] patch passed is presenting it.|which,who|Патч, добавляющий проверку данных, готов к ревью.|validation|проверка данных
Что пошло не так?|If we had tested the patch, we [would have caught] the bug.|would catch,will catch|Had we rolled back sooner, users [would have seen] fewer errors.|will see,see|Если бы мы протестировали патч, то обнаружили бы ошибку.|rollback|откат
До и после релиза|By the time users reported the issue, the job [had failed].|will fail,has failed|The queue had emptied before we [restarted] the service.|restart,will restart|К моменту, когда пользователи сообщили о проблеме, задание уже завершилось с ошибкой.|queue|очередь
Сопоставляем результаты|[Despite] the higher load, latency fell.|Although,Whereas|[Although] traffic doubled, the service stayed stable.|Despite,During|Несмотря на повышенную нагрузку, задержка уменьшилась.|latency|задержка
Постепенный релиз|We rolled [out] the change to ten users.|up,over|The team rolled [back] the faulty release.|in,across|Мы развернули изменение для десяти пользователей.|roll out|постепенно внедрять
Рекомендации в RFC|We recommend that the client [retry] once.|retries,retried|It is essential that the timeout [be] configurable.|was,being|Мы рекомендуем, чтобы клиент повторил попытку один раз.|timeout|тайм-аут
Инверсия в ADR|Only after profiling [did] we identify the bottleneck.|had to,were|Rarely [have] we observed such uneven load.|did,are|Лишь после профилирования мы обнаружили узкое место.|bottleneck|узкое место
Предпосылки решения|[Provided] that traffic remains stable, the design should suffice.|Despite,Unlike|The cache is safe [unless] entries outlive their source data.|despite,whereas if|При условии, что трафик останется стабильным, такого решения должно хватить.|assumption|допущение
Номинализация|The [adoption] of batching reduced overhead.|adopt,adopted|Early [detection] of failures limits downtime.|detect,detecting of|Внедрение пакетной обработки сократило накладные расходы.|overhead|накладные расходы
Взвешиваем компромиссы|The reduction in latency comes [at] the expense of memory.|on,to|Durability must be weighed [against] operational cost.|across,beside of|Сокращение задержки достигается ценой дополнительной памяти.|trade-off|компромисс
Оговорки об измерениях|The results [appear] to support our hypothesis.|appears,appearing|The discrepancy may [stem] from sampling bias.|stems,stemming|Похоже, результаты подтверждают нашу гипотезу.|sampling bias|смещение выборки
Условия миграции|[Should] demand exceed capacity, requests will be queued.|Would,Having|[Were] the index smaller, it would fit in memory.|Should,Had been|Если спрос превысит пропускную способность, запросы встанут в очередь.|capacity|пропускная способность
Ответ на возражение|We acknowledge the concern, [albeit] with one reservation.|despite that,whereas that|The approach is viable [insofar] as the assumptions hold.|despite,although|Мы признаём обоснованность опасения, хотя и с одной оговоркой.|reservation|оговорка
Причинность и корреляция|The observed correlation does not [warrant] a causal inference.|entail to,account|The data lend [credence] to the hypothesis.|credible,credibly|Наблюдаемая корреляция не даёт оснований для вывода о причинности.|causal inference|вывод о причинности
Кванторы в спецификации|The guarantee applies to all [but] transient failures.|though,where|The theorem holds [irrespective] of node count.|nevertheless,despite|Гарантия распространяется на все сбои, кроме кратковременных.|transient failure|кратковременный сбой
Формулируем исключения|The migration is reversible, [save] for changes to external state.|saving of,saved by|The guarantee is subject [to] the stated assumptions.|upon of,as|Миграция обратима, за исключением изменений внешнего состояния.|external state|внешнее состояние
Оценка контрпримера|Far from [invalidating] the model, the case clarifies its scope.|invalidate,invalidated by|The example calls [into] question the broader claim.|onto,through|Этот случай вовсе не опровергает модель, а уточняет область её применимости.|scope|область применимости
Доклад на конференции|What merits scrutiny [is] the choice of baseline.|are,have|Little [did] we suspect that the benchmark was biased.|were,have to|Особого внимания заслуживает выбор базового варианта для сравнения.|baseline|базовый вариант для сравнения
Отвечаем на сложный вопрос|I would qualify that claim [on] two grounds.|with of,into|Let me draw a distinction [between] throughput and latency.|amongst of,across of|Я бы уточнил это утверждение по двум причинам.|throughput|пропускная способность
Тон письма заказчику|We would appreciate [being informed] of changes in advance.|inform,to informing|Please keep us [apprised] of any revisions.|appraising,apprise|Мы были бы признательны, если бы нас заранее информировали об изменениях.|revision|пересмотр
Выводы для whitepaper|Taken together, the findings [suggest] a bounded improvement.|suggests,suggesting|The results are consistent [with] a modest effect.|to,into|В совокупности результаты указывают на ограниченное улучшение.|finding|результат исследования
`.trim().split('\n').map(line=>line.split('|'));
const rules = `
Use there is for one item and there are for several.|С одним предметом употребляйте there is, с несколькими — there are.
Use is with a singular noun and are with a plural noun.|Форма be зависит от числа подлежащего.
Use a plural countable noun after two or more.|После two нужно множественное число, после one — единственное.
Use on for a surface and in for an enclosed space.|On указывает на поверхность, in — на пространство внутри.
Use am with I, is with he or she and are with we or they.|После I ставьте am, после they — are.
Add -s to a present simple verb after he, she or a name.|В Present Simple с Mia нужен глагол с окончанием -s.
Use does with a singular subject and do with you or a plural subject.|В вопросе с your team нужен does, а с you — do.
Choose a or an according to the next sound.|Ставьте an перед гласным звуком и a перед согласным.
Use the past simple with a finished time such as yesterday.|Завершённое время yesterday требует Past Simple.
Use am, is or are plus an -ing form for an action in progress.|Действие прямо сейчас выражается формой be + -ing.
Use a comparative before than.|Для сравнения двух предметов используйте сравнительную степень.
Begin an instruction with the base form of a verb.|В инструкции поставьте глагол в начальную форму.
Use be going to for an existing plan.|Для запланированного действия используйте be going to.
A modal verb takes the base form without to.|После can и must ставьте начальную форму без to.
Use on with days and at with a specific time.|С днями недели употребляйте on, с конкретным временем — at.
Use should or could with the base form for advice.|После should и could идёт глагол без to.
Use have or has plus the past participle for a result connected to now.|Результат к настоящему моменту выражается через have/has + третью форму глагола.
Use since with a starting point and for with a duration.|Since указывает точку отсчёта, for — длительность.
Use the present simple in the if-clause of a real future condition.|После if ставьте Present Simple, даже если речь о будущем.
Form the passive with be and a past participle.|Пассивный залог образуется из be и третьей формы глагола.
Use who for people and that or which for things.|Who относится к людям, that или which — к предметам.
Avoid takes an -ing form. Remember to do something refers to a necessary action.|После avoid ставьте -ing. Remember to do означает «не забудьте сделать».
Use while before a clause and during before a noun phrase.|После while идёт предложение, после during — именная группа.
Use to plus a verb for purpose. Let takes a bare infinitive.|Цель можно выразить инфинитивом с to. После let + дополнение нужен инфинитив без to.
Would you mind takes an -ing form. Could you takes the base form.|После would you mind ставьте -ing, после could you — начальную форму.
Use past forms in the if-clause and would in the result for a hypothetical situation.|В нереальном условии настоящего времени используйте if + Past Simple и would в главной части.
Use had plus the past participle for an event earlier than another past event.|Past Perfect показывает действие, которое произошло до другого события в прошлом.
Use which for a non-defining detail and whose for possession.|Which добавляет пояснение о предмете, whose обозначает принадлежность.
Use had plus a participle and would have plus a participle for a past counterfactual.|Нереальное условие в прошлом строится из had + V3 и would have + V3.
Use the past perfect to identify the earlier of two past events.|Past Perfect отмечает более раннее из двух событий в прошлом.
Despite takes a noun phrase. Although introduces a clause.|После despite идёт существительное, после although — предложение.
Roll out means introduce. Roll back means undo a change.|Roll out — внедрить, roll back — откатить изменение.
After a formal recommendation, use the base form in the that-clause.|В формальной рекомендации после that ставится исходная форма глагола, включая be.
A fronted negative or restrictive expression triggers subject–auxiliary inversion.|После вынесенных в начало rarely и only after вспомогательный глагол ставится перед подлежащим.
Provided that introduces a condition. Unless means except if.|Provided that вводит необходимое условие, unless означает «если только не».
Choose the noun when naming a process as the subject.|Для названия процесса в позиции подлежащего нужна именная форма.
Use at the expense of and weigh one thing against another.|Устойчивые сочетания — at the expense of и weigh something against something.
Hedge an interpretation with appear to or a modal followed by a base verb.|Appear to и may выражают осторожную интерпретацию результата.
Formal inversion can replace if with should or were at the start of a clause.|В формальном условном предложении should или were в начале заменяет if.
Albeit introduces a qualification. Insofar as limits the scope of a claim.|Albeit вводит оговорку, insofar as ограничивает область утверждения.
Warrant an inference and lend credence to are established research collocations.|Warrant an inference означает «давать основание для вывода», lend credence to — «придавать достоверность».
All but can mark an exception. Irrespective of means regardless of.|All but может вводить исключение, irrespective of означает «независимо от».
Save for means except for. Subject to introduces a condition.|Save for вводит исключение, subject to указывает условие.
Far from takes a noun or an -ing form. Call into question is a fixed expression.|После far from нужна именная или -ing форма, call into question означает «поставить под сомнение».
What-clefts focus information. A fronted little triggers inversion.|В конструкции What … is выделяется главное. Little в начале вызывает инверсию.
Use on two grounds and draw a distinction between two things.|Для аргументов используйте on two grounds, для различия — distinction between.
Appreciate takes an -ing form. Keep someone apprised means keep them informed.|После appreciate употребляйте -ing. Keep us apprised значит «держите нас в курсе».
Ensure subject–verb agreement and use consistent with for compatible findings.|Согласуйте глагол с findings во множественном числе. Consistent with выражает согласованность.
`.trim().split('\n').map(s=>s.split('|'));
const goals=['Собеседования','Документация','Митинги','Все направления'];
const clean=s=>s.replace(/[\[\]]/g,'');
const gap=s=>s.replace(/\[[^\]]+\]/,'_____');
const answer=s=>s.match(/\[([^\]]+)\]/)[1];
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/ё/g,'е').replace(/’/g,"'").replace(/[^\p{L}\p{N}' ]/gu,' ').replace(/\s+/g,' ').trim();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const lessons=rows.map(([title,one,opts,two,alts,ru,word,meaning],id)=>({id,title,one,opts:opts.split(','),two,alts:alts.split(','),ru,word,meaning,level:levels[Math.floor(id/8)],module:modules[Math.floor(id/8)][Math.floor(id%8/4)],rule:rules[id][0],hint:rules[id][1]}));
const day=d=>{const n=new Date(d??Date.now());return [n.getFullYear(),String(n.getMonth()+1).padStart(2,'0'),String(n.getDate()).padStart(2,'0')].join('-');};
const key='techenglish-course-v1';
let data;try{data=JSON.parse(window.studyStore.getItem(key))||{};}catch{data={};}
data={xp:0,done:[],words:{},errors:{},dates:[],level:'B1',goal:10,focus:goals[3],...data};
function save(){try{window.studyStore.setItem(key,JSON.stringify(data));}catch{}window.dispatchEvent(new CustomEvent('coursechange'));}
function activity(){const now=day();if(!data.dates.includes(now))data.dates.push(now);}
// Game XP is awarded once per unique mission; repeat practice still records activity.
function recordGameActivity(reward){
 const valid=typeof reward==='string'&&/^(bug-(A1|A2|B1|B2|C1|C2)-[01]|boss-(A1|A2|B1|B2|C1|C2))$/.test(reward);
 if(!valid)return;
 if(!Array.isArray(data.gameRewards))data.gameRewards=[];
 if(!data.gameRewards.includes(reward)){
  data.gameRewards.push(reward);
  data.xp+=reward.startsWith('bug-')?30:60;
 }
 activity();save();
}
function stats(){
 let streak=0, d=new Date(); if(!data.dates.includes(day(d)))d.setDate(d.getDate()-1);
 while(data.dates.includes(day(d))){streak++;d.setDate(d.getDate()-1);}
 return {xp:data.xp,completed:data.done.length,words:Object.keys(data.words).length,streak,level:data.level,dates:[...data.dates],errors:{...data.errors},goal:data.goal,focus:data.focus,done:[...data.done]};
}
// Game milestones are derived from existing lesson progress, not a second XP balance.
function journey(){
 const done=new Set(data.done);
 const stages=levels.map(level=>{
  const items=lessons.filter(l=>l.level===level);
  return {level,total:items.length,completed:items.filter(l=>done.has(l.id)).length};
 });
 const next=lessons.find(l=>l.level===data.level&&!done.has(l.id))||lessons.find(l=>!done.has(l.id));
 return {stages,next:next?{level:next.level,title:next.title,id:next.id}:null};
}
function nextJourneyLesson(){
 const next=journey().next;
 if(next)open(next.level,next.id%8);
 else browse();
}
function task(l,type,title,prompt,ref,options,source,more={}){return {l,type,title,prompt,ref,options,source,...more};}
function choice(l,second=false){const sample=second?l.two:l.one, correct=answer(sample);return task(l,'choice','Выберите правильную форму',gap(sample),correct,shuffle([correct,...(second?l.alts:l.opts)]),'choice');}
function glossary(l){const others=shuffle(lessons.filter(x=>x.meaning!==l.meaning));return task(l,'choice','Подберите перевод термина',l.word,l.meaning,shuffle([l.meaning,...new Set(others.slice(0,2).map(x=>x.meaning))]),'lex');}
const dialogs=[
 ['What is on your desk?','There is a keyboard on my desk.','I deploy every Monday.','Tomorrow at noon.'],
 ['When do you check email?','I check it every morning.','I am a keyboard.','My name is Sam.'],
 ['What happened to the build yesterday?','It failed during the final test.','It will finish next week.','The editor is blue.'],
 ['When are we going to test the form?','We are going to test it on Friday.','The form has three fields.','It was a minor bug.'],
 ['Has the patch reached production yet?','Yes, we have just deployed it.','We use two monitors.','Only if we had more memory.'],
 ['What is the cache used for?','It is used to reduce latency.','The meeting lasted an hour.','It was on Tuesday.'],
 ['Could you clarify why this check is here?','Certainly. It prevents an empty value from reaching the parser.','Indeed. Tomorrow is Wednesday.','Yes, I closed the editor.'],
 ['What would have prevented the outage?','A staged rollout would have caught the issue earlier.','The dashboard is currently green.','We deploy on Tuesdays.'],
 ['Under what assumption does this design hold?','It assumes that peak traffic stays within capacity.','The document has six headings.','The meeting has started.'],
 ['How confident are you in the estimate?','It appears sound, subject to the sampling assumptions.','I have renamed the branch.','The file is in the root directory.'],
 ['Does this correlation establish causation?','No. We would need to rule out plausible confounders.','The label uses a larger font.','The release starts on Monday.'],
 ['How would you qualify that conclusion?','It holds for the tested workload; other traffic patterns remain untested.','The title slide contains a diagram.','Our next talk begins at noon.']
];
const writing=[
 ['Напишите коллеге, что находится на вашем столе. Используйте there is или there are.','There is a laptop on my desk.'],
 ['Представьтесь новому коллеге и назовите свою роль.','I am a developer on the mobile team.'],
 ['Сообщите о вчерашнем исправлении в одном предложении.','We fixed a bug in the editor yesterday.'],
 ['Сообщите о плане команды на пятницу, используя going to.','We are going to test the app on Friday.'],
 ['Напишите для стендапа, какую работу вы уже закончили.','I have already reviewed the patch.'],
 ['Объясните назначение инструмента из вашего проекта.','We use the cache to reduce latency.'],
 ['Вежливо попросите автора PR пояснить изменение.','Could you clarify why this check is needed?'],
 ['Опишите, что могло бы предотвратить сбой.','If we had tested the patch, we would have caught the bug.'],
 ['Сформулируйте рекомендацию для архитектурного решения.','We recommend that the client retry once.'],
 ['Добавьте оговорку к результатам тестирования производительности.','The results appear promising, although the sample is small.'],
 ['Сформулируйте ограничение гарантии в спецификации.','The guarantee applies to all but transient failures.'],
 ['Уточните вывод для технического доклада с учётом ограничений теста.','The findings suggest a modest improvement under the measured load.']
];
function exercises(l){
 const en=clean(l.one),second=clean(l.two),group=Math.floor(l.id/4),dial=dialogs[group],write=writing[group];
 const list=[choice(l),task(l,'input','Впишите пропущенную форму',gap(l.two),answer(l.two),null,'gap'),glossary(l),
 task(l,'order','Соберите предложение',l.ru,en,null,'order'),
 task(l,'free','Переведите на русский',en,l.ru,null,'reading'),
 task(l,'input','Исправьте выделенную ошибку',l.one.replace(/\[[^\]]+\]/,'⟦'+l.opts[0]+'⟧'),en,null,'edit',{allow:[answer(l.one)]}),
 task(l,'choice','Закончите диалог',dial[0],dial[1],shuffle(dial.slice(1)),'dialog'),
 task(l,'free','Переведите на английский',l.ru,en,null,'writing')];
 if(l.id%3===0)list.push(task(l,'dictation','Запишите фразу на слух','Прослушайте реплику разработчика.',second,null,'dialog'));
 if(l.id%3===1){const positive=l.id%2===0;const shown=positive?l.meaning:lessons[(l.id+3)%48].meaning;list.push(task(l,'choice','Верно ли утверждение?',l.word+' означает «'+shown+'».',positive?'True':'False',['True','False'],'reading'));}
 if(l.id%3===2)list.push(task(l,'free','Перефразируйте реплику','Сохраните смысл, изменив формулировку: '+en,en,null,'writing',{paraphrase:true}));
 list.push(task(l,'writing','Пишите как разработчик',write[0],write[1],null,'writing'));
 return list;
}
let modal, view, run, bank, selected=[], returnedFocus;
const btn=(name,label,style='')=>'<button type="button" class="ce-btn '+style+'" data-ce="'+name+'">'+label+'</button>';
function shell(title,sub,html){
 if(!modal){returnedFocus=document.activeElement;modal=document.createElement('dialog');modal.className='ce-dialog';modal.setAttribute('aria-labelledby','ce-title');document.body.appendChild(modal);modal.addEventListener('close',()=>{modal.remove();modal=null;run=null;returnedFocus?.focus?.()});modal.addEventListener('click',click);modal.addEventListener('submit',e=>{e.preventDefault();check()});modal.addEventListener('change',filterChange);modal.showModal();}
 modal.innerHTML='<div class="ce-top"><span class="ce-kicker">'+esc(sub)+'</span>'+btn('close','×','ce-close')+'</div><h2 id="ce-title" tabindex="-1">'+esc(title)+'</h2>'+html;
 modal.querySelector('.ce-close').setAttribute('aria-label','Закрыть');
 modal.scrollTop=0;modal.querySelector('h2').focus({preventScroll:true});
}
function start(items,mode,l){run={mode,items,l,i:0,marks:[],used:new Set(),rank:1,balance:0};present();}
function open(level='B1',index=0){const l=lessons.find(x=>x.level===level&&x.id%8===index)||lessons[16];start(exercises(l),'lesson',l);}
function adaptive(){let pool=[];for(let offset=0;offset<6&&!pool.length;offset++){pool=lessons.filter(l=>Math.abs(levels.indexOf(l.level)-run.rank)===offset).flatMap(l=>[0,1].filter(j=>!run.used.has(l.id+'-'+j)).map(j=>({l,j})));}const p=shuffle(pool)[0];run.used.add(p.l.id+'-'+p.j);return choice(p.l,!!p.j);}
function placement(){view='placement';shell('Определите свой уровень','A1–C2 · диагностика','<p>20 коротких вопросов о работе разработчика. Сложность меняется по вашим ответам. В конце вы получите стартовый уровень и подходящий урок.</p>'+btn('test','Начать диагностику','ce-main'));}
function beginPlacement(){run={mode:'test',items:[],i:0,marks:[],used:new Set(),rank:1,balance:0};run.items.push(adaptive());present();}
function browse(level=data.level){
 view='browse';const found=levels.includes(level)?level:'B1';
 const html='<div class="ce-tabs">'+levels.map(s=>btn('tab-'+s,s,s===found?'ce-selected':'')).join('')+'</div>'+
 modules[levels.indexOf(found)].map(m=>'<h3>'+esc(m)+'</h3>'+lessons.filter(l=>l.module===m).map(l=>'<button class="ce-row" data-ce="lesson-'+l.id+'"><span>'+esc(l.title)+'</span><small>'+ (data.done.includes(l.id)?'✓ Пройден':'10 заданий')+'</small></button>').join('')).join('');
 const weak=Object.keys(data.errors).map(Number).filter(id=>data.errors[id]>0);
 shell('Мой курс','48 уроков · 12 модулей',html+(weak.length?'<h3>Темы для повторения</h3>'+weak.map(id=>btn('drill-'+id,esc(lessons[id].title)+' · '+data.errors[id])).join(' '):''));
}
function present(){
 view='task';const r=run,t=r.items[r.i],l=t.l;const total=r.mode==='test'?20:r.items.length;selected=[];bank=[];
 if(t.type==='order')bank=shuffle(t.ref.split(' '));
 const prompt='<div class="ce-prompt">'+esc(t.prompt)+'</div>';
 let input='';
 if(t.options)input='<div class="ce-options">'+t.options.map((o,i)=>btn('option-'+i,esc(o))).join('')+'</div>';
 else if(t.type==='order')input='<div class="ce-answerbank" aria-label="Ваше предложение"></div><div class="ce-bank"></div>'+btn('check','Проверить','ce-main');
 else input='<form>'+ (t.type==='dictation'?btn('listen','Прослушать реплику','ce-secondary'):'')+'<label class="ce-inputlabel">Ваш ответ<textarea name="response" rows="2" maxlength="2000" required placeholder="'+(t.type==='input'?'Введите ответ…':'Напишите фразу…')+'"></textarea></label><button class="ce-btn ce-main" type="submit">Проверить</button></form>';
 shell(r.mode==='test'?'Диагностика':r.mode==='warm'?'Ежедневная разминка':r.mode==='drill'?'Повторение темы':l.title,l.level+' / '+(r.mode==='test'?'Placement test':l.module),'<div class="ce-track"><span style="width:'+((r.i+1)/total*100)+'%"></span></div><div class="ce-line"><span>Задание '+(r.i+1)+' из '+total+'</span><span>'+esc(t.title)+'</span></div>'+prompt+'<div class="ce-interaction">'+input+'</div><div class="ce-result" aria-live="polite"></div><div class="ce-footer">'+(r.mode==='test'?'':btn('mentor','✧ Tech Mentor','ce-link'))+'<a href="/reference/#topic-'+l.id+'" target="_blank" rel="noopener">Правило и пример</a></div>');
 if(t.type==='order')drawBank();
}
function drawBank(){
 const fill=(indexes,prefix)=>indexes.map(i=>btn(prefix+i,esc(bank[i]))).join(' ');
 modal.querySelector('.ce-answerbank').innerHTML=selected.length?fill(selected,'remove-'):'<span>Выбирайте слова по порядку</span>';
 modal.querySelector('.ce-bank').innerHTML=fill(bank.map((_,i)=>i).filter(i=>!selected.includes(i)),'pick-');
 modal.querySelector('[data-ce="check"]').disabled=!selected.length;
}
function play(t){
 if(!window.speechSynthesis){modal.querySelector('.ce-result').textContent='Озвучка недоступна в этом браузере. Фраза для чтения: '+t.ref;return;}
 const u=new SpeechSynthesisUtterance(t.ref);u.lang='en-US';u.rate=.88;u.onerror=()=>{if(modal&&run?.items[run.i]===t)modal.querySelector('.ce-result').textContent='Озвучка недоступна. Прочитайте фразу: '+t.ref;};window.speechSynthesis.cancel();window.speechSynthesis.speak(u);
}
async function check(option){
 const r=run;if(!r||r.busy||r.graded)return;const t=r.items[r.i],holder=modal.querySelector('.ce-interaction');
 const value=option!==undefined?t.options[option]:t.type==='order'?selected.map(i=>bank[i]).join(' '):holder.querySelector('textarea')?.value.trim();
 if(!value)return;
 r.busy=true;r.answer=value;holder.querySelectorAll('button,textarea').forEach(b=>b.disabled=true);
 let correct=[t.ref,...(t.allow||[])].some(opt=>norm(value)===norm(opt)),explanation=t.l.hint;
 if(['free','writing'].includes(t.type)&&!correct){modal.querySelector('.ce-result').textContent='Проверяю ответ…';try{const g=await window.TechMentor?.grade({prompt:t.title+'. '+t.prompt,answer:value,reference:t.ref,rule:t.l.hint,level:t.l.level});correct=g?.correct??null;explanation=g?.explanation||'Сравните смысл и грамматику с примером.';}catch{correct=null;explanation='Сравните свой вариант с образцом.';}}
 if(r!==run||!modal)return;r.busy=false;r.graded=true;
 if(t.paraphrase&&norm(value)===norm(t.ref)){correct=null;explanation='Вы повторили исходную реплику. Попробуйте выразить ту же мысль другими словами.';}
 if(t.source==='lex')explanation=t.l.word+' — '+t.l.meaning+'.';
 if(t.type==='choice'&&t.source==='dialog')explanation='Реплика должна отвечать на заданный вопрос и учитывать его время.';
 r.marks.push({correct,l:t.l.id});
 if(correct===false&&r.mode!=='test'){data.errors[t.l.id]=(data.errors[t.l.id]||0)+1;save();}
 if(r.mode==='test'){r.balance+=correct?1:-1;if(Math.abs(r.balance)>=2){r.rank=Math.min(5,Math.max(0,r.rank+Math.sign(r.balance)));r.balance=0;}}
 if(option!==undefined)holder.querySelector('[data-ce="option-'+option+'"]').classList.add(correct?'ce-good':'ce-wrong');
 const remaining=r.i+1<(r.mode==='test'?20:r.items.length);
 modal.querySelector('.ce-result').innerHTML='<div class="ce-feedback '+(correct===false?'ce-error':'')+'"><b>'+(correct===null?'Сравните с образцом':correct?'Верно':'Разберём ответ')+'</b><p>'+esc(explanation)+'</p><small>Образец</small><div lang="en">'+esc(t.ref)+'</div>'+(r.mode==='test'?'':'<details><summary>Правило на английском</summary>'+esc(t.l.rule)+'</details>')+'</div>'+(window.ByteGame?.encouragement(correct===null?'review':correct?'correct':'retry',r.i)||'')+btn('next',remaining?'Дальше':'Посмотреть результат','ce-main');
 modal.querySelector('[data-ce="next"]').focus({preventScroll:true});
}
function next(){
 if(!run?.graded)return;const r=run;r.graded=false;r.i++;r.answer=null;
 if(r.i===(r.mode==='test'?20:r.items.length)){finish();return;}
 if(r.mode==='test')r.items.push(adaptive());present();
}
function addWord(l){
 if(data.words[l.word])return;
 data.words[l.word]={word:l.word,meaning:l.meaning,example:clean(l.one),level:l.level,module:l.module,step:0,due:day()};save();
}
function finish(){
 view='summary';const r=run,c=r.marks.filter(m=>m.correct===true).length,unclear=r.marks.filter(m=>m.correct===null).length;
 activity();let xp=0,note='',actions='';
 if(r.mode==='test'){data.level=levels[r.rank];note='Рекомендуемый стартовый уровень — '+data.level+'.';actions=btn('tab-'+data.level,'Открыть уроки '+data.level,'ce-main');}
 else{
 if(r.mode==='lesson'&&!data.done.includes(r.l.id)){data.done.push(r.l.id);xp=c*10;}
 else if(r.mode==='warm'||r.mode==='drill')xp=c*5;
 data.xp+=xp;note=c+' из '+r.items.length+' подтверждённых ответов'+(unclear?' · '+unclear+' для самопроверки':'');
 const misses=[...new Set(r.marks.filter(m=>m.correct===false).map(m=>m.l))];
 if(r.mode==='drill'&&!misses.length&&!unclear)delete data.errors[r.l.id];
 actions=misses.length?'<h3>План повторения</h3>'+misses.map(i=>btn('drill-'+i,esc(lessons[i].title)+' · мини-урок')).join(''):'';
 if(r.mode==='lesson'){addWord(r.l);actions+='<p>В словаре: <b>'+esc(r.l.word)+'</b> — '+esc(r.l.meaning)+'.</p>';}
 actions+=btn('catalog','К урокам','ce-main');
 }
 save();shell(r.mode==='test'?'Диагностика завершена':'Практика завершена','Результат', '<p class="ce-summary">'+esc(note)+'</p>'+(window.ByteGame?.finale(r.mode==='test'?(c<10?'start':'test'):c===r.items.length?'win':c+unclear===r.items.length?'done':c>=.8*r.items.length?'pass':'care',xp)||'')+actions);
}
function warmup(){
 const current=lessons.filter(l=>l.level===(levels.includes(data.level)?data.level:'B1'));
 const weak=shuffle(current).filter(l=>Number(data.errors?.[l.id])>0)
  .sort((a,b)=>Number(data.errors[b.id])-Number(data.errors[a.id])).slice(0,3);
 const ids=new Set(weak.map(l=>l.id));
 const pool=[...weak,...shuffle(current.filter(l=>!ids.has(l.id))).slice(0,5-weak.length)];
 start(pool.map((l,i)=>i<weak.length||i%2===0?choice(l):glossary(l)),'warm',pool[0]);
}
function drill(id){const l=lessons[id];view='rule';shell(l.title,l.level+' · мини-урок','<div class="ce-feedback"><b>Правило</b><p>'+esc(l.hint)+'</p><p lang="en">'+esc(l.rule)+'</p></div><div class="ce-prompt">'+esc(clean(l.one))+'</div>'+btn('quick-'+id,'Закрепить · 3 задания','ce-main'));}
let filterLevel='',filterModule='',reviewCards=[],reviewAt=0;
function vocabulary(){
 view='vocab'; const vals=Object.values(data.words),visible=vals.filter(w=>(!filterLevel||w.level===filterLevel)&&(!filterModule||w.module===filterModule));
 const options=(vs,picked)=>vs.map(s=>'<option '+(picked===s?'selected':'')+'>'+esc(s)+'</option>').join('');
 shell('Мой словарь','Интервальное повторение','<p>Слова из пройденных уроков сохраняются здесь. Интервалы повторения — 1, 3, 7, 14 и 30 дней.</p><div class="ce-toolbar">'+btn('srs','Повторить слова','ce-main')+btn('collection','Добавить слова')+(vals.length?btn('export','Скачать CSV'):'')+'</div>'+(vals.length?'<div class="ce-filters"><label>Уровень<select name="ceLevel"><option value="">Все уровни</option>'+options(levels,filterLevel)+'</select></label><label>Тема<select name="ceModule"><option value="">Все темы</option>'+options([...new Set(vals.map(w=>w.module))],filterModule)+'</select></label></div>':'')+
 (visible.length?visible.map(w=>'<article class="ce-word"><small>'+esc(w.level)+' · '+esc(w.module)+'</small><h3>'+esc(w.word)+' <span>'+esc(w.meaning)+'</span></h3><p>'+esc(w.example)+'</p><small>Повторение · '+esc(w.due)+'</small></article>').join(''):'<p>'+ (vals.length?'По выбранным фильтрам слов пока нет.':'Выберите первые слова из курса или завершите урок.')+'</p>'));
}
function filterChange(e){if(e.target.name==='ceLevel')filterLevel=e.target.value;else if(e.target.name==='ceModule')filterModule=e.target.value;else return;vocabulary();}
function collection(level=data.level){view='collection';shell('Слова курса','Личный словарь','<div class="ce-tabs">'+levels.map(l=>btn('words-'+l,l,l===level?'ce-selected':'')).join('')+'</div>'+lessons.filter(l=>l.level===level).map(l=>'<div class="ce-word"><h3>'+esc(l.word)+' <span>'+esc(l.meaning)+'</span></h3>'+btn('add-'+l.id,data.words[l.word]?'✓ В словаре':'Добавить','ce-secondary')+'</div>').join('')+btn('vocab','Мой словарь'));}
function review(){
 reviewCards=Object.values(data.words).filter(w=>w.due<=day());reviewAt=0;
 if(!reviewCards.length){shell('Повторение слов','Личный словарь','<p>'+(Object.keys(data.words).length?'На сегодня повторение завершено. Ближайшая дата — '+Object.values(data.words).map(w=>w.due).sort()[0]+'.':'Добавьте слова из курса, чтобы начать повторение.')+'</p>'+btn('collection','Выбрать слова','ce-main'));return;}
 showCard();
}
function showCard(revealed=false){
 view='srs';const w=reviewCards[reviewAt];
 if(!w){shell('Слова повторены','Личный словарь','<p>Повторено карточек: '+reviewAt+'. Даты следующего повторения обновлены.</p>'+(window.ByteGame?.finale('done')||'')+btn('vocab','Мой словарь','ce-main'));return;}
 shell(w.word,'Карточка '+(reviewAt+1)+' / '+reviewCards.length,'<p>'+esc(w.level)+' · '+esc(w.module)+'</p><div class="ce-prompt">'+esc(w.example)+'</div>'+(revealed?'<p class="ce-summary">'+esc(w.meaning)+'</p>'+btn('remember','Помню','ce-main')+' '+btn('again','Повторить завтра'):btn('flip','Показать перевод','ce-main')));
}
function rate(familiar){const w=reviewCards[reviewAt],interval=[1,3,7,14,30],d=new Date();d.setDate(d.getDate()+(familiar?interval[w.step]:1));w.step=familiar?Math.min(4,w.step+1):0;w.due=day(d);activity();save();reviewAt++;showCard();}
function exportCsv(){
 const cell=s=>'"'+String(s).replace(/"/g,'""')+'"',file='\ufeff'+[['Word','Translation','Example','Level','Topic','Due'],...Object.values(data.words).map(w=>[w.word,w.meaning,w.example,w.level,w.module,w.due])].map(v=>v.map(cell).join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob([file],{type:'text/csv;charset=utf-8'})),link=document.createElement('a');link.download='techenglish-words.csv';link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function click(e){
 const b=e.target.closest('[data-ce]');if(!b)return;const [action,param]=b.dataset.ce.split('-');
 if(action==='close')return modal.close();
 if(action==='catalog')return browse();if(action==='tab')return browse(param);
 if(action==='lesson'){const l=lessons[+param];return open(l.level,l.id%8);}
 if(action==='test')return beginPlacement();
 if(action==='drill')return drill(+param);
 if(action==='quick'){const l=lessons[+param];return start([choice(l),choice(l,true),exercises(l)[3]],'drill',l);}
 if(action==='mentor'){const t=run?.items[run.i];return window.openMentor?.(t?{prompt:t.title+'. '+t.prompt,answer:run.answer||modal.querySelector('textarea')?.value||'',reference:t.ref,rule:t.l.hint,level:t.l.level,topic:t.l.title}:'');}
 if(action==='option')return check(Number(param));if(action==='check')return check();if(action==='next')return next();if(action==='listen')return play(run.items[run.i]);
 if(action==='pick'||action==='remove'){const i=+param;if(action==='pick'&&!selected.includes(i))selected.push(i);if(action==='remove')selected=selected.filter(v=>v!==i);return drawBank();}
 if(action==='vocab')return vocabulary();if(action==='collection')return collection();if(action==='words')return collection(param);
 if(action==='add'){addWord(lessons[+param]);b.textContent='✓ В словаре';return;}
 if(action==='srs')return review();if(action==='flip')return showCard(true);if(action==='remember')return rate(true);if(action==='again')return rate(false);if(action==='export')return exportCsv();
}
window.Course={open,placement,vocabulary,review,browse,stats,warmup,drill,journey,nextJourneyLesson,recordGameActivity,setGoal(minutes,focus){if([5,10,20].includes(Number(minutes)))data.goal=Number(minutes);if(goals.includes(focus))data.focus=focus;save();},titles:()=>levels.map((level,i)=>({level,title:modules[i][0],topic:modules[i].join(' · '),count:8}))};
})();
