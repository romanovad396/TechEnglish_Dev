(()=>{
'use strict';
// Keep translated snippets outside cloud-synced progress.
const deckKey=()=> 'te-byte-review-v1:'+(window.sourceOwner||'guest');
const localDay=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function after(days,now=new Date()){
 const date=new Date(now);date.setDate(date.getDate()+days);return localDay(date);
}
function cards(){
 try{
  const rows=JSON.parse(localStorage.getItem(deckKey())||'[]');
  return rows.filter(c=>typeof c?.word==='string'&&typeof c.meaning==='string'&&typeof c.due==='string'&&Number.isInteger(c.step)&&c.step>=0&&c.step<=4);
 }catch{return []}
}
function writeDeck(rows){
 try{localStorage.setItem(deckKey(),JSON.stringify(rows));return true}catch{return false}
}
function remember(word,meaning){
 const rows=cards();
 if(rows.some(c=>c.word===word))return true;
 return writeDeck([...rows,{word,meaning,due:after(1),step:0}]);
}
function rateTranslation(card,ok){
 const rows=cards(),c=rows.find(x=>x.word===card.word);
 if(!c||c.due!==card.due||c.step!==card.step)return false;
 c.step=ok==='hard'?Math.max(0,c.step-1):ok?Math.min(4,c.step+1):0;
 c.due=after(ok==='hard'?1:[1,3,7,14,30][c.step]);
 return writeDeck(rows);
}
window.ByteReview={cards,rate:rateTranslation,remove:word=>writeDeck(cards().filter(c=>c.word!==word)),due:()=>cards().filter(c=>c.due<=after(0)).sort((a,b)=>a.due.localeCompare(b.due))};
const dictionary=new Map();
const terms=`desk|письменный стол
keyboard|клавиатура
mouse|мышь
screen|экран
monitor|монитор
office|офис
folder|папка
file|файл
cable|кабель
device|устройство
input device|устройство ввода
external drive|внешний накопитель
charger|зарядное устройство
laptop|ноутбук
team|команда
teammate|коллега по команде
designer|дизайнер
developer|разработчик
code|код
call|звонок
use|использовать
work|работать
home|дом
work from home|работать из дома
every day|каждый день
right now|прямо сейчас
next to|рядом с
on the desk|на столе
there is|есть, имеется
there are|есть, имеются
between|между
under|под
near|рядом с
shelf|полка
headset|гарнитура
image|изображение
drive|накопитель
adapter|переходник
printer|принтер
scanner|сканер
archive|архив
copy|копировать, копия
save|сохранить
open|открыть
close|закрыть
check|проверить
write|писать
read|читать
send|отправить
receive|получить
change|изменение, менять
review|проверка, рецензирование
code review|проверка кода
pull request|запрос на слияние изменений
branch|ветка
merge|объединить
function|функция
return type|тип возвращаемого значения
would you mind|вы не против…?
could you|не могли бы вы…
extract|вынести в отдельную часть
clarify|уточнить
patch|исправление
issue|проблема, задача
bug|ошибка в программе
fix|исправить
release|выпуск версии
release notes|список изменений
build|сборка
test|тестировать, тест
run|запускать
fail|завершиться с ошибкой
failure|сбой
error|ошибка
request|запрос
response|ответ
server|сервер
client|клиент
browser|браузер
service|сервис
cache|кеш, сохранять в кеше
memory|память
update|обновление
setting|настройка
access|доступ
permission|разрешение
meeting|встреча
editor|редактор
project|проект
feature|функция продукта
log|журнал событий
report|отчёт, сообщить
support|поддержка
password|пароль
account|учётная запись
connection|соединение
network|сеть
upload|загрузка на сервер
download|скачивание
already|уже
before|до, прежде чем
after|после
while|пока, в то время как
during|во время
despite|несмотря на
although|хотя
roll out|внедрять поэтапно
fall back on|прибегнуть к запасному варианту
at the expense of|за счёт, в ущерб
subject to|при условии
provided that|при условии, что
by the time|к тому времени, когда
as long as|пока, при условии что
take over|взять на себя
rather than|вместо того чтобы
apart from|за исключением
taken together|в совокупности
look forward to|с нетерпением ожидать
evidence|свидетельства, данные
claim|утверждение
sample|выборка, образец
demand|спрос, нагрузка
traffic|трафик
performance|производительность
latency|задержка
queue|очередь
throughput|пропускная способность
trade-off|компромисс
baseline|исходный уровень
capacity|ёмкость, мощность
assumption|допущение
scope|область действия
validation|проверка корректности
data|данные
result|результат
task|задача
requirement|требование
deadline|крайний срок
available|доступный
deploy|развернуть
deployment|развёртывание
version|версия
warning|предупреждение
backup|резервная копия
storage|хранилище
database|база данных
query|запрос к базе данных
button|кнопка
message|сообщение
page|страница
window|окно
name|имя
help|помощь
need|нуждаться
find|найти
start|начать
finish|закончить
ready|готовый
yesterday|вчера
tomorrow|завтра
today|сегодня`;
for(const row of terms.split('\n')){const [key,ru]=row.split('|');dictionary.set(key,[ru])}
function lookup(key){
 for(const [word,ru,hint] of window.Course?.glossaryEntries?.()||[])dictionary.set(word.toLowerCase(),[ru,hint]);
 for(const c of window.WorkCases||[])dictionary.set(c.term.toLowerCase(),[c.ru,c.definition]);
 const base={wrote:'write',written:'write',sent:'send',found:'find',seen:'see',running:'run',copies:'copy',went:'go',built:'build'}[key];
 for(const w of [key,base,key.replace(/ies$/,'y'),key.replace(/s$/,''),key.replace(/es$/,''),key.replace(/ed$|ing$/,''),key.replace(/ed$|ing$/,'e')])if(dictionary.has(w))return dictionary.get(w);
 return [];
}
const selector='[data-gloss],article[data-answer] p[lang=en],.px-passage,.px-body p,.wl-run p[lang=en],#wl-question,.ce-feedback p[lang=en]';
const history=new WeakMap();
let pop,translator;
const close=()=>{pop?.remove();pop=null};
const ru=()=>document.documentElement.lang==='ru';
function show(root,range){
 const term=range.toString().trim().replace(/\s+/g,' ').replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g,'');
 if(!/^[a-z]+(?:[-’'][a-z]+)*(?: [a-z]+(?:[-’'][a-z]+)*){0,3}$/i.test(term)||term.length>52)return;
 const key=term.toLowerCase(),[meaning,hint]=lookup(key);
 const used=history.get(root)||new Set();history.set(root,used);
 close();
 const box=pop=document.createElement('aside');box.className='te-gloss';box.dataset.noI18n='';box.setAttribute('role','dialog');box.setAttribute('aria-label',term);
 const add=(tag,value)=>{const n=document.createElement(tag);n.textContent=value;box.append(n);return n};
 const x=add('button','×');x.setAttribute('aria-label',ru()?'Закрыть':'Close');x.onclick=close;
 add('strong',term);
 const line=add('p',hint||(ru()?'Попробуй заменить выделенное слово по смыслу. Что подходит по контексту?':'What could fit here? Try another word with the same meaning.'));
 line.setAttribute('aria-live','polite');
 const reveal=add('button',ru()?'Показать перевод':'Show Russian translation');
 const info=add('small','');
 const notice=add('small',ru()?'Перевод сохранится на этом устройстве.':'The translation will be saved on this device.');
 const anchor=range.getBoundingClientRect();
 (root.closest('dialog')||document.body).append(box);
 function position(){
  const w=box.offsetWidth,h=box.offsetHeight;
  box.style.left=Math.max(8,Math.min(innerWidth-w-8,anchor.left+(anchor.width-w)/2))+'px';
  box.style.top=Math.max(8,anchor.top>h+12?anchor.top-h-9:Math.min(innerHeight-h-8,anchor.bottom+9))+'px';
 }
 function count(){
  info.textContent=(ru()?'Осталось переводов: ':'Translations left: ')+(2-used.size);
  if(!used.has(key)&&used.size>=2)reveal.disabled=true;
 }
 reveal.onclick=async()=>{
  if(!used.has(key)&&used.size>=2)return;
  reveal.disabled=true;
  try{
   let result=meaning;
   if(!result){
    line.textContent=ru()?'Ищу перевод…':'Looking up…';
    const opts={sourceLanguage:'en',targetLanguage:'ru'};
    if(!globalThis.Translator||await Translator.availability(opts)==='unavailable')throw Error();
    translator??=await Translator.create(opts);result=await translator.translate(term);
    if(!result||result.toLowerCase()===key)throw Error();
   }
   line.textContent=result;line.lang='ru';used.add(key);reveal.remove();count();
   if(box.isConnected){
    notice.remove();const saved=remember(key,result);
    const savedNote=add('small',saved?(window.sourceOwner&&!window.guestMode?(ru()?'В словаре Byte на устройстве':'In Byte on this device'):(ru()?'В гостевом словаре Byte':'In the guest Byte deck')):(ru()?'Не удалось сохранить':'Could not save'));
    if(saved){
     const undo=add('button',ru()?'Убрать из Byte':'Remove from Byte');
     undo.style.marginTop='8px';
     undo.onclick=()=>{if(window.ByteReview.remove(key)){undo.remove();savedNote.textContent=ru()?'Убрано из словаря':'Removed from deck';position()}};
    }
   }
  }catch{line.textContent=ru()?'Перевода на этом устройстве нет. Попробуй выделить одно слово.':'No translation on this device. Try selecting one word.';reveal.remove()}
  position();
 };
 count();position();
}
function selected(){
 const sel=getSelection();if(!sel?.rangeCount||sel.isCollapsed)return false;
 const r=sel.getRangeAt(0),root=r.startContainer.parentElement?.closest(selector);
 if(!root||!root.contains(r.endContainer)||root.closest('[data-no-gloss]'))return false;
 show(root,r);return true;
}
document.addEventListener('pointerdown',e=>{if(!pop?.contains(e.target))close()},true);
document.addEventListener('pointerup',e=>{if(!pop?.contains(e.target))selected()});
let selectionDelay;
document.addEventListener('selectionchange',()=>{
 clearTimeout(selectionDelay);
 if(!getSelection()?.isCollapsed)selectionDelay=setTimeout(()=>{if(!pop)selected()},300);
});
document.addEventListener('keyup',e=>{if(e.key==='Escape'&&pop){close();return}if(e.shiftKey)selected()});
document.addEventListener('click',e=>{
 if(pop?.contains(e.target)||e.target.closest('button,a,textarea,input,svg,[data-no-gloss]'))return;
 const root=e.target.closest(selector);if(!root||selected())return;
 const pos=document.caretPositionFromPoint?.(e.clientX,e.clientY),legacy=pos?null:document.caretRangeFromPoint?.(e.clientX,e.clientY);
 const n=pos?.offsetNode||legacy?.startContainer,i=pos?.offset??legacy?.startOffset;
 if(n?.nodeType!==3||!root.contains(n))return;
 for(const m of n.data.matchAll(/[A-Za-z]+(?:[-’'][A-Za-z]+)*/g)){
  if(i<m.index||i>m.index+m[0].length)continue;
  const range=document.createRange();range.setStart(n,m.index);range.setEnd(n,m.index+m[0].length);
  if([...range.getClientRects()].some(b=>e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom))show(root,range);
  break;
 }
});
addEventListener('resize',close);document.addEventListener('scroll',e=>{if(e.target!==pop)close()},true);
})();
