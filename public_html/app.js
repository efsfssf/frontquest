'use strict'
// Single learner. The portable build has no backend and never calls MCP.
for (const [day,lesson] of Object.entries(focusLessons)) course[day-1] = lesson
const demo = location.protocol === 'file:' || window.isDemo,
  $ = (q) => document.querySelector(q),
  $$ = (q) => [...document.querySelectorAll(q)],
  page = $('#app'),
  pop = $('#pop'),
  topbar = $('#top')
const esc = (x) =>
  String(x ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const I = (n, size = 20) =>
  '<svg width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  (icons[n] || icons.CircleHelp) +
  '</svg>'
const btn = (cmd, label, cls = 'soft', extra = '') =>
    '<button type="button" class="' +
    cls +
    '" data-act="' +
    cmd +
    '" ' +
    extra +
    '>' +
    label +
    '</button>',
  img = (name, cls = '') =>
    '<img alt="" class="' + cls + '" src="' + name + '.svg">',
  link = (url, title) =>
    '<a class="text" href="' +
    esc(url) +
    '" target="_blank" rel="noopener noreferrer">' +
    esc(title) +
    I('ArrowUpRight', 16) +
    '</a>'
const nav = [
  ['home', 'Сегодня', 'House'],
  ['plan', 'План', 'Map'],
  ['drill', 'Практика', 'Dumbbell'],
  ['mock', 'Интервью', 'Mic'],
  ['lib', 'Библиотека', 'BookOpen'],
]
const modules = [
  'JavaScript и веб',
  'TypeScript и React',
  'React и работа с данными',
  'Redux, тесты и командная работа',
  'Финишная прямая',
]
const ranges = [
    [1, 7],
    [8, 14],
    [15, 21],
    [22, 28],
    [29, 30],
  ],
  steps = ['Теория', 'Мини-тест', 'Практика', 'Вопрос на интервью'],
  times = [20, 10, 45, 15],
  awards = [15, 20, 45, 20],
  signs = ['BookOpenText', 'ListChecks', 'CodeXml', 'Mic']
const videos = [
  [
    'Event Loop в браузере · Jake Archibald',
    'https://www.youtube.com/watch?v=cCOL7MC4Pl0',
    'EN · День 4',
  ],
  [
    'Generics · Matt Pocock',
    'https://www.youtube.com/watch?v=dLPgQRbVquo',
    'EN · День 9',
  ],
  [
    'Пример собеседования фронтенд-разработчика',
    'https://www.youtube.com/watch?v=9SgjJJuzJkI',
    'RU · День 7',
  ],
  [
    'VK Apps & Games Dev Night 2025',
    'https://www.youtube.com/watch?v=gP-MAlTGEx4',
    'RU · День 22',
  ],
]
const links = [
  [
    'Шаблон проекта VK Mini Apps',
    'https://github.com/VKCOM/create-vk-mini-app',
  ],
  ['Компоненты VKUI', 'https://vkui.io/'],
  ['VK Bridge', 'https://github.com/VKCOM/vk-bridge'],
  ['TypeScript Playground', 'https://www.typescriptlang.org/play'],
  [
    'Задачи для интервью · CodeRun',
    'https://coderun.yandex.ru/selections/frontend-interview-2026',
  ],
  [
    'Тренировка React · состояние как снимок',
    'https://react.dev/learn/state-as-a-snapshot',
  ],
]
let info = {},
  s = {},
  today,
  toastTimer,
  saveChain = Promise.resolve(),
  blocked = false,
  dirty = 0,
  activeQuiz = null,
  clockId,
  saveTimer,
  currentView = '',
  sessionProgress = {},
  memoryOnly = false
const dateNow = () =>
    new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Volgograd' }).format(
      new Date(),
    ),
  dateAdd = (d, i) =>
    new Date(Date.parse(d) + i * 86400000).toISOString().slice(0, 10),
  formatDate = (d, opt = { day: 'numeric', month: 'long' }) =>
    new Date(d + 'T12:00:00Z').toLocaleDateString('ru-RU', {
      timeZone: 'UTC',
      ...opt,
    })
const offsets = (day=31) => Object.entries(s.studyDays||{}).filter(([date,n])=>date<=today&&n<=day).length
const numberDays = () =>
  s.start
    ? Math.max(
        1,
        1 + Math.round((Date.parse(today) - Date.parse(s.start)) / 86400000)-offsets(),
      )
    : 1
const numSteps = (d) => Object.keys(s.steps[d] || {}).length,
  done = (d) => numSteps(d) === 4,
  count = () =>
    Object.values(s.steps).filter((t) => Object.keys(t).length === 4).length,
  next = () => course.findIndex((_,i)=>!done(i+1))+1 || 30,
  available = (d) => d <= numberDays() && (d <= next() || d >= 8),
  missed = () => course.filter((_,i)=>i+1<numberDays() && !done(i+1)).length,
  streak = () => (missed() ? 0 : count()),
  xp = () =>
    Object.values(s.steps).reduce(
      (a, b) => a + Object.keys(b).reduce((v, i) => v + awards[i], 0),
      0,
    ) +
    Object.keys(s.extra).length * 25 + Object.keys(s.bonuses || {}).length * 10
const studied = k => !!s.steps[Number(k.split('.')[0])]?.[0]
const reviews = () =>
    Object.entries(s.stats)
      .filter(([k, v]) => studied(k) && v.due && v.due <= today)
      .map(([k]) => k),
  extras = () => info.tasks.filter((t) => !s.extra[t.id])
function toast(msg) {
  let t = $('#toast')
  if (pop.open) {
    let alert =
      pop.querySelector('.error') ||
      pop.appendChild(document.createElement('p'))
    alert.className = 'error'
    alert.textContent = msg
    return
  }
  t.textContent = msg
  t.className = 'show'
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (t.className = ''), 5000)
}
function modal(html) {
  pop.innerHTML = btn('close', I('X'), 'close', 'aria-label="Закрыть"') + html
  if (!pop.open) pop.showModal()
}
function state(data) {
  info = data
  today = data.today
  s = {
    steps: {},
    checks: {},
    dates: {},
    drafts: {},
    stats: {},
    extra: {},
    runs: {},
    mocks: [],
    ...data.s,
  }
  for (const k of [
    'steps',
    'checks',
    'dates',
    'drafts',
    'stats',
    'extra',
    'runs',
  ])
    s[k] = { ...s[k] }
  for (const k of ['steps', 'checks'])
    for (const [n, v] of Object.entries(s[k])) s[k][n] = { ...v }
}
async function api(data) {
  if (demo) {
    if (data) sessionProgress = data.s
    try {
      if (data) localStorage.setItem('frontquest1', JSON.stringify(data.s))
      sessionProgress = JSON.parse(localStorage.getItem('frontquest1') || '{}')
    } catch {
      memoryOnly = true
    }
    return { today: dateNow(), tasks: [], notes: [], s: sessionProgress }
  }
  let r = await fetch('api.php', {
    cache: 'no-store',
    ...(data
      ? {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': info.csrf,
          },
          body: JSON.stringify(data),
        }
      : {}),
  })
  let v = await r.json()
  if (!r.ok) throw Error(v.error || 'Не удалось синхронизировать')
  return v
}
// Queue complete snapshots in revision order. Keep mentor writes separate on the server.
function save() {
  clearTimeout(saveTimer)
  saveTimer = 0
  dirty++
  const snapshot = JSON.parse(JSON.stringify(s))
  const run = async () => {
    if (blocked)
      throw Error('Сохранение остановлено. Скопируй ответ и обнови страницу.')
    try {
      let v = await api({ op: 'save', s: snapshot, rev: info.rev })
      info = v
      today = v.today
      if (v.s.start) s.start = v.s.start
      if ($('#saving')) $('#saving').textContent = 'Сохранено'
    } catch (e) {
      blocked = true
      toast(e.message)
      if ($('#saving')) $('#saving').textContent = 'Ошибка записи'
      throw e
    } finally {
      dirty--
    }
  }
  const p = saveChain.then(run)
  saveChain = p.catch(() => {})
  return p
}
function flush() {
  if (saveTimer) {
    clearTimeout(saveTimer)
    saveTimer = 0
    return save()
  }
  return saveChain
}
window.addEventListener('beforeunload', (e) => {
  if (dirty || saveTimer || blocked) {
    e.preventDefault()
    e.returnValue = true
  }
})
setInterval(() => {
  if (
    !document.hidden &&
    !dirty &&
    !blocked &&
    !saveTimer &&
    !info.auth &&
    today &&
    dateNow() !== today
  )
    refresh().catch(() => {})
}, 30000)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flush().catch(() => {})
  else if (!dirty && !blocked && !saveTimer && !info.auth) refresh()
})
async function refresh(redraw = false) {
  await flush()
  let v = await api()
  if (v.auth) {
    info = v
    auth()
    return
  }
  if (!dirty && !saveTimer && !blocked) {
    let change =
      today !== v.today ||
      info.rev !== v.rev ||
      info.notes.length !== v.notes.length ||
      info.tasks.length !== v.tasks.length
    state(v)
    if (
      redraw ||
      (change && ['home', 'plan', 'drill', 'profile'].includes(currentView))
    )
      render()
  }
}
function auth() {
  let first = info.auth === 'setup'
  topbar.innerHTML = ''
  page.innerHTML =
    '<form id="login" class="auth card"><div class="brand">' +
    img('logo') +
    'FrontQuest</div><h1>' +
    (first ? 'Первый запуск' : 'С возвращением!') +
    '</h1><p>' +
    (first
      ? 'В файловом менеджере Beget открой frontquest-private рядом с public_html. Скопируй код из START.txt и придумай пароль.'
      : 'Введи пароль, чтобы продолжить подготовку.') +
    '</p>' +
    (first
      ? '<label>Код установки<input name="pin" required autocomplete="off"></label>'
      : '') +
    '<label>' +
    (first ? 'Новый пароль · минимум 12 символов' : 'Пароль') +
    '<input type="password" name="password" minlength="12" maxlength="72" required autocomplete="' +
    (first ? 'new-password' : 'current-password') +
    '"></label><button class="primary">' +
    (first ? 'Создать профиль' : 'Войти') +
    I('ArrowRight') +
    '</button></form>'
  $('#login').onsubmit = async (e) => {
    e.preventDefault()
    try {
      state(
        await api({
          op: 'login',
          ...Object.fromEntries(new FormData(e.target)),
        }),
      )
      render()
    } catch (e) {
      toast(e.message)
    }
  }
}
const pretty = (d) => 'День ' + d,
  pill = (t, c = '') => '<span class="pill ' + c + '">' + t + '</span>',
  box = (n, c = 0) => '<span class="box c' + c + '">' + I(n, 23) + '</span>',
  arr = I('ChevronRight', 18)
const title = (t, sub = '') =>
  '<div class="intro"><div><h1>' +
  esc(t) +
  '</h1>' +
  (sub ? '<p>' + esc(sub) + '</p>' : '') +
  '</div></div>'
function bar(view) {
  let cur = ['day', 'lesson'].includes(view)
    ? 'home'
    : view === 'quiz' || view === 'task'
      ? 'drill'
      : view
  topbar.innerHTML =
    '<div class="wrap head">' +
    btn('go home', img('logo') + 'FrontQuest', 'brand') +
    '<nav>' +
    nav
      .map(([k, t, i]) =>
        btn('go ' + k, I(i, 18) + t, cur === k ? 'active' : ''),
      )
      .join('') +
    '</nav><div class="tools">' +
    btn('go profile', I('Zap', 19) + xp() + ' XP', 'xp') +
    btn(
      'go profile',
      img('fox') + I('ChevronDown', 15),
      'avatar',
      'aria-label="Профиль и MCP"',
    ) +
    '</div></div>'
}
function taskRows(d) {
  const l = course[d - 1],
    labels = [l.title, 'Проверка знаний · 2 вопроса', l.task, l.oral]
  return (
    '<div class="rows">' +
    steps
      .map((name, i) =>
        btn(
          'step ' + d + ' ' + i,
          box(s.steps[d]?.[i] ? 'Check' : signs[i], s.steps[d]?.[i] ? 3 : i) +
            '<span class="grow"><strong>' +
            name +
            '</strong><small>' +
            esc(labels[i]) +
            '</small></span><span class="length">' +
            (s.steps[d]?.[i] ? 'Готово' : times[i] + ' мин') +
            '</span>' +
            arr,
          'row',
        ),
      )
      .join('') +
    '</div>'
  )
}
function series() {
  let weekday = (new Date(today).getUTCDay() + 6) % 7
  return (
    '<article class="card series"><div class="flex"><h2>Серия занятий</h2>' +
    btn('series', I('Info', 18), 'quiet', 'aria-label="Как работает серия"') +
    '</div><div class="fire">' +
    img('fire') +
    '<strong>' +
    streak() +
    '</strong> ' +
    dayWord(streak()) +
    ' подряд</div><div class="week">' +
    ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
      .map((name, i) => {
        let date = dateAdd(today, i - weekday),
          ok = s.start && date >= s.start && (s.studyDays?.[date] || course.some((_,j)=>done(j+1) && dateAdd(s.start,j+offsets(j+1))===date))
        return (
          '<div class="' +
          (i === weekday ? 'now ' : '') +
          (ok ? 'ok' : '') +
          '">' +
          name +
          '<b>' +
          (ok ? I('Check', 16) : new Date(date).getUTCDate()) +
          '</b></div>'
        )
      })
      .join('') +
    '</div><p class="sub">' +
    (missed()
      ? 'Осталось наверстать дней — ' + missed()
      : count() === 30
        ? 'Ты завершил все 30 дней!'
        : !s.start || count() === 0
          ? 'Пройди первый день, чтобы начать серию.'
          : count() >= numberDays()
            ? 'Сегодняшний день закрыт!'
            : 'Заверши день, чтобы продлить серию.') +
    '</p></article>'
  )
}
function dayWord(n) {
  return n % 10 === 1 && n !== 11
    ? 'день'
    : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n)
      ? 'дня'
      : 'дней'
}
function progress() {
  let n = count(),
    pct = Math.floor((100 * n) / 30)
  return (
    '<article class="card progress"><div class="flex"><h2>Прогресс курса</h2>' +
    I('ChartNoAxesColumn', 21) +
    '</div><div class="flex percent"><span><strong>' +
    n +
    '</strong> из 30 дней</span><b>' +
    pct +
    '%</b></div><div class="meter"><i style="width:' +
    pct +
    '%"></i></div>' +
    btn('go plan', 'Весь план обучения' + I('ArrowRight', 17), 'text') +
    '</article>'
  )
}
function boost() {
  const n=extras().length
  if(!n)return ''
  return '<article class="card practice">'+box('Dumbbell',1)+'<div><h3>Задания наставника</h3>'+btn('go drill','Открыть · '+n,'text')+'</div></article>'
}
function home() {
  let n = count(),
    d = FQSolo.day()>=10 && !done(FQSolo.day()) ? FQSolo.day() : next(),
    l = course[d - 1],
    m = missed(),
    waiting = n >= numberDays() || n === 30,
    ct = waiting ? 'go drill' : 'resume ' + d,
    day = waiting ? Math.max(1, n) : d
  const date = formatDate(today, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }),
    label = m && d===next()
      ? 'Наверстать день'
      : waiting
        ? 'К практике'
        : numSteps(d)
          ? 'Продолжить'
          : 'Начать занятие'
  return (
    '<div class="intro flex"><h1>Привет, ' +
    esc(s.name || 'Dandomi') +
    '!</h1><span class="date">' +
    I('CalendarDays', 18) +
    date[0].toUpperCase() +
    date.slice(1) +
    '</span></div><div class="grid"><section><article class="hero"><div>' +
    pill((m && d===next() ? 'Пропуск · ' : '') + 'День ' + day + ' из 30') +
    '<b class="tag">' +
    esc(course[day - 1].tag) +
    '</b></div><h2>' +
    (n === 30 ? 'Курс завершён!' : waiting ? 'На сегодня всё!' : esc(l.title)) +
    '</h2><div class="meta">' +
    I('Clock3', 17) +
    (waiting ? 'День завершён' : '90 минут') +
    '<i></i>' +
    I('Zap', 18) +
    '100 XP</div>' +
    btn(ct, label + I('ArrowRight', 19), 'primary') +
    '</article><div class="flex heading"><h2>' +
    (waiting
      ? n === 30
        ? 'Финальное занятие'
        : 'Пройдено сегодня'
      : m
        ? 'Восстановление серии'
        : 'Задания на сегодня') +
    '</h2>' +
    pill(numSteps(day) + ' из 4', 'gray') +
    '</div>' +
    (!done(day) ? '<div class="notice">'+btn('go lesson/'+day+'/0','Разобрать тему по шагам →','text')+'</div>' : '') +
    taskRows(day) +
    (m && next()!==day ? '<div class="notice">'+btn('resume '+next(),'Восстановить серию · день '+next(),'text')+'</div>' : '') +
    (day===11 ? btn('go lesson/10/0','Сначала основы TypeScript →','soft') : '') +
    (day>=8 ? btn('go solo','Самостоятельная практика JS →','text') : '') +
    FQMentor.cards() +
    '</section><aside>' +
    series() +
    progress() +
    boost() +
    '</aside></div>'
  )
}
function plan() {
  return (
    title('План обучения', '30 дней · проект «Очередь поддержки»') +
    FQMentor.cards() +
    '<div class="grid"><section>' +
    ranges
      .map(
        ([a, b], j) =>
          '<details class="card group" ' +
          (next() >= a && next() <= b ? 'open' : '') +
          '><summary><strong>' +
          modules[j] +
          '</strong><small>Дни ' +
          a +
          '–' +
          b +
          '</small>' +
          I('ChevronDown') +
          '</summary>' +
          course
            .slice(a - 1, b)
            .map((l, k) => {
              let d = a + k
              return btn(
                'go day/' + d,
                '<b class="num ' +
                  (done(d) ? 'yes' : d === next() ? 'here' : '') +
                  '">' +
                  (done(d) ? I('Check', 17) : d) +
                  '</b><span class="grow"><strong>' +
                  esc(l.title) +
                  '</strong><small>' +
                  esc(l.tag) +
                  (s.start ? ' · ' + formatDate(dateAdd(s.start, d - 1+offsets(d))) : '') +
                  '</small></span>' +
                  (done(d)
                    ? ''
                    : available(d)
                      ? pill('В работе')
                      : I('BookOpen', 16)) +
                  arr,
                'row',
              )
            })
            .join('') +
          '</details>',
      )
      .join('') +
    '</section><aside>' +
    progress() +
    series() +
    '<article class="card"><h3>Как заниматься</h3><p>Открывай будущие темы для чтения. Зачёт идёт по порядку, один новый день в сутки. Пропуски можно закрыть подряд.</p>' +
    btn('go lib', 'Материалы для проекта ' + arr, 'text') +
    '</article></aside></div>'
  )
}
const back = (path = 'home', text = 'На главную') =>
  btn('go ' + path, I('ArrowLeft', 17) + text, 'text back')
function dayPage(d) {
  let l = course[d - 1]
  return (
    '<section class="narrow">' +
    back('plan', 'Весь план') +
    title(l.title, 'День ' + d + ' · ' + l.tag + ' · 90 минут') +
    (!available(d)
      ? '<p class="notice">Предпросмотр. Зачёт откроется по дате урока. Для первых семи дней также требуется пройти предыдущие занятия.</p>'
      : '') +
    taskRows(d) +
    ([16,18,19,20,24,28,30].includes(d) ? '<div class="notice">'+btn('go project/'+([16,18,19,20,24,28,30].indexOf(d)+1),'Перейти к этапу проекта →','text')+'</div>' : '') +
    notes(d) +
    '</section>'
  )
}
function notes(d) {
  return info.notes
    .filter((n) => !d || n.day === d)
    .reverse()
    .map(
      (n) =>
        '<article class="card"><h3>Разбор наставника · День ' +
        n.day +
        '</h3><p class="pre">' +
        esc(n.feedback) +
        '</p></article>',
    )
    .join('')
}

function lesson(d, i) {
  let l = course[d - 1],
    ok = !!s.steps[d]?.[i],
    can = available(d),
    k = (i === 2 ? 'work' : 'oral') + d
  let start =
    '<section class="narrow lesson-page step-' + i + '">' +
    back('day/' + d, 'День ' + d + ' · ' + l.tag) +
    '<article class="card lesson"><div class="flex">' +
    '<div class="step-meter">' + pill('Шаг ' + (i + 1) + ' из 4') +
    [0,1,2,3].map(n => '<i class="' + (n === i ? 'now' : s.steps[d]?.[n] ? 'done' : '') + '"></i>').join('') + '</div>' +
    '<small>' +
    times[i] +
    ' минут · +' +
    awards[i] +
    ' XP</small></div>'
  const body =
    l.walk && i===0
      ? pill(d<=16?'Основы':d<=23?'С практикой':'Применение')+'<h1>'+esc(l.title)+'</h1><p>'+esc(l.p1)+'</p><pre>'+esc(l.code)+'</pre><p>'+esc(l.hint)+'</p><p>'+esc(l.p2)+'</p>'+link(l.url,'Дополнительно · '+l.tag)
      : i === 0
      ? '<h1>' +
        esc(l.title) +
        '</h1>' +
        FQMentor.intro(d) + '<h3>Краткий конспект</h3>' +
        '<p>' +
        esc(l.p1) +
        '</p><pre>' +
        esc(l.code) +
        '</pre><p>' +
        esc(l.p2) +
        '</p><div class="resource">' +
        link(l.url, 'Дополнительный материал') +
        videos
          .filter((v) => v[2].endsWith(' ' + d))
          .map((v) => link(v[1], v[0]))
          .join('') +
        '</div>'
      : i === 1
        ? '<h1>Проверка знаний</h1><p>Два вопроса по теме «' +
          esc(l.title) +
          '». Разбор появится после ответа. Ошибки попадут в практику.</p>' +
          '<div class="notice">'+btn('go lesson/'+d+'/0','Повторить тему с нуля →','text')+'</div>' +
          btn('beginquiz ' + d, 'Начать тест ' + arr, 'primary')
        : i === 2
          ? '<h1>' +
            esc(l.task) +
            '</h1><p>' +
            esc(l.goal) +
            '</p><details ' +
            '' +
            '><summary>Пример из урока</summary><pre>' +
            esc(l.code) +
            '</pre></details>' +
            (l.walk ? '<p class="sub">'+(l.mode==='TSX'?'Нажми «Запуск» и проверь результат в превью.':'Нажми «Запуск» для вывода в консоли. Редактор выполняет код без проверки типов. '+link('https://www.typescriptlang.org/play/','Проверить типы в TS Playground'))+'</p>' : '') +
            editor(
              k,
              l.starter || FQStarter(d),
              l.tests
                ? 'Решение · JS или TS'
                : 'Решение, код или отчёт о проверке',
            ) +
            (l.tests
              ? btn('run ' + d, I('Play', 17) + 'Запустить тесты', 'soft') +
                '<div id="results">' +
                testResult(d) +
                '</div>'
              : '<p class="sub">Черновик сохраняется для разбора с наставником. Для внешних библиотек и запросов к API используй свой проект.</p>') +

            '<h3>Самопроверка</h3>' +
            l.criteria
              .map(
                (c, j) =>
                  '<label class="tick"><input type="checkbox" data-check="' +
                  j +
                  '" data-day="' +
                  d +
                  '" ' +
                  (s.checks[d]?.[j] ? 'checked' : '') +
                  '>' +
                  esc(c) +
                  '</label>',
              )
              .join('')
          : '<h1>' +
            esc(l.oral) +
            '</h1>' +
            (d === 1 ? '<details class="walkthrough"><summary>Как построить ответ</summary><p>Пусть при клике count равен 2. Обработчик ставит таймер, а до его срабатывания экран показывает 3. Разбери три момента. Когда создалась функция таймера? Из какого рендера она читает count? Что изменится, если для прибавления использовать setCount(prev =&gt; prev + 1)?</p></details>' : '') +
            (d===2 ? '<details class="walkthrough" open><summary>Начни с простого примера</summary><p>Представь две кнопки. Для обычного метода важно, какая кнопка его вызвала. Поле со стрелкой создаётся отдельно для каждого экземпляра и помнит его this. Покажи, что будет при передаче функции в обработчик, и только потом назови термины.</p><pre>class Button {\n  read() { return this.title }\n  fixed = () =&gt; this.title\n}\nconst b = new Button()\nb.title = "Вход"\nconst f = b.fixed\nconsole.log(f())</pre></details>' : '') +
            (d>2 && !l.walk ? '<details class="intro-hint" open><summary>Как начать ответ</summary><p>'+esc(FQSteps[d].oral)+'</p></details>' : '') +
            '<p>Сначала ответь вслух за 90 секунд. Запиши главные мысли и пример из своего проекта.</p>' +
            editor(k, '', 'Твой ответ') +
            hint(l.answer, 'Сравнить с ориентиром')
  return (
    start +
    body +
    (i !== 1
      ? '<div class="tail">' +
        (ok
          ? btn('resume ' + d, I('Check') + 'Пройдено · дальше', 'primary')
          : can
            ? btn(
                'finish ' + d + ' ' + i,
                (i === 0 ? 'К проверке знаний' : 'Завершить шаг') +
                  I('ArrowRight', 17),
                'primary',
              )
            : '<p>Пока доступен только предпросмотр.</p>') +
        '</div>'
      : '') +
    '</article>' +
    ([16,18,19,20,24,28,30].includes(d) ? '<div class="notice">'+btn('go project/'+([16,18,19,20,24,28,30].indexOf(d)+1),'Перейти к этапу проекта →','text')+'</div>' : '') +
    notes(d) +
    '</section>'
  )
}
const hint = (text, label = 'Подсказка') =>
  '<details class="hint"><summary>' +
  I('Lightbulb', 18) +
  label +
  '</summary><p class="pre">' +
  esc(text) +
  '</p></details>'
function editor(k, starter = '', label = 'Ответ', helpButton = true) {
  return (
    '<label class="editor"><span class="flex">' +
    label +
    '<small id="saving"></small></span><textarea maxlength="10000" data-draft="' +
    k +
    '" ' +
    (starter ? 'spellcheck="false" class="code"' : '') +
    ' placeholder="Напиши здесь…">' +
    esc(s.drafts[k] ?? starter) +
    '</textarea></label>' +
    (helpButton ? btn(
      'help ' + k,
      I('MessageCircle', 16) + 'Попросить подсказку',
      'text help',
    ) : '')
  )
}
function testResult(d) {
  let a = s.runs[d]
  return a
    ? '<p class="pre ' +
        (a.pass ? 'success' : 'error') +
        '">' +
        esc(a.text) +
        '</p>' + (window.FQGuide?.explain(d,a) || '')
    : ''
}
// Student JS runs in a temporary Worker under a sandboxed opaque-origin frame.
function evaluateCases(runnable, cases) {
  const body =
    '"use strict"; (async()=>{' +
    runnable +
    '\n;const output=[];' +
    cases
      .map(
        ([name, js]) =>
          'try{output.push(Boolean(await(async()=>{' +
          js +
          '})()))}catch(e){output.push(String(e).slice(0,160))}',
      )
      .join(';') +
    ';postMessage(output)})().catch(e=>postMessage(String(e)))'
  const frame = document.createElement('iframe')
  frame.hidden = true
  frame.sandbox = 'allow-scripts'
  const runner =
    'onmessage=e=>{const worker=new Worker(URL.createObjectURL(new Blob([e.data],{type:"text/javascript"})));worker.onmessage=m=>parent.postMessage(m.data,"*");worker.onerror=e=>parent.postMessage(e.message,"*");setTimeout(()=>worker.terminate(),2200)}'
  frame.srcdoc =
    "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; connect-src 'none'\"><script>" +
    runner +
    '<\/script>'
  return new Promise((resolve) => {
    const finish = (x) => {
      clearTimeout(t)
      window.removeEventListener('message', recv)
      frame.remove()
      resolve(x)
    }
    const recv = (e) => {
      if (e.source === frame.contentWindow) finish(e.data)
    }
    const t = setTimeout(
      () => finish('Время вышло. Проверь циклы и ожидания.'),
      2600,
    )
    window.addEventListener('message', recv)
    frame.onload = () => frame.contentWindow.postMessage(body, '*')
    document.body.appendChild(frame)
  })
}
async function runTests(d) {
  const src = s.drafts['work' + d] || course[d - 1].starter
  if (!src.trim()) return toast('Введи код.')
  let runnable = src
  if ($('.studio select')?.value === 'TypeScript') {
    try {
      runnable = FQLib.transform(src, {transforms:['typescript']}).code
    } catch (err) {
      $('#results').textContent = err.message
      FQLab.attempt(d,src,err.message,false)
      FQLab.showHistory(d)
      await save()
      return
    }
  }
  const cases = [...course[d - 1].tests]
  if(d===5) cases.push(
    ['Последовательность и лимит', "let active=0,calls=0,overlap=false;try{await retry(async()=>{calls++;if(active++)overlap=true;await new Promise(r=>setTimeout(r,8));active--;throw Error('x')},3)}catch{}return !overlap&&calls===3&&active===0"],
    ['Исходная ошибка', "const e=Error('сбой');try{await retry(()=>{throw e},1);return false}catch(err){return err===e}"]
  )
  $('#results').textContent = 'Проверяю…'
  const response = await evaluateCases(runnable, cases)

  if (src !== (s.drafts['work' + d] ?? course[d - 1].starter)) return
  if (Array.isArray(response) && response.length!==cases.length) return toast('Получен неполный результат. Повтори проверку.')
  const pass =
    Array.isArray(response) &&
    response.length === cases.length &&
    response.every((x) => x === true)
  s.runs[d] = {
    pass,
    text: Array.isArray(response)
      ? cases
          .map(
            ([label], i) =>
              (response[i] === true ? '✓ ' : '✗ ') +
              label +
              (typeof response[i] === 'string' ? ' — ' + response[i].slice(0,160) : ''),
          )
          .join('\n')
      : String(response).slice(0, 300),
  }
  FQLab.attempt(d,src,s.runs[d].text,pass)
  FQLab.showHistory(d)
  await save()
  if ($('#results') && location.hash === '#lesson/' + d + '/2')
    $('#results').innerHTML = testResult(d)
}
// Review schedule is independent of day credits. Answers are shuffled at display time.
function quiz(keys, d = 0, diagnostic = false) {
  if (!keys.length) return toast('Нет вопросов для повторения.')
  activeQuiz = {
    diagnostic,
    keys: [...keys],
    d,
    pos: 0,
    hits: 0,
    wrong: new Set(),
    answered: false,
  }
  go('quiz')
}
function quizPage() {
  let q = activeQuiz
  if (!q) return drill()
  let key = q.keys[q.pos],
    [d, i] = key.split('.'),
    l = course[d - 1],
    variant = !q.d && !q.diagnostic && !focusLessons[d] ? FQLab.reviewQuestion(key) : null,
    qa = q.current?.key === key ? q.current.qa : (variant?.qa || l.qs[i])
  if(!q.current || q.current.key!==key)q.current={key,qa,code:variant?.code ?? (i==='0'?l.code:'')}
  if (!q.answered) {
    q.order = qa[3]===null ? [1,2] : [1,2,3]
    for (let j = q.order.length-1; j > 0; j--) {
      let r = Math.floor(Math.random() * (j + 1))
      ;[q.order[j], q.order[r]] = [q.order[r], q.order[j]]
    }
  }
  let ans = q.answered
  return (
    '<section class="narrow">' +
    back(q.d ? 'day/' + d : 'drill', 'Выйти из теста') +
    '<article class="card lesson">' +
    pill(
      'Вопрос ' + (q.pos + 1) + ' из ' + q.keys.length + ' · ' + esc(l.tag),
    ) +
    '<h1>' +
    esc(qa[0]) +
    '</h1>' +
    (q.current.code ? '<pre>' + esc(q.current.code) + '</pre>' : '') +
    q.order
      .map((a, j) =>
        btn(
          'pick ' + a,
          '<b>' + 'АБВ'[j] + '</b>' + esc(qa[a]),
          'option ' + (ans ? (a === 1 ? 'good' : a === ans ? 'bad' : '') : ''),
          ans ? 'disabled' : '',
        ),
      )
      .join('') +
    (ans
      ? '<p class="notice">' +
        (ans === 1 ? 'Верно. ' : 'Разберём ошибку. ') +
        esc(qa[4]) +
        (q.d && d === '2' && ans!==1 ? (i==='0' ? ' Сначала найди объект внутри bind(…). Именно в нём ищи title. У child есть своё поле, до base поиск не дойдёт.' : ' Два bind создают две разные функции. Нужна та самая функция, которую запомнила кнопка.') : '') +
        '</p>' +
        btn(
          'nextq',
          q.pos === q.keys.length - 1 ? 'Завершить' : 'Дальше ' + arr,
          'primary',
        )
      : '') +
    '</article></section>'
  )
}
async function pick(a) {
  const q = activeQuiz
  if (q.answered) return
  q.answered = a
  const k = q.keys[q.pos],
    v = (s.stats[k] ??= { wrong: 0, correct: 0, level: 0 }),
    [d, n] = k.split('.')
  if (!q.d || available(d)) {
    const review=!q.d && !q.diagnostic
    if(review)v.reviews=(v.reviews||0)+1
    if (a === 1) {
      if(review){
        FQLab.reward(k)
        if(v.due && v.due<=today && v.level>=1)v.verified=true
      }
      q.hits++
      v.correct++
      if (!q.wrong.has(k) && v.level < 4 && (!v.due || v.due <= today)) {
        v.level++
        v.due = v.level <= 3 ? dateAdd(today, [0, 1, 3, 7][v.level]) : null
      }
    } else {
      q.wrong.add(k)
      v.wrong++
      v.level = 0
      v.due = review ? dateAdd(today,1) : today
      v.verified=false
      v.lastError = q.current.qa[a]
      v.lastQuestion = q.current.qa[0]
    }
    await save()
  } else if (a === 1) q.hits++
  render(false)
}
async function nextQuestion() {
  let q = activeQuiz
  q.pos++
  q.answered = false
  if (q.pos < q.keys.length) return render()
  activeQuiz = null
  if (q.diagnostic) {
    s.diagnostic = {
      hits: q.hits,
      total: q.keys.length,
      wrong: [...q.wrong],
      date: today,
    }
    await save()
    go('drill')
    modal(
      '<h2>Диагностика · ' +
        q.hits +
        '/10</h2><p>' +
        (q.wrong.size
          ? 'Начни с тем ниже. Вопросы попадут в очередь после знакомства с каждой темой.'
          : 'В этой выборке все ответы верны. Проверь навык на практике без подсказок.') +
        '</p>' +
        [...q.wrong]
          .map((k) => {
            let d = k.split('.')[0]
            return btn(
              'go day/' + d,
              'День ' + d + ' · ' + esc(course[d - 1].title),
              'row',
            )
          })
          .join('') +
        btn('close', 'Дальше', 'primary'),
    )
    return
  }
  if (q.d && available(q.d) && q.hits === q.keys.length && !s.steps[q.d]?.[1]) {
    return complete(q.d, 1)
  }
  go(q.d ? 'day/' + q.d : 'drill')
  modal(
    '<h2>Верно ' +
      q.hits +
      ' из ' +
      q.keys.length +
      '</h2><p>' +
      (q.hits < q.keys.length
        ? (!q.d?'Ошибки вернутся завтра. В разделе «Мои навыки и ошибки» можно посмотреть ответы.':'Вернись к объяснениям и попробуй ещё раз.') +
          (q.d ? ' Для зачёта нужны оба верных ответа.' : '')
        : 'Хорошая работа!') +
      '</p>' +
      btn('close', 'Понятно', 'primary'),
  )
}
async function complete(d, i) {
  if (!available(d) || s.steps[d]?.[i]) return
  if (i === 2) {
    if ((s.drafts['work' + d] || '').trim().length < 15 || (s.drafts['work'+d] || '').trim()===(course[d-1].starter || FQStarter(d)).trim())
      return toast('Сначала запиши решение.')
    if (course[d - 1].tests && !s.runs[d]?.pass)
      return toast('Сначала пройди автоматические тесты.')
    if (![0, 1, 2].every((j) => s.checks[d]?.[j]))
      return toast('Проверь все три критерия.')
  }
  if (i === 3 && (s.drafts['oral' + d] || '').trim().length < 20)
    return toast('Запиши ответ хотя бы в одном предложении.')
  s.start ??= today
  ;(s.steps[d] ??= {})[i] = true
  if (done(d)) s.dates[d] = today
  await save()
  if (done(d)) {
    go('home')
    modal(
      img('fire', 'win') +
        '<h2>День ' +
        d +
        ' пройден!</h2><p>+100 XP за день. ' +
        (missed()
          ? 'Ещё пропущено дней — ' + missed() + '. Продолжай восстановление.'
          : d === 30
            ? 'Все 30 дней позади. Осталось проверить себя на интервью.'
            : count() < numberDays()
              ? 'Пропуски закрыты. Теперь можно пройти сегодняшний урок.'
              : 'Серия — ' +
                streak() +
                ' ' +
                dayWord(streak()) +
                '. Следующая тема откроется завтра.') +
        '</p>' +
        btn('close', 'Отлично', 'primary'),
    )
  } else {
    toast('Шаг пройден · +' + awards[i] + ' XP')
    resume(d)
  }
}
function resume(d) {
  if (done(d)) go('day/' + d)
  else go('lesson/' + d + '/' + [0, 1, 2, 3].find((i) => !s.steps[d]?.[i]))
}
function drill() {
  let weak = Object.entries(s.stats)
      .filter(([k, v]) => studied(k) && v.wrong)
      .sort((a, b) => b[1].wrong - a[1].wrong)
  return (
    title('Практика', 'Повторяй ошибки и решай дополнительные задачи.') +
    FQMentor.cards() +
    FQSolo.card() + FQLab.metrics() +
    (FQSolo.day()>=7?'':FQLab.rest()) +
    '<div class="grid"><section><h2 class="heading">Задания наставника</h2><div class="rows">' +
    (info.tasks.length
      ? [...info.tasks]
          .reverse()
          .map((t) =>
            btn(
              'go task/' + t.id,
              box(s.extra[t.id] ? 'Check' : 'Sparkles', 3) +
                '<span class="grow">' +
                esc(t.title) +
                '<small>День ' +
                t.day +
                ' · 25 XP</small></span>' +
                arr,
              'row',
            ),
          )
          .join('')
      : '<div class="empty">Пока нет заданий. ' +
        btn('go profile', 'Подключить MCP', 'text') +
        '</div>') +
    '</div><h2 class="heading">Задачи с автотестами</h2><div class="rows">' +
    course
      .map((l, i) =>
        l.tests
          ? btn(
              'step ' + (i + 1) + ' 2',
              box(s.runs[i + 1]?.pass ? 'Check' : 'CodeXml', 2) +
                '<span class="grow">' +
                esc(l.task) +
                '<small>День ' +
                (i + 1) +
                ' · ' +
                l.tests.length +
                ' теста</small></span>' +
                arr,
              'row',
            )
          : '',
      )
      .join('') +
    '</div></section><aside><article class="card"><h2>Диагностика</h2><p>' +
    (s.diagnostic
      ? 'Последний результат — ' +
        s.diagnostic.hits +
        '/10. Выполнено ' +
        formatDate(s.diagnostic.date) +
        '.'
      : '10 вопросов из разных разделов. Ошибки попадут в повторение.') +
    '</p>' +
    btn('diagnostic', s.diagnostic ? 'Пройти снова' : 'Начать тест') +
    '</article><article class="card"><h2>Зоны роста</h2>' +
    (weak.length
      ? weak
          .map(([k, v]) =>
            btn(
              'one ' + k,
              '<span class="grow">' +
                esc(course[k.split('.')[0] - 1].title) +
                '<small>Ошибок — ' +
                v.wrong +
                ' · ' +
                (v.due ? formatDate(v.due) : 'Закреплено') +
                '</small></span>' +
                arr,
              'row',
            ),
          )
          .join('')
      : '<p>После первых ошибок здесь появятся темы для тренировки.</p>') +
    '</article>' +
    notes() +
    '</aside></div>'
  )
}
function task(id) {
  let t = info.tasks.find((t) => t.id === id)
  if (!t) return drill()
  return (
    '<section class="narrow">' +
    back('drill', 'Практика') +
    '<article class="card lesson">' +
    pill('День ' + t.day + ' · от наставника') +
    '<h1>' +
    esc(t.title) +
    '</h1><p class="pre">' +
    esc(t.prompt) +
    '</p>' +
    editor('task' + id) +
    hint(t.hint) +
    '<h3>Критерии</h3><p class="pre">' +
    esc(t.criteria) +
    '</p>' +
    (s.extra[id]
      ? 'Задание выполнено'
      : btn('extra ' + id, 'Проверил себя · +25 XP', 'primary')) +
    '</article>' +
    notes(t.day) +
    '</section>'
  )
}
const rounds = [
  ['JavaScript', 40, [1, 4, 5], 7],
  ['React и TypeScript', 45, [8, 11, 13], 14],
  ['Веб и данные', 45, [6, 16, 19], 21],
  ['Архитектура', 45, [22, 24, 25], 28],
  ['Финальное интервью', 60, [10, 13, 26], 29],
]
function mock() {
  const m = s.session
  if (m) {
    let [name, minutes, qs, d] = rounds[m.id],
      l = course[d - 1]
    return (
      '<section class="narrow"><article class="card lesson"><div class="flex">' +
      pill(name) +
      '<strong id="clock"></strong></div><h1>' +
      esc(l.task) +
      '</h1><p>' +
      esc(l.goal) +
      '</p><pre>' +
      esc(l.code) +
      '</pre><h3>Вопросы интервьюера</h3><ol>' +
      qs.map((n) => '<li>' + esc(course[n - 1].oral) + '</li>').join('') +
      '</ol>' +
      editor('mock' + m.id, '', 'Код и тезисы ответа') +
      hint(
        l.criteria.join(' · ') +
          '\n\n' +
          qs.map((n) => course[n - 1].answer).join('\n\n'),
        'Ориентиры после ответа',
      ) +
      '<h3>Оцени себя</h3><p>Каждый выполненный критерий даёт один балл.</p>' +
      [
        'Уточнил требования до решения',
        'Дал рабочее решение и проверил на примере',
        'Объяснил сложность или компромисс',
        'Разобрал ошибку и граничные случаи',
        'Уложился во время и ответил на вопросы',
      ]
        .map(
          (t, i) =>
            '<label class="tick"><input type="checkbox" name="score" value="' +
            i +
            '">' +
            t +
            '</label>',
        )
        .join('') +
      '<div class="tail">' +
      btn('endmock', 'Завершить раунд', 'primary') +
      '</div></article></section>'
    )
  }
  return (
    title(
      'Пробные интервью',
      'Поставь таймер, рассуждай вслух и запиши решение. Оценка по пяти критериям.',
    ) +
    '<div class="grid"><div class="rows">' +
    rounds
      .map(([n, t], j) =>
        btn(
          'round ' + j,
          box('Mic', j % 4) +
            '<span class="grow"><strong>' +
            n +
            '</strong><small>' +
            t +
            ' мин · после дня ' +
            [7, 14, 21, 28, 29][j] +
            '</small></span>' +
            I('Play', 17),
          'row',
        ),
      )
      .join('') +
    '</div><aside><article class="card"><h2>Мои результаты</h2>' +
    (s.mocks.length
      ? [...s.mocks]
          .reverse()
          .map(
            (m) =>
              '<details class="hint"><summary>' +
              esc(rounds[m.id][0]) +
              ' · ' +
              m.score +
              '/5</summary><small>' +
              esc(m.date) +
              (m.overtime ? ' · сверх времени' : '') +
              '</small><p class="pre">' +
              esc(m.answer) +
              '</p></details>',
          )
          .join('')
      : '<p>Здесь сохраняются ответы и самооценки всех попыток.</p>') +
    '</article><article class="card"><h3>Ориентир готовности</h3><p>Две попытки по 4/5 или выше без подсказок, работающий проект и разбор решения с человеком. Это учебная цель, а не прогноз найма.</p></article></aside></div>'
  )
}
function library() {
  const show = (a, i) =>
    '<div class="row">' +
    box(i, 1) +
    '<span class="grow">' +
    link(a[1], a[0]) +
    (a[2] ? '<small>' + esc(a[2]) + '</small>' : '') +
    '</span></div>'
  return (
    title('Библиотека', 'Видео, документация и инструменты для практики.') +
    '<div class="grid"><section><h2>Видео</h2><div class="rows">' +
    videos.map((a) => show(a, 'Video')).join('') +
    '</div><h2 class="heading">Материалы по дням</h2><div class="rows">' +
    course
      .map((l, i) =>
        show([l.title, l.url, 'День ' + (i + 1) + ' · ' + l.tag], 'BookOpen'),
      )
      .join('') +
    '</div></section><aside><article class="card"><h2>Для проекта</h2>' +
    links.map((a) => '<p>' + link(a[1], a[0]) + '</p>').join('') +
    '</article><article class="card"><h3>Очередь поддержки</h3><p>Собери мини-приложение с поиском и фильтрацией заявок, карточкой, обработкой ошибок, обновлениями и тестами. Начни с шаблона VKUI + Bridge + Router на TypeScript. Храни проект в Git.</p></article></aside></div>'
  )
}
function profile() {
  return (
    title('Профиль', 'Личный курс · часовой пояс Волгограда') +
    '<div class="grid"><section><article class="card"><h2>Наставник через MCP</h2>' +
    (demo
      ? '<p>Это локальная версия. Для работы с наставником разверни сервер из архива на Beget. Здесь прогресс хранится в этом браузере.</p>'
      : '<p>Статус — ' +
        (info.connected
          ? 'доступ выдан'
          : info.mcp
            ? 'включено, ожидается авторизация'
            : 'отключено') +
        '. ChatGPT сможет читать твои ответы и черновики, видеть ошибки, назначать задачи и оставлять комментарии. Не вставляй токены и личные данные.</p><pre>' +
        esc(location.origin) +
        '/mcp.php</pre><p>Добавь сервер в ChatGPT, выбери OAuth и CIMD. Для ручной настройки с Client ID frontquest используй секрет, который показывается один раз при включении.</p>' +
        btn(
          'access ' + (info.mcp ? 'disable' : 'enable'),
          info.mcp ? 'Отозвать доступ' : 'Включить MCP',
          'primary',
        ) +
        ' ' +
        btn('refresh', 'Обновить статус')) +
    '<h3 class="heading">Запрос для наставника</h3><p>Посмотри мой прогресс в FrontQuest. Найди слабую тему по последним ошибкам. Разбери мой код, подскажи следующий шаг без готового решения и добавь одну задачу на закрепление.</p></article>' +
    notes() +
    '</section><aside><article class="card"><h2>Мои данные</h2><label>Имя<input id="user" maxlength="24" value="' +
    esc(s.name || 'Dandomi') +
    '"></label>' +
    btn('rename', 'Сохранить') +
    '<p>Старт — ' +
    (s.start ? formatDate(s.start) : 'при первом зачётном шаге') +
    '</p>' +
    btn('export', I('Download', 17) + 'Выгрузить прогресс', 'text') +
    '</article>' +
    progress() +
    (demo ? '' : btn('logout', I('LogOut', 16) + 'Выйти')) +
    '</aside></div>'
  )
}
let closeGuide
function render(scroll = true) {
  closeGuide?.()
  closeGuide = null
  if (info.auth) return auth()
  clearInterval(clockId)
  let [v, a, b] = location.hash.slice(1).split('/'),
    d = Number(a)
  if (!v) v = 'home'
  if (
    (v === 'day' || v === 'lesson') &&
    (!Number.isInteger(d) || d < 1 || d > 30)
  )
    v = 'home'
  if (v === 'lesson' && !['0', '1', '2', '3'].includes(b)) v = 'home'
  currentView = v
  bar(v)
  const views = {
    home,
    plan,
    drill,
    mock,
    solo: () => FQSolo.view(a),
    project: () => FQMentor.project(d),
    bonus: drill,
    lib: library,
    profile,
    day: () => dayPage(d),
    lesson: () => lesson(d, +b),
    quiz: quizPage,
    task: () => task(a),
  }
  page.innerHTML =
    (memoryOnly
      ? '<p class="notice">Браузер запретил постоянное хранение. Прогресс останется только до закрытия страницы.</p>'
      : '') +
    (Object.hasOwn(views, v) ? views[v] : home)() +
    '<footer>FrontQuest · ' +
    (demo ? 'Локальная версия · данные в браузере' : 'Frontend Developer') +
    btn('go profile', 'Настройки и MCP', 'text') +
    '</footer>'
  window.FrontQuestStudio?.refresh(page, v, d, Number(b))
  if (v === 'lesson' && !focusLessons[d] && Number(b)===0) FQMentor.teach(d)
  if (v === 'lesson' && !focusLessons[d] && Number(b) === 2) closeGuide = window.FQGuide?.mount(page,d)
  if(v==='lesson')FQFlow.mount(page,d,Number(b))
  if (scroll) window.scrollTo(0, 0)
  if ($('#clock')) {
    const tick = () => {
      let t = Math.max(0, Math.ceil((s.session.end - Date.now()) / 1000))
      $('#clock').textContent = t
        ? String(Math.floor(t / 60)).padStart(2, '0') +
          ':' +
          String(t % 60).padStart(2, '0')
        : 'Время вышло'
    }
    tick()
    clockId = setInterval(tick, 500)
  }
}
function go(path) {
  if (pop.open) pop.close()
  if (location.hash === '#' + path) render()
  else location.hash = path
}
window.onhashchange = () => {
  flush().catch(() => {})
  render()
}
document.addEventListener('input', (e) => {
  const ta = e.target,
    k = ta.dataset.draft
  if (k) {
    s.drafts[k] = ta.value
    if (k.startsWith('work')) {
      delete s.runs[k.slice(4)]
      if ($('#results')) $('#results').innerHTML = ''
    }
    if ($('#saving')) $('#saving').textContent = 'Сохраняю…'
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      saveTimer = 0
      save().catch(() => {})
    }, 480)
  }
  if (ta.dataset.portfolio!==undefined) {
    s.portfolio={...s.portfolio,[ta.dataset.portfolio]:ta.checked}
    save().catch(()=>{})
  }
  if (ta.dataset.stage) FQMentor.checkStage(ta).catch(()=>{})
  if (ta.dataset.check) {
    ;(s.checks[ta.dataset.day] ??= {})[ta.dataset.check] = ta.checked
    save().catch(() => {})
  }
})
function help(k) {
  let [_, d] = location.hash.slice(1).split('/')
  if (s.session && k.startsWith('mock')) d = rounds[s.session.id][3]
  let l = course[d - 1],
    t = info.tasks.find((t) => k === 'task' + t.id)
  let text =
    'Помоги по FrontQuest, день ' +
    (t?.day || d) +
    '. Подскажи один следующий шаг без готового ответа. Если подключён MCP, прочитай get_day.\n' +
    (t?.prompt ||
      (k.startsWith('work')
        ? l?.goal
        : k.startsWith('oral')
          ? l?.oral
          : 'Проверь моё пробное интервью')) +
    '\nМой ответ:\n' +
    (s.drafts[k] || 'Пока не знаю, с чего начать.')
  modal(
    '<h2>Помощь с заданием</h2><p>Скопируй запрос в чат. С подключённым MCP можно просто назвать день.</p><textarea id="prompt" readonly>' +
      esc(text) +
      '</textarea>' +
      btn('copy', 'Скопировать', 'primary'),
  )
}
async function action(cmd) {
  let [op, a, b] = cmd.split(' '),
    d = Number(a)
  switch (op) {
    case 'soloStart': case 'soloHelp': case 'soloCheck': case 'soloSkip': return FQSolo.act(op,a)
    case 'exportApp': return FQMentor.exportApp(d)
    case 'guideHelp': return FQMentor.help(d)
    case 'go':
      go(a)
      break
    case 'close':
      pop.close()
      break
    case 'step':
      go('lesson/' + a + '/' + b)
      break
    case 'resume':
      resume(d)
      break
    case 'finish':
      await complete(d, +b)
      break
    case 'series':
      modal(
        '<h2>Как вернуть серию</h2><p>Четыре шага закрывают день. Отсчёт начинается с первого зачётного шага. В полночь по Волгограду открывается следующий день.</p><p>При пропуске серия приостанавливается. Для восстановления закрой все пропущенные уроки. С дня 8 можно заниматься по календарю. За календарный день засчитывается один урок плюс любые долги. Повторение и задания наставника дают практику отдельно.</p>' +
          btn('go plan', 'Открыть план', 'primary'),
      )
      break
    case 'beginquiz':
      quiz([d + '.0', d + '.1'], d)
      break
    case 'pick':
      await pick(d)
      break
    case 'nextq':
      await nextQuestion()
      break
    case 'diagnostic':
      quiz(
        [
          '1.1',
          '4.0',
          '6.0',
          '8.0',
          '11.0',
          '13.1',
          '15.0',
          '18.0',
          '19.0',
          '22.0',
        ],
        0,
        true,
      )
      break
    case 'studyDay': return FQLab.pause()
    case 'review':
      quiz(FQLab.queue())
      break
    case 'one':
      quiz([a])
      break
    case 'random': {
      let keys = course
        .flatMap((_, i) => [i + 1 + '.0', i + 1 + '.1']).filter(studied)
      if (!keys.length) return toast('Сначала пройди теорию первого дня.')
      quiz(keys.sort(() => Math.random() - 0.5).slice(0, 5))
      break
    }
    case 'extra':
      if ((s.drafts['task' + a] || '').trim().length < 15)
        return toast('Сначала запиши решение.')
      s.extra[a] = today
      await save()
      go('drill')
      break
    case 'run':
      await runTests(d)
      break
    case 'help':
      help(a)
      break
    case 'copy':
      $('#prompt').select()
      try {
        await navigator.clipboard.writeText($('#prompt').value)
        toast('Скопировано')
      } catch {
        toast('Скопируй выделенный текст вручную.')
      }
      break
    case 'round':
      modal(
        '<h2>' +
          esc(rounds[d][0]) +
          '</h2><p>Время — ' +
          rounds[d][1] +
          ' минут. Таймер продолжится даже при закрытии вкладки. Ответ сохранится в черновиках.</p>' +
          btn('startmock ' + d, 'Начать интервью', 'primary'),
      )
      break
    case 'startmock':
      s.session = { id: d, end: Date.now() + rounds[d][1] * 60000 }
      await save()
      go('mock')
      break
    case 'endmock': {
      let id = s.session.id,
        answer = s.drafts['mock' + id] || ''
      if (answer.trim().length < 20)
        return toast('Сначала запиши решение и тезисы.')
      s.mocks.push({
        id,
        date: today,
        overtime: Date.now() > s.session.end,
        score: $$('input[name=score]:checked').length,
        answer,
      })
      delete s.session
      delete s.drafts['mock' + id]
      await save()
      render()
      break
    }
    case 'rename':
      s.name = $('#user').value.trim() || 'Dandomi'
      await save()
      toast('Имя сохранено')
      break
    case 'access':
      modal(
        '<h2>' +
          (a === 'enable' ? 'Включить MCP' : 'Отозвать доступ') +
          '</h2><label>Пароль сайта<input id="pass" type="password"></label>' +
          btn('confirm ' + a, 'Подтвердить', 'primary'),
      )
      break
    case 'confirm': {
      await flush()
      let v = await api({ op: a, password: $('#pass').value })
      const secret = v.secret
      delete v.secret
      state(v)
      pop.close()
      render()
      if (secret)
        modal(
          '<h2>MCP включён</h2><p>Для CIMD секрет не нужен. Для ручного OAuth Client ID — frontquest. Сохрани Client Secret сейчас. Не отправляй его в чат.</p><textarea readonly id="prompt">' +
            esc(secret) +
            '</textarea>' +
            btn('copy', 'Скопировать секрет', 'primary'),
        )
      break
    }
    case 'refresh':
      await refresh(true)
      toast('Обновлено')
      break
    case 'logout':
      await flush()
      await api({ op: 'logout' })
      location.reload()
      break
    case 'export': {
      let a = document.createElement('a')
      a.href = URL.createObjectURL(
        new Blob(
          [
            JSON.stringify(
              { progress: s, tasks: info.tasks, feedback: info.notes },
              null,
              2,
            ),
          ],
          { type: 'application/json' },
        ),
      )
      a.download = 'frontquest-' + today + '.json'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
      break
    }
  }
}
document.addEventListener('click', async (e) => {
  const button = e.target.closest('[data-act]')
  if (!button || button.disabled) return
  button.disabled = true
  try {
    await action(button.dataset.act)
  } catch (err) {
    toast(err.message)
    console.error(err)
  } finally {
    button.disabled = false
  }
})
async function boot() {
  try {
    const v = await api()
    if (v.auth) {
      info = v
      return auth()
    }
    state(v)
    render()
  } catch (err) {
    page.innerHTML =
      '<div class="auth card">Не удалось открыть курс. ' +
      esc(err.message) +
      '</div>'
  }
}
boot()

