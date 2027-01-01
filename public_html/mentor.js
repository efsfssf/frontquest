'use strict'
window.FQMentor = (() => {
  const bindSteps = [
    ['Кто говорит?', 'Объект — это набор данных. Здесь name хранит имя, а say — функция внутри объекта. Такую функцию называют методом. В последней строке посмотри, что стоит слева от точки.',
     "const dog = {\n  name: 'Шарик',\n  say() { return this.name }\n}\ndog.say()", 'Что вернёт dog.say()?', ['Шарик','dog','undefined'],0,
     'В вызове dog.say() слово this указывает на dog. Подставь dog вместо this только для этого вызова. Получится dog.name, то есть «Шарик».'],
    ['Одна функция, два объекта','У функции нет постоянного хозяина только потому, что мы написали её в каком-то месте. Здесь одна и та же обычная функция попала в два объекта.',
     "function say() { return this.name }\nconst cat = { name: 'Барсик', say }\nconst dog = { name: 'Шарик', say }\ncat.say()", 'Чьё имя получим?', ['Шарик','Барсик','Оба имени'],1,
     'Смотри на вызов cat.say(). Сейчас this — cat. Если поменять только последнюю строку на dog.say(), получится «Шарик».'],
    ['Что значит «потерять this»','Скобки запускают функцию. Без скобок можно сохранить саму функцию в переменную. При этом объект, из которого её достали, за ней автоматически не закрепляется.',
     "'use strict'\nconst cat = { name: 'Барсик', say() { return this.name } }\nconst speak = cat.say\nspeak()", 'Какой объект указан перед speak() в последней строке?', ['cat','Никакой'],1,
     'В последней строке нет cat. В строгом режиме this у такой обычной функции равен undefined, и чтение this.name вызовет ошибку. Это бывает, когда метод передают кнопке как обработчик.'],
    ['bind — подготовить вызов на потом','В записи say.bind(cat) функция say остаётся прежней. В результате получаем новую функцию. Когда её вызовут, внутри say значением this будет cat.',
     "function say() { return this.name }\nconst cat = { name: 'Барсик' }\nconst speak = say.bind(cat)",'Что сейчас в speak?', ['Строка «Барсик»','Объект cat','Функция, которую можно вызвать'],2,
     'Пока имя никто не читал. Добавь speak() — и тогда получишь «Барсик». bind запоминает сам объект, поэтому при смене cat.name функция прочитает новое имя.'],
    ['Зачем ещё call и apply?', 'Вчера в limit ты уже использовал apply. Все три метода позволяют указать this. Разница в моменте запуска и способе передачи остальных значений.',
     "function add(n) { return this.x + n }\nconst box = { x: 5 }\nadd.call(box, 2)     // 7 сразу\nadd.apply(box, [2])  // 7 сразу\nconst later = add.bind(box)\nlater(3)",'Сколько вернёт последняя строка?', ['7','8','Функцию'],1,
     'later(3) вызывает add для box. Получается 5 + 3. В apply аргументы лежат в массиве, в call идут по одному, bind позволяет отложить вызов.'],
    ['Где искать поле?', 'Object.create(base) создаёт новый объект. Если своего поля у него нет, JavaScript ищет его в base. Это и есть первый шаг поиска по цепочке прототипов.',
     "const base = { title: 'Все' }\nconst child = Object.create(base)\nchild.title = 'Новые'\nchild.title", 'Что прочитаем после присваивания?', ['Новые','Все'],0,
     'Сначала проверяется сам child. Поле title уже есть, поэтому до base.title поиск не дойдёт. Если убрать присваивание, получится «Все».'],
    ['Собираем вопрос из теста','Два отдельных вопроса. Где написана функция read? Какой объект она получит в this при вызове?',
     "const base = { title: 'Все', read() { return this.title } }\nconst child = Object.create(base)\nchild.title = 'Новые'\nconst read = child.read.bind(child)\nread()", 'Что изменится, если заменить только bind(child) на bind(base)?', ['Всегда будут «Новые»','Было «Новые», станет «Все»','Всегда будет «Все»'],1,
     'Метод найден в base. В исходном варианте bind(child) закрепил child, поэтому читается child.title. При bind(base) читается base.title. Место, где написали метод, в обоих случаях одно.'],
    ['Зачем хранить результат bind?', 'Когда кнопка запоминает обработчик, ей нужна конкретная функция. Два вызова bind создают две разные функции, даже если передать одинаковый объект.',
     "const handler = read.bind(child)\nbutton.addEventListener('click', handler)\nbutton.removeEventListener('click', ???)",'Что поставить вместо ??? при тех же настройках подписки?', ['handler','read.bind(child)','read'],0,
     'Передай сохранённый handler с тем же значением capture. Повторный bind создаст другую функцию, и прежний обработчик останется. Правило про смену this относится к обычным функциям. У стрелок this берётся снаружи.']
  ]
  const stepsFor = day => day===2 ? bindSteps : FQSteps[day].steps
  function intro(day) {
    return `<div class="learn-box" id="micro"><div class="learn-top"><strong>С нуля · ${stepsFor(day).length} шагов</strong><small>Можно ошибаться · без оценки</small></div><div id="micro-body"></div></div>`
  }
  function teach(day) {
    const basics=stepsFor(day)
    const progress=()=>s.micro?.['d'+day] || {}
    const mark=i=>progress()['q'+i]?.passed
    const caption=()=>basics.filter((_,j)=>mark(j)).length+' из '+basics.length+' разобрано · без оценки'
    $('#micro small').textContent=caption()
    const target = $('#micro-body')
    if (!target) return
    function show(i) {
      const [name,info,code,question,options,right,note] = basics[i]
      target.innerHTML = `<div class="learn-dots">${basics.map((_,j)=>`<button aria-label="Шаг ${j+1}" aria-current="${i===j?'step':'false'}">${mark(j)?'✓ ':''}${j+1}</button>`).join('')}</div>
        <div class="learn-split"><div><h2>${esc(name)}</h2><p>${esc(info)}</p><pre>${esc(code)}</pre></div>
        <div class="learn-answer"><strong>${esc(question)}</strong>${options.map(x=>`<button class="option">${esc(x)}</button>`).join('')}<div role="status"></div></div></div>
        <div class="learn-top"><button class="text prev" ${i?'':'disabled'}>← Назад</button><button class="soft advance">${i===basics.length-1?(s.steps[day]?.[0]?'К тесту':'К конспекту'):'Далее →'}</button></div>`
      const move = j => {show(j);$('#micro').scrollIntoView({block:'start'})}
      target.querySelectorAll('.learn-dots button').forEach((b,j)=>b.onclick=()=>move(j))
      const optionsUI=target.querySelectorAll('.option')
      optionsUI.forEach((button,j)=>button.onclick=()=>{
        button.classList.add(j===right?'good':'bad')
        target.querySelector('[role=status]').textContent=(j===right?'Да. ':'Давай разберём. ')+note
        button.disabled=true
        if(j!==right)FQLab.difficulty(day)
        const slot = 'q'+i
        const before = progress()[slot] || {errors:0}
        const passed = before.passed || j===right
        const item = {passed,errors:before.errors+(j===right?0:1)}
        s.micro={...s.micro,['d'+day]:{...progress(),[slot]:item}}
        if(passed) target.querySelectorAll('.learn-dots button')[i].textContent='✓ '+(i+1)
        $('#micro small').textContent=caption()
        save().catch(()=>{})

      })
      target.querySelector('.prev').onclick=()=>move(i-1)
      target.querySelector('.advance').onclick=()=>i===basics.length-1?(s.steps[day]?.[0]?go('lesson/'+day+'/1'):$('#micro').nextElementSibling.scrollIntoView()):move(i+1)
    }
    show(Math.max(0,basics.findIndex((_,j)=>!mark(j))))
  }

  const stages = [
    [16,'Покажи одну заявку','Пользователь написал «Не приходят уведомления». Покажи тему и текущий статус на экране. Начни только со статической карточки.','Внутри App замени заголовок на разметку карточки. Затем добавь useState и кнопку смены статуса.', ['Вижу тему и статус','По клику статус меняется с «Открыта» на «Закрыта» и обратно']],
    [18,'Создай очередь','Выведи массив заявок и форму создания. Каждая новая заявка получает собственный id.', 'Сначала отрисуй массив через map. Добавление делай в onSubmit, проверяя trim().', ['Две заявки с одинаковой темой закрываются независимо','Пустая строка не добавляется, поле очищается после успешного ввода']],
    [19,'Найди нужное','Добавь поиск по теме, фильтр открытых и счётчик. Затем реализуй изменение темы и удаление по id. Исходный массив должен оставаться целым.', 'Вычисляй видимые строки из полного списка и условий. В этом файле достаточно filter.', ['Запрос « БАГ » находит «Баг»','После сброса фильтра все заявки на месте']],
    [20,'Справься со сбоем','Имитируй загрузку. Первая попытка через полсекунды завершается ошибкой, повтор показывает данные. Настоящая сеть здесь не нужна.', 'Используй setTimeout. Различай загрузку, ошибку и готовый результат. При повторе очисти ошибку.', ['При загрузке нельзя дважды запустить повтор','После повтора ошибка исчезает, появляются заявки']],
    [24,'Открой подробности','При выборе заявки покажи карточку с описанием. Добавь возврат к списку, сохрани поиск и проверь мобильный вид.', 'Храни id выбранной строки отдельно. Для стилей в одном файле подойдёт style={{...}}.', ['Клавишей Tab можно добраться до кнопок','Длинная тема помещается в узком превью и после возврата фильтр сохранён']],
    [28,'Прими обновление','Добавь кнопку «Пришло событие». По нажатию приходит целая запись с id и номером версии. Обновляй заявку только более свежей версией.', 'Примени к состоянию правило из задачи дня 24. Для теста отправь версии 2, 2, 1 в таком порядке.', ['Повтор события не создаёт дубликат','Старая версия не меняет новую, а незнакомый id добавляется']],
    [30,'Финал · очередь обращений с нуля','Представь, что заказчик попросил рабочий прототип. Создай приложение в пустом файле App.tsx. Оператор должен добавить заявку, найти её, открыть подробности, закрыть и снова открыть. Покажи счётчик открытых, пустой результат поиска и повтор при ошибке загрузки. Используй тестовые данные. В конце объясни структуру состояния и два сложных случая.', '', ['Добавление, поиск и смена статуса работают вместе, пробелы отклоняются','После сбоя доступен повтор, при пустом поисковом результате есть сообщение','На узком экране всё доступно, я могу объяснить устройство программы без подсказки']]
  ]
  const projectKey = n => n===7?'projectFinal':'projectApp'
  const starter = `import React, { useState } from 'react'

export default function App() {
  return <main>
    <h1>Очередь поддержки</h1>
    {/* Здесь появится первая заявка */}
  </main>
}`
  const checked = (n,j)=>!!s.projectChecks?.[n+'-'+j]
  const passed = n=>stages[n-1][4].every((_,j)=>checked(n,j))
  const completed = ()=>stages.filter((_,i)=>passed(i+1)).length
  const current = ()=>Math.min(7,1+stages.findIndex((_,i)=>!passed(i+1)) || 7)
  const stage = n=> Number.isInteger(n) && n>=1 && n<=7 ? n : current()
  function cards(){
    return `<div class="learn-cards">
      ${FQLab.card()}
      <section><small>Проект · ${completed()} из 7</small><h3>Очередь поддержки</h3><p>Собери своё приложение на React и TypeScript. Начни после урока 16.</p>
      ${btn('go project/'+current(),'Открыть проект →','soft')}</section></div>`
  }
  function project(d){
    const n=stage(d), [day,name,task,tip,checks]=stages[n-1], key=projectKey(n)
    const code=s.drafts[key] ?? (n===7?'':starter)
    return `<article class="card lesson project">
      ${back('plan','К плану')}<div class="learn-top">${pill('Очередь поддержки · '+completed()+' из 7')}<small>React + TypeScript · самопроверка</small></div>
      <div class="learn-dots">${stages.map((x,i)=>btn('go project/'+(i+1),(passed(i+1)?'✓ ':'')+(i===6?'Финал':i+1),'', 'title="'+x[1]+'" aria-current="'+(n===i+1?'step':'false')+'"')).join('')}</div>
      <h1>${name}</h1><p>${task}</p>
      <small>${n===7?'Отдельный файл · учебный код сохранён отдельно. Экспортируй App по умолчанию.':'Этапы 1–6 используют один файл. Продолжай свой предыдущий код.'} Рекомендуется после дня ${day}. Встроены React и хуки, без внешних пакетов и API. Код доступен наставнику через MCP. Не вставляй секреты.</small>
      ${tip?'<details class="walkthrough"><summary>Если не знаю, с чего начать</summary><p>'+tip+'</p>'+btn('go lesson/'+day+'/0','Вернуться к теме','text')+'</details>':''}
      <label class="editor"><span class="flex">App.tsx<small id="saving"></small></span><textarea data-draft="${key}" maxlength="40000" spellcheck="false">${esc(code)}</textarea></label>
      <div class="learn-top">${btn('exportApp '+n,'Скачать App.tsx','soft')}${btn('guideHelp '+n,'Попросить разбор','text')}</div>
      <details class="workbox"><summary>Довести до портфолио · в отдельном репозитории</summary>
    <p>Скачай App.tsx. Перенеси его в локальный React-проект с TypeScript. Эти проверки выполняются вне встроенного превью.</p>
    ${['Редактирование и удаление по id. Проверь два одинаковых заголовка.','API и ошибки. Отключи сеть, повтори запрос и проверь, что запись не дублируется.','Прямой вход в /tickets/7 и возврат с сохранением фильтра.','Vitest и Testing Library. Проверь отправку формы и восстановление после ошибки.','Проверь узкую ширину, клавиатуру и фокус после удаления.','Git и README. Опиши запуск, тесты и сборку, проверь по чистой копии.'].map((item,i)=>'<label class="tick"><input type="checkbox" data-portfolio="'+i+'" '+(s.portfolio?.[i]?'checked':'')+'>'+item+'</label>').join('')}</details>
    <h3>Проверь в превью</h3>${checks.map((t,j)=>`<label class="tick"><input type="checkbox" data-stage="${n}-${j}" ${checked(n,j)?'checked':''}>${t}</label>`).join('')}
      <p class="sub">Отмечай только то, что проверил сам. Это отдельная практика без влияния на серию.</p>
      ${btn(n===7?'go home':'go project/'+(n+1),n===7?'На главную':'Следующий этап →','primary')}
      </article>`
  }
  async function checkStage(input){
    const [n]=input.dataset.stage.split('-').map(Number)
    const code=(s.drafts[projectKey(n)]||'').trim()
    if(input.checked && (!code || code===starter.trim())) {
      input.checked=false
      return toast('Сначала напиши свой код и проверь его в превью.')
    }
    s.projectChecks={...s.projectChecks,[input.dataset.stage]:input.checked}
    await save()
    if(currentView==='project' && input.isConnected){
      const badge=$('.project .learn-top')
      badge.firstElementChild.textContent='Очередь поддержки · '+completed()+' из 7'
      const item=$('.project .learn-dots').children[n-1]
      item.textContent=(passed(n)?'✓ ':'')+(n===7?'Финал':n)
    }
  }
  function exportApp(d){
    const file=new Blob([$('.project textarea').value],{type:'text/plain;charset=utf-8'})
    const a=document.createElement('a')
    a.href=URL.createObjectURL(file)
    a.download='App.tsx'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
  function help(n){
    const day=stages[n-1][0]
    modal('<h2>Разбор проекта</h2><p>Отправь в чат после сохранения файла.</p><textarea id="prompt" readonly>'+esc('FrontQuest, прочитай get_day за день '+day+'. Посмотри project и мой код этапа '+n+' «'+stages[n-1][1]+'». Сначала проверь, каких знаний мне не хватает. Дай короткий пример на другой теме и один следующий шаг без готового решения.')+'</textarea>'+btn('copy','Скопировать','primary'))
  }

  return {cards,project,checkStage,exportApp,help,intro,teach}
})()
