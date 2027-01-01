'use strict'
window.FQFlow=(()=>{
// Line number, observable state, explanation. These are curated examples.
const demos={
1:['Два вызова одного счётчика',`function make() {
  let n = 0
  return () => ++n
}
const next = make()
next()
next()`,[5,'make()','Создаётся отдельная область для счётчика.'],[2,'n = 0','Переменная появляется один раз.'],[3,'next = функция','Возвращаем действие. Прибавления ещё не было.'],[6,'next() → 1','Внутренняя функция увеличила n.'],[7,'next() → 2','Запускается та же функция. Строка 2 не повторяется.']],
2:['Как bind расставляет аргументы',`function sum(a, b, c) {
  return this.x + a + b + c
}
const f = sum.bind({x:10}, 5)
const g = f.bind(null, 2)
g(3)`,[4,'this.x = 10 · a = 5','Первое место в bind предназначено для this. Пятёрка заняла место a.'],[5,'a = 5 · b = 2','Новый bind добавляет аргумент. Закреплённый ранее объект не заменяется на null.'],[6,'c = 3','Только сейчас запускается sum.'],[2,'10 + 5 + 2 + 3 → 20','Функция возвращает сумму.']],
3:['Обновление записи в Map',`const m = new Map()
m.set(2, 'А')
m.set(1, 'Б')
m.set(2, 'В')
const list = [...m.values()]`,[1,'Размер 0','Создали пустую коллекцию.'],[2,'2 → А','Первый ключ — 2.'],[3,'2 → А, 1 → Б','Порядок определяется вставкой.'],[4,'2 → В, 1 → Б','Значение сменилось, позиция прежняя.'],[5,'list = [В, Б]','Разворот собрал значения в массив.']],
4:['Очередь внутри очереди',`console.log('A')
setTimeout(() => console.log('B'), 0)
Promise.resolve().then(() => {
  console.log('C')
  queueMicrotask(() => console.log('F'))
})
queueMicrotask(() => console.log('D'))
console.log('E')`,[1,'Вывод A','Начинается обычный код.'],[2,'Таймер B','Нулевая задержка не прерывает текущий код.'],[3,'Микрозадачи C','Обработчик then ждёт.'],[7,'Очередь C → D','Колбэк D добавлен после C.'],[8,'Вывод A E','Синхронная часть завершена.'],[4,'Вывод A E C','Начали выполнять then.'],[5,'Очередь D → F','Новая микрозадача встаёт в конец.'],[7,'Вывод A E C D','Теперь запускается колбэк D.'],[5,'Вывод A E C D F','Запускается F. Очередь микрозадач пуста.'],[2,'Вывод A E C D F B','Наконец запускается колбэк таймера.']],
6:['Ответ сервера 500',`try {
  const r = await fetch('/tickets')
  if (!r.ok) throw Error(String(r.status))
  return await r.json()
} catch (e) {
  return e.message
}`,[2,'Запрос отправлен','Внутри async-функции ждём ответ.'],[2,'status = 500 · ok = false','Ответ получен, промис fetch исполнен успешно.'],[3,'throw Error("500")','Наш код создаёт исключение.'],[5,'e.message = "500"','Строку 4 пропустили. При сетевой ошибке попали бы сюда со строки 2.'],[6,'Результат → строка "500"','return превращает этот исход в успешное значение.']],
7:['Сборка диапазона',`let end = 2
for (const x of [2, 3, 6]) {
  if (x === end) continue
  if (x !== end + 1) break
  end = x
}
console.log(end)`,[1,'end = 2','Ищем конец первого участка.'],[3,'x = 2','Дубль. continue переходит к следующей итерации.'],[4,'x = 3 · end + 1 = 3','Условие разрыва ложно.'],[5,'end = 3','Продлили участок.'],[4,'x = 6 · ожидали 4','break завершает только цикл.'],[7,'Вывод 3','Первый диапазон 2–3. Для остальных нужно продолжить обработку.']],
8:['Проверка неизвестного значения',`function valid(x: unknown) {
  if (typeof x !== 'object') return false
  if (x === null) return false
  return 'id' in x && typeof x.id === 'number'
}
valid(null)
valid({id: '7'})`,[6,'x = null','Проверяем первый вход.'],[2,'typeof null → object','Первая проверка пропускает null.'],[3,'return false','Безопасно прервали проверку до чтения свойства.'],[7,'x = {id: "7"}','Второй вызов проходит обе проверки.'],[4,'true && false → false','Поле есть, но семёрка записана строкой.']],
9:['Выбор поля по ключу',`function pick<T,K extends keyof T>(row:T, key:K) {
  return row[key]
}
const a = {id:7, title:'Чат'}
const id = pick(a, 'id')`,[4,'a.id = 7','Создаётся объект.'],[5,'K = "id" · T[K] = number','При проверке типов компилятор связывает ключ с типом поля.'],[1,'row = a · key = "id"','Во время выполнения параметров типов уже нет.'],[2,'row["id"] → 7','Скобки подставляют значение переменной key.'],[5,'id = 7','Результат сохранён.']],
10:['Выбор состояния',`function label(s) {
  if (s.kind === 'loading') return 'Ждём'
  if (s.kind === 'ok') return s.data.length
  return 'Ошибка'
}
label({kind:'ok', data:[]})`,[6,'kind = ok','Сервер успешно вернул пустой список.'],[2,'ok === loading → false','Идём дальше.'],[3,'return 0','Ветка успеха имеет data. Ноль записей не означает сбой.']],
11:['Очередь обновлений React',`const [n,setN] = useState(0)
function add() {
  setN(n + 1)
  setN(x => x + 1)
  console.log(n)
}`,[1,'Экран 0','Создан обработчик первого рендера.'],[3,'Очередь: заменить на 1','При клике n равно нулю.'],[4,'Очередь: 1 → прибавить 1','Передали функцию следующего обновления.'],[5,'Консоль 0','Этот обработчик видит прежний снимок.'],[4,'x = 1 → 2','При обработке очереди функция получает результат предыдущего обновления.'],[1,'Экран 2','Следующий рендер получает новое состояние.']],
12:['Добавление через форму',`function submit(e) {
  e.preventDefault()
  const title = text.trim()
  if (!title) return
  setRows(old => [...old, {id:7,title}])
}`,[2,'text = " Чат "','Остановили обычную отправку формы.'],[3,'title = "Чат"','Убрали пробелы по краям.'],[4,'!title → false','Для одних пробелов функция завершилась бы здесь.'],[5,'1 запись → 2 записи','Новый массив сохраняет прежние строки. Номер 7 для примера, в проекте нужен уникальный id.']],
13:['Запоздалый ответ поиска',`useEffect(() => {
  let active = true
  load(q).then(rows => {
    if (active) setRows(rows)
  })
  return () => { active = false }
}, [q])`,[2,'0 мс · a активно','У первого эффекта своя переменная.'],[3,'a → ждать 800 мс','Запрос начат.'],[6,'100 мс · a выключено','Строка изменилась на ab. React запускает очистку прошлого эффекта.'],[2,'ab активно','У нового эффекта другая переменная active.'],[3,'ab → ждать 50 мс','Второй запрос стартовал.'],[4,'150 мс · показываем ab','У нового вызова active равно true.'],[4,'800 мс · a пропущено','Старый колбэк читает свой false. На экране остаётся ab.']],
14:['Почему список устарел',`const visible = useMemo(
  () => rows.filter(r => r.includes(q)),
  [q]
)
return <List rows={visible} />`,[2,'rows = [Чат] · q = ""','При первом рендере фильтр вычисляется.'],[5,'Экран: Чат','Значение запомнили.'],[3,'rows = [Фото] · q = ""','При повторном рендере q прежний, кэш сохранён. Списка в зависимостях нет.'],[5,'Экран: Чат','Фильтр не вызывался. Нужна зависимость rows или вычисление без useMemo.']],
15:['Отбор по двум условиям',`const q = ' ЧА '.trim().toLowerCase()
const result = rows.filter(r =>
  r.status === 'open' &&
  r.title.toLowerCase().includes(q)
)`,[1,'q = ча','Поисковая строка подготовлена один раз.'],[3,'Чат · done → false','При ложной левой части && правая не выполняется.'],[3,'Часы · open → true','У второй записи проверяем и название.'],[4,'часы содержит ча','Запись подходит.'],[2,'result = [Часы]','filter создал новый массив.']],
16:['Обновление кэша после PATCH',`getTickets: build.query({
  providesTags: ['Tickets']
})
close: build.mutation({
  invalidatesTags: ['Tickets']
})`,[1,'Активный запрос open','Схема двух операций RTK Query. Список запрошен при открытии.'],[2,'Кэш → Tickets','Ответ связан с тегом.'],[4,'PATCH → успех','Оператор закрыл заявку.'],[5,'Тег Tickets устарел','Мутация пометила связанные записи.'],[1,'Повтор GET open','При активной подписке список запрашивается заново.']],
17:['Как отменяется таймер',`let timer
function input(text) {
  clearTimeout(timer)
  timer = setTimeout(() => send(text), 200)
}`,[1,'timer = undefined','Переменная общая для вызовов input.'],[4,'0 мс · «а» → таймер 1','Первую отправку ждём не раньше 200 мс.'],[3,'80 мс · таймер 1 отменён','Вызов с текстом «аб» отменяет старую отправку.'],[4,'80 мс · таймер 2','У нового колбэка своё значение text.'],[4,'≈280 мс · send("аб")','После паузы отправлена только последняя строка.']],
18:['Повтор после ошибки',`await screen.findByRole('alert')
await user.click(retryButton)
await screen.findByText('Чат')
expect(screen.queryByRole('alert')).toBeNull()`,[1,'Ошибка появилась','Первый ответ мока — отказ.'],[2,'Клик завершён','Это ещё не означает, что загрузились данные.'],[3,'Чат появился','Дождались наблюдаемого результата повтора.'],[4,'alert отсутствует → null','Если старая ошибка осталась, тест упадёт.']],
19:['Как делится ширина',`.row { display: grid; width: 320px;
  grid-template-columns: minmax(0,1fr) 80px;
  gap: 12px; }
.title { overflow-wrap: anywhere }`,[1,'Доступно 320 px','Разбираем раскладку без рамок и внутренних отступов.'],[2,'Кнопка 80 px','Вторую колонку задали явно.'],[3,'320 − 80 − 12 = 228 px','Ещё 12 пикселей занял промежуток.'],[4,'Тексту осталось 228 px','Длинный URL разрешено переносить внутри слова.']],
20:['Отключение движения',`.toast { transition: transform 180ms }
@media (prefers-reduced-motion: reduce) {
  .toast { transition: none }
}`,[1,'Обычный режим · 180 мс','Это длительность движения, а не срок отмены.'],[2,'Пользователь включил reduce','Условие медиазапроса теперь выполнено.'],[3,'Переход отключён','Кнопка отмены должна по-прежнему работать. Не жди transitionend для её активации.']],
21:['Переход и кнопка «Назад»',`window.addEventListener('popstate', renderRoute)
history.pushState(null, '', '/tickets/7')
renderRoute()
history.back()`,[1,'Адрес /tickets','Устанавливаем обработчик переходов по истории.'],[2,'Адрес /tickets/7','pushState меняет адрес без popstate.'],[3,'Экран: карточка 7','Вызываем отрисовку явно.'],[4,'Запрошен возврат','Переход по истории выполняется асинхронно.'],[1,'Экран: список','При возврате к прежней записи popstate вызывает renderRoute.']],
22:['Клиент не ответил',`try {
  await bridge.send('VKWebAppInit')
  return true
} catch (e) {
  return false
}`,[2,'Инициализация','Вызов внутри async-функции. Для примера клиент отклоняет промис.'],[4,'Переход в catch','Строка 3 не выполнится.'],[5,'Результат false','Экран может показать локальные данные и предложить повтор.']],
23:['Стек экранов',`const stack = ['Лента']
stack.push('Карточка')
stack.push('Диалог')
stack.pop()
stack.pop()`,[1,'Лента','Начальный экран.'],[2,'Лента → Карточка','Открыли заявку.'],[3,'Лента → Карточка → Диалог','Верхний слой — диалог.'],[4,'Лента → Карточка','Первое нажатие убрало один слой.'],[5,'Лента','Второе вернуло в список.']],
24:['Проверка версии события',`let v = 3
for (const next of [5,5,4]) {
  if (next <= v) continue
  v = next
}`,[1,'v = 3','Рассматриваем только один id.'],[3,'5 ≤ 3 → false','Первое событие свежее.'],[4,'v = 5','Запомнили новую версию.'],[3,'5 ≤ 5 → true','Повтор пропущен.'],[3,'4 ≤ 5 → true','Опоздавшее событие не откатит состояние.']],
25:['Границы измерения',`const start = performance.now()
const visible = rows.filter(match)
const ms = performance.now() - start
setRows(visible)`,[1,'Условное время 100 мс','Учебные числа для примера.'],[2,'Фильтрация','Проходим по массиву.'],[3,'118 − 100 = 18 мс','Посчитали интервал до обновления экрана.'],[4,'Запланирован рендер','Его длительность не входит в 18 мс.']],
26:['Что попадёт в коммит',`git add filter.js
# ещё раз меняем filter.js
git diff
git diff --staged`,[1,'Индекс: версия A','Подготовили текущее содержимое файла.'],[2,'Рабочая папка: версия Б','Новая правка ещё не попала в индекс.'],[3,'Разница Б и A','Видны неподготовленные правки.'],[4,'Индекс против HEAD','Проверяем, что войдёт в коммит без дополнительного git add.']],
27:['Сборка и проверка типов',`const id: number = '7'
console.log(id + 1)`,[1,'tsc → ошибка типа','Строка не соответствует number.'],[1,'Только преобразование → const id = "7"','Если пропустить проверку типов, аннотация просто исчезнет.'],[2,'Консоль: 71','В JavaScript строка и число склеиваются. Поэтому сборка и проверка типов решают разные задачи.']],
29:['Один запрос для двух экранов',`const jobs = new Map()
function get(k) {
  if (jobs.has(k)) return jobs.get(k)
  const p = Promise.resolve().then(() => load(k))
  jobs.set(k, p)
  return p
}`,[1,'Кэш пуст','Упрощённый пример без очистки.'],[3,'Первый get("7") → ключа нет','Нужно создать промис.'],[4,'Создан p · загрузка в очереди','Функция load ещё не вызвана.'],[5,'7 → p','Сохранили ссылку до ожидания.'],[6,'Первый экран получил p','Сразу вызываем get с тем же ключом.'],[3,'Второй экран получил тот же p','Сравнение двух ссылок даст true.'],[4,'load("7") запускается один раз','В полной версии после успеха или ошибки освободи ключ через finally.']]
}
function draw(host,day){
 if(day===5)return FQLab.trace(host)
 const lesson=focusLessons[day]
 const [title,code,...frames]=lesson
   ? [lesson.title,lesson.code,...lesson.walk.map((note,i)=>[lesson.lines[i],lesson.tag,note])]
   : demos[day]
 let i=0
 host.innerHTML='<strong>'+esc(title)+'</strong><div class="tracecode"></div><output aria-live="polite"></output><p></p><div class="toolrow"><button>← Назад</button><small></small><button>Далее →</button></div>'
 const [prev,next]=host.querySelectorAll('button')
 function update(){
  const [line,value,why]=frames[i]
  host.querySelector('.tracecode').innerHTML=code.split('\n').map((row,j)=>'<span class="'+(j+1===line?'focusline':'')+'">'+(j+1)+'  '+esc(row)+'</span>').join('')
  host.querySelector('output').textContent=value
  host.querySelector('p').textContent=why
  host.querySelector('small').textContent=(i+1)+' / '+frames.length
  prev.disabled=!i
  next.textContent=i===frames.length-1?'Сначала ↻':'Далее →'
 }
 prev.onclick=()=>{i=Math.max(0,i-1);update()}
 next.onclick=()=>{i=(i+1)%frames.length;update()}
 update()
}
function mount(page,d,step){
 const lesson=page.querySelector('.lesson')
 if(!lesson || ![0,2].includes(step))return
 const diagram=lesson.querySelector(':scope > .walkthrough')
 const tools=document.createElement('div')
 tools.className='flow-tools'
 const heading=lesson.querySelector('h1')
 heading.after(tools)
 function tool(text,action){
  const b=document.createElement('button')
  b.textContent=text;b.onclick=action;tools.append(b);return b
 }
 if(focusLessons[d]||demos[d]||d===5)tool('▷ По шагам',()=>{
   modal('<h2>Разбор примера</h2><div class="workbox trace"><div></div></div>')
   draw(pop.querySelector('.trace div'),d)
   if(diagram){
    const slot=document.createElement('div')
    pop.append(slot)
    FrontQuestDiagrams.insert(slot,d,true)
   }
 })
 diagram?.remove()
 if(focusLessons[d])return
 if(step===0){
  const summary=lesson.querySelector(':scope > h3')
  if(summary){
   const details=document.createElement('details')
   details.className='intro-hint'
   details.innerHTML='<summary>Конспект и материалы</summary>'
   while(summary.nextElementSibling && !summary.nextElementSibling.matches('.tail'))details.append(summary.nextElementSibling)
   summary.replaceWith(details)
   details.classList.add('notes-fold')
   lesson.addEventListener('click',e=>{
    if(e.target.closest('.advance')?.textContent==='К конспекту')details.open=true
   },true)
  }
  return
 }
 const panel=lesson.querySelector('.coach')
 const mini=panel.querySelector('.mini')
 const plan=panel.querySelector(':scope > .workbox')
 const compare=panel.querySelector('.route-list').parentElement
 const example=lesson.querySelector(':scope > details:not(.workbox)')
 if(example)example.open=false
 const parts=[panel.querySelector(':scope > .coach-grid'),plan,mini]
 const labels=['Пример','План','Разминка']
 const main=[...lesson.children].slice([...lesson.children].indexOf(panel)+1)
 const tabs=[]
 function set(i){
   panel.hidden=i===3
   main.forEach(node=>{if(node.id!=='tries')node.hidden=i!==3;else node.style.display=i===3?'':'none'})
   parts.forEach((node,j)=>node.hidden=i!==j)
   compare.hidden=i!==1
   tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
   for(const el of panel.querySelectorAll(':scope > p'))el.hidden=i!==0
   const cm=lesson.querySelector(i===2?'.mini .cm-content':'.studio .cm-content')
   if(cm)FQCode.EditorView.findFromDOM(cm)?.requestMeasure()
 }
 labels.concat('Задача').forEach((label,j)=>tabs.push(tool(label,()=>set(j))))
 if(tools.children.length===5){tools.firstElementChild.className='flow-play';tools.append(tools.firstElementChild)}
 const top=panel.querySelector('.coach-top')
 top.hidden=true
 top.querySelector('button').onclick=()=>set(3)
 for(let i=0;i<2;i++){
   const b=document.createElement('button')
   b.className='flow-next'
   b.textContent=i?'К разминке →':'Составить план →'
   b.onclick=()=>{set(i+1);tools.scrollIntoView({block:'nearest'})}

   if(i===0)parts[i].querySelector('.predict').append(b);else parts[i].append(b)
 }
 set(3)
}
return {mount}
})()
