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
  'Cases':'Ситуации','Case lab':'Практикум','Team chat':'Рабочий чат','Pronunciation':'Произношение','My project':'Мой проект','Résumé':'Резюме','Play':'Прослушать',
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
 Object.assign(labels,{
  "English for developers": "Английский для программистов",
  "Choose your level": "Выбери свой уровень",
  "Start learning for free": "Учиться бесплатно",
  "Meet your team. Learn words for your tools. Write your first message.": "Познакомься с командой, изучи названия инструментов и напиши первое сообщение.",
  "Plan a sprint, compare tools and ask a teammate for help.": "Спланируй спринт, сравни инструменты и попроси коллегу о помощи.",
  "Give a stand-up update, read a setup guide and report a bug.": "Расскажи о ходе работы, прочитай инструкцию и сообщи об ошибке.",
  "Review a pull request, challenge a release decision and write an incident update.": "Проведи ревью pull request, обсуди релиз и напиши отчёт об инциденте.",
  "Defend design decisions, negotiate constraints and test the assumptions behind an estimate.": "Обоснуй архитектурные решения, обсуди ограничения и проверь оценки.",
  "Qualify a claim, respond to a sceptical audience and present technical evidence precisely.": "Уточни утверждение, ответь на возражения и представь технические аргументы.",
  "Build your portfolio": "Создай портфолио",
  "Turn a project into a working demo. Write a README and a résumé you can take to an interview.": "Создай рабочее демо проекта, README и резюме для собеседования.",
  "Each level has eight lessons. Every lesson includes ten exercises and an eight-part case.": "На каждом уровне восемь уроков. В каждом уроке десять упражнений и практическая ситуация из восьми частей.",
  "Sign in for guided lessons. Try any case without an account.": "Открой уроки в учебной панели. Любую рабочую ситуацию можно пройти без аккаунта.",
  "Choose the missing word. Use a hint if you need help.": "Выбери пропущенное слово. Если нужна помощь, открой подсказку.",
  "Try again. Open the hint to see the rule.": "Попробуй ещё раз. Открой подсказку, чтобы посмотреть правило.",
  "Correct!": "Верно!",
  "Correct": "Верно",
  "Correct answer": "Правильный ответ",
  "Correct answers": "Правильные ответы",
  "Example": "Пример",
  "Answer ·": "Ответ ·",
  "Your answer": "Твой ответ",
  "Review your answer": "Проверь свой ответ",
  "Compare with the example": "Сравни с примером",
  "Compare your answer with the example.": "Сравни свой ответ с примером.",
  "Compare the meaning and grammar with the example.": "Сравни смысл и грамматику с примером.",
  "Your answer matches the example.": "Твой ответ совпадает с примером.",
  "Match the subject, action and time in the question.": "Сопоставь подлежащее, действие и время в вопросе.",
  "Checking…": "Проверяем…",
  "Your sentence": "Твоё предложение",
  "Pick the words in order": "Собери слова в правильном порядке",
  "Type your answer…": "Введи ответ…",
  "Write a sentence…": "Напиши предложение…",
  "Write in English": "Напиши по-английски",
  "Write in English…": "Напиши по-английски…",
  "Rule": "Правило",
  "Results": "Результаты",
  "Review plan": "План повторения",
  "Topics to review": "Темы для повторения",
  "Find your level": "Определи свой уровень",
  "A short test suggests where to start.": "Короткий тест подскажет, с какого уровня начать.",
  "Answer 20 short questions. The difficulty changes with your answers. You will get a suggested starting level.": "Ответь на 20 коротких вопросов. Сложность меняется в зависимости от ответов. В конце ты узнаешь рекомендуемый уровень.",
  "Placement test": "Тест на уровень",
  "Placement complete": "Тест завершён",
  "Practice complete": "Практика завершена",
  "PRACTICE COMPLETE": "ПРАКТИКА ЗАВЕРШЕНА",
  "48 lessons · 12 modules": "48 уроков · 12 модулей",
  "10 tasks": "10 заданий",
  "11 tasks": "11 заданий",
  "✓ Done": "✓ Готово",
  "My words": "Мои слова",
  "Spaced repetition": "Интервальное повторение",
  "Review your words after 1, 3, 7, 14 and 30 days.": "Повторяй слова через 1, 3, 7, 14 и 30 дней.",
  "Level": "Уровень",
  "Topic": "Тема",
  "All topics": "Все темы",
  "No words match these filters.": "Нет слов по выбранным фильтрам.",
  "Add words from the course or finish a lesson.": "Добавь слова из курса или заверши урок.",
  "Add some course words to start.": "Добавь слова из курса, чтобы начать.",
  "Course words": "Слова курса",
  "Word review": "Повторение слов",
  "Review complete": "Повторение завершено",
  "My workspace": "Моя учебная панель",
  "Hi,": "Привет,",
  "Hi, I’m": "Привет, я",
  "Start with short messages about your tools and your team.": "Начни с коротких сообщений о своих инструментах и команде.",
  "Talk about your day and plan your next sprint.": "Расскажи о своём дне и спланируй следующий спринт.",
  "Explain progress and read project documentation.": "Рассказывай о прогрессе и читай документацию проекта.",
  "Review a pull request and explain a release decision.": "Проведи ревью pull request и объясни решение о релизе.",
  "Negotiate constraints and defend an architecture proposal.": "Обсуди ограничения и обоснуй архитектурное предложение.",
  "Qualify technical claims for a public audience.": "Научись точно формулировать технические утверждения для аудитории.",
  "UP NEXT": "СЛЕДУЮЩИЙ УРОК",
  "Up next ·": "Далее ·",
  "Review your course": "Повтори материал курса",
  "My learning path": "Мой учебный путь",
  "DEVELOPER UNIVERSE": "МИР РАЗРАБОТЧИКА",
  "Finish eight lessons to complete a stage. For a release, pass the Boss Battle too.": "Заверши восемь уроков для прохождения этапа. Для релиза также пройди испытание Boss Battle.",
  "stages complete": "этапов пройдено",
  "Released": "Выпущено",
  "All lessons complete. You can review them at any time.": "Все уроки завершены. Их можно повторить в любое время.",
  "Your first workspace": "Твоё первое рабочее место",
  "Sprint planning": "Планирование спринта",
  "Status updates and documentation": "Отчёты о работе и документация",
  "Reviews and releases": "Ревью и релизы",
  "Architecture decisions": "Архитектурные решения",
  "Public communication": "Публичные выступления",
  "CASE LAB / 48 CASES": "ПРАКТИКУМ / 48 СИТУАЦИЙ",
  "English at work": "Английский на работе",
  "Try a case. Write a résumé. Build a flashcard app.": "Реши рабочую ситуацию, напиши резюме и создай приложение с карточками.",
  "Code in English": "Код на английском",
  "Read code and describe what it does.": "Прочитай код и объясни, как он работает.",
  "Code and vocabulary": "Код и лексика",
  "Interview Room": "Тренажёр собеседований",
  "Rehearse a technical interview.": "Потренируйся проходить техническое собеседование.",
  "Conversation": "Разговор",
  "Docs Reading": "Чтение документации",
  "Read documentation and learn new words.": "Читай документацию и изучай новые слова.",
  "Reading": "Чтение",
  "Ask Byte for a rule, an example or help with a mistake.": "Попроси Byte объяснить правило, привести пример или разобрать ошибку.",
  "Grammar and IT vocabulary": "Грамматика и IT-лексика",
  "English rules with examples from software development.": "Правила английского с примерами из разработки ПО.",
  "Choose a situation to practise.": "Выбери ситуацию для тренировки.",
  "Daily warm-up": "Ежедневная разминка",
  "Five grammar and vocabulary questions.": "Пять вопросов по грамматике и лексике.",
  "Review words from your own list.": "Повтори слова из своего списка.",
  "workspace online": "в сети",
  "workspace offline": "нет сети",
  "Switch theme": "Переключить тему",
  "Learner": "Ученик",
  "Guest": "Гость",
  "Moon cat": "Лунный кот",
  "Saturn": "Сатурн",
  "Terminal": "Терминал",
  "Rocket": "Ракета",
  "Alien": "Инопланетянин",
  "Star": "Звезда",
  "Astronaut": "Космонавт",
  "Lessons": "Уроки",
  "Words": "Слова",
  "First lesson": "Первый урок",
  "10-day streak": "10 дней подряд",
  "10 saved words": "10 сохранённых слов",
  "This browser only": "Только в этом браузере",
  "Study as a guest": "Учиться без регистрации",
  "Retry": "Повторить",
  "Reload": "Перезагрузить",
  "Delete all guest progress in this browser?": "Удалить весь гостевой прогресс в этом браузере?",
  "Browser storage unavailable.": "Хранилище браузера недоступно.",
  "Temporary guest session. Progress may be lost when you leave.": "Временная гостевая сессия. Прогресс может не сохраниться после выхода.",
  "Progress cannot be saved in this browser.": "Не удалось сохранить прогресс в этом браузере.",
  "Cannot load your account.": "Не удалось загрузить аккаунт.",
  "Your last changes are not saved. Sign out anyway?": "Последние изменения не сохранены. Всё равно выйти?",
  "Unable to open the workspace. Please reload.": "Не удалось открыть учебную панель. Перезагрузи страницу.",
  "Key words": "Ключевые слова",
  "Useful phrases": "Полезные фразы",
  "INTERVIEWER": "ИНТЕРВЬЮЕР",
  "Close practice": "Закрыть практику",
  "Possible answers": "Варианты ответа",
  "Sample answer": "Пример ответа",
  "You have prepared your interview answers. Open any answer to compare it with an example.": "Ты подготовил ответы для собеседования. Открой любой ответ и сравни его с примером.",
  "YOUR LEARNING SIDEKICK": "ТВОЙ ПОМОЩНИК В УЧЁБЕ",
  "Unlock Developer with 4 lessons, 3 unique fixes or 1 Boss. Reach Architect with 24 lessons or 3 releases.": "Открой уровень Developer за 4 урока, 3 уникальных исправления или 1 испытание. Уровень Architect — за 24 урока или 3 релиза.",
  "Bug Hunt": "Охота на баги",
  "Correct a grammar bug. Earn 30 XP for each new fix.": "Исправь грамматическую ошибку. Получи 30 XP за каждое новое исправление.",
  "unique fixes": "уникальных исправлений",
  "COMMIT STREAK": "СЕРИЯ ЗАНЯТИЙ",
  "Activity over 28 days": "Активность за 28 дней",
  "Your calendar shows completed learning activities. It is independent of GitHub.": "Календарь показывает учебную активность. Он не связан с GitHub.",
  "BOSS BATTLE": "ИСПЫТАНИЕ",
  "Level challenges": "Испытания уровней",
  "Get 5 out of 6 right to pass. Earn 60 XP on your first pass per level. Retry any time.": "Ответь правильно на 5 из 6 вопросов. За первое прохождение уровня — 60 XP. Повторить можно в любое время.",
  "SKILL TREE": "ДЕРЕВО НАВЫКОВ",
  "Your skills": "Твои навыки",
  "Each branch counts solved game tasks.": "Каждая ветвь показывает количество решённых игровых задач.",
  "RELEASE DAY": "ДЕНЬ РЕЛИЗА",
  "Complete every lesson in a level and pass its Boss Battle to earn a release.": "Заверши все уроки уровня и пройди испытание Boss Battle, чтобы получить релиз.",
  "ACHIEVEMENTS": "ДОСТИЖЕНИЯ",
  "Your badges": "Твои значки",
  "You keep your XP and Byte upgrades when you make a mistake.": "При ошибке твои XP и улучшения Byte сохраняются.",
  "Earned": "Получено",
  "In progress": "В процессе",
  "Passed": "Пройдено",
  "6 tasks": "6 заданий",
  "Close mission": "Закрыть миссию",
  "Mission progress": "Прогресс миссии",
  "Answer choices": "Варианты ответа",
  "Type the missing word or phrase": "Введи пропущенное слово или фразу",
  "Bug fixed! Fix saved.": "Баг исправлен! Результат сохранён.",
  "Boss defeated! Challenge complete.": "Босс побеждён! Испытание завершено.",
  "Your XP is safe. Review the example and try again.": "Твои XP сохранены. Разбери пример и попробуй ещё раз.",
  "Mission complete!": "Миссия выполнена!",
  "Mission review": "Разбор миссии",
  "correct answers": "правильных ответов",
  "Read a short message. Listen, write and speak. Byte will help you.": "Прочитай короткое сообщение. Слушай, пиши и говори. Byte поможет тебе.",
  "Work through eight tasks per case. Read the brief, respond to a teammate and rehearse your answer aloud.": "В каждой ситуации восемь заданий. Прочитай условие, ответь коллеге и потренируй ответ вслух.",
  "Your progress is saved to your account.": "Твой прогресс сохраняется в аккаунте.",
  "Guest progress stays in this browser. Sign in to save separate progress to your account.": "Гостевой прогресс хранится в этом браузере. Войди, чтобы сохранять отдельный прогресс в аккаунте.",
  "Storage is unavailable. Keep this tab open to keep your progress.": "Хранилище недоступно. Не закрывай вкладку, чтобы не потерять прогресс.",
  "Say your answer aloud. Check each point before you finish. Your microphone stays off.": "Произнеси ответ вслух. Отметь каждый выполненный пункт. Микрофон не включается.",
  "I answered the question.": "Я ответил на вопрос.",
  "I used a detail from the case.": "Я использовал деталь из ситуации.",
  "I spoke in clear sentences.": "Я говорил понятными предложениями.",
  "Tasks finished": "Выполнено заданий",
  "Listen to two people at work. Play it again or slow it down.": "Послушай разговор коллег. Можно повторить запись или замедлить её.",
  "Follow a technical conversation. Pick out the main point, then listen again for a specific detail.": "Послушай технический разговор. Выдели главную мысль, затем найди нужную деталь.",
  "For words and sentences only. Conversations stay in English.": "Только для слов и предложений. Диалоги остаются на английском.",
  "Can you hear the difference?": "Слышишь разницу?",
  "Your best score per session earns 5 XP per correct answer.": "Лучший результат тренировки приносит 5 XP за каждый верный ответ.",
  "Guest scores stay in this browser. Open Listening in your account to earn XP.": "Гостевые результаты хранятся в этом браузере. Открой аудирование в учебной панели, чтобы получать XP.",
  "Listen first.": "Сначала послушай запись.",
  "Transcript": "Текст записи",
  "Reading practice": "Практика чтения",
  "Reading practice · no XP for this answer": "Практика чтения · без XP за ответ",
  "Audio unavailable.": "Аудио недоступно.",
  "Progress could not be saved in this browser.": "Не удалось сохранить прогресс в этом браузере.",
  "Developer résumé": "Резюме разработчика",
  "Build a flashcard app": "Создай приложение с карточками",
  "Write your name, your skills and one thing you made.": "Напиши своё имя, навыки и расскажи об одном проекте.",
  "Choose a target role. For each project, explain what you built, how it worked and what changed. Use only evidence you can defend.": "Выбери желаемую должность. Для каждого проекта опиши, что сделал, как это работало и что изменилось. Указывай только проверяемые факты.",
  "Name your app. Add three English words and their meanings. Test your app.": "Назови приложение. Добавь три английских слова и их определения. Протестируй приложение.",
  "Build an offline vocabulary deck for a specific audience. Test the scoring flow, document your design decisions and rehearse a live demo.": "Создай офлайн-карточки для выбранной аудитории. Проверь подсчёт баллов, опиши решения и потренируй демонстрацию.",
  "Drafts stay in this tab until you reload or leave the page. Download your work before leaving. Examples are fictional.": "Черновики хранятся в этой вкладке до обновления или ухода со страницы. Скачай работу перед выходом. Примеры вымышленные.",
  "Name": "Имя",
  "Target role": "Желаемая должность",
  "Contact and portfolio": "Контакты и портфолио",
  "Profile": "О себе",
  "Technical skills": "Технические навыки",
  "Experience and projects": "Опыт и проекты",
  "Education": "Образование",
  "Languages": "Языки",
  "App name": "Название приложения",
  "Who is it for?": "Для кого приложение?",
  "What will it help them do?": "Какую задачу оно поможет решить?",
  "Write at least three cards, one per line": "Добавь не менее трёх карточек, по одной на строку",
  "term": "термин",
  "Design decision": "Проектное решение",
  "Test report": "Отчёт о тестировании",
  "Your 30-second demo": "Твоя 30-секундная демонстрация",
  "Review your résumé": "Проверь своё резюме",
  "Test your build": "Протестируй сборку",
  "Add your name, target role and contact details.": "Добавь имя, желаемую должность и контакты.",
  "List relevant skills and education.": "Перечисли навыки и образование.",
  "Use an action verb such as built, tested or improved.": "Используй глагол действия, например built, tested или improved.",
  "Describe a project in at least 12 words. Check the result yourself.": "Опиши проект не менее чем в 12 словах. Проверь результат самостоятельно.",
  "Name the app and write at least three unique term | definition pairs.": "Назови приложение и добавь не менее трёх уникальных пар «термин | определение».",
  "Describe the user and the problem.": "Опиши пользователя и его проблему.",
  "Try a mix of known and missed cards, check the final score and restart. Document the test and your design choice.": "Отметь знакомые и незнакомые карточки, проверь итоговый балл и перезапуск. Опиши тест и проектное решение.",
  "Write a short English pitch.": "Напиши короткую презентацию по-английски.",
  "Writing prompts only. Check accuracy and grammar yourself.": "Это подсказки для письма. Проверь точность и грамматику самостоятельно.",
  "Start writing to see your résumé.": "Начни писать, чтобы увидеть своё резюме.",
  "Add your name first.": "Сначала добавь своё имя.",
  "You did it!": "У тебя получилось!",
  "Every answer landed!": "Все ответы верны. Отличная работа!",
  "Nice work! Pick one correction to practise.": "Хорошая работа! Повтори один сложный пример.",
  "Let’s try the tricky part together.": "Давай разберём сложную часть вместе.",
  "One step further!": "Ещё один шаг вперёд!",
  "One step at a time.": "Двигайся шаг за шагом.",
  "Ready for takeoff!": "Готовы к старту!",
  "Case closed!": "Рабочая ситуация разобрана!",
  "Your workspace · Meet your team": "Рабочее место · Знакомство с командой",
  "A day at work · Sprint planning": "Рабочий день · Планирование спринта",
  "Status updates · Reading the docs": "Отчёты · Чтение документации",
  "Code review · Release review": "Код-ревью · Обсуждение релиза",
  "Architecture decisions · Technical negotiations": "Архитектура · Технические переговоры",
  "Precision in specifications · Public communication": "Точность спецификаций · Публичные выступления",
  "Enable JavaScript to start a case or build your portfolio.": "Включи JavaScript, чтобы начать практику или создать портфолио.",
  "term | definition": "термин | определение"
});
 Object.assign(labels,{
  "10 min": "10 мин",
  "· 6 tasks": "· 6 заданий",
  "· Passed": "· Пройдено",
  "✧ Tech Mentor": "✧ ИИ-помощник",
  "READ": "ЧТЕНИЕ",
  "VOCABULARY": "ЛЕКСИКА",
  "GRAMMAR": "ГРАММАТИКА",
  "WORD ORDER": "ПОРЯДОК СЛОВ",
  "LISTEN": "АУДИРОВАНИЕ",
  "REPLY": "ОТВЕТ",
  "WRITE": "ПИСЬМО",
  "SPEAK": "УСТНАЯ РЕЧЬ",
  "Open guided lessons. Try any case without an account.": "Открой уроки в учебной панели. Любую рабочую ситуацию можно пройти без аккаунта.",
  "Code editor": "Редактор кода",
  "Interview": "Собеседование",
  "Starter": "Новичок",
  "Developer": "Разработчик",
  "Architect": "Архитектор",
  "BUG HUNT": "ОХОТА НА БАГИ",
  "Added to your vocabulary ·": "Добавлено в словарь ·",
  "Review ·": "Повторить ·",
  "Practise again ·": "Повтори ·",
  "Self-review": "Самопроверка",
  "Let’s review this one.": "Давай разберём этот ответ.",
  "Check all three points after speaking.": "После устного ответа отметь все три пункта.",
  "Enter your answer in English first.": "Сначала введи ответ на английском.",
  "Use all the parts.": "Используй все части.",
  "Use dark theme": "Включить тёмную тему",
  "Use light theme": "Включить светлую тему",
  "Unable to renew session. Try again shortly.": "Не удалось обновить сессию. Попробуй чуть позже.",
  "Please sign in again.": "Войди снова.",
  "Please sign in to TechEnglish.": "Войди в TechEnglish.",
  "Account changed. Reload the workspace.": "Аккаунт изменился. Перезагрузи учебную панель.",
  "Account service unavailable. Try again shortly.": "Сервис аккаунта недоступен. Попробуй чуть позже.",
  "Progress storage is unavailable.": "Хранилище прогресса недоступно.",
  "Saved progress needs repair. Contact support.": "Сохранённый прогресс требует восстановления. Обратись в поддержку.",
  "Invalid progress data.": "Некорректные данные прогресса.",
  "Your progress changed in another tab. Reload the workspace before continuing.": "Прогресс изменился в другой вкладке. Перезагрузи учебную панель перед продолжением.",
  "Unable to save progress.": "Не удалось сохранить прогресс.",
  "Service temporarily unavailable.": "Сервис временно недоступен.",
  "Connection interrupted. Please try again.": "Соединение прервано. Попробуй ещё раз.",
  "First Commit": "Первый коммит",
  "Bug Hunter": "Охотник за багами",
  "First Release": "Первый релиз",
  "Boss Breaker": "Победитель боссов",
  "Docs Ninja": "Мастер документации",
  "Code Master": "Мастер кода",
  "Tech Lead": "Техлид",
  "Commit Streak": "Серия занятий",
  "Finish a lesson or pass a mission": "Заверши урок или миссию",
  "Fix 10 different bugs": "Исправь 10 разных багов",
  "Earn your first release": "Получи первый релиз",
  "Pass a Boss Battle": "Пройди Boss Battle",
  "Solve two API documentation tasks": "Реши две задачи по документации API",
  "Solve two code and review tasks": "Реши две задачи по коду и ревью",
  "Earn the C2 release": "Получи релиз C2",
  "Study for seven consecutive days": "Занимайся семь дней подряд",
  "MAIN IDEA": "ГЛАВНАЯ МЫСЛЬ",
  "DETAIL": "ДЕТАЛЬ",
  "WORDS": "СЛОВА",
  "SENTENCE": "ПРЕДЛОЖЕНИЕ",
  "ORDER": "ПОРЯДОК"
});
 const get=key=>{try{return localStorage.getItem(key)}catch{return null}};
 const set=(key,v)=>{try{localStorage.setItem(key,v)}catch{}};
 const russianLanding=location.pathname==='/ru/';
 let ru=russianLanding||get('te-nav')==='ru';
 if(russianLanding)set('te-nav','ru');
 const level=()=>levels.includes(get('te-level'))?get('te-level'):'A1';
 const setLevel=value=>{if(levels.includes(value))set('te-level',value)};
 // Only app chrome opts in; courses, answer alternatives, generated files and input values stay unchanged.
 const selector=[
  '#side .group','#prefs .modalhead h2','#purpose option','#crumb','[data-nav]','[data-ru]',
  'header nav a','footer a','#side nav button','.profile-copy small','.byte-actions button',
  '[data-byte]:not([data-byte^="answer-"])','.ce-footer a','.ce-btn','.px-foot button',
  'button[data-act]','.wl button','.wl a','button[data-page]','.wl-tab',
  'body:not([data-sky=quiet]) main>h1','body:not([data-sky=quiet]) main>h2',
  'body:not([data-sky=quiet]) main>p','.hero h1','#te-intro','.tracks article>p','.career h2','.career p',
  '.welcome h1','.welcome p','.sectiontitle h2','.prcopy h3','.prcopy p','.codehint',
  '.activity h2','.activity p','.activity .over','.journey-info small','.journey-count','.journey-next','.journey-total',
  '.shell .crumb','.header-right .mono','.shell .hero .over','.shell .hero .meta span','.mentor h2','.mentor p',
  '#main>h1','.listintro','.material h3','.material p','#learning-stats small',
  '#sync','#sync a','#sync button','#logout','#hamb','.profile-open','#closeprefs','[data-act=theme]',
  '.ce-top .ce-kicker','#ce-title','.ce-feedback>b','.ce-feedback>small','.ce-inputlabel','.ce-inputlabel textarea',
  '.ce-line>span:first-child','.ce-pair .ce-row small','.ce-answerbank>span','.ce-summary','.ce-toolbar + p',
  '.ce-dialog>p','.ce-dialog>h3','.ce-filters label','.ce-filters option','.ce-close','.ce-result',
  '.px-identity','.px-label','.px-close','.px-gloss summary','.px-feedback strong','#px-answer','.px-options',
  '.px-body>p','.byte-kicker','.byte-panel h2','.byte-panel p','.byte-panel small','.byte-panel label',
  '.byte-hero h1','.byte-hero small','.byte-boss-row span','.byte-releases span','.byte-releases strong',
  '.byte-badges b','.byte-skills b','.byte-result','#byte-dialog-title','.byte-dialog>p','.byte-input-label',
  '.byte-options','.byte-mission-progress','.byte-calendar','.byte-day',
  '.wl-welcome h1','.wl-welcome p','.wl-welcome small','.wl-muted','.wl-status','.wl-tick','.wl-control>p',
  '.wl-box>small','.wl-box>progress','#wl-field','.wl-field','.wl-field>small','.wl-studio h2','.wl-checks small',
  '.wl-studio [role=status]','.wl-review strong','.ear-help span','.ear-result strong','.ear-sounds b',
  '.ear-open small','.ear-card>h2','.ear-card>p','.ear-card>small','.wl-coach p',
  '.bf-copy b','article[data-answer] [role=status]',
  '[data-voice-open]','#sky-theme'
 ].join(',');
 const excluded='[data-no-i18n],[data-choice],[data-piece],[data-byte^="answer-"],[data-ce^="option-"],[data-ce^="pick-"],[data-ce^="remove-"],.wl-row,.ce-prompt,.ce-options,.ce-bank,.px-options button,.byte-prompt,.ear-script,.px-reference,pre,code';
 const patterns=[
  [/^Level ([ABC][12])$/,'Уровень $1'],
  [/^(A1|B2) · Demo$/,'$1 · Демо'],
  [/^Task (\d+) of (\d+)$/,'Задание $1 из $2'],
  [/^Mission (\d+) \/ (\d+)$/,'Миссия $1 / $2'],
  [/^(\d+) of (\d+) confirmed answers(?: · (\d+) for self-review)?$/,(m,a,b,c)=>a+' из '+b+' подтверждённых ответов'+(c?' · '+c+' для самопроверки':'')],
  [/^Suggested starting level · ([ABC][12])\.$/,'Рекомендуемый уровень · $1.'],
  [/^Open lessons · ([ABC][12])$/,'Открыть уроки · $1'],
  [/^Correct answers · (\d+) of (\d+)\.$/,'Правильные ответы · $1 из $2.'],
  [/^All done for today\. Next review · (\d{4}-\d{2}-\d{2})\.$/,'На сегодня всё. Следующее повторение · $1.'],
  [/^Cards reviewed · (\d+)\. Review dates updated\.$/,'Карточек повторено · $1. Даты повторения обновлены.'],
  [/^Card (\d+) \/ (\d+)$/,'Карточка $1 / $2'],
  [/^(\d+) days in a row$/,'Дней подряд: $1'],
  [/^(\d+)\/(\d+) portfolio releases$/,'Релизы портфолио: $1/$2'],
  [/^(\d+)\/(\d+) tasks$/,'$1/$2 заданий'],
  [/^Best · (\d+) \/ 6$/,'Лучший результат · $1 / 6'],
  [/^(\d+) \/ (\d+) correct by ear$/,'Верно на слух: $1 / $2'],
  [/^With a transcript · (\d+)$/,'С текстом записи · $1'],
  [/^MODULE (\d+)( · [ABC][12])?$/,(m,n,l)=>'МОДУЛЬ '+n+(l||'')],
  [/^DAILY MISSION \/ ([ABC][12])$/,'ЕЖЕДНЕВНАЯ МИССИЯ / $1'],
  [/^LISTENING \/ ([ABC][12])$/,'АУДИРОВАНИЕ / $1'],
  [/^PORTFOLIO \/ ([ABC][12])$/,'ПОРТФОЛИО / $1'],
  [/^Lessons ([ABC][12])$/,'Уроки $1'],
  [/^(\d{4}-\d{2}-\d{2})( · | )(active|no activity)$/,(m,date,sep,state)=>date+sep+(state==='active'?'есть активность':'нет активности')],
  [/^([ABC][12]) \/ (\d+) OF 8 · (Read|Vocabulary|Grammar|Word order|Listen|Reply|Write|Speak)$/,(m,l,n,step)=>l+' / '+n+' из 8 · '+({Read:'Чтение',Vocabulary:'Лексика',Grammar:'Грамматика','Word order':'Порядок слов',Listen:'Аудирование',Reply:'Ответ',Write:'Письмо',Speak:'Устная речь'}[step])],

  [/^(\d+) in a row!$/,'$1 подряд!'],
  [/^(\d+) words · You can revise your answer before continuing\.$/,'Слов: $1 · Можно исправить ответ перед продолжением.'],
  [/^(\d+) \/ 6 checked answers correct · Writing and speaking are self-reviewed\.$/,'Верных ответов: $1 / 6 · Письмо и речь проверяются самостоятельно.'],
  [/^(\d+)\/(\d+) lessons · Boss (✓|pending)$/,(m,a,b,c)=>a+'/'+b+' уроков · Босс '+(c==='✓'?'✓':'не пройден')],
  [/^(\d+)\/6 portfolio releases$/,'Релизы портфолио: $1/6'],
  [/^(?:A1–C2 · placement)$/,'A1–C2 · определение уровня'],

 ];
 function translation(value){
  if(Object.hasOwn(labels,value))return labels[value];
  for(const [pattern,replacement] of patterns)if(pattern.test(value))return value.replace(pattern,replacement);
  return null;
 }
 const originals=new WeakMap(),attributes=new WeakMap();
 function sync(root=document){
  const nodes=Array.from(root.querySelectorAll(selector));
  if(root.matches?.(selector))nodes.push(root);
  for(const node of nodes){
   if(node.closest(excluded))continue;
   if(node.tagName==='OPTION'&&!node.hasAttribute('value'))node.value=node.textContent.trim();
   for(const t of node.childNodes){
    if(t.nodeType!==3||!t.data.trim())continue;
    const previous=originals.get(t);
    const base=previous&&t.data===previous.translated?previous.base:t.data;
    const label=node.dataset.ru||translation(base.trim());
    if(!label)continue;
    const translated=base.replace(base.trim(),()=>label);
    originals.set(t,{base,translated});
    const value=ru?translated:base;
    if(t.data!==value)t.data=value;
    node.lang=ru?'ru':'en';
   }
   let original=attributes.get(node);
   if(!original)attributes.set(node,original={});
   for(const attr of ['title','aria-label','placeholder']){
    const current=node.getAttribute(attr);if(!current)continue;
    const previous=original[attr],base=previous&&current===previous.translated?previous.base:current;
    const translated=translation(base);if(!translated)continue;
    original[attr]={base,translated};
    const value=ru?translated:base;
    if(current!==value)node.setAttribute(attr,value);
   }
  }
 }
 const toggle=document.createElement('button');
 toggle.type='button';toggle.id='te-nav';toggle.translate=false;
 const refresh=()=>{
  toggle.innerHTML='<span>EN</span> / <span>RU</span>';
  toggle.title=ru?'Переключить интерфейс на английский. Задания остаются на английском.':'Switch interface to Russian. Exercises stay in English.';
  toggle.setAttribute('aria-label',toggle.title);toggle.setAttribute('aria-pressed',String(ru));
  document.documentElement.dataset.nav=ru?'ru':'en';
  document.documentElement.lang=ru?'ru':'en';
  sync();
 };
 toggle.onclick=()=>{
  ru=!ru;set('te-nav',ru?'ru':'en');
  if(russianLanding&&!ru){location.assign('/');return}
  refresh();
  window.dispatchEvent(new CustomEvent('te-language-change',{detail:{language:ru?'ru':'en'}}));
 };
 const bar=document.querySelector('.header-right,header nav');
 if(bar)bar.prepend(toggle);
 const header=document.querySelector('body>header');
 if(header){header.append(toggle);const theme=document.querySelector('#sky-theme');if(theme)header.append(theme)}
 // Explicit language links take precedence over a stored preference.
 document.querySelectorAll('a[hreflang="en"],a[hreflang="ru"]').forEach(a=>a.addEventListener('click',()=>set('te-nav',a.hreflang)));
 window.TENav={level,setLevel,levels,sync,language:()=>ru?'ru':'en',t:(en,translated)=>ru?(translated||translation(en)||en):en};
 refresh();
 new MutationObserver(records=>{
  for(const {addedNodes,target,type} of records){
   if(type==='attributes'){if(target.matches(selector))sync(target);continue}
   if(type==='characterData'){if(target.parentElement?.matches(selector))sync(target.parentElement);continue}
   for(const node of addedNodes){
    if(node.nodeType===1&&node.isConnected)sync(node);
    if(node.nodeType===3&&node.parentElement?.matches(selector))sync(node.parentElement);
   }
  }
 }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','placeholder','aria-label']});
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
