'use strict'
window.FQLab=(()=>{
  // Each practice extension changes the input or a constraint.
  const transfer=[null,
    'Сделай счётчик оставшихся билетов. Две кассы с запасами 1 и 3 должны работать независимо. Что произойдёт на втором нажатии в первой кассе?',
    'Подготовь функцию заказа. Магазин и товар заданы заранее, количество передают позже. Проверь два заказа подряд. Почему второй не включает количество из первого?',
    'Объедини контакты по номеру телефона. При повторе оставь самое первое имя. Как изменится условие перед set?',
    'Поставь микрозадачу внутри таймера и второй таймер рядом. Предскажи порядок и проверь его в консоли. Почему новая микрозадача опережает второй таймер?',
    'Напиши firstAvailable(loaders). Запускай разные функции по очереди до первого успеха. Проверь отказ, затем 0, затем 7. Какие вызовы должны состояться? Что делать с пустым списком?',
    'Оператор отправил одну заявку дважды после тайм-аута. Опиши запрос и ответ, если первая запись уже создана. Где хранится связь между ключом и результатом?',
    'Сожми список номеров мест [3,4,4,7,9,10] в пары границ. Как представить одиночное место 7?',
    'Проверь список пользователей с числовым id и необязательным email. Как отличить отсутствие поля от значения 42?',
    'Выбери значения указанного ключа только у первой и последней строки. Как описать тип результата для пустого массива?',
    'Опиши отправку комментария со статусом ошибки и сохранённым текстом. Какая ветка нужна для повтора?',
    'Добавь отложенное вычитание. Нажми «минус позже», затем дважды «плюс». Как избежать потери кликов?',
    'Добавь редактирование темы при активном фильтре. Что должно случиться с фокусом и идентификатором?',
    'Пользователь очистил поиск до прихода старого ответа. Как убедиться, что список снова не заполнится?',
    'Перенеси сортировку из списка в родителя. Проверь, что список-сосед по-прежнему показывает исходный порядок.',
    'Сделай селектор количества непрочитанных по отделам. Какие входы должны приводить к пересчёту?',
    'Заявка сменила исполнителя. Какие два списка могут устареть, если фильтр задан по сотруднику?',
    'Сделай отложенное автосохранение с командой отмены. Каким тестом докажешь, что после отмены отправки нет?',
    'После повторного клика сервер вернул пустой список. Как проверить исчезновение ошибки и появление пустого состояния?',
    'Замени короткое имя на URL без пробелов и увеличь масштаб до 200%. Как проверить доступность действия с клавиатуры?',
    'Добавь вторую отмену для другой заявки. Как не перепутать таймеры и id?',
    'Открой карточку по ссылке в новой вкладке без истории. Как пользователь вернётся к списку с нужным фильтром?',
    'Смоделируй отказ другой команды Bridge после успешного запуска. Какая часть экрана должна остаться доступной?',
    'Вход через уведомление сразу открывает диалог. Составь сценарий возврата для случая, когда заявка уже удалена.',
    'Событие теперь содержит только изменённые поля. Как не потерять прежнюю тему при смене статуса?',
    'Повтори замер с коротким списком. Сохрани условия, поменяй только размер данных. Как изменился вывод?',
    'Одна ветка добавила сортировку, другая фильтр. Запиши сценарий, который обнаружит потерю любой из правок.',
    'Новый разработчик запускает проект без VK. Напиши три шага запуска с тестовыми данными и проверь на чистой копии.',
    'Связь исчезла во время сохранения правки. Что увидит оператор и как проверить, применил ли сервер изменение?',
    'Два экрана ждут общую загрузку. Один закрылся. Как отменить его ожидание, сохранив результат для другого?',
    'За 15 минут без конспекта добавь в проект фильтр по исполнителю. Объясни, как проверишь случай пустой очереди.'
  ]
  const bridge={
    6:'Вчера job могла завершиться ошибкой. Сегодня раздели три случая. Сеть пропала, сервер ответил 500, сервер создал запись, но ответ не дошёл. Только по тайм-ауту нельзя понять, какой из последних результатов получил сервер.',
    8:'Возьми знакомую функцию merge. JavaScript выполняет её, TypeScript заранее проверяет, есть ли у каждой строки поле id. Для начала опиши одну запись и попробуй передать строку вместо числа.',
    11:'Ты уже умеешь получить новые данные через map. React вызывает функцию заново и по её результату обновляет экран. Начни с неподвижной кнопки, затем подключи одно число и один клик.',
    15:'Сначала напиши знакомый filter для обычного массива. Селектор делает ту же работу, но читает массив из общего состояния. Только после этого подключай библиотеку.',
    17:'Вспомни проверку limit. В тесте ты сам задаёшь вход, вызываешь функцию и сравниваешь результат с ожиданием. Для таймера добавляется ещё одно действие — передвинуть часы.',
    18:'Проверяй тот же сценарий через экран. Вместо внутреннего поля error найди сообщение, которое видит оператор.',
    30:'Сначала закрой учебный код. Запиши одно действие пользователя и ожидаемый результат. Собери его целиком, только потом переходи к следующему.'
  }
  const variants={
    '1.0':['Что напечатает последний вызов?','function make(){ let n=2; return () => ++n }\nconst a=make(), b=make()\na(); a(); console.log(b())','3','5','2','У b отдельная n. Первый ++n меняет 2 на 3.'],
    '1.1':['Что напечатают таймеры?','for (let i=1;i<=2;i++) setTimeout(()=>console.log(i),0)','1, 2','3, 3','2, 2','У let в этом цикле есть отдельная переменная для каждой итерации.'],
    '2.0':['Что вернёт f(4)?','function add(x,y){return this.n+x+y}\nconst f=add.bind({n:2},3)','9','7','6','this.n равен 2. Число 3 заняло место x, а 4 попало в y.'],
    '2.1':['Что покажет сравнение?','function f(){}\nconst obj={}\nf.bind(obj)===f.bind(obj)','false','true','undefined','Каждый вызов создаёт отдельную функцию. Сохрани одну ссылку для подписки и снятия.'],
    '3.0':['В каком порядке останутся значения?', "const m=new Map([[2,'сок'],[1,'чай']])\nm.set(2,'вода')", 'вода, чай','чай, вода','сок, чай, вода','Перезапись ключа 2 не сдвигает его позицию.'],
    '3.1':['Что осталось в a?', 'const a=[4,2]\nconst b=[...a].sort((x,y)=>x-y)','[4,2]','[2,4]','[]','sort получил копию массива.'],
    '4.0':['Каков порядок?', "setTimeout(()=>console.log(1),0)\nqueueMicrotask(()=>console.log(2))\nconsole.log(3)",'3, 2, 1','2, 3, 1','3, 1, 2','Сначала обычная строка, затем микрозадача и только после этого таймер.'],
    '4.1':['Что исполнится до таймера?', 'setTimeout(()=>console.log(1),0)\nqueueMicrotask(()=>queueMicrotask(()=>console.log(2)))','Вторая микрозадача','Сразу таймер','Всегда кадр браузера','Добавленные микрозадачи обрабатываются до перехода к следующей задаче.'],
    '5.0':['Что получит вызывающий код?', "async function read(){\n try { throw Error('X') }\n catch(e){return e}\n}",'Успешный промис с объектом ошибки','Отклонённый промис','Ничего','return e завершает функцию успешно со значением e. Для отказа здесь нужен throw.'],
    '5.1':['Сколько раз запустится job при постоянном отказе?', "for(let i=0;i<3;i++){\n try {return await job()}\n catch(e){return false}\n}",'Один','Три','Четыре','return покидает всю функцию. Вторая итерация не начнётся.']
  }
  function reviewQuestion(key) {
    const [d,i]=key.split('.').map(Number)
    const stat=s.stats[key]||{}
    const regular=()=>({qa:course[d-1].qs[i],code:i===0?course[d-1].code:''})
    const variant=variants[key]
    if((stat.reviews||0)%2===1)return regular()
    if(variant){
      const [question,code,a,b,c,note]=variant
      return {qa:[question,a,b,c,note],code}
    }
    const micro=FQSteps[d]?.steps
    if(!micro)return regular()
    const step=micro[(i+Math.floor((stat.reviews||0)/2)*2)%micro.length]
    const [,intro,code,question,answers,right,note]=step
    return {qa:[question,answers[right],answers[1-right],null,note],code:intro+'\n\n'+code}
  }
  function record(d){
    s.study={...s.study}
    return s.study[d]??={}
  }
  function changed(){
    clearTimeout(saveTimer)
    saveTimer=setTimeout(()=>{saveTimer=0;save().catch(()=>{})},550)
  }
  function difficulty(d){
    if(!studied(d+'.0'))return
    const key=d+'.'+(d===5?1:0)
    const st=s.stats[key]??={wrong:0,correct:0,level:0}
    const tomorrow=dateAdd(today,1)
    if(st.level>=4)st.level=3
    st.verified=false
    if(!st.due||st.due>tomorrow)st.due=tomorrow
  }
  function attempt(day,code,report,pass){
    const data=record(day)
    const item={date:today,code:code.slice(0,3000),result:report.slice(0,550),pass}
    data.attempts=[...(data.attempts||[]),item].slice(-3)
    if(!pass)difficulty(day)
  }
  function card(){
    const total=reviews().length
    const ready=course.some((_,i)=>studied((i+1)+'.0'))
    return `<section class="one-review"><small>Через 1, 3 и 7 дней · без потери серии</small><h3>Повторение · ${total}</h3>
      <p>${!ready?'Откроется после теории.':s.bonuses?.[today]?'Бонус за сегодня получен. Можно продолжить.':'Два верных ответа на разные вопросы за день дают 10 XP.'}</p>
      ${btn('review',total?'Начать повторение →':'Потренироваться','soft',ready?'':'disabled')}</section>`
  }
  function reward(key){
    if(s.bonuses?.[today])return
    if(s.reviewRound?.date!==today)s.reviewRound={date:today,keys:[]}
    if(!s.reviewRound.keys.includes(key))s.reviewRound.keys.push(key)
    if(s.reviewRound.keys.length===2){
      s.bonuses={...s.bonuses,[today]:{questions:[...s.reviewRound.keys],mistakes:[]}}
      toast('Повторение · +10 XP')
    }
  }
  function queue(){
    const due=reviews().sort((a,b)=>s.stats[a].due.localeCompare(s.stats[b].due))
    const others=course.flatMap((_,i)=>[i+1+'.0',i+1+'.1']).filter(k=>studied(k)&&!due.includes(k))
    const earned=s.reviewRound?.date===today?s.reviewRound.keys:[]
    others.sort((a,b)=>Number(earned.includes(a))-Number(earned.includes(b))||(s.stats[a]?.reviews||0)-(s.stats[b]?.reviews||0))
    return [...due,...others.slice(0,Math.max(0,2-due.length))].slice(0,5)
  }
  function metrics(){
    const data=Object.values(s.study||{})
    const free=data.filter(x=>x.method==='Самостоятельно').length
    const tried=data.filter(x=>x.method).length
    const confirmed=course.filter((_,i)=>[0,1].every(n=>s.stats[(i+1)+'.'+n]?.verified)).length
    const mock=s.mocks.at(-1)
    return `<details class="workbox"><summary>Мои навыки и ошибки</summary>
      <div class="statsrow"><div><small>Завершено дней</small><b>${count()} / 30</b></div><div><small>Оба вопроса закреплены</small><b>${confirmed} / 30 тем</b></div><div><small>Самостоятельно · самооценка</small><b>${tried?free+' из '+tried:'Нет отметок'}</b></div><div><small>Последнее интервью · самооценка</small><b>${mock?mock.score+'/5':'Ещё не было'}</b></div></div>
      <p>Закрепление учитывается после верных ответов на оба вопроса дня в разных сессиях с интервалом. Это учебный ориентир. Готовность к интервью оцени по пробным раундам и защите проекта.</p>
      ${course.map((l,i)=>{
        const d=i+1, rec=s.study?.[d]||{}
        if(!studied(d+'.0'))return ''
        const stats=[0,1].map(n=>s.stats[d+'.'+n]).filter(Boolean)
        const due=stats.map(st=>st.due).filter(Boolean).sort()[0]
        const errors=stats.filter(st=>st.lastError).map(st=>esc((st.lastQuestion||'')+' — '+st.lastError))
        return '<div class="evidence">'+btn('go lesson/'+d+'/2',d+'. '+esc(l.title),'text')+'<br>'+esc(rec.method||'Знакомство')+(rec.why?.trim()?' · Есть объяснение':'')+(stats.length===2&&stats.every(st=>st.verified)?' · Закреплено':'')+(due?' · '+formatDate(due):'')+(errors.length?'<br>Ошибочные ответы — '+errors.join(', '):'')+'</div>'
      }).join('')}</details>`
  }

  const cases=[
    ['Ошибка, затем успех',[[1,'i = 0 · лимит 2','Начинается первая итерация.'],[3,'запуск №1 → ожидание','await ждёт результат именно этого вызова.'],[4,'отказ E1 → catch','Отклонённый промис передал ошибку в catch.'],[5,'last = E1','Присваивание не завершает функцию.'],[1,'i = 1 · 1 < 2','После i++ может начаться новая попытка.'],[3,'запуск №2 → false','false — успешное значение.'],[3,'return false','Выход из всей функции. До throw не дошли.']]],
    ['Оба вызова упали',[[1,'i = 0','Первая попытка разрешена.'],[3,'запуск №1 → отказ E1','await передаёт отказ в catch.'],[5,'last = E1','Сохраняем объект ошибки.'],[1,'i = 1','Лимит ещё не исчерпан.'],[3,'запуск №2 → отказ E2','Переходим в catch второй раз.'],[5,'last = E2','Заменяем старую ошибку новой.'],[1,'i = 2 · 2 < 2 ложно','Третьего запуска не будет.'],[8,'throw E2','Наружу уходит отказ с той же ошибкой. return E2 дал бы успех с объектом ошибки.']]],
    ['Ранний return',[[1,'i = 0','Есть две попытки.'],[3,'запуск №1 → отказ E1','Управление перешло в catch.'],[5,'return E1','Вызов завершился успешно с объектом ошибки. Повтора не будет, хотя лимит остался.']]]
  ]
  function trace(host){
    let which=0,pos=0
    function draw(){
      const frames=cases[which][1], [n,vars,why]=frames[pos]
      const lines=['let last','for (let i = 0; i < 2; i++) {','  try {','    return await read()','  } catch (e) {',which===2?'    return e':'    last = e','  }','}','throw last']
      host.innerHTML=`<p>Учебный пример внутри async-функции. read() читает данные. Это подготовленные шаги, твой код не выполняется.</p><select aria-label="Сценарий выполнения">${cases.map(([name],i)=>'<option '+(i===which?'selected':'')+'>'+name+'</option>').join('')}</select>
        <div class="tracecode">${lines.map((l,i)=>'<span class="'+(n===i?'focusline':'')+'">'+(i+1)+'  '+esc(l)+'</span>').join('')}</div>
        <output aria-live="polite">${vars}</output><p>${why}</p><div class="toolrow"><button ${pos?'':'disabled'}>← Назад</button>${pos+1} / ${frames.length}<button>${pos===frames.length-1?'Сначала':'Далее →'}</button></div>`
      host.querySelector('select').onchange=e=>{which=e.target.selectedIndex;pos=0;draw()}
      const [back,next]=host.querySelectorAll('button')
      back.onclick=()=>{pos--;draw()}
      next.onclick=()=>{pos=(pos+1)%frames.length;draw()}
    }
    draw()
  }
  function practice(panel,d,path){
    const [title,intro,sample,question,answer,...steps]=path
    const data=s.study?.[d]||{}, l=course[d-1]
    const field=(key,label,placeholder)=>`<label>${label}<textarea data-studyfield="${key}" maxlength="1500" rows="3" placeholder="${esc(placeholder)}">${esc(data[key]||'')}</textarea></label>`
    const planner=document.createElement('div')
    planner.className='workbox'
    planner.innerHTML=`<strong>Сначала своими словами</strong>
      <p>${esc(l.goal)}</p>
      ${field('plan','Как бы ты это сделал без кода?','Что дано? Что сделать сначала? Когда остановиться?')}
      <small>Мысли сохраняются отдельно от решения. Их можно разобрать с наставником.</small>
      <div class="toolrow"><select aria-label="С чем помочь">
      <option>Не знаю, с чего начать</option><option>Не понимаю условие</option><option>Не понимаю конструкцию</option><option>Код работает неправильно</option></select>
      <button class="ask">Объясни проще</button></div><div class="hintsteps" aria-live="polite"></div>
      ${d===5?'<details class="workbox trace"><summary>Разобрать выполнение по строкам</summary><div></div></details>':''}`
    panel.querySelector('.mini').before(planner)
    if(d===5)trace(planner.querySelector('.trace div'))
    if(d===6){
      planner.insertAdjacentHTML('beforeend','<details><summary>Почему одного ID на клиенте мало?</summary><p>Представь, что сервер создал заявку №42, а ответ потерялся. Клиент не знает, дошла ли команда. Для одной операции при повторе он передаёт прежний ключ. Сервер должен распознать этот ключ и вернуть результат первой операции без создания второй заявки. Для другого действия нужен новый ключ. Это поведение надо согласовать с API.</p></details>')
    }
    const hint=planner.querySelector('.ask'),reason=planner.querySelector('select'),out=planner.querySelector('.hintsteps')
    const example=d===2?["const plus = (a,b) => a+b\nconst f = plus.bind(null,2)\nf(5)",'Первое число уже задано при bind. При вызове f(5) заполняется второе.']:[FQSteps[d].steps[1][2],FQSteps[d].steps[1][6]]
    let level=0
    reason.onchange=()=>{level=0;out.replaceChildren();hint.disabled=false;hint.textContent='Объясни проще'}
    function log(name){
      const live=record(d)
      live.hints={...live.hints,[name]:(live.hints?.[name]||0)+1}
      changed()
    }
    hint.onclick=()=>{
      const n=reason.selectedIndex
      const directions=[question,intro,'Что вернёт самая маленькая операция в примере? '+question,'На каком минимальном входе результат отличается от ожидаемого? '+l.criteria[0]]
      const scaffold=d===5?'for (let i = 0; i < …; i++) {\n  try { … } catch (error) { … }\n}\n// Что произойдёт после цикла?':l.starter||FQStarter(d)||l.code
      const levels=[esc(directions[n]),esc(steps[0]),'<pre>'+esc(example[0])+'</pre><p>'+esc(example[1])+'</p>','<pre>'+esc(scaffold)+'</pre><p>'+esc(steps[1])+'</p>',steps.map((v,i)=>'<p>'+(i+1)+'. '+esc(v)+'</p>').join('')+'<p>'+esc(l.hint)+'</p>']
      const section=document.createElement('div')
      section.className='evidence'
      section.innerHTML='<b>Подсказка '+(level+1)+' из 5</b><p>'+levels[level]+'</p>'
      out.append(section)
      log(reason.value+' · '+(++level))
      record(d).maxHint=Math.max(record(d).maxHint||0,level)
      if(level>=3)difficulty(d)
      hint.disabled=level===5
      hint.textContent=['Объясни проще','Показать логику','Показать пример','Каркас','Подробный разбор','Разбор открыт'][level]
    }
    const prediction=panel.querySelector('.predict details')
    prediction.insertAdjacentHTML('beforebegin',field('prediction','Твой прогноз и причина','Я думаю, что … потому что …'))
    if(bridge[d])panel.querySelector('.coach-top').insertAdjacentHTML('afterend','<p class="location-note">'+esc(bridge[d])+'</p>')
    const route=panel.querySelector('.route-list')
    const routeBox=document.createElement('details')
    routeBox.className='workbox'
    routeBox.innerHTML='<summary>Сравнить свой план с ориентиром</summary>'
    route.before(routeBox)
    routeBox.append(route)
    panel.addEventListener('toggle',e=>{
      if(!e.target.open)return
      if(e.target===routeBox)log('Ориентир плана')
      if(e.target===prediction)log('Сверка прогноза')
      if(e.target.matches('.mini details'))log('Разминка · '+e.target.querySelector('summary').textContent)
      if(e.target.matches('.trace'))log('Трассировка')
    },true)
    const after=document.createElement('details')
    after.className='workbox'
    after.id='reflection'
    after.open=!!s.runs[d]?.pass
    after.innerHTML=`<summary>После решения · объясни и попробуй без опоры</summary>
      <p>Почему сработал твой подход? Как ты проверил критерий «${esc(l.criteria[0])}»?</p>
      ${field('why','Моё объяснение','Попробуй объяснить как коллеге')}
      <label>Как решил? <select data-studyfield="method">${['','С подсказкой','Самостоятельно','Пока не получается'].map(m=>'<option value="'+m+'" '+(data.method===m?'selected':'')+'>'+(m||'Выбери ответ')+'</option>').join('')}</select></label>
      <p><b>Похожая задача</b></p><p>${esc(transfer[d])}</p>
      ${field('transfer','Проверка на новом примере','Напиши код или объясни свой ход мысли')}
      <small>Самопроверка и разбор с наставником. Без автоматической оценки и без штрафа за подсказки.</small>`
    panel.closest('.lesson').querySelector('.tail')?.before(after)
    const history=document.createElement('details')
    history.className='workbox'
    history.id='tries'
    after.before(history)
    showHistory(d)
    for(const field of [...panel.querySelectorAll('[data-studyfield]'),...after.querySelectorAll('[data-studyfield]')]){
      field.oninput=()=>{
        record(d)[field.dataset.studyfield]=field.value
        if(field.value==='Пока не получается')difficulty(d)
        changed()
      }
    }
    if(d===5){
      const shortcut=document.createElement('button')
      shortcut.className='text'
      shortcut.textContent='Разобрать выполнение примера ↑'
      shortcut.onclick=()=>{const el=planner.querySelector('.trace');el.open=true;el.scrollIntoView({block:'center'})}
      document.querySelector('.lab')?.after(shortcut)
    }
  }
  function showHistory(d){
    const history=$('#tries')
    if(!history || location.hash!=='#lesson/'+d+'/2')return
    const attempts=s.study?.[d]?.attempts||[]
    history.hidden=!attempts.length
    history.innerHTML='<summary>Последние проверки кода · '+attempts.length+'</summary>'+[...attempts].reverse().map(a=>'<p>'+esc(a.date)+' · '+(a.pass?'Пройдено':'Нужна правка')+'</p><pre>'+esc(a.result)+'</pre><details><summary>Код на момент проверки · до 3000 символов</summary><pre>'+esc(a.code)+'</pre></details>').join('')
    if(s.runs[d]?.pass && $('#reflection'))$('#reflection').open=true
  }
  const additions={
    5:[
      ['Граница цикла','Сделай ровно n попыток. При n = 0 цикл не должен начинаться.','count(3) → 3','function count(n) {\n  let calls = 0\n  for (let i = 0; ???; i++) calls++\n  return calls\n}','return count(0)===0 && count(1)===1 && count(3)===3','При старте с нуля последняя попытка имеет номер n − 1.','Проверь i = 0, 1, 2, 3 для n = 3. В каком месте условие должно стать ложным? Для i++ нужен let.'],
      ['Вернуть или выбросить','Сохрани исходную ошибку при отказе. Успешное значение функция уже возвращает.','При ошибке внешний catch должен получить тот же объект.','async function read(job) {\n  try { return await job() }\n  catch (err) { ??? }\n}',"const e=Error('сбой');try {await read(()=>Promise.reject(e));return false} catch(x){return x===e && await read(()=>false)===false}",'return err означает успешное завершение.','Используй throw с исходным объектом. Новый Error создаст другую ссылку.']
    ]
  }
  function rest(){
    if(s.studyDays?.[today])return '<p class="notice">Сегодня день закрепления. Расписание продолжится завтра, серия сохранена.</p>'
    if(!s.start || !count() || count()>=30 || count()!==numberDays()-1 || numSteps(next()) || !s.bonuses?.[today])return ''
    return '<details class="workbox"><summary>Оставить сегодня для закрепления</summary><p>Бонус уже получен. Можно перенести следующий урок и все будущие даты на один день. Пройденные дни и серия сохранятся. Новых XP за перенос нет.</p>'+btn('studyDay','Перенести следующий урок на завтра','soft')+'</details>'
  }
  async function pause(){
    if(!rest() || s.studyDays?.[today] || !confirm('Сегодня только закрепление? Ближайший урок и оставшееся расписание сдвинутся на один день.'))return
    s.studyDays={...s.studyDays,[today]:next()}
    await save()
    render(false)
  }
  return {pause,rest,metrics,card,queue,reward,reviewQuestion,attempt,difficulty,practice,showHistory,additions}
})()
