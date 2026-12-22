# TechEnglish Dev

TechEnglish Dev — самостоятельный сайт для изучения английского через рабочие ситуации разработчика. Ученик читает документацию, разбирает комментарии к коду, описывает ошибки и тренируется рассказывать о своей работе. Все 48 уроков доступны бесплатно без регистрации. Вход по электронной почте или через GitHub нужен для синхронизации между устройствами и облачного Tech Mentor.

## Предрелизная проверка

Результаты технического аудита от 21 декабря 2026 года, выполненные улучшения и оставшиеся проверки описаны в [docs/RELEASE_AUDIT.md](docs/RELEASE_AUDIT.md). Команда `npm test` запускает регрессионные тесты безопасности, SEO, учебного контента, аудирования и геймификации. Изменения проверяются в отдельной ветке до переноса в `main`.

## Что входит в проект

| Раздел | Что можно делать |
| --- | --- |
| Главная и каталог | Выбрать уровень A1–C2, посмотреть 12 модулей и темы 48 уроков. |
| Демоуроки | Пройти восемь заданий по теме рабочего места на A1 или по теме ревью на B2, получить подсказку и сразу проверить ответ. |
| Справочник | Прочитать объяснение правила, разобрать английский пример и прочитать английское определение IT-термина. |
| Учебная панель | Пройти диагностику, выбрать урок, выполнить разминку, повторить ошибки и настроить дневную цель. |
| Практика | Потренироваться в трёх режимах — Code in English, Docs Reading и Interview Room. |
| Словарь | Сохранять термины из уроков, повторять карточки по расписанию и экспортировать слова в CSV. |
| Tech Mentor | Задать вопрос о задании, получить разбор или пример. Встроенный справочник работает без ключа модели. Для облачных ответов запрос идёт через сервер сайта. |

Публичная часть состоит из 30 HTML-страниц с постоянными адресами. Разметка содержит основной текст даже при выключенном JavaScript. Для интерактивной проверки ответов JavaScript должен быть включён. Полные сканы учебников в проект не входят.

## Язык интерфейса

Переключатель EN / RU доступен на открытых страницах и в учебной панели. Он сохраняет выбор в браузере; английские задания, варианты ответа, словарные примеры, документы и пользовательские черновики не переводятся и не изменяются. Русская главная страница `/ru/` и английская `/` сохраняют собственные SEO-адреса.

## English for developers

The public course includes 12 modules at levels A1–C2. Each of the 48 lessons has 11 guided exercises and an independent 8-part case. That makes 76 activities per module and 912 across the course. This count excludes the demos, warm-ups, placement test and portfolio projects.

- Open `/lab/` to try a case without signing in. A case covers reading, vocabulary, grammar, sentence order, listening, a workplace reply, writing and a spoken rehearsal. The last two are self-reviewed. The app never requests microphone access. If the recording and the browser reader are unavailable, use the transcript.
- Open `/lab/#lab/listen` for 24 additional listening sessions. Use **Voices** to preview the same line with each speaker, select a narrator and a separate Byte voice, then save. Enable spoken feedback to hear Byte during practice. Guests save voice preferences in the browser. Signed-in learners save them with their workspace progress under `te-voices-v1`.
- Audio files are pre-rendered with Kokoro and loaded on demand. Under `public/audio/`, each narrator (ivy, max, june) has a preview, 48 words, 48 case sentences, 48 guided sentences and 24 conversations. The selected narrator speaks first. Orbit, Luna and Nova are exclusive to Byte and have 36 lines each. Update all relevant recordings when editing the associated English text. Run `node --test tests/listening.test.cjs` to check coverage.
- Guest case progress stays in the browser. Signed-in progress is separate. Launch cases from the workspace to earn up to 30 XP per case, with 5 XP for each improvement in the best score. The existing course IDs and review intervals remain intact.
- Open `/lab/#lab/cv` to write and print a résumé, or `/lab/#lab/project` to build and test a standalone vocabulary app. Download the HTML file and README before leaving. Portfolio drafts stay in memory and are excluded from the account data.
- English is the default. Use EN / RU to switch the interface language: navigation, dashboards, game missions, feedback labels, settings and portfolio controls. The browser remembers the selection across pages (including the Russian landing page). Course content, answer choices, sample sentences and learner-authored text remain in English or in the learner’s chosen answer language. Switching language does not reset exercises or modify progress. The shared translator in `public/nav.js` only translates opted-in interface text and known attributes; use `data-nav` for a new UI label, `data-ru` for an explicit translation, and `data-no-i18n` for supplied text that must never change. Choose a level on the homepage, in profile settings or through the placement test. The level guides recommendations, case language, Byte and mentor prompts.
- Email registration asks for a first name and an optional last name. Supabase signup metadata seeds the profile. Later edits use the existing account progress record. No schema migration is required.
- Run `node --test tests/*.cjs` and the existing build. Test a complete case, refresh the page midway, retry and check that XP does not double. Verify print preview and play an exported deck offline.

## Структура репозитория

| Путь | Назначение |
| --- | --- |
| `public/index.html`, `public/site.css` | Главная страница и общие стили открытых разделов. |
| `public/catalog/`, `public/reference/` | Страницы уровней, модулей и справочника. |
| `public/demo/`, `public/demo.js` | Демоуроки A1 и B2 и проверка ответов. |
| `public/account/`, `public/account.js` | Формы регистрации и входа. |
| `public/study/` | Учебная панель, данные уроков, тренажёры, словарь, наставник и синхронизация прогресса. |
| `api/account.js` | Серверная функция для регистрации, входа, чтения и сохранения прогресса и запросов к модели. |
| `schema.sql` | Таблицы PostgreSQL, правила доступа к прогрессу и ограничение частоты обращений к модели. |
| `routes.json`, `build.js` | Список открытых адресов и формирование canonical URL, sitemap.xml и robots.txt для выбранного домена. |
| `vercel.json` | Команда сборки, выходная папка и настройки индексации служебных разделов. |

## Локальный запуск открытой части

Из корня репозитория выполните:

```sh
python3 -m http.server 8000 --directory public
```

В Windows также можно использовать `py -m http.server 8000 --directory public`. Откройте http://localhost:8000/. Прямые пути для проверки — `/catalog/`, `/reference/`, `/demo/a1/` и `/demo/b2/`. Статический сервер подходит для демоуроков. Кабинет обращается к серверной функции, для которой понадобится окружение Vercel.

## Бесплатный доступ и вход

- Откройте `/study/` или прямую ссылку `/study/#lesson/47`. При отсутствии сессии запускается гостевой режим. Для принудительного гостевого режима есть `/study/?guest=1`.
- Гостевые данные сохраняются в localStorage под ключом `te-free-v1`. На общем устройстве другие люди с тем же профилем браузера смогут их увидеть. Удалить их можно в настройках профиля. При входе эти данные не импортируются в аккаунт.
- Авторизованный режим хранит прогресс в Supabase с проверкой пользователя и версии записи. Если сервер не отвечает, выберите повторную попытку или отдельный гостевой режим. При смене аккаунта в другой вкладке перезагрузите панель.
- Новые пароли содержат 15–128 символов. Установите тот же минимум на стороне Supabase. Пароли существующих пользователей при входе не меняются.
- Сессия использует защищённые HttpOnly cookies с флагами Secure и SameSite=Lax. При истечении access token сервер обновляет сессию, если есть действительный refresh token. Cookie обновления хранится до семи дней после выдачи. Выход очищает cookies и запрашивает отзыв текущей сессии у Supabase. Выданный JWT может оставаться действительным до истечения срока.
- Для восстановления через Forgot password откройте последнюю ссылку в том же браузере в течение часа. При смене пароля приложение запрашивает выход со всех устройств. Для восстановления и OAuth разрешите точный URL `https://techenglishdev.vercel.app/account/` в Supabase Redirect URLs. При смене домена обновите также callback в `api/account.js`.
- До публичного запуска почтовой регистрации настройте собственный SMTP, подтверждение адреса и лимиты в Supabase. Проверьте доставку на внешний адрес, повторный вход и восстановление. Не публикуйте секреты в репозитории.
- Запустите `node --test tests/account.test.js` для проверки обработчика с имитацией ответов Supabase. Отдельно проверьте реальную почту и GitHub в тестовом аккаунте.

## Аккаунты и база данных

1. Создайте проект Supabase и включите вход по email в настройках Authentication.
2. Включите подтверждение адреса почты. В Site URL укажите публичный HTTPS-адрес платформы.
3. Откройте SQL Editor и выполните `schema.sql`. Таблица `study_progress` хранит прогресс по идентификатору пользователя. Политики доступа ограничивают чтение и изменение записями владельца.
4. Задайте переменные окружения в настройках проекта хостинга. Значения ключей не коммитят.

| Переменная | Где используется |
| --- | --- |
| `AUTH_EMAIL_READY` | После проверки SMTP и доставки писем установите `true` в Production и опубликуйте заново. До этого интерфейс предлагает GitHub для создания аккаунта и сохраняет вход по почте для действующих пользователей. |
| `SUPABASE_URL` | Адрес проекта Supabase для регистрации, входа и сохранения данных. |
| `SUPABASE_ANON_KEY` | Ключ Supabase типа anon JWT. Сервер передаёт токен вошедшего пользователя при работе с его данными. |
| `CLOUDFLARE_ACCOUNT_ID` | Идентификатор аккаунта Cloudflare Workers AI. |
| `CLOUDFLARE_API_TOKEN` | Серверный токен Workers AI с правами Read и Edit только для выбранного аккаунта. |
| `GROQ_API_KEY` | Необязательный серверный ключ Groq для резерва. |
| `SITE_URL` | Публичный HTTPS-адрес сайта, включая собственный домен при его наличии. На Vercel сборка также умеет использовать `VERCEL_PROJECT_PRODUCTION_URL`. |

Первые две переменные нужны кабинету. Для облачного режима создайте аккаунт Cloudflare на Workers Free. На странице Workers AI → Use REST API создайте токен Workers AI и скопируйте Account ID. Добавьте `CLOUDFLARE_ACCOUNT_ID` и `CLOUDFLARE_API_TOKEN` в Vercel Production (без префикса PUBLIC) и повторите публикацию. Не подключайте Workers Paid или AI Gateway с оплатой. Старый `MENTOR_API_KEY` не используется — удалите его из Vercel и отзовите ненужный ключ в OpenRouter. Для резерва добавьте GROQ_API_KEY в Production из отдельного проекта Groq на Free Plan. Секреты не должны попадать в клиентский код или Git. Версия записи прогресса помогает обнаружить одновременное сохранение из нескольких вкладок.

### Доставка писем через Brevo

TechEnglish использует Supabase Auth и отдельный SMTP-ключ для транзакционных писем. Настройте в Authentication → Emails → SMTP Settings сервер `smtp-relay.brevo.com`, порт `587`, подтверждённого отправителя и SMTP Login. Ключ вводится только в панели Supabase. Подтверждение email должно оставаться включённым.

Для проверки регистрации после настройки SMTP включите `AUTH_EMAIL_READY=true` в Vercel Production и опубликуйте проект. Проверьте создание нового аккаунта с тестовым внешним почтовым адресом, доставку письма, подтверждение, вход, сохранение прогресса и восстановление пароля. Если письма не доставляются, временно отключите публичную форму регистрации этой переменной и проверьте журнал Auth и транзакционных писем Brevo. Без собственного домена доставляемость следует контролировать отдельно. Учитывайте текущие лимиты бесплатного плана и срок действия SMTP-ключа.

Если в журнале Supabase Auth для `/signup` появляется `525 5.7.1 Unauthorized IP address`, Brevo блокирует SMTP-подключение исходящего сервера. В Brevo → Settings → Security → Authorized IPs проверьте заблокированный IP по времени запроса и разрешите только ожидаемые адреса Supabase. Не вводите в список IP компьютера ученика и не разрешайте произвольные IP. При смене исходящих адресов проверьте журнал повторно. Подтверждение email не отключайте. После успешной регистрации можно запросить повторное письмо с экрана входа. Ошибки доставки и неверных реквизитов показываются на выбранном языке интерфейса без внутренних диагностических данных.

Настройка SMTP: https://supabase.com/docs/guides/auth/auth-smtp

Диагностика Brevo: https://help.brevo.com/hc/en-us/articles/115000188150-Troubleshooting-Issues-with-Brevo-SMTP

Ключи SMTP: https://help.brevo.com/hc/en-us/articles/7959631848850-Create-and-manage-your-SMTP-keys

## Сборка и публикация

1. В Vercel импортируйте репозиторий и выберите его корень в качестве Root Directory.
2. Задайте переменные окружения. Сборка выполняет `npm run build`, статические файлы раздаются из `public/`, серверная функция находится в `api/`.
3. Выполните production deployment. После смены домена обновите Site URL в Supabase и пересоберите сайт для нового адреса.
4. Откройте сайт в приватном окне. Пройдите демоурок, затем зарегистрируйтесь, подтвердите почту, пройдите урок в кабинете и проверьте сохранение прогресса после повторного входа. Проверьте облачного наставника отдельным вопросом.
5. Откройте `/robots.txt` и `/sitemap.xml` на опубликованном домене. После подтверждения прав на сайт отправьте карту в Google Search Console и Яндекс Вебмастер.

Для проверки самой сборки на компьютере с Node.js выполните `npm ci`, задайте `SITE_URL` и запустите `npm run build`. Сборщик меняет HTML и robots.txt в рабочей копии, добавляя выбранный адрес. Используйте тестовую копию для экспериментов с доменом.

## Как вносить изменения из нескольких чатов

Общая версия проекта находится в ветке `main`. В начале задачи получите актуальные изменения и создайте ветку под конкретную доработку:

```sh
git switch main
git pull --ff-only origin main
git switch -c feature/new-lesson
```

Дайте каждой параллельной задаче своё имя ветки. После проверки изменений отправьте ветку в репозиторий и откройте pull request в `main`. Если другой чат уже обновил те же файлы, объедините изменения и проверьте результат перед слиянием. Уроки редактируют в `public/study/course.js`. При изменении публичной программы обновляют также соответствующие страницы каталога и справочника. Новый публичный адрес добавляют в `routes.json`, чтобы он попал в карту сайта.

## Аналитика посещений

В проекте используется [Vercel Web Analytics](https://vercel.com/romanovad396/techenglish_dev/analytics) на тарифе Hobby. В панели Vercel выберите проект techenglish_dev и откройте Analytics, чтобы посмотреть посещаемость и популярные страницы.

Зависимость `@vercel/analytics` устанавливается через `npm ci`. При сборке с `VERCEL_ENV=production` скрипт `build.js` объединяет браузерный модуль пакета с `analytics-init.js` и подключает его на страницах из `routes.json`. Сборка для локальной разработки и Preview не подключает счётчик.

Из адресов просмотров удаляются параметры запроса и фрагменты. Вход, учебная панель и API исключены. Ответы учеников, прогресс и переписка с наставником не передаются в виде событий. Для работы счётчика в Vercel должна быть включена Web Analytics.

## Мой виртуальный проект

В учебной панели шесть игровых этапов от Workspace до Global Launch. У каждого этапа есть счётчик завершённых уроков. Когда все уроки этапа пройдены, открывается игровой релиз. Кнопка «Продолжить миссию» ведёт к следующему уроку. Релизы показывают прогресс внутри курса и не подтверждают уровень CEFR.

## Иконка сайта

Знак объединяет облачко диалога и приглашение командной строки. Исходник находится в `public/favicon.svg`. Для старых браузеров предусмотрен `public/favicon.ico` с размерами 16, 32 и 48 пикселей, для домашнего экрана iOS — `public/apple-touch-icon.png`. Ссылки добавляет `build.js` при сборке.


## Byte и Developer Universe

Byte — оригинальный анимированный персонаж, визуально связанный с Tech Mentor. Его реплики в игровом интерфейсе сценарные, а чат наставника использует существующий локальный/облачный режим. SVG создаётся в коде; сторонних изображений и новых зависимостей нет. При системной настройке reduced motion анимации отключаются.

- Bug Hunt: 12 оригинальных исправлений комментариев к коду (по два на уровень), ежедневно чередуются; уровень можно выбрать. Первый правильный ответ на уникальный баг даёт 30 XP.
- Boss Battle: 6 вопросов на уровень, включая ввод пропущенной формы/термина и задания с кодом, документацией и коммуникацией. Порог 5/6; первый успешный проход уровня даёт 60 XP. Подсказка с ответом доступна в Bug Hunt, но не до ответа в Boss Battle.
- Commit Streak: 28-дневный календарь учебной активности, не связанный с реальными GitHub-коммитами.
- Skill Tree: число решённых игровых задач по шести направлениям, не оценка профессиональной квалификации.
- Release Day: завершённые уроки уровня + пройденный Boss Battle открывают запись в скачиваемом учебном портфолио. Базовая карта релизов уроков остаётся доступной.
- Достижения и три версии Byte рассчитываются по реальному учебному прогрессу. Ошибки не отнимают XP. Игровой прогресс хранится через существующий `studyStore` в данных аккаунта; новых таблиц и API нет.

Проверки: `node --test tests/byte.test.cjs`, затем `npm ci` и `npm run build` в тестовой копии. В браузере проверить страницу `/study/#universe`, смену темы, прохождение Bug Hunt и Boss Battle, повтор без повторной награды, сохранение после повторного входа, клавиатуру, reduced motion и мобильную ширину. Игровые релизы не являются сертификатами CEFR.

### Поддержка от Byte

Byte показывает короткие английские реплики в обзоре, Developer Universe, уроках, практических режимах и чате наставника. Приветствие зависит от существующей истории учебной активности: первый визит, возвращение после перерыва, занятие сегодня или завершение всех релизов. Реплики меняются по дате и номеру задания, без внешних запросов. При ошибке Byte предлагает разобрать правило, при непроверенном свободном ответе — сравнить с образцом, а после занятия — отмечает усилие или подтверждённый результат. Кнопка «5 questions» запускает существующую разминку. Пропуски не вызывают обвинений, потери XP или новых штрафов; дополнительные занятия остаются добровольными. Новые данные о пользователе не собираются.

## Вход через GitHub

Создайте GitHub OAuth App с домашней страницей https://techenglishdev.vercel.app/ и адресом обратного вызова `https://<project-ref>.supabase.co/auth/v1/callback`. В Supabase откройте Authentication → Sign In / Providers → GitHub. Укажите Client ID и Client Secret только в настройках провайдера. Оставьте подтверждение email включённым. Site URL должен быть `https://techenglishdev.vercel.app/account/`. При смене домена также измените redirect_to в api/account.js.

После включения провайдера форма показывает кнопку GitHub. Сервер использует PKCE и временную HttpOnly cookie на 10 минут. Код обменивается на сессию Supabase на сервере. Приложение не запрашивает права на репозитории. Для проверки войдите в отдельном окне, подтвердите доступ к профилю и проверьте повторный вход и прогресс.

## Облачный Tech Mentor

Откройте учебную панель → Tech Mentor AI → Облачный ИИ. После подтверждения в облако отправляются новые сообщения с контекстом урока и ответы на проверку. Отключить режим можно той же кнопкой. При перезагрузке он сбрасывается.

Основной провайдер — Cloudflare Workers AI, модель `@cf/google/gemma-4-26b-a4b-it`. Используется нативный REST API Cloudflare (`/ai/run/<model>`) без AI Gateway через Node.js HTTPS, без повторной отправки при сетевом сбое и без перехода по перенаправлениям. Ответы JSON проверяются на сервере; неверный формат не используется для начисления XP. В журналах Vercel ошибки `[mentor]` содержат только этап, название провайдера, HTTP-статус, числовой код ошибки Cloudflare или разрешённый код сетевой ошибки Node.js, без токена, текста вопроса или данных ученика; не передаются email, идентификатор ученика или данные авторизации. Согласие на отправку вопросов необходимо при каждом включении режима после перезагрузки. Ответы ограничены 700 токенами (проверка задания — 300), режим рассуждений отключён, история диалога сокращена для экономии квоты. Workers Free предоставляет 10 000 neurons в сутки с обновлением в 00:00 UTC; при исчерпании квоты запросы прекращаются. Количество ответов зависит от длины вопросов и ответов. Если настроен добровольный резерв Groq (`openai/gpt-oss-20b`), при сбое основного провайдера допустима одна попытка через него. Ключи разделены, лимит Supabase проверяется до обращения к провайдерам, не более одного запроса на каждого провайдера. OpenRouter больше не используется. Groq подключайте только на Free Plan без платного биллинга. Сведения о тарифе и обработке данных: https://developers.cloudflare.com/workers-ai/platform/pricing/ и https://developers.cloudflare.com/workers-ai/platform/data-usage/.

После изменения секретов в Vercel повторите публикацию. Для проверки задайте вопрос в облачном режиме. Под ответом отображается источник: провайдер или встроенный справочник. Если облако достигло лимита или временно недоступно, Byte автоматически переключается на встроенный справочник без повторных облачных запросов и сообщает об этом на выбранном языке интерфейса. Справочник работает бесплатно без ключа, но его ответы ограничены учебными материалами. После указанного периода ожидания (по Retry-After или стандартной паузе при отсутствии заголовка) можно вручную снова включить облачный режим с подтверждением согласия; ранее отправленные локальные сообщения не передаются в облако. Возобновление режима не гарантирует, что лимит провайдера уже восстановился. Платные модели автоматически не подключаются. Ошибки входа и прочие неустранимые ошибки требуют отдельного действия пользователя. Проверка: `node --test tests/account.test.js tests/mentor.test.cjs` (имитация HTTP 429, согласованный резерв, локальный ответ, пауза и безопасная проверка задания).

## ИИ браузера

Справочник доступен по умолчанию. При наличии встроенного LanguageModel API можно включить модель на устройстве. Перед загрузкой приложение запрашивает подтверждение, показывает прогресс и позволяет отменить загрузку. Перевод русских сообщений зависит от встроенного Translator API. Если перевода нет, задайте вопрос по-английски. Переключение на облако требует согласия. История до момента включения облачного режима автоматически в него не передаётся. Отключение ИИ браузера освобождает сессию и возвращает к справочнику.

## Поисковые системы

Главные страницы `/` и `/ru/` связаны через hreflang. Для Google Search Console добавьте ресурс с префиксом https://techenglishdev.vercel.app/ и выберите HTML-тег. В Яндекс Вебмастере и Bing Webmaster Tools добавьте тот же адрес и выберите метатег. В Vercel Production укажите только значение content из каждого тега в GOOGLE_SITE_VERIFICATION, YANDEX_VERIFICATION и BING_SITE_VERIFICATION соответственно. Пересоберите проект и подтвердите права в каждой панели. Отправьте https://techenglishdev.vercel.app/sitemap.xml и запросите обход обеих главных страниц. Не удаляйте значения после проверки. Токен Workers AI для этого не используется.

HTML-файлы подтверждения Google Search Console и Яндекс Вебмастера размещены в `public/`: `google1cd73c28aef01648.html` и `yandex_9a5bc596993ae086.html`. На постоянном домене они доступны по адресам https://techenglishdev.vercel.app/google1cd73c28aef01648.html и https://techenglishdev.vercel.app/yandex_9a5bc596993ae086.html. Выберите в каждой панели подтверждение через HTML-файл, не удаляйте файлы после подтверждения. Не используйте уникальный URL отдельной сборки Vercel в качестве основного ресурса.

## Аудит безопасности и бесплатные лимиты (21.12.2026)

- Сайт не требует аккаунта ChatGPT. В гостевом режиме данные сохраняются только в браузере; для личного кабинета Supabase Auth и RLS ограничивают доступ записью владельца. Сервер не принимает идентификатор другого аккаунта.
- API требует JSON и запрос с собственного HTTPS-origin, ограничивает общий объём тела запроса и принимает прогресс только как карту строковых значений. Защищённые страницы не кэшируются и не индексируются. Content Security Policy учебной панели и кабинета запрещает сторонние и произвольные встроенные исполняемые скрипты; исключение только для фиксированного SHA-256 скрипта изолированного предпросмотра карточек; публичные страницы остаются доступны поисковикам.
- При выходе из аккаунта сервер удаляет cookies и пытается отозвать сессию, в том числе при истёкшем access token. Экспорт словаря в CSV защищает ячейки от интерпретации как формул.
- **Для уже действующей БД** выполните один раз содержимое файла [supabase/migrations/20261221_security_hardening.sql](supabase/migrations/20261221_security_hardening.sql) в Supabase → SQL Editor → New query → Run. Не запускайте полный bootstrap вместо миграции. Миграция не удаляет прогресс, аккаунты или историю: ограничение размера действует для новых/изменённых строк. Для новой базы полный schema.sql включает эту миграцию. Существующие повреждённые или чрезмерно большие строки требуют отдельной диагностики.
- После миграции лимит Tech Mentor: 6 попыток/минуту, 30/сутки на аккаунт и 100/сутки на весь проект. Сутки считаются по UTC. Это консервативные стартовые ограничения, а не гарантия 100 бесплатных ответов: один запрос может расходовать разное число neurons, а резервный провайдер может получить одну дополнительную попытку. Ограничение Cloudflare Workers Free остаётся независимо от этого счётчика. Справочник, гостевые уроки и сохранение прогресса не расходуют облачную квоту. При нагрузке лимиты можно пересмотреть на основании телеметрии. Не подключайте платные тарифы автоматически.
- Отдельно в Supabase Dashboard проверьте обязательное подтверждение email, минимальную длину нового пароля, разрешённые redirect URL, Auth Rate Limits, доставку SMTP и отсутствие лишних политик/грантов. В Cloudflare оставьте Workers Free и минимальные права токена; в Vercel оставьте секреты только в серверных Environment Variables. Реальные настройки облачных аккаунтов и доставку писем нельзя считать проверенными только на основании тестов исходного кода.

## Информация для посетителей

Страницы /about/, /privacy/ и /terms/ используют общий переключатель EN / RU. Английский текст находится в HTML, перевод в data-ru. Сборка добавляет ссылки в подвал публичных страниц и формы входа. При смене провайдеров пересмотрите описание обработки данных. Для запросов о данных стоит указать отдельный приватный канал связи и утверждённые сроки хранения.

## Установка и отзывы

Страница /install/ предлагает системную установку там, где браузер её поддерживает. Service worker сохраняет только /offline.html для открытых страниц. При изменении разминки увеличьте версию кеша в public/sw.js. Для проверки откройте сайт онлайн, затем без сети заново откройте главную.

На /feedback/ публичный режим открывает черновик GitHub Issues с текстом в URL. Для личных обращений выполните supabase/migrations/20261221_feedback.sql в SQL Editor нужного проекта Supabase (для новой базы включено в schema.sql). Отзывы доступны администратору в Table Editor → site_feedback. Почтовых уведомлений нет. Проверяйте входящие вручную. Функция принимает одно сообщение в минуту на аккаунт. При удалении аккаунта связанные записи удаляются. Не обрабатывайте текст как HTML.


## Личная библиотека ученика

Откройте /study/#materials. Вставьте английский текст или выберите UTF-8 TXT/MD до 200 КБ. Выберите один из 12 модулей. Алгоритм в sources.js отсеивает короткие строки и разметку, ранжирует слова по частоте, подбирает варианты из других предложений и предлагает до 20 заданий на восстановление исходного текста. Проверьте их перед сохранением. Это локальный алгоритм, без обращения к модели. Смысловые альтернативы возможны.

Активные наборы дают один дополнительный вопрос в урок соответствующего модуля и до двух в ежедневную разминку. Самостоятельный тест доступен даже для приостановленного набора. Диагностика уровня, базовые XP и список ошибок курса не зависят от правильности дополнительных ответов. Наборы и отрывки хранятся в localStorage отдельно для гостя и каждого пользователя. Это не защищённое хранилище на общем компьютере. Удалите наборы вручную до выхода. Очистка гостевого прогресса также стирает гостевые наборы.

Тесты логики — node --test tests/sources.test.cjs


## Вариативность уроков и быстрый перевод

Для каждого из 48 уроков добавлены два отдельных грамматических примера и контекст для IT-термина. Адаптивная диагностика выбирает 20 из 192 вариантов, учитывая уровень. В пределах вкладки при повторной попытке приоритет получают примеры, которых не было в последней завершённой диагностике. Разминка меняет тип вопроса для повторно выбранной темы. В уроках по-прежнему 10 основных заданий и опциональное личное. Часть заданий использует ситуации практикума.

В уроках, демо и поддерживаемых текстах практикума нажмите слово или выделите до четырёх слов. Сначала открывается английская подсказка либо предложение угадать смысл. Русский перевод открывается отдельно, до двух разных переводов на фрагмент за один показ. В диагностике и на вариантах ответа подсказок нет. Словарь public/gloss.js дополняют термины курса и практикума. Для остальных выражений используется Translator браузера при наличии языковой пары. Облачные ключи и квота Tech Mentor не используются. Тесты — node --test tests/variety.test.cjs.

## Словарь Byte и практика по источникам

При открытии перевода сохраняются только выражение, перевод, этап и дата повторения в localStorage. Демо и публичный практикум используют гостевой набор. В кабинете ключ разделён по ID пользователя. На общем устройстве удаляйте карточки через «Мои слова». Это локальная функция без синхронизации. Повторный перевод не сбрасывает расписание. Первый показ завтра, затем интервалы 3, 7, 14, 30 дней после успешного ответа. Ошибка возвращает к одному дню. До трёх карточек добавляются в разминку без изменения XP за основные вопросы.

В «Материалах» размещены шесть внешних ссылок с авторскими упражнениями. Уровни рекомендованы проектом. Таймер Real Engineering работает без микрофона. Переход к источникам добровольный.

## Произношение — /study/#sound

Поиск по полным словам и фразам в 48 записях практикума, 48 диктантах и 24 диалогах. Дополнительно 25 авторских примеров используют английский голос устройства. Доступны повтор ×3, скорость 0,65–1,15, текст с выделением, диктант, самопроверка речи и вопросы по смыслу. Результат действует до выхода из раздела. Микрофон не используется. Поиск локальный, запрос попадает в YouGlish только при переходе по ссылке. TechTerms доступен как внешний справочник. Видео и определения сторонних ресурсов не копируются. Проверка: node --test tests/sound.test.cjs.

### Source practice

Each lesson includes one original question inspired by Google Technical Writing, IEEE English for Technical Professionals, freeCodeCamp, MDN, Awesome English for Developers, Real Engineering, TechTerms or the YouGlish listening format. The bank in public/study/course.js has 41 multiple-choice items and seven dictations using device speech synthesis. No external clips or paid course content are bundled. Open /study/#materials for a four-question review of each module. Reviews reuse the lesson questions and do not award extra XP.

### Byte and team practice

The overview ranks up to three topics by outstanding errors. Warm-ups prioritize up to three weak lessons at the active level and mix in up to three due course or translation cards, oldest first. Correct warm-up answers reduce the topic count. A perfect short review clears it. The card schedule uses 1, 3, 7, 14 and 30 days. Hard moves back one step and Forgot resets the sequence. Both schedule tomorrow.

Open /study/#team to rehearse six three-turn workplace conversations (A1–C2). Keyword hints and model replies support self-assessment without an AI key. Completion IDs are stored locally per owner. The chat component does not persist reply text or send it to a scoring service.

### Workspace navigation

Overview prioritizes the next lesson, then Byte's review plan. Practice and the expandable Skill trainers menu provide access to listening, pronunciation, team chat, cases and Developer Universe. New learners can skip the three-step introduction and reopen Quick guide from the sidebar. Dismissal is local to the current guest or account. Settings opens on request and keeps guest reset below Save.

## Управление аккаунтом

Для действующей базы с таблицей site_feedback примените в Supabase SQL Editor файл supabase/migrations/20261221_account_management.sql. Для новой базы миграция включена в schema.sql. Сервисный ключ не нужен. До применения миграции операции управления недоступны.

Проверьте UUID владельца в Authentication → Users. Выдайте роль только подтверждённому владельцу из SQL Editor, заменив YOUR_UUID. Отзыв роли выполняется удалением соответствующей строки из public.te_administrators.

```sql
insert into public.te_administrators(user_id)
select id from auth.users where id='YOUR_UUID'::uuid and email_confirmed_at is not null
on conflict do nothing returning user_id;
```

Настройки → Управление аккаунтом → Панель администратора. Панель показывает количество аккаунтов, регистрации за неделю, число записей прогресса и отзывы. Фильтр применяется к последним 50 сообщениям. Тексты могут содержать персональные данные. Роль каждый раз проверяется в базе.

Удаление доступно обычному пользователю первые пять минут после входа. Введите DELETE в отдельном диалоге. Функция проверяет действующую сессию, получает владельца из auth.uid() и удаляет его запись. Связанные записи удаляются по внешним ключам. Браузер очищает локальные наборы, карточки, отметки чата и гида текущего аккаунта. Остальные устройства требуют отдельной очистки. Гостевые данные сохраняются.

Проверка на тестовом проекте после миграции — войти двумя тестовыми аккаунтами, выдать роль одному, проверить недоступность отчёта второму и невозможность удаления администратором. После повторного входа удалить только одноразовый тестовый аккаунт. Сверить связанные строки и сохранность второго профиля. При ошибке проверить журнал PostgreSQL и связи auth.users. Не отключать внешние ключи.

## Registration and visual updates

Both landing pages link directly to /account/?mode=login and /account/?mode=register. After signup, check the confirmation screen. A 60-second per-address pause in the same tab limits duplicate sends. A provider HTTP 429 with a delay overrides the default countdown. Delivery still depends on SMTP. Check Supabase Auth logs and the sender's transactional log for delivery or rejection before retrying. No credentials or email contents should be logged. Test with node --test tests/account.test.js tests/signup.test.cjs.

The offline page embeds its own SVG and two exercises in the v2 offline cache. Card borders and focus states use theme-specific colors.

### Account return during network failures
The account page removes email token fragments before external assets load. The inline script and CSP hashes in vercel.json and sw.js must stay in sync. In a browser already controlled by the service worker, failed account navigation or a 12-second timeout shows a local no-store sign-in link. No account responses are cached. Another device or a new browser without the worker still needs network access. OAuth and reset code exchanges are excluded. Run node --test tests/return.test.cjs tests/signup.test.cjs.


## Резервная публикация на Netlify

Vercel остаётся основным адресом для поисковой индексации. Netlify служит самостоятельной копией приложения на случай сетевых проблем с первым адресом. Сборка использует тот же репозиторий и ту же базу Supabase, а серверный обработчик вызывается через Netlify Functions по /api/account. Нет проксирования запросов к Vercel.

1. Создайте проект Netlify из этого GitHub-репозитория, используйте ветку main. Параметры сборки заданы в netlify.toml.
2. В настройках переменных проекта задайте NETLIFY_SITE_ORIGIN равным точному публичному HTTPS-адресу Netlify без завершающего слеша. Без этого API закрыт, а запросы с других адресов отвергаются. Не задавайте его для preview deployments.
3. Задайте SUPABASE_URL и SUPABASE_ANON_KEY от существующего проекта, используя только публичный anon key или совместимый публичный ключ. Не используйте service_role. Для регистрации по email добавьте AUTH_EMAIL_READY=true после проверки SMTP. Для Tech Mentor задайте CLOUDFLARE_ACCOUNT_ID и CLOUDFLARE_API_TOKEN и, если доступен, GROQ_API_KEY. Введите секреты непосредственно в панели хостинга и не добавляйте их в Git. Используйте только бесплатный тариф и отключите автоматическое платное пополнение.
4. В Supabase Authentication → URL Configuration → Redirect URLs добавьте точный адрес нового сайта с /account/ в конце. Сохраните основной адрес Vercel и его разрешённые URL. Это необходимо для подтверждения, восстановления пароля и GitHub OAuth. Не используйте маску для всех доменов Netlify.
5. Повторно опубликуйте сайт. Проверьте главную, API, вход существующим тестовым аккаунтом, письмо подтверждения регистрации, восстановление пароля и Tech Mentor. Проверьте обе сети на одном устройстве. Вход на каждом адресе независимый. Синхронизированный прогресс хранит общая Supabase, а локальный гостевой прогресс, словарь и настройки браузера остаются привязанными к адресу, на котором были созданы.

Локальный тест адаптера: `node --test tests/netlify.test.js`. Тесты проверяют ограничение источника запроса, размер и формат тела, несколько защищённых cookies, адрес OAuth и согласованность CSP. Реальный запуск на Netlify требует подключения хостинга и серверных переменных.


### Навигация и оформление курса

При сборке `build.js` добавляет в шапку публичных страниц и демоуроков кнопки входа и регистрации. Для гостей учебной панели их создаёт `public/study/session.js`. Общие стили списков с номерами строк и кнопок находятся в `public/editor.css`. После изменения шапки проверьте обе локализации на узком экране и переходы в режимы `?mode=login` и `?mode=register`.
