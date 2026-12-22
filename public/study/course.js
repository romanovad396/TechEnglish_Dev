(() => {
'use strict';
const levels = ['A1','A2','B1','B2','C1','C2'];
const modules = [
  [
    "Your workspace",
    "Meet your team"
  ],
  [
    "A day at work",
    "Sprint planning"
  ],
  [
    "Status updates",
    "Reading the docs"
  ],
  [
    "Code review",
    "Release review"
  ],
  [
    "Architecture decisions",
    "Technical negotiations"
  ],
  [
    "Precision in specifications",
    "Public communication"
  ]
];
// Title, two gap sentences and distractors, dialogue prompt, term and definition.
const rows = `
My desk|There [is] a keyboard on my desk.|are,am|There [are] two screens in the office.|is,be|What is on your desk?|keyboard|Keys you use to type
Input devices|A mouse [is] an input device.|are,am|The cameras [are] on the shelf.|is,am|What kind of device is a mouse?|input device|A tool that sends information to a computer
One file or two?|The folder contains two [files].|file,file's|I need one [cable].|cables,cable's|How many files are in the folder?|folder|A place to keep files together
Where is my laptop?|My laptop is [on] the desk.|during,into|The charger is [in] my bag.|at the,between the|Where is your laptop?|charger|A device that powers a battery
Meet your team|I [am] a developer.|is,are|My teammates [are] designers.|am,is|What do you do?|teammate|A person on your team
Daily routines|Mia [writes] code every day.|write,writing|We [check] email every morning.|checks,checking|What does Mia do every day?|code|Instructions written in a programming language
Questions on a call|[Does] your team use Git?|Do,Is|[Do] you work from home?|Does,Are|What do you want to ask about version control?|team|People who work together
Tools for developers|This is [an] external drive.|a,two|I use [a] laptop for work.|an,three|What is this storage device?|external drive|A storage device you can connect to a computer
Yesterday’s release|We [fixed] the bug yesterday.|fix,fixing|Sam [wrote] the release notes last night.|writes,write|What did you fix yesterday?|release notes|A summary of changes in a new version
Work in progress|The tests are [running] right now.|run,runs|I am [checking] the logs now.|check,checks|What is happening with the tests?|logs|Records of events in a system
Comparing tools|This build is [faster] than the last one.|fastest,fast|The new screen is [larger] than mine.|large,largest|How does the build compare with the last one?|build|A version of a program prepared for use or testing
Terminal instructions|[Open] the project folder first.|Opens,Opening|[Save] your changes before you leave.|Saves,Saving|What should I open first?|project folder|The directory that contains a project
Sprint plans|We are [going] to update the app.|go,gone|Mia [is] going to test the form.|are,am|What are your plans for the app?|update|A change that brings software up to date
Access rights|Only admins [can] change this setting.|cans,can to|You must [sign] in first.|signs,signing|Who can change this setting?|setting|An option you can change in an app
Dates and times|The sprint starts [on] Monday.|in,at|Our meeting begins [at] noon.|in,on|When does the sprint start?|meeting|A time when people come together to talk
Advice for a teammate|You should [restart] the editor.|restarts,to restart|We could [try] another browser.|trying,tried|What should I do if the editor hangs?|editor|A tool for writing or changing text
The present perfect at work|We have already [merged] the branch.|merge,merging|The team has [fixed] three bugs so far.|fix,fixing|Have you merged the branch yet?|branch|A separate line of development in version control
Since and for|We have used Git [since] January.|for,during|The service has been online [for] two weeks.|since,by|When did you start using Git?|service|Software that performs work for other programs or users
Build conditions|If the tests [pass], we will release the update.|will pass,passed|We will retry if the server [responds].|will respond,respond|Under what condition will you release the update?|release|A version made available to users
Following a request|Each request is [logged] automatically.|log,logging|The backups are [stored] locally.|store,storing|What happens to incoming requests?|request|A message asking a service to do something
Interface components|A tooltip is a label [that] appears on hover.|who,where|An engineer [who] maintains the API joined us.|where,whose|What is a tooltip?|tooltip|A small hint shown near a control
Reading a README|Avoid [editing] generated files.|edit,to edit|Remember [to install] the dependencies before running the app.|install,installed|What should I avoid changing?|dependency|A package another program needs
Writing a bug report|The page crashed [while] I was uploading a file.|during,for|The upload failed [during] the migration.|while,since|When did the page crash?|upload|A transfer from your device to a server
Explaining purpose|The cache is used [to reduce] latency.|reduce,reduced|This flag lets users [disable] animations.|to disable,disabling|Why do you use a cache?|cache|Temporary storage for results that can be reused
Polite code reviews|Would you mind [extracting] this function?|extract,to extract|Could you [clarify] the return type?|clarified,to clarify|How would you politely request a refactor?|return type|The kind of value a function sends back
What if?|If we had more memory, we [would] cache the response.|will,have|If the function [were] pure, testing it would be easier.|has been,will be|Why are you not caching the response?|response|A message sent back to a client
Reporting a discussion|Mia said the build [had] already finished by then.|has,is|Sam asked whether the tests [had] passed before the release.|have,are|What did Mia say about the build?|maintainer|A person responsible for keeping a project working
Describing a change|The patch, [which] adds validation, is ready for review.|what,whose|The engineer [whose] patch passed is presenting it.|which,who|Is the validation patch ready?|validation|Checking that input meets a set of rules
What went wrong?|If we had tested the patch, we [would have caught] the bug.|would catch,will catch|Had we rolled back sooner, users [would have seen] fewer errors.|will see,see|What could have prevented the bug from slipping through?|rollback|A return to an earlier state or version
Before and after a release|By the time users reported the issue, the job [had failed].|will fail,has failed|The queue had emptied before we [restarted] the service.|restart,will restart|What had happened before users reported the issue?|queue|Items waiting to be processed
Comparing outcomes|[Despite] the higher load, latency fell.|Although,Whereas|[Although] traffic doubled, the service stayed stable.|Despite,During|How did latency change under increased load?|latency|The delay before a result or response
Rolling out a change|We rolled [out] the change to ten users.|up,over|The team rolled [back] the faulty release.|in,across|Who received the initial rollout?|roll out|To introduce a change to users
Recommendations in an RFC|We recommend that the client [retry] once.|retrying,to retry|It is essential that the timeout [be] configurable.|was,being|What retry policy do you recommend?|timeout|A limit on how long an operation may wait
Inversion in a decision record|Only after profiling [did] we identify the bottleneck.|had to,were|Rarely [have] we observed such uneven load.|did,are|When did you identify the bottleneck?|bottleneck|The part of a system that limits performance
Design assumptions|[Provided] that traffic remains stable, the design should suffice.|Despite,Unlike|The cache is safe [unless] entries outlive their source data.|despite,without|Under what condition should the design suffice?|assumption|Something accepted as true for the purpose of an argument
Naming processes|The [adoption] of batching reduced overhead.|adopt,adopted|Early [detection] of failures limits downtime.|detect,detecting of|What reduced overhead?|overhead|Extra resources needed to support an operation
Weighing trade-offs|The reduction in latency comes [at] the expense of memory.|on,to|Durability must be weighed [against] operational cost.|across,towards|What is the cost of lower latency?|trade-off|A gain in one area at a cost in another
Qualifying measurements|The results [appear] to support our hypothesis.|appears,appearing|The discrepancy may [stem] from sampling bias.|stems,stemming|How strongly do the results support the hypothesis?|sampling bias|Systematic distortion due to how observations are selected
Migration conditions|[Should] demand exceed capacity, requests will be queued.|Would,Having|[Were] the index smaller, it would fit in memory.|Should,Had been|What happens if demand outstrips capacity?|capacity|The maximum load a system can handle
Responding to objections|We acknowledge the concern, [albeit] with one reservation.|despite,whereas|The approach is viable [insofar] as the assumptions hold.|despite,although|Do you have reservations about the proposal?|reservation|A concern that limits full agreement
Correlation and causation|The observed correlation does not [warrant] a causal inference.|warrants,account|The data lend [credence] to the hypothesis.|credible,credibly|Can we infer causation from the observed association?|causal inference|A conclusion about whether one factor produces an effect
Quantifiers in specifications|The guarantee applies to all [but] transient failures.|though,where|The theorem holds [irrespective] of node count.|nevertheless,despite|Which failures are excluded from the guarantee?|transient failure|A temporary fault that may disappear on a later attempt
Defining exceptions|The migration is reversible, [save] for changes to external state.|saves,saved|The guarantee is subject [to] the stated assumptions.|by,as|How far can we reverse the migration?|external state|Information held outside the system under discussion
Assessing a counterexample|Far from [invalidating] the model, the case clarifies its scope.|invalidate,invalidated|The example calls [into] question the broader claim.|onto,through|Does this case invalidate the model?|scope|The range of situations covered by a statement
Conference talks|What merits scrutiny [is] the choice of baseline.|are,have|Little [did] we suspect that the benchmark was biased.|were,have to|Which part of the benchmark warrants closer examination?|baseline|A reference point for comparison
Difficult questions|I would qualify that claim [on] two grounds.|by,into|Let me draw a distinction [between] throughput and latency.|within,across|How would you introduce two caveats in a debate?|throughput|The amount of work completed per unit of time
Writing to clients|We would appreciate [being informed] of changes in advance.|inform,to informing|Please keep us [apprised] of any revisions.|appraising,apprise|How would you request prior notice of changes?|revision|A change to an existing plan or document
White paper conclusions|Taken together, the findings [suggest] a bounded improvement.|suggests,suggesting|The results are consistent [with] a modest effect.|to,into|What do the combined findings suggest?|finding|A result or observation from an investigation
`.trim().split('\n').map(line=>line.split('|'));
const rules = `
Use there is for one item and there are for several.
Use is with a singular noun and are with a plural noun.
Use a plural countable noun after two or more.
Use on for a surface and in for an enclosed space.
Use am with I, is with he or she and are with we or they.
Add -s to a present simple verb after he, she or a name.
Use does with a singular subject and do with you or a plural subject.
Choose a or an according to the next sound.
Use the past simple with a finished time such as yesterday.
Use am, is or are plus an -ing form for an action in progress.
Use a comparative before than.
Begin an instruction with the base form of a verb.
Use be going to for an existing plan.
A modal verb takes the base form without to.
Use on with days and at with a specific time.
Use should or could with the base form for advice.
Use have or has plus the past participle for a result connected to now.
Use since with a starting point and for with a duration.
Use the present simple in the if-clause of a real future condition.
Form the passive with be and a past participle.
Use who for people and that or which for things.
Avoid takes an -ing form. Remember to do something refers to a necessary action.
Use while before a clause and during before a noun phrase.
Use to plus a verb for purpose. Let takes a bare infinitive.
Would you mind takes an -ing form. Could you takes the base form.
Use past forms in the if-clause and would in the result for a hypothetical situation.
Use had plus the past participle for an event earlier than another past event.
Use which for a non-defining detail and whose for possession.
Use had plus a participle and would have plus a participle for a past counterfactual.
Use the past perfect to identify the earlier of two past events.
Despite takes a noun phrase. Although introduces a clause.
Roll out means introduce. Roll back means undo a change.
After a formal recommendation, use the base form in the that-clause.
A fronted negative or restrictive expression triggers subject–auxiliary inversion.
Provided that introduces a condition. Unless means except if.
Choose the noun when naming a process as the subject.
Use at the expense of and weigh one thing against another.
Hedge an interpretation with appear to or a modal followed by a base verb.
Formal inversion can replace if with should or were at the start of a clause.
Albeit introduces a qualification. Insofar as limits the scope of a claim.
Warrant an inference and lend credence to are established research collocations.
All but can mark an exception. Irrespective of means regardless of.
Save for means except for. Subject to introduces a condition.
Far from takes a noun or an -ing form. Call into question is a fixed expression.
What-clefts focus information. A fronted little triggers inversion.
Use on two grounds and draw a distinction between two things.
Appreciate takes an -ing form. Keep someone apprised means keep them informed.
Ensure subject–verb agreement and use consistent with for compatible findings.
`.trim().split('\n');
const goals=['Interviews','Documentation','Meetings','All skills'];
const clean=s=>s.replace(/[\[\]]/g,'');
const gap=s=>s.replace(/\[[^\]]+\]/,'_____');
const answer=s=>s.match(/\[([^\]]+)\]/)[1];
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/ё/g,'е').replace(/’/g,"'").replace(/[^\p{L}\p{N}' ]/gu,' ').replace(/\s+/g,' ').trim();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const lessons=rows.map(([title,one,opts,two,alts,question,word,meaning],id)=>({id,title,one,opts:opts.split(','),two,alts:alts.split(','),question,word,meaning,level:levels[Math.floor(id/8)],module:modules[Math.floor(id/8)][Math.floor(id%8/4)],rule:rules[id],hint:rules[id]}));
const day=d=>{const n=new Date(d??Date.now());return [n.getFullYear(),String(n.getMonth()+1).padStart(2,'0'),String(n.getDate()).padStart(2,'0')].join('-');};
const key='techenglish-course-v1';
let data;try{data=JSON.parse(window.studyStore.getItem(key))||{};}catch{data={};}
data={xp:0,done:[],words:{},errors:{},dates:[],level:window.TENav?.level()||'A1',goal:10,focus:goals[3],...data};
data.focus=({'Собеседования':'Interviews','Документация':'Documentation','Митинги':'Meetings','Все направления':'All skills'})[data.focus]||data.focus;
// Keep existing intervals, word IDs and completed lessons across the English migration.
for(const w of Object.values(data.words)){
 const l=lessons.find(l=>l.word===w.word);
 if(l){w.meaning=l.meaning;w.module=l.module}
}
// Untrusted stored progress must not become executable HTML or a nonnumeric XP balance.
if(!Number.isSafeInteger(data.xp)||data.xp<0)data.xp=0;
if(![5,10,20].includes(data.goal))data.goal=10;
if(!goals.includes(data.focus))data.focus=goals[3];
if(!levels.includes(data.level))data.level='A1';
window.TENav?.setLevel(data.level);
function save(){try{window.studyStore.setItem(key,JSON.stringify(data));}catch{}window.dispatchEvent(new CustomEvent('coursechange'));}
function activity(){window.StudyChip?.complete();const now=day();if(!data.dates.includes(now))data.dates.push(now);}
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
 const dates=[...new Set(window.StudyChip?.days(data.dates)||data.dates)];
 let streak=0, d=new Date(); if(!dates.includes(day(d)))d.setDate(d.getDate()-1);
 while(dates.includes(day(d))){streak++;d.setDate(d.getDate()-1);}
 return {xp:data.xp,completed:data.done.length,words:Object.keys(data.words).length,streak,level:data.level,dates,errors:{...data.errors},goal:data.goal,focus:data.focus,done:[...data.done]};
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
function choice(l,second=false){const sample=second?l.two:l.one, correct=answer(sample);return task(l,'choice','Choose the correct form',gap(sample),correct,shuffle([correct,...(second?l.alts:l.opts)]),'choice');}
function glossary(l){const others=shuffle(lessons.filter(x=>x.level===l.level&&x.meaning!==l.meaning));return task(l,'choice','Choose the definition',l.word,l.meaning,shuffle([l.meaning,...new Set(others.slice(0,2).map(x=>x.meaning))]),'lex');}
const writing = `
Tell IT how many monitors you have. Use there is or there are.|There are two monitors at my desk.
Name a device you use to record sound.|A microphone is an input device.
Tell a teammate you need one image and three icons.|I need one image and three icons.
Say where the cable and adapter are. Use in and on.|The cable is in my bag. The adapter is on the shelf.
Introduce yourself and your role in a student project.|I am a student. I work on the website.
Describe a daily task your teammate does. Use a name and a verb.|Nora runs the tests every morning.
Ask a teammate if they use a code editor.|Do you use a code editor?
Ask for two tools. Use a and an.|Can I have a mouse and an adapter?
Write one line about a change you made last week.|I added a search button last week.
Write a chat message saying what you are working on now.|I am testing the new search box.
Compare two versions of an app. Use than.|The new version is easier to use than the old one.
Tell a beginner how to save and close a file.|Save the file and close the editor.
Tell the team about a testing plan for tomorrow.|We are going to check the mobile layout tomorrow.
Tell a visitor one thing they can do and one thing they must do.|You can read the project notes, but you must sign in first.
Suggest a meeting. Include a day and a time.|Can we meet on Wednesday at ten?
A colleague cannot open a page. Suggest a simple next step.|You could try a different browser.
Write an update about a completed task and a pending review.|I have finished the import tool, but the review is still pending.
Say how long you have worked on a project. Give the starting point too.|I have worked on this app for a year, since last June.
Describe what will happen if the next build fails.|If the build fails, we will postpone the release.
Describe how a submitted form is processed. Use the passive voice.|The form is checked before the response is saved.
Define a button or menu using a relative clause.|A menu is a list that shows the actions you can take.
Add a README reminder about installing tools before running a command.|Remember to install the compiler before running the build.
Report what happened during an upload. Mention the action in progress.|The browser closed while I was uploading a video.
Explain why your team uses an automated test.|We run this test to catch missing translations.
Request a clearer variable name and explain the benefit to the reader.|Could we rename this variable to make the unit of time clear?
Suggest what you would change if you had an extra day for testing.|If we had another day, I would add a test for slow connections.
Report what a teammate said about a fix that was already live.|Lee said the team had already deployed the fix.
Describe a pull request using a nonessential which clause.|The pull request, which updates the search filter, is ready for review.
Explain how a missing test might have changed a failed release.|If we had tested empty input, we might have caught the crash.
Write a handover note showing which of two past events happened first.|The alert had already fired by the time I joined the call.
Contrast an increase in traffic with a drop in failures.|Although traffic increased, fewer requests failed.
Describe when to stop a rollout and when to reverse it.|Pause the rollout if errors rise and roll back the change if they persist.
Draft a requirement that makes a retry limit configurable.|We recommend that the retry limit be configurable per client.
Use Only after to explain how tracing revealed a slow query.|Only after enabling tracing did we find the slow query.
State a condition under which a local cache would remain acceptable.|A local cache should suffice provided that a short delay is acceptable.
Rewrite “We detected errors early, so downtime fell” with a noun as the subject.|Early detection of errors reduced downtime.
Weigh the cost of storing extra copies against a reliability benefit.|The benefit of faster recovery must be weighed against additional storage costs.
Qualify an apparent improvement when the sample covers only one region.|The change appears promising, although the sample covers only one region.
Use formal inversion to state the fallback if the migration window closes.|Should the window close, we will resume the migration tomorrow.
Acknowledge a proposal while reserving judgement on its maintenance cost.|The design looks practical, albeit with uncertain maintenance costs.
Challenge a causal claim when the test conditions changed simultaneously.|The observed improvement does not warrant a causal conclusion because the test conditions changed.
Express a delivery guarantee that excludes requests cancelled before acceptance.|The delivery guarantee covers all requests except those cancelled before acceptance.
Formulate a narrow exception to a promise of reversible configuration changes.|Configuration changes are reversible, save for updates propagated to external systems.
Explain why one counterexample limits a claim without invalidating the underlying method.|The counterexample undermines the universal claim while leaving the method applicable to bounded inputs.
Open a conference discussion by drawing attention to a questionable comparison.|What merits scrutiny is whether both groups faced the same workload.
Respond to a challenge by distinguishing between observed and projected savings.|Let me distinguish between the savings we measured and those we merely projected.
Ask a client to confirm a revised deadline without assigning blame.|We would appreciate confirmation of the revised deadline at your earliest convenience.
Conclude a report with a cautious finding and a specific unresolved question.|The results suggest a modest gain, although its persistence under sustained load remains unclear.
`.trim().split('\n').map(line=>line.split('|'));
const variants=`
There [are] three cables in the box.|is,am|There [is] a mouse near the screen.|are,be|I type my password on the ~.|клавиатура
The scanner [is] ready.|are,am|These microphones [are] new.|is,am|A mouse is an ~ because it sends signals to the computer.|устройство ввода
We need two [copies] of the file.|copy,copys|The archive contains six [images].|image,imageses|Keep the photos together in one ~.|папка
The printer is [between] two desks.|during,into|My headset is [next] to the monitor.|near,under|My battery is low. Can I borrow your ~?|зарядное устройство
Our new designer [is] here.|am,are|I [am] on the support team.|is,are|Sam works on my team. Sam is my ~.|коллега по команде
Leo [checks] the dashboard every morning.|check,checking|My colleagues [read] tickets after lunch.|reads,reading|We write Python ~ in this editor.|программный код
[Do] your colleagues speak English?|Does,Is|[Does] Nina manage the servers?|Do,Are|All five people on our ~ work together.|команда
I need [a] USB cable.|an,three|Please bring [an] HDMI adapter.|a,two|I keep a backup on a portable ~.|внешний накопитель
The server [stopped] last night.|stop,stopping|We [sent] the report an hour ago.|send,sending|Read the ~ to see what changed in version two.|примечания к выпуску
Our designer is [drawing] icons now.|draw,draws|We are [moving] the files now.|move,moves|Check the server ~ for error messages.|журналы событий
This laptop is [lighter] than mine.|lightest,light|The new screen is [larger] than the old one.|largest,large|The compiler failed, so the latest ~ is broken.|сборка
[Close] the terminal before you leave.|Closes,Closing|[Copy] the path into the console.|Copies,Copied|Run the command inside the ~ that contains the source files.|папка проекта
They [are] going to redesign the menu.|is,am|I am going to [test] the login page.|testing,tests|Install the latest ~ to fix this issue.|обновление
Guests cannot [change] permissions.|changes,changing|You must [enter] a valid email.|to enter,entered|Turn off the notification ~ in your profile.|настройка
The demo starts [at] noon.|on,in|We launched the product [in] March.|at,on|The calendar invite includes a link to our ~.|встреча
You should [save] your changes first.|saved,saving|We could [check] the configuration.|to check,checks|The text ~ highlights syntax errors as I type.|редактор
The team has just [found] a memory leak.|find,finding|I have never [seen] this warning before.|saw,see|Create a separate Git ~ for this feature.|ветка
The job has run [for] six hours.|since,by|We have monitored traffic [since] Tuesday.|for,during|The payment ~ handles transactions for our shop.|сервис
If the disk fills up, the job [will stop].|will stops,will stopping|If the server [fails], we will switch regions.|fail,failing|We postponed the software ~ until Friday.|выпуск версии
All passwords are [stored] securely.|store,storing|A receipt is [sent] after payment.|send,sending|The browser sends an HTTP ~ to the server.|запрос
A developer [who] maintains the library joined us.|which,whose|The button [that] opens settings is missing.|who,whose|Hover over the icon to see a short ~.|всплывающая подсказка
Please avoid [changing] the default port.|change,to change|Consider [adding] a usage example.|add,to add|The app needs this library as a runtime ~.|зависимость
The app froze [during] the installation.|while,when|The connection dropped [while] we were testing.|during,despite|The file ~ stopped at ninety percent.|загрузка на сервер
We compress images [to] save bandwidth.|for,by|This tool is designed [to detect] broken links.|detect,detected|Clear the browser ~ to remove old copies of the page.|кеш
Would you mind [renaming] this variable?|rename,to rename|Could you [explain] this condition?|explaining,to explain|The function returns a number, so its ~ cannot be void.|тип возвращаемого значения
If the query [were] faster, we could remove the cache.|will be,would be|With a larger budget, we [could hire] another engineer.|could hired,could hiring|The server sent a JSON ~ back to the client.|ответ
She explained that the job [had] failed before the alert arrived.|has,will|He confirmed that they [had] already left by then.|have,are|Ask the package ~ to publish a new version.|сопровождающий проекта
The library, [which] we use daily, is deprecated.|that,what|Mina, [who] led the migration, wrote the guide.|that,which|Input ~ rejects malformed email addresses.|проверка данных
Had we kept a backup, we [could have restored] the database.|could have restore,could restored|If the alarm had worked, we would have [noticed] the outage.|notice,noticing|A ~ restored the previous working version.|откат
The process had already [ended] when the alert fired.|end,ending|By the time we arrived, the queue [had] emptied.|has,will|Incoming jobs wait in a ~ until a worker is free.|очередь
[Although] the sample was small, the effect was clear.|Despite,In spite of|[Despite] losing a node, the cluster stayed online.|Although,Even though|The delay between sending and receiving is called ~.|задержка
We phased [out] the obsolete endpoint.|over,across|The team fell [back] on its original plan.|through,over|We plan to ~ the feature to all customers next week.|поэтапно внедрять
We insist that each node [report] its status.|reports,reporting|It is essential that every token [be] unique.|being,been|Set a short ~ so stalled requests cannot wait forever.|лимит времени ожидания
Never before [had] the queue grown so quickly.|did,has been|Not until the retry [did] the client reconnect.|was,had|The slowest component became a ~ for the entire pipeline.|узкое место
[Unless] demand falls, we will need more nodes.|Despite,Provided of|The plan holds as [long] as costs stay flat.|far,much|Our estimate rests on the ~ that demand will double.|допущение
The [removal] of unused indexes freed space.|remove,removed|The [introduction] of tracing revealed a delay.|introduce,introduced|Extra bookkeeping adds processing ~ to each request.|накладные расходы
We gained speed at the [expense] of precision.|expensive,expensively|We traded lower cost [for] a longer recovery time.|onto,among|Balancing speed against precision requires a ~.|компромисс
The discrepancy [appears] to be temporary.|appear,appearing|These figures [suggest] a modest decline.|suggests,suggesting|Surveying only power users introduces ~.|смещение выборки
[Should] a node fail, its peers will take over.|Would,Had|[Were] the replica to fail, recovery would take hours.|Should,Had|Peak traffic exceeded the processing ~ of the cluster.|пропускная способность или ресурс
The approach is sound, [albeit] expensive.|despite of,whereas it|We accept the proposal [subject] to one condition.|subjecting,subjects|I support the proposal with one ~ about cost.|оговорка
These observations do not [establish] causality.|establishes,established|A temporal association alone [is] insufficient evidence.|are,be|Estimating whether the change caused the increase requires ~.|причинно-следственный вывод
All [but] one replica acknowledged the write.|besides of,apart|Every request [is] assigned a unique identifier.|are,were|A retry can resolve a ~ that lasts only a few seconds.|временный сбой
The policy applies [except] where prohibited by law.|excepting of,despite of|The records are identical [apart] from their timestamps.|aside of,excepting|A pure function never modifies ~ outside its own scope.|внешнее состояние
Rather than [refuting] the claim, this example narrows it.|refutes,refuted|The exception calls the premise [into] question.|onto,across|The specification defines the ~ of the guarantee.|область применимости
What matters most [is] the reproducibility of the result.|are,being|It was the control group [that] revealed the anomaly.|what,whose|Measure the original system first to establish a ~.|исходный уровень
I would challenge the premise [on] methodological grounds.|onto,into|The conclusion hinges [on] how the sample was drawn.|at,with|We measure ~ in completed transactions per second.|пропускная способность
We would be grateful if you [could] confirm receipt.|can to,could to|We look forward to [receiving] your comments.|receive,received|The client requested a further ~ of the draft.|доработка
Taken together, the data [indicate] a need for replication.|indicating,to indicate|The evidence falls [short] of proving equivalence.|shortly,shorter|The most surprising ~ emerged during the final experiment.|результат исследования
`.trim().split('\n').map(row=>row.split('|'));
function alternative(l,i){
 const [a,x,b,y]=variants[l.id],example=i?b:a;
 const ref=answer(example);
 return task({...l,hint:clean(example)},'choice','Choose the correct form',gap(example),ref,shuffle([ref,...(i?y:x).split(',')]),'choice');
}
function exercises(l){
 const [brief,model]=writing[l.id];
 const en=clean(l.one),second=clean(l.two);
 const others=shuffle(lessons.filter(x=>x.level===l.level&&x!==l)).slice(0,2);
 const termOptions=shuffle([l.word,...others.map(o=>o.word)]);
 const [a,x,b,y,context]=variants[l.id],c=window.WorkCases?.[l.id];
 const sentence=context.replace('~',l.word);
 const reply=c?.reply;
 const order=c?.chunks.join(' ')||en;
 const list=[alternative(l,0),
 task({...l,hint:clean(b)},'input','Fill in the gap',gap(b),answer(b),null,'gap'),
 glossary(l),
 task({...l,hint:order},'order','Put the words in order',c?.title||l.question,order,null,'order'),
 task({...l,hint:sentence},'choice','Find the term',context.replace('~','_____'),l.word,termOptions,'context'),
 task(l,'input','Fix the word in brackets',l.one.replace(/\[[^\]]+\]/,'⟦'+l.opts[0]+'⟧'),en,null,'edit',{allow:[answer(l.one)]}),
 reply?task({...l,hint:reply[4]||reply[1]},'choice','Choose a reply',c.brief+' '+reply[0],reply[1],shuffle(reply.slice(1,4)),'scenario'):task(l,'choice','Choose a reply',l.question,en,shuffle([en,...others.map(o=>clean(o.one))]),'dialog'),
 task(l,'dictation','Listen and type','Listen to a teammate. Write what you hear.',second,null,'dialog'),
 task({...l,hint:c?.audio||second},'order','Rebuild the second example',(c?.title||l.title)+' · '+l.word,c?.audio||second,null,'order')];
 list.push(task(l,'writing','Your turn',brief,model,null,'writing'));
 return list;
}
function recordListening(id,score){
 if(!Number.isInteger(id)||id<0||id>=24||!Number.isInteger(score)||score<0||score>6)return 0;
 const best=data.listeningScores??={};
 const bonus=Math.max(0,score-(best[id]||0))*5;
 best[id]=Math.max(best[id]||0,score);
 data.xp+=bonus;activity();save();
 return bonus;
}
function recordCase(id,score){
 const c=window.WorkCases?.[id];
 if(!c||!Number.isInteger(score)||score<0||score>6)return 0;
 const best=data.caseScores??={};
 const bonus=Math.max(0,score-(best[id]||0))*5;
 best[id]=Math.max(best[id]||0,score);
 data.xp+=bonus;activity();
 if(!data.words[c.term]){
  const l=lessons[id];
  data.words[c.term]={word:c.term,meaning:c.definition,example:c.brief,level:l.level,module:l.module,step:0,due:day()};
 }
 window.studyStore.setItem(key,JSON.stringify(data));
 return bonus;
}
let modal, view, run, bank, selected=[], returnedFocus;
const btn=(name,label,style='')=>'<button type="button" class="ce-btn '+style+'" data-ce="'+name+'">'+label+'</button>';
function shell(title,sub,html){
 window.Voice?.stop();
 if(!modal){returnedFocus=document.activeElement;modal=document.createElement('dialog');modal.className='ce-dialog';modal.setAttribute('aria-labelledby','ce-title');document.body.appendChild(modal);modal.addEventListener('close',()=>{modal.remove();modal=null;run=null;returnedFocus?.focus?.()});modal.addEventListener('click',click);modal.addEventListener('submit',e=>{e.preventDefault();check()});modal.addEventListener('change',filterChange);modal.showModal();}
 modal.innerHTML='<div class="ce-top"><span class="ce-kicker">'+esc(sub)+'</span>'+(window.Voice?.quick()||'')+btn('close','×','ce-close')+'</div><h2 id="ce-title" tabindex="-1">'+esc(title)+'</h2>'+html;
 modal.querySelector('.ce-close').setAttribute('aria-label','Close');
 modal.scrollTop=0;modal.querySelector('h2').focus({preventScroll:true});
}
function start(items,mode,l){run={mode,items,l,i:0,marks:[],used:new Set(),rank:1,balance:0};present();}
function sourceTask(q){
 const l=lessons[4*q.module];
 return task({...l,title:window.TENav?.language?.()==='ru'?'Мои материалы':'My materials',hint:q.line},'choice',window.TENav?.language?.()==='ru'?'Восстанови слово из текста':'Restore the missing word',q.gap,q.key,shuffle(q.options),'personal');
}
function extra(module,count){
 return shuffle(window.SourceLibrary?.questions(module)||[]).slice(0,count).map(sourceTask);
}
function sourceTest(s){
 const items=shuffle(s.items).map(q=>sourceTask({...q,name:s.name,module:s.module}));
 if(items.length)start(items,'personal',items[0].l);
}
const resourceNames=['Google Technical Writing','IEEE English','freeCodeCamp','MDN','Awesome English for Developers','Real Engineering','TechTerms','YouGlish · Listening'];
const resourceBank=[
 ["6","I read code on my ___.","monitor","mouse","microphone","A monitor displays text and images."],
 ["6","Which device sends your voice to the computer?","A microphone","A speaker","A screen","A microphone is an input device."],
 ["6","One folder contains two ___.","files","file","folder","Use the plural after two."],
 ["7","Listen for the location. Type the whole sentence.","My laptop is on the desk.","","","On describes contact with a surface."],
 ["2","What do you do on this team?","I test mobile apps.","I am at my desk.","I start at nine.","Give your role or a regular task."],
 ["2","Mia ___ the logs every morning.","checks","check","checking","A routine with she takes the present simple ending -s."],
 ["1","The audio is unclear. Ask for repetition.","Could you say that again?","Could you mute your mic?","Can we end the call?","Again asks for a repeat."],
 ["6","I use a browser to ___.","open a web page","connect a physical network cable","charge my laptop","A browser displays web content."],
 ["2","What happened yesterday? We ___ a patch.","released","release","are releasing","Yesterday points to a completed action."],
 ["7","Listen for the ongoing action. Type the sentence.","We are testing the new version.","","","Are testing describes work in progress."],
 ["6","Tool A takes two seconds. Tool B takes five. A is ___.","faster than B","as fast as B","slower than B","Less time for the same task means higher speed."],
 ["0","Choose the direct command for a terminal guide.","Run the test script.","Running the test script.","The test script is available.","Start an instruction with a base verb."],
 ["2","We agreed on a sprint goal. We ___ the login page next week.","are going to update","updated","have updated","Going to expresses a plan."],
 ["3","The server understands the request but refuses access. Which response fits?","403 Forbidden","200 OK","201 Created","403 signals refusal. A 2xx response signals success."],
 ["1","The team works in three countries. Which invite fixes the exact time?","14 May 2027 at 14:00 UTC","Friday afternoon","14 May at two local time","A shared time zone removes ambiguity."],
 ["4","A new contributor asks how to start. Recommend a first step.","Read the contribution guide first.","The guide was long.","I joined last year.","Give a specific action the contributor can take."],
 ["7","Type the update you hear, then repeat it aloud.","We have finished the user research.","","","Have finished connects completed work to the current update."],
 ["2","Our team has used Git ___ March.","since","for","during last","Since marks the starting point."],
 ["3","A client receives 200 OK. Which condition is met?","The HTTP request succeeded.","The resource moved permanently.","The server refused access.","Success at the HTTP level does not prove that the data is correct."],
 ["1","Please send the logs by noon. Confirm the request and deadline.","I’ll send them by noon.","I’ll check after lunch.","I saw the logs yesterday.","Confirm both the action and the time."],
 ["3","Users can select several independent filters. Which control fits?","Checkboxes","One group of radio buttons","A submit button","Checkboxes allow independent selections."],
 ["0","Which README list uses parallel commands?","Install dependencies. Run tests. Start the server.","Install dependencies. Testing. Start the server.","Installation. Run tests. Starting the server.","Use the same grammatical form for each step."],
 ["4","Which report gives a reproducible action and its observed result?","Click Save twice. Two rows appear.","Saving feels wrong.","Someone broke the database.","Describe the trigger and what you saw before guessing a cause."],
 ["6","A cache stores copies of data so that an app can ___.","reuse them on later requests","guarantee every copy is current","permanently replace the original database","Cached copies can become stale."],
 ["4","Request a specific change and explain why.","Could we rename n to retryCount so the loop is easier to follow?","Could you improve this somehow?","The loop looks unusual.","Name the change and the benefit."],
 ["5","If the wing were lighter, the aircraft ___ less fuel under the same conditions.","might use","would have used yesterday","will using","Might expresses a possible consequence of a hypothetical design."],
 ["1","At the meeting Jo said “I will send the slides tomorrow.” Report this a week later.","Jo said she would send the slides the next day.","Jo said she had already sent the slides.","Jo asked us to send the slides.","Keep the speaker, promise and relative time."],
 ["7","Listen and type the sentence. Repeat the phrase with “out”.","We rolled out the change in stages.","","","Roll out means to introduce a change."],
 ["3","A service returns 503 during maintenance. Which update is accurate?","The service is temporarily unavailable.","The client requested a nonexistent route.","The request succeeded without content.","503 describes current server unavailability."],
 ["7","Type both events in the order you hear them.","We had backed up the data before the release began.","","","The past perfect marks the earlier event."],
 ["5","Drag fell from 100 units to 80. Which narration is accurate?","Drag fell by a fifth.","Drag fell to a fifth of its original value.","Drag doubled.","By describes the change. To gives the final value."],
 ["4","Which release note describes a gradual rollout?","We enabled the feature for a tenth of users before expanding access.","We enabled it for everyone at once.","We removed the feature before launch.","A gradual rollout expands access in stages."],
 ["0","Make the RFC explicit about who should act.","The platform team should rotate the keys monthly.","Keys should be rotated monthly.","Monthly rotation is advisable.","An active subject assigns responsibility."],
 ["0","Keep the condition and use inversion. We approved the change only after testing.","Only after testing did we approve the change.","Only after testing we approved the change.","Only after testing did we approved the change.","Fronted only after requires did followed by the base verb."],
 ["5","A model assumes constant air density. Which caveat follows?","Its predictions may change if density varies with altitude.","It proves altitude has no effect.","It establishes that density never changes.","An assumption limits the range of a prediction."],
 ["0","Replace the nominalization without changing the agent. The parser performs validation of inputs.","The parser validates inputs.","Inputs validate the parser.","The parser performs input validation.","Use validate as the main verb."],
 ["5","A composite panel saves weight but costs more to repair. Which summary preserves the trade-off?","Weight savings come at the expense of higher repair costs.","Lower weight offsets all repair costs.","Repair costs fall in proportion to weight.","At the expense of introduces a drawback."],
 ["7","Listen twice, then transcribe the qualified claim.","Preliminary research suggests a modest improvement in efficiency.","","","Preliminary and suggests signal limited certainty."],
 ["3","Legacy clients depend on a deprecated endpoint. Retire it only if all clients migrate. What is required?","Every dependent client must migrate before retirement.","Migration is optional once deprecation is announced.","One migrated client is sufficient.","Only if introduces a necessary condition."],
 ["1","A reviewer disputes your estimate. Which reply acknowledges the concern and proposes a check?","That’s a fair concern. Shall we rerun the benchmark under peak load?","The estimate was published last week.","We have already settled this.","Address the objection with a testable next step."],
 ["5","Two fleets differ in engine design and routes. One uses less fuel. Which inference is justified?","Route differences may account for part of the observed gap.","The engines alone explain the gap.","Routes cannot affect the comparison.","A second varying factor prevents a clean causal attribution."],
 ["3","Every response must include at least one identifier. Which case violates the specification?","One response contains no identifier.","One response contains two identifiers.","Two responses each contain one identifier.","Every applies separately to each response."],
 ["0","Only administrators may bypass review. Which rewrite preserves the restriction?","Anyone who bypasses review must be an administrator.","All administrators must bypass review.","No administrator may bypass review.","Permission restricted to a group does not impose an obligation."],
 ["4","An interviewee claims every retry succeeds. Which observation refutes the claim?","A retried request timed out again.","An initial request failed before a successful retry.","A request succeeded without a retry.","One failed retry contradicts a universal claim."],
 ["7","Transcribe the signpost and repeat it with a pause after the opening clause.","Before we discuss the findings, let us revisit the research question.","","","The opening clause marks a transition for the audience."],
 ["1","A listener asks whether a lab result generalizes. Only one device was tested. Which reply sets an honest boundary?","We tested one device, so wider applicability remains open.","We found no exceptions across all devices.","The result must hold regardless of hardware.","State the evidence and what remains unknown."],
 ["1","A client needs a deadline for an update. Repairs are still being investigated. Which commitment is defensible?","I’ll report our progress by noon UTC tomorrow, even if the issue remains open.","The fix will certainly ship by noon.","We’ll get back to you eventually.","Commit to communication within your control."],
 ["0","A pilot covered one region. Choose a conclusion with a proportionate recommendation.","The pilot supports a broader trial before nationwide adoption.","The pilot establishes nationwide effectiveness.","The pilot rules out regional variation.","Match the scope of the recommendation to the evidence."]
];
function resourceTask(l){
 const [id,prompt,ref,a,b,hint]=resourceBank[l.id];
 return task({...l,hint},a?'choice':'dictation',resourceNames[id],prompt,ref,a?shuffle([ref,a,b]):null,'resource');
}
function resourceQuiz(i){
 const group=lessons.slice(i*4,i*4+4);
 if(group.length===4)start(shuffle(group.map(resourceTask)),'resource',group[0]);
}
function open(level='B1',index=0){const l=lessons.find(x=>x.level===level&&x.id%8===index)||lessons[16];const items=exercises(l);items.splice(2,0,resourceTask(l));items.splice(3,0,...extra(Math.floor(l.id/4),1));start(items,'lesson',l);}
function adaptive(){let pool=[];for(let offset=0;offset<6&&!pool.length;offset++){pool=lessons.filter(l=>Math.abs(levels.indexOf(l.level)-run.rank)===offset).flatMap(l=>[0,1,2,3].filter(j=>!run.used.has(l.id+'-'+j)).map(j=>({l,j})));}const fresh=pool.filter(({l,j})=>!run.previous.includes(l.id+'-'+j));
 const p=shuffle(fresh.length?fresh:pool)[0];run.used.add(p.l.id+'-'+p.j);return p.j<2?choice(p.l,!!p.j):alternative(p.l,p.j-2);}
function placement(){view='placement';shell('Find your level','A1–C2 · placement','<p>Answer 20 short questions. The difficulty changes with your answers. You will get a suggested starting level.</p>'+btn('test','Start test','ce-main'));}
function beginPlacement(){
 let previous=[];
 try{previous=JSON.parse(sessionStorage.getItem('te-last-placement')||'[]')}catch{}
 run={mode:'test',previous:Array.isArray(previous)?previous:[],items:[],i:0,marks:[],used:new Set(),rank:1,balance:0};run.items.push(adaptive());present();}
function browse(level=data.level){
 view='browse';const found=levels.includes(level)?level:'B1';
 const html='<div class="ce-tabs">'+levels.map(s=>btn('tab-'+s,s,s===found?'ce-selected':'')).join('')+'</div>'+
 modules[levels.indexOf(found)].map(m=>'<h3>'+esc(m)+'</h3>'+lessons.filter(l=>l.module===m).map(l=>'<div class="ce-pair"><button class="ce-row" data-ce="lesson-'+l.id+'"><span>'+esc(l.title)+'</span><small>'+ (data.done.includes(l.id)?'✓ Done':(window.SourceLibrary?.questions(Math.floor(l.id/4)).length?'11 + 1':'11 tasks'))+'</small></button>'+btn('case-'+l.id,(window.WorkLab?.completed(l.id)?'✓ ':'')+'Case · 8','ce-case')+'</div>').join('')).join('');
 const weak=Object.keys(data.errors).map(Number).filter(id=>data.errors[id]>0);
 shell('My course','48 lessons · 12 modules',html+(weak.length?'<h3>Topics to review</h3>'+weak.map(id=>btn('drill-'+id,esc(lessons[id].title)+' · '+data.errors[id])).join(' '):''));
}
function present(){
 view='task';const r=run,t=r.items[r.i],l=t.l;const total=r.mode==='test'?20:r.items.length;selected=[];bank=[];
 if(t.type==='order')bank=shuffle(t.ref.split(' '));
 const prompt='<div class="ce-prompt" '+(r.mode==='test'||t.byteCard||t.courseCard||t.source==='lex'||t.type==='dictation'?'data-no-gloss':'data-gloss')+' lang="en">'+esc(t.prompt)+'</div>';
 let input='';
 if(t.options)input='<div class="ce-options" lang="en">'+t.options.map((o,i)=>btn('option-'+i,esc(o))).join('')+'</div>';
 else if(t.type==='order')input='<div class="ce-answerbank" aria-label="Your sentence"></div><div class="ce-bank" lang="en"></div>'+btn('check','Check','ce-main');
 else input='<form>'+ (t.type==='dictation'?btn('listen','Play','ce-secondary')+btn('slow','Play slowly','ce-secondary')+ (t.source==='resource'?'':window.Voice.button('ce-btn ce-secondary')):'')+'<label class="ce-inputlabel">Your answer<textarea lang="en" name="response" rows="2" maxlength="2000" required placeholder="'+(t.type==='input'?'Type your answer…':'Write a sentence…')+'"></textarea></label><button class="ce-btn ce-main" type="submit">Check</button></form>';
 shell(r.mode==='test'?'Placement test':r.mode==='warm'?'Daily warm-up':r.mode==='drill'?'Review':l.title,l.level+' / '+(r.mode==='test'?'Placement test':l.module),'<div class="ce-track"><span style="width:'+((r.i+1)/total*100)+'%"></span></div><div class="ce-line"><span>Task '+(r.i+1)+' of '+total+'</span><span lang="en">'+esc(t.title)+'</span></div>'+prompt+(prompt.includes('data-gloss')?'<small data-ru="Нажми на слово или выдели до 4 слов · 2 перевода">Tap a word or select up to 4 words · 2 translations</small>':'')+'<div class="ce-interaction">'+input+'</div><div class="ce-result" aria-live="polite"></div><div class="ce-footer">'+(t.source==='personal'?'':(r.mode==='test'?'':btn('mentor','✧ Tech Mentor','ce-link'))+'<a href="/reference/#topic-'+l.id+'" target="_blank" rel="noopener">Rule and example</a>')+'</div>');
 if(t.type==='order')drawBank();
 if(r.mode!=='test'&&window.ByteGame){
  const pose=t.type==='writing'?'type':t.type==='dictation'?'listen':r.i===0?'wave':'think';
  modal.querySelector('.ce-prompt').insertAdjacentHTML('beforeend',window.ByteGame.avatar(pose));
 }
}
function drawBank(){
 const fill=(indexes,prefix)=>indexes.map(i=>btn(prefix+i,esc(bank[i]))).join(' ');
 modal.querySelector('.ce-answerbank').innerHTML=selected.length?fill(selected,'remove-'):'<span data-nav>Pick the words in order</span>';
 modal.querySelector('.ce-bank').innerHTML=fill(bank.map((_,i)=>i).filter(i=>!selected.includes(i)),'pick-');
 modal.querySelector('[data-ce="check"]').disabled=!selected.length;
}
function play(t,rate=1){
 window.Voice.play(t.source==='resource'?'resource':'g'+t.l.id,t.ref,{rate,error:()=>{
  if(modal&&run?.items[run.i]===t)modal.querySelector('.ce-result').textContent='Audio unavailable. Read this sentence instead. '+t.ref;
 }});
}
async function check(option){
 const r=run;if(!r||r.busy||r.graded)return;const t=r.items[r.i],holder=modal.querySelector('.ce-interaction');
 const value=option!==undefined?t.options[option]:t.type==='order'?selected.map(i=>bank[i]).join(' '):holder.querySelector('textarea')?.value.trim();
 if(!value)return;
 window.Voice?.stop();r.busy=true;r.answer=value;holder.querySelectorAll('button,textarea').forEach(b=>b.disabled=true);
 let correct=[t.ref,...(t.allow||[])].some(opt=>norm(value)===norm(opt)),explanation=t.l.hint;
 if(['free','writing'].includes(t.type)&&!correct){modal.querySelector('.ce-result').textContent='Checking…';try{const g=await window.TechMentor?.grade({prompt:t.title+'. '+t.prompt,answer:value,reference:t.ref,rule:t.l.hint,level:t.l.level});correct=g?.correct??null;explanation=g?.explanation||'Compare the meaning and grammar with the example.';}catch{correct=null;explanation='Compare your answer with the example.';}}
 if(r!==run||!modal)return;r.busy=false;r.graded=true;
 if(t.type==='writing'&&correct===true&&norm(value)===norm(t.ref))explanation='Your answer matches the example.';
 if(t.source==='lex')explanation=t.l.word+' — '+t.l.meaning+'.';
 if(t.type==='choice'&&t.source==='dialog')explanation='Match the subject, action and time in the question.';
 if(t.byteCard)window.ByteReview.rate(t.byteCard,correct===true);
 if(t.courseCard)reschedule(t.courseCard,correct===true);
 if(r.mode==='warm'&&correct===true&&t.source!=='personal'&&data.errors[t.l.id]>0){
  if(--data.errors[t.l.id]===0)delete data.errors[t.l.id];
  save();
 }
 r.chain=correct===true?(r.chain||0)+1:0;r.marks.push({correct,l:t.l.id,personal:t.source==='personal'});
 if(correct===false&&r.mode!=='test'&&t.source!=='personal'){data.errors[t.l.id]=(data.errors[t.l.id]||0)+1;save();}
 if(r.mode==='test'){r.balance+=correct?1:-1;if(Math.abs(r.balance)>=2){r.rank=Math.min(5,Math.max(0,r.rank+Math.sign(r.balance)));r.balance=0;}}
 if(option!==undefined)holder.querySelector('[data-ce="option-'+option+'"]').classList.add(correct?'ce-good':'ce-wrong');
 const remaining=r.i+1<(r.mode==='test'?20:r.items.length);
 modal.querySelector('.ce-result').innerHTML='<div class="ce-feedback '+(correct===false?'ce-error':'')+'"><b>'+(correct===null?'Compare with the example':correct?'Correct':'Review your answer')+'</b><p lang="en">'+esc(explanation)+'</p><small>Example</small><div lang="en">'+esc(t.ref)+'</div>' + '</div>'+(window.ByteGame?.encouragement(correct===null?'review':correct?'correct':'retry',r.i,r.chain)||'')+btn('next',remaining?'Next':'View results','ce-main');
 if(correct!==null)window.Voice?.react(!correct?'retry':r.chain%3===0?'combo':'correct',modal.querySelector('.ce-result'));
 modal.querySelector('[data-ce="next"]').focus();
}
function next(){
 if(run?.items[run.i]?.type==="dictation")window.Voice?.stop();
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
 if(r.mode==='test'){try{sessionStorage.setItem('te-last-placement',JSON.stringify([...r.used]))}catch{}data.level=levels[r.rank];window.TENav?.setLevel(data.level);note='Suggested starting level · '+data.level+'.';actions=btn('tab-'+data.level,'Open lessons · '+data.level,'ce-main');}
 else{
 if(r.mode==='lesson'&&!data.done.includes(r.l.id)){data.done.push(r.l.id);xp=r.marks.filter(m=>m.correct&&!m.personal).length*10;}
 else if(r.mode==='warm'||r.mode==='drill')xp=r.marks.filter(m=>m.correct&&!m.personal).length*5;
 data.xp+=xp;note=c+' of '+r.items.length+' confirmed answers'+(unclear?' · '+unclear+' for self-review':'');
 const misses=[...new Set(r.marks.filter(m=>m.correct===false&&!m.personal).map(m=>m.l))];
 if(r.mode==='drill'&&!misses.length&&!unclear)delete data.errors[r.l.id];
 actions=misses.length?'<h3>Review plan</h3>'+misses.map(i=>btn('drill-'+i,esc(lessons[i].title)+' · short review')).join(''):'';
 if(r.mode==='lesson'&&window.XPShop?.bonus(c,r.items.length)){
  actions+='<p data-ru="Бонус дня · +25 XP в магазин">Daily shop bonus · +25 XP</p>';
 }
 if(r.mode==='lesson'){addWord(r.l);actions+='<p><span data-nav>Added to your vocabulary ·</span> <b lang="en">'+esc(r.l.word)+'</b> — '+esc(r.l.meaning)+'.</p>';}
 if(r.mode==='lesson')actions+=btn('case-'+r.l.id,'Try the case','ce-secondary')+' ';actions+=btn('catalog','Back to lessons','ce-main');
 }
 if(r.mode==='personal')actions=btn('close','OK','ce-main');
 save();shell(r.mode==='test'?'Placement complete':'Practice complete','Results', '<p class="ce-summary">'+esc(note)+'</p>'+(window.ByteGame?.finale(r.mode==='test'?(c<10?'start':'test'):c===r.items.length?'win':c+unclear===r.items.length?'done':c>=.8*r.items.length?'pass':'care',xp)||'')+actions);
 window.Voice?.react(c===r.items.length?'perfect':'finished',modal);
}
function weakTopics(){
 return lessons.filter(l=>data.errors[l.id]>0).sort((a,b)=>data.errors[b.id]-data.errors[a.id]);
}
function bytePlan(){
 const cards=[...Object.values(data.words),...(window.ByteReview?.cards()||[])];
 const dates=cards.map(c=>c.due).sort();
 return {topics:weakTopics().slice(0,3).map(l=>({id:l.id,title:l.title,count:data.errors[l.id]})),
 due:dates.filter(d=>d<=day()).length,next:dates.find(d=>d>day()),total:dates.length};
}
function warmup(){
 const priority=weakTopics().filter(l=>l.level===data.level).slice(0,3);
 const pool=[...priority,...shuffle(lessons.filter(l=>l.level===data.level&&!priority.includes(l)))].slice(0,5);
 const items=pool.map(l=>{
  const options=[choice(l),choice(l,true),alternative(l,0),alternative(l,1),glossary(l)];
  const key='te-warm-'+l.id;
  let last=-1;
  try{last=Number(sessionStorage.getItem(key)??-1)}catch{}
  const index=shuffle([0,1,2,3,4].filter(i=>i!==last))[0];
  try{sessionStorage.setItem(key,String(index))}catch{}
  return options[index];
 });
 const repeats=[...(window.ByteReview?.due()||[]).map(card=>({card,byte:true})),
 ...Object.values(data.words).filter(card=>card.due<=day()).map(card=>({card}))]
 .sort((a,b)=>a.card.due.localeCompare(b.card.due)).slice(0,3).map(({card,byte})=>
  task({...pool[0],hint:card.word+' — '+card.meaning,module:'Byte'},'input',window.TENav?.language?.()==='ru'?'Вспомни по-английски':'Recall in English',card.meaning,card.word,null,'personal',byte?{byteCard:card}:{courseCard:card}));
 start([...items,...repeats,...extra(null,2)],'warm',pool[0]);
}
function drill(id){const l=lessons[id];view='rule';shell(l.title,l.level+' · short review','<div class="ce-feedback"><b data-nav>Rule</b><p>'+esc(l.hint)+'</p></div><div class="ce-prompt" lang="en">'+esc(clean(l.one))+'</div>'+btn('quick-'+id,'Practise · 3 tasks','ce-main'));}
let filterLevel='',filterModule='',reviewCards=[],reviewAt=0;
function byteList(){
 const rows=window.ByteReview?.cards()||[];
 const russian=window.TENav?.language?.()==='ru';
 const title=russian?'Словарь Byte':'Byte vocabulary';
 const note=russian?'Переводы на этом устройстве. Повторение через 1, 3, 7, 14 и 30 дней.':'Translations on this device. Review after 1, 3, 7, 14 and 30 days.';
 return '<details class="ce-word" '+(rows.length?'open':'')+'><summary>'+title+' · '+rows.length+'</summary><p>'+note+'</p>'+
 rows.map((w,i)=>'<div class="ce-row"><span data-no-i18n>'+esc(w.word)+' — '+esc(w.meaning)+'<br><small>'+(russian?'Повторить':'Review')+' · '+esc(w.due)+'</small></span>'+btn('forget-'+i,russian?'Убрать':'Remove')+'</div>').join('')+'</details>';
}
function vocabulary(){
 view='vocab'; const vals=Object.values(data.words),visible=vals.filter(w=>(!filterLevel||w.level===filterLevel)&&(!filterModule||w.module===filterModule));
 const options=(vs,picked)=>vs.map(s=>'<option '+(picked===s?'selected':'')+'>'+esc(s)+'</option>').join('');
 shell('My words','Spaced repetition','<p>Review your words after 1, 3, 7, 14 and 30 days.</p><div class="ce-toolbar">'+btn('srs','Review words','ce-main')+btn('collection','Add words')+(vals.length?btn('export','Download CSV'):'')+'</div>'+byteList()+(vals.length?'<div class="ce-filters"><label>Level<select name="ceLevel"><option value="">All levels</option>'+options(levels,filterLevel)+'</select></label><label>Topic<select name="ceModule"><option value="">All topics</option>'+options([...new Set(vals.map(w=>w.module))],filterModule)+'</select></label></div>':'')+
 (visible.length?visible.map(w=>'<article class="ce-word"><small>'+esc(w.level)+' · '+esc(w.module)+'</small><h3>'+esc(w.word)+' <span>'+esc(w.meaning)+'</span></h3><p>'+esc(w.example)+'</p><small>Review · '+esc(w.due)+'</small></article>').join(''):'<p>'+ (vals.length?'No words match these filters.':'Add words from the course or finish a lesson.')+'</p>'));
}
function filterChange(e){if(e.target.name==='ceLevel')filterLevel=e.target.value;else if(e.target.name==='ceModule')filterModule=e.target.value;else return;vocabulary();}
function collection(level=data.level){view='collection';shell('Course words','My words','<div class="ce-tabs">'+levels.map(l=>btn('words-'+l,l,l===level?'ce-selected':'')).join('')+'</div>'+lessons.filter(l=>l.level===level).map(l=>'<div class="ce-word"><h3>'+esc(l.word)+' <span>'+esc(l.meaning)+'</span></h3>'+btn('add-'+l.id,data.words[l.word]?'✓ Added':'Add','ce-secondary')+'</div>').join('')+btn('vocab','My words'));}
function review(){
 reviewCards=[...(window.ByteReview?.due()||[]).map(w=>({...w,byte:true,module:'Byte',level:data.level,example:window.TENav?.language?.()==='ru'?'Вспомни перевод и составь фразу.':'Recall the meaning and say a sentence.'})),...Object.values(data.words).filter(w=>w.due<=day())].sort((a,b)=>a.due.localeCompare(b.due));reviewAt=0;
 if(!reviewCards.length&&window.ByteReview?.cards().length){const next=[...window.ByteReview.cards(),...Object.values(data.words)].map(w=>w.due).sort()[0];shell('Byte','My words','<p>'+(window.TENav?.language?.()==='ru'?'Следующее повторение':'Next review')+' · '+esc(next)+'</p>'+btn('vocab','My words'));return}
 if(!reviewCards.length){shell('Word review','My words','<p>'+(Object.keys(data.words).length?'All done for today. Next review · '+Object.values(data.words).map(w=>w.due).sort()[0]+'.':'Add some course words to start.')+'</p>'+btn('collection','Choose words','ce-main'));return;}
 showCard();
}
function showCard(revealed=false){
 view='srs';const w=reviewCards[reviewAt];
 if(!w){shell('Review complete','My words','<p>Cards reviewed · '+reviewAt+'. Review dates updated.</p>'+(window.ByteGame?.finale('done')||'')+btn('vocab','My words','ce-main'));return;}
 shell(w.word,'Card '+(reviewAt+1)+' / '+reviewCards.length,'<p>'+esc(w.level)+' · '+esc(w.module)+'</p><div class="ce-prompt" lang="en">'+esc(w.example)+'</div>'+(revealed?'<p class="ce-summary" data-no-i18n lang="en">'+esc(w.meaning)+'</p>'+btn('remember',(window.TENav?.language?.()==='ru'?'Помню':'Got it')+' · '+intervalFor(w,true)+(window.TENav?.language?.()==='ru'?' дн.':'d'),'ce-main')+' '+btn('hard',window.TENav?.language?.()==='ru'?'С трудом · завтра':'Hard · tomorrow')+' '+btn('again',window.TENav?.language?.()==='ru'?'Забыл · сначала завтра':'Forgot · restart tomorrow'):btn('flip','Show meaning','ce-main')));
}
function intervalFor(w,result){
 return result===true?[1,3,7,14,30][Math.min(4,w.step+(w.byte?1:0))]:1;
}
function reschedule(w,result){
 const d=new Date();d.setDate(d.getDate()+intervalFor(w,result));
 w.step=result===true?Math.min(4,w.step+1):result==='hard'?Math.max(0,w.step-1):0;
 w.due=day(d);save();
}
function rate(result){
 const w=reviewCards[reviewAt];activity();
 if(w.byte){window.ByteReview.rate(w,result);save()}else reschedule(w,result);
 reviewAt++;showCard();
}
function exportCsv(){
 const cell=s=>{
  let value=String(s);
  if(/^[\s]*[=+@-]/.test(value)||/^[\t\r\n]/.test(value))value="'"+value;
  return '"'+value.replace(/"/g,'""')+'"';
 },file='\ufeff'+[['Word','Definition','Example','Level','Topic','Due'],...Object.values(data.words).map(w=>[w.word,w.meaning,w.example,w.level,w.module,w.due])].map(v=>v.map(cell).join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob([file],{type:'text/csv;charset=utf-8'})),link=document.createElement('a');link.download='techenglish-words.csv';link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function click(e){
 const b=e.target.closest('[data-ce]');if(!b)return;const [action,param]=b.dataset.ce.split('-');
 if(action==='close')return modal.close();
 if(action==='catalog')return browse();if(action==='tab')return browse(param);
 if(action==='case'){
  modal.close();location.hash='lab/case/'+Number(param);return;
 }
 if(action==='lesson'){const l=lessons[+param];return open(l.level,l.id%8);}
 if(action==='test')return beginPlacement();
 if(action==='drill')return drill(+param);
 if(action==='quick'){const l=lessons[+param];return start([alternative(l,1),choice(l,true),exercises(l)[4]],'drill',l);}
 if(action==='mentor'){const t=run?.items[run.i];if(t?.source==='personal')return;return window.openMentor?.(t?{prompt:t.title+'. '+t.prompt,answer:run.answer||modal.querySelector('textarea')?.value||'',reference:t.ref,rule:t.l.hint,level:t.l.level,topic:t.l.title}:'');}
 if(action==='option')return check(Number(param));if(action==='check')return check();if(action==='next')return next();if(action==='listen'||action==='slow')return play(run.items[run.i],action==='slow'?.75:1);
 if(action==='pick'||action==='remove'){const i=+param;if(action==='pick'&&!selected.includes(i))selected.push(i);if(action==='remove')selected=selected.filter(v=>v!==i);return drawBank();}
 if(action==='vocab')return vocabulary();if(action==='collection')return collection();if(action==='words')return collection(param);
 if(action==='add'){addWord(lessons[+param]);b.textContent='✓ Added';return;}
 if(action==='forget'){const w=window.ByteReview.cards()[+param];if(w)window.ByteReview.remove(w.word);return vocabulary()}
 if(action==='srs')return review();if(action==='flip')return showCard(true);if(action==='remember')return rate(true);if(action==='hard')return rate('hard');if(action==='again')return rate(false);if(action==='export')return exportCsv();
}
window.Course={bytePlan,resourceQuiz,audioExamples:()=>lessons.map(l=>clean(l.two)),glossaryEntries:()=>lessons.map(l=>[l.word,variants[l.id][5],l.meaning]),sourceTest,sourceModules:()=>modules.flatMap((pair,i)=>pair.map(m=>levels[i]+' · '+m)),recordListening,recordCase,open,placement,vocabulary,review,browse,stats,warmup,drill,journey,nextJourneyLesson,recordGameActivity,setGoal(minutes,focus,level){if(levels.includes(level)){data.level=level;window.TENav?.setLevel(level)}if([5,10,20].includes(Number(minutes)))data.goal=Number(minutes);if(goals.includes(focus))data.focus=focus;save();},titles:()=>levels.map((level,i)=>({level,title:modules[i][0],topic:modules[i].join(' · '),count:8}))};
})();
