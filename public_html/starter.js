'use strict'
// Only for an empty practice draft. Never replace a saved solution.
window.FQStarter = day => {
  switch(day) {
    case 4: return '// Прогноз до запуска: ...\n'+course[3].code+'\n// Теперь добавь F и G по условию.'
    case 6: return 'Пример чтения первой страницы\nЗапрос → \nОтвет → \nСледующая страница → \n\nИзменение заявки\nЗапрос → \nУспех → \nКонфликт → \n\nЧто проверю в Network → '
    case 8: return `type Ticket = { id: number } // добавь поля
function isTicket(x: unknown): x is Ticket {
  // Начни с одного поля
  return false
}
const good = {id: 7, title: 'Чат', status: 'open'}
console.log(isTicket(good), isTicket(null))
 // Дальше напиши parseList и проверь массив с плохим элементом`
    case 9: return `const rows = [{id:7, title:'Чат'}, {id:3, title:'Фото'}]
function pluck<T, K extends keyof T>(rows:T[], key:K) {
  // Верни массив значений
}
console.log(pluck(rows, 'id')) // ждём [7, 3]`
    case 10: return `type State<T> =
  | {kind:'idle'}
  | {kind:'loading'}
  // Добавь остальные варианты
function renderLabel(s: State<string[]>) {
  switch (s.kind) {
    case 'idle': return 'Начать'
    // Продолжи и добавь проверку полноты
  }
}
console.log(renderLabel({kind:'loading'}))`
    case 11: return course[10].code
    case 12: return "import { useState } from 'react'\n"+course[11].code+`

export default function App() {
  const [rows, setRows] = useState<Row[]>([
    {id:1, title:'Чат', done:false},
    {id:2, title:'Фото', done:false}
  ])
  function toggle(id: number) {
    // Измени одну запись
  }
  return <main>
    <h2>Заявки</h2>
    {/* Здесь нужна форма */}
    <TicketList rows={rows} toggle={toggle} />
  </main>
}`
    case 13: return `import { useState, useEffect } from 'react'

function load(q: string) {
  return new Promise<string[]>(resolve => {
    setTimeout(() => resolve([q]), q === 'a' ? 800 : 50)
  })
}

function Search({q}: {q:string}) {
  const [rows, setRows] = useState<string[]>([])
  useEffect(() => {
    if (!q) return
    load(q).then(setRows) // Найди и исправь гонку
  }, [q])
  return <p>Результат: {rows.join(', ')}</p>
}

export default function App() {
  const [q, setQ] = useState('')
  function race() {
    setQ('a')
    setTimeout(() => setQ('ab'), 100)
  }
  return <main>
    <input aria-label="Поиск" value={q}
      onChange={e=>setQ(e.target.value)} />
    <button onClick={race}>Ввести a, затем ab</button>
    <Search q={q} />
  </main>
}`
    case 14: return course[13].code+`

export default function App() {
  const [rows, setRows] = useState([
    {id:2, name:'Фото'}, {id:1, name:'Чат'}
  ])
  return <main>
    <button onClick={() => setRows([{id:3,name:'Видео'}])}>
      Заменить список
    </button>
    <Feed rows={rows} q="" />
  </main>
}`
    case 16: return '// Фрагмент для проекта Redux Toolkit. Вставь сюда свой код и результат проверки.\n// 1. Запрос заявок по статусу\n// 2. Изменение статуса\n// 3. Подключение к хранилищу\n// 4. Что показали два клика и отказ сервера'
    case 18: return '// В проекте с Vitest и Testing Library\n// Подготовка двух ответов API\n// Показ компонента\n// Ожидание ошибки\n// Клик по повтору\n// Проверка обеих строк и исчезновения ошибки'
    case 19: return `.row {
  display: flex;
  gap: 12px;
}
.title {
  /* Разреши сжатие и перенос */
}
/* Добавь стили для узкого экрана и фокуса */`
    case 20: return `.toast {
  /* Положение и плавное появление */
}
/* Учти предпочтение уменьшенного движения */`
    case 21: return 'Экран / URL / данные / фокус\nЛента → \nКарточка → \nНазад → \nПрямой вход → \nОшибка загрузки → '
    case 22: return '// Запусти шаблон VK локально. Сохрани здесь фрагмент или отчёт.\n// Готовые компоненты\n// Что сделано самостоятельно\n// Поведение при отказе Bridge\n// Проверка темы'
    case 23: return 'Ожидаемый порядок экранов → \nШаги воспроизведения → \nПодтверждено → \nЧто ещё нужно узнать → \nПроверка после исправления → \nОтвет партнёру → '
    case 25: return 'Устройство и режим сборки → \nДействие → \nЧто измеряю → \nДо (5 значений) → \nОдно изменение → \nПосле (5 значений) → \nМедианы → \nОграничения → '
    case 26: return 'Причина правки → \nЧто дала каждая ветка → \nКак разрешил конфликт → \nПроверка для QA → \nРиск → '
    case 27: return 'Требования к окружению → \nУстановка → \nЗапуск с тестовыми данными → \nПроверки → \nСборка → \nЗамеры → \nПредложение → '
    case 28: return 'Пользователь и сценарий → \nОграничения → \nЭкран / API / сервер → \nОтказ сети → \nСтарая ссылка → \nДубликат → \nКонфликт → \nМетрика → '
    case 30: return 'Ситуация → \nМоя задача → \nЧто сделал → \nКак проверил результат → \nФрагмент без секретов → \nЧему ещё научиться → \nДва вопроса команде → '
    default: return ''
  }
}
