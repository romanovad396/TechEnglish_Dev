// Only interface controls opt in. Never walk lesson text, answer choices or user input.
(() => {
 const levels=['A1','A2','B1','B2','C1','C2'];
 const labels={
  'Show':'Показать','Hide':'Скрыть','Send reset link':'Отправить ссылку','Resend confirmation':'Отправить письмо','Save password':'Сохранить пароль',
  'Voices':'Голоса','Listening':'Аудирование','Practice streak':'Серия занятий','Sound check':'Различай на слух','Enable voice':'Включить голос Byte','Mute Byte':'Выключить голос Byte','Unmute Byte':'Включить голос Byte',
  'Play slowly':'Медленно','Stop':'Стоп','Replay':'Ещё раз','Undo':'Отменить','Hear Byte':'Послушать Byte',
  'All sessions':'Все тренировки','Review mistakes':'Разобрать ошибки','Answer language':'Язык ответов',
  'Next session':'Дальше',
  'WORKSPACE':'РАЗДЕЛЫ','PROFILE':'ПРОФИЛЬ','MENTOR':'ПОМОЩНИК','Menu':'Меню','Sign out':'Выйти',
  'Developer Universe':'Мир разработчика','Tech Mentor':'ИИ-помощник','Edit profile and avatar':'Редактировать профиль',
  'Meetings':'Встречи','All skills':'Все навыки','Interviews':'Собеседования','Documentation':'Документация',
  'Profile and learning':'Профиль и обучение','Start timer':'Запустить таймер','Talk to Tech Mentor':'Чат с помощником',
  'Case · 8':'Практика · 8','✓ Case · 8':'✓ Практика · 8','Download release log':'Скачать журнал','Fix the bug':'Исправить ошибку',
  'Add':'Добавить','✓ Added':'✓ В словаре','Choose words':'Выбрать слова','Practise · 3 tasks':'Закрепить · 3 задания',
  'Course':'Курс','My course':'Мой курс','Grammar':'Справочник','My account':'Кабинет','Practice':'Практика',
  'All levels':'Все уровни','Open module':'Открыть модуль','View 8 lessons':'Смотреть 8 уроков',
  'Try A1':'Начать A1','Try B2':'Ревью B2','A1 demo':'Демоурок A1','B2 demo':'Демоурок B2',
  'Open lesson':'Открыть урок','Try the case':'К практике','Start here':'Начать здесь','Start lesson':'Начать урок',
  'See the rule':'Смотреть правило','Hint':'Подсказка','Sign in':'Войти','Create account':'Регистрация',
  'Continue with GitHub':'Войти через GitHub','Home':'Главная','Overview':'Обзор','Workspace':'Кабинет',
  'My words':'Мои слова','Library':'Материалы','Settings':'Настройки','My profile':'Мой профиль',
  'Cases':'Ситуации','Case lab':'Практикум','My project':'Мой проект','Résumé':'Резюме','Play':'Прослушать',
  'Next':'Дальше','Back':'Назад','Check':'Проверить','Continue':'Продолжить','Finish':'Завершить','Review':'Повторить',
  'Save':'Сохранить','Close':'Закрыть','Try again':'Попробовать снова','Back to cases':'К ситуациям',
  'Open case':'Открыть задание','View results':'Результат','Start test':'Начать тест','All modes':'Все режимы',
  'Open':'Открыть','Open chat':'Открыть чат','Next lesson':'Следующий урок','Review words':'Повторить слова',
  'Add words':'Добавить слова','Download CSV':'Скачать CSV','Show meaning':'Показать значение',
  'I remember':'Помню','Review tomorrow':'Повторить завтра','Back to lessons':'К урокам','Rule and example':'Правило и пример',
  'Check my level':'Узнать уровень','5 questions':'5 вопросов','Start warm-up':'Начать разминку','Read the guide':'Открыть справочник',
  'Download résumé':'Скачать резюме','Print / PDF':'Печать / PDF','Download app':'Скачать приложение',
  'Download README':'Скачать README','Preview':'Предпросмотр','Compare':'Сравнить','Reset order':'Сбросить порядок',
  'I practised aloud':'Я произнёс ответ вслух','Show transcript':'Показать текст','Start':'Начать',
  'Your level':'Твой уровень','First name':'Имя','Last name (optional)':'Фамилия (необязательно)',
  'Choose an avatar':'Выбери аватар','Minutes a day':'Минут в день','My goal':'Моя цель','Password':'Пароль'
 };
 const get=key=>{try{return localStorage.getItem(key)}catch{return null}};
 const set=(key,v)=>{try{localStorage.setItem(key,v)}catch{}};
 let ru=get('te-nav')==='ru';
 const level=()=>levels.includes(get('te-level'))?get('te-level'):'A1';
 const setLevel=value=>{if(levels.includes(value))set('te-level',value)};
 const selector='#side .group,#prefs .modalhead h2,#purpose option,#crumb,.byte-actions button,[data-byte]:not([data-byte^="answer-"]),[data-nav],header nav a,footer a,#side nav button,.profile-copy small,.ce-footer a,.ce-btn:not([data-ce^="option-"],[data-ce^="pick-"],[data-ce^="remove-"]),.px-foot button,button[data-act]:not([data-act="theme"]),.wl button:not([data-choice],[data-piece]),.wl a,button[data-page],.wl-tab';
 const originals=new WeakMap();
 function sync(root=document){
  const nodes=Array.from(root.querySelectorAll(selector));
  if(root.matches?.(selector))nodes.push(root);
  for(const node of nodes){
   if(node.matches('.wl-row,[data-byte^="answer-"],[data-choice],[data-piece]'))continue;
   for(const t of node.childNodes){
    if(t.nodeType!==3||!t.data.trim())continue;
    const previous=originals.get(t);
    const base=previous&&t.data===previous.translated?previous.base:t.data;
    const label=node.dataset.ru||labels[base.trim()];
    if(!label)continue;
    const translated=base.replace(base.trim(),label);
    if(node.tagName==='OPTION'&&!node.hasAttribute('value'))node.value=base;
    originals.set(t,{base,translated});
    const value=ru?translated:base;
    if(t.data!==value)t.data=value;
    node.lang=ru?'ru':'en';
   }
  }
 }
 const toggle=document.createElement('button');
 toggle.type='button';toggle.id='te-nav';toggle.translate=false;
 const refresh=()=>{
  toggle.innerHTML='<span>EN</span> / <span>RU</span>';
  toggle.title=ru?'Вернуть английское меню. Уроки всегда на английском.':'Меню на русском · Switch navigation only';
  toggle.setAttribute('aria-label',toggle.title);toggle.setAttribute('aria-pressed',String(ru));
  document.documentElement.dataset.nav=ru?'ru':'en';
  for(const button of document.querySelectorAll('#hamb,#logout,.profile-open')){
   const base=button.dataset.name||button.getAttribute('aria-label');button.dataset.name=base;
   button.setAttribute('aria-label',ru?labels[base]||base:base);
  }
  sync();
 };
 toggle.onclick=()=>{ru=!ru;set('te-nav',ru?'ru':'en');refresh()};
 document.querySelector('.header-right,header nav').prepend(toggle);
 const header=document.querySelector('body>header');
 if(header){header.append(toggle);const theme=document.querySelector('#sky-theme');if(theme)header.append(theme)}
 refresh();
 new MutationObserver(records=>{
  for(const {addedNodes} of records)for(const node of addedNodes){
   if(node.nodeType===1&&node.isConnected)sync(node);
   if(node.nodeType===3&&node.parentElement?.matches(selector))sync(node.parentElement);
  }
 }).observe(document.body,{subtree:true,childList:true});
 window.TENav={level,setLevel,levels,sync};
 const path=location.pathname.match(/^\/(?:catalog|demo)\/([abc][12])\//i);
 if(path)setLevel(path[1].toUpperCase());
 const picker=document.querySelector('#te-level');
 if(picker){
  function adapt(){
   const l=picker.value,hero=document.querySelector('#te-intro');
   setLevel(l);
   if(hero)hero.textContent={
    A1:'Meet your team. Learn words for your tools. Write your first message.',
    A2:'Plan a sprint, compare tools and ask a teammate for help.',
    B1:'Give a stand-up update, read a setup guide and report a bug.',
    B2:'Review a pull request, challenge a release decision and write an incident update.',
    C1:'Defend design decisions, negotiate constraints and test the assumptions behind an estimate.',
    C2:'Qualify a claim, respond to a sceptical audience and present technical evidence precisely.'
   }[l];
   const start=document.querySelector('#te-start');
   if(start){start.href='/catalog/'+l.toLowerCase()+'/';start.querySelector('b').textContent=l}
   document.querySelectorAll('[data-track]').forEach(card=>card.classList.toggle('recommended',card.dataset.track===l));
  }
  picker.value=level();picker.onchange=adapt;adapt();
 }
})();
