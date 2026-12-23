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
    [11,'Покажи одну заявку','Пользователь написал «Не приходят уведомления». Покажи тему и текущий статус на экране. Начни только со статической карточки.','Внутри App замени заголовок на разметку карточки. Затем добавь useState и кнопку смены статуса.', ['Вижу тему и статус','По клику статус меняется с «Открыта» на «Закрыта» и обратно']],
    [12,'Создай очередь','Выведи массив заявок и форму создания. Каждая новая заявка получает собственный id.', 'Сначала отрисуй массив через map. Добавление делай в onSubmit, проверяя trim().', ['Две заявки с одинаковой темой закрываются независимо','Пустая строка не добавляется, поле очищается после успешного ввода']],
    [15,'Найди нужное','Добавь поиск по теме, фильтр открытых и счётчик. Исходный массив должен оставаться целым.', 'Вычисляй видимые строки из полного списка и условий. В этом файле достаточно filter.', ['Запрос « БАГ » находит «Баг»','После сброса фильтра все заявки на месте']],
    [18,'Справься со сбоем','Имитируй загрузку. Первая попытка через полсекунды завершается ошибкой, повтор показывает данные. Настоящая сеть здесь не нужна.', 'Используй setTimeout. Различай загрузку, ошибку и готовый результат. При повторе очисти ошибку.', ['При загрузке нельзя дважды запустить повтор','После повтора ошибка исчезает, появляются заявки']],
    [20,'Открой подробности','При выборе заявки покажи карточку с описанием. Добавь возврат к списку, сохрани поиск и проверь мобильный вид.', 'Храни id выбранной строки отдельно. Для стилей в одном файле подойдёт style={{...}}.', ['Клавишей Tab можно добраться до кнопок','Длинная тема помещается в узком превью и после возврата фильтр сохранён']],
    [24,'Прими обновление','Добавь кнопку «Пришло событие». По нажатию приходит целая запись с id и номером версии. Обновляй заявку только более свежей версией.', 'Примени к состоянию правило из задачи дня 24. Для теста отправь версии 2, 2, 1 в таком порядке.', ['Повтор события не создаёт дубликат','Старая версия не меняет новую, а незнакомый id добавляется']],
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
      <section><small>Бонус · 3–5 минут</small><h3>Вспомнить пройденное</h3><p>${count()?'Два вопроса по завершённым дням. Пропуск не влияет на серию.':'Откроется после первого завершённого дня.'}</p>
      ${btn('repeatBonus',s.bonuses?.[today]?'Ещё раз · бонус получен':'Повторить · +10 XP','soft',count()?'':'disabled')}</section>
      <section><small>Проект · ${completed()} из 7</small><h3>Очередь поддержки</h3><p>Собери своё приложение на React и TypeScript. Начни после дня 11.</p>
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

  // A short optional round. Only completed days are eligible.
  let round
  const extra=[
    ['Сколько раз запустится fn?', 'const f = limit(fn, 1)\nf()\nf()', ['Один раз','Два раза','Ни разу'],0,'Обёртку вызвали дважды, но попытка только одна.'],
    ['Чему равен this внутри show?', "function show() { return this.name }\nconst cat = {name:'Мурка'}\nshow.apply(cat, [])",['show','cat','[]'],1,'У apply первым аргументом идёт объект для this. Второй аргумент — массив значений.'],
    ['Что увидит таймер первого рендера?', 'function handleClick() {\n  setTimeout(() => console.log(count), 1000)\n}\n// При клике count = 2. Затем новый рендер с count = 3.', ['2','3','undefined'],0,'Обработчик создан при count = 2. Замыкание читает значение того рендера. Новый рендер создаёт другую переменную.'],
    ['Что вернёт вызов?', "function label() { return this.title }\nconst show = label.bind({title:'Архив'})\nshow()", ['Функцию','Архив','undefined'],1,'bind возвращает функцию show. Скобки в show() запускают её с закреплённым объектом.']
  ]
  function startRound(){
    const availableKeys=course.flatMap((_,i)=>done(i+1)?[i+1+'.0',i+1+'.1']:[])
    const rank=k=>{
      const v=s.stats[k]
      return (v?.due && v.due<=today?4:0)+(v?.wrong?2:0)+Math.random()
    }
    const keys=availableKeys.map(k=>[k,rank(k)]).sort((a,b)=>b[1]-a[1])
    if(!keys.length)return null
    const first=keys[0][0]
    const d=Number(first.split('.')[0])
    const normal=k=>{
      const [day,index]=k.split('.').map(Number)
      const l=course[day-1], qa=l.qs[index]
      return [qa[0], index?'':l.code,qa.slice(1,4),0,qa[4],day,k]
    }
    const newer=keys.find(([k])=>!k.startsWith(d+'.'))
    const special=d===1?Math.floor(Math.random()*3):3
    const second=d<=2 ? [...extra[special],d,'bonus-'+special] : normal((newer||keys[1])[0])
    return {questions:[normal(first),second],i:0,wrong:[],date:today}
  }
  function bonus(){
    if(!round || round.date!==today)round=startRound()
    if(!round)return '<section class="narrow">'+back('home','На главную')+'<p>Сначала заверши один учебный день.</p></section>'
    const q=round.questions[round.i]
    if(!q)return '<section class="narrow"><article class="card lesson">'+pill(round.earned?'+10 XP':'Бонус за сегодня уже получен')+'<h1>Оба вопроса разобраны</h1><p>'+(round.wrong.length?'С повторной попытки — '+round.wrong.length+'. Вернись к объяснениям завтра.':'Оба ответа верные с первой попытки.')+'</p>'+btn('go home','На главную','primary')+' '+btn('repeatBonus','Ещё раз','text')+'</article></section>'
    const [question,code,options,right,note,day]=q
    if(!round.order){
      round.order=[0,1,2]
      for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[round.order[i],round.order[j]]=[round.order[j],round.order[i]]}
    }
    return `<section class="narrow">${back('home','На главную')}<article class="card lesson">
      ${pill('Бонус · '+(round.i+1)+' из 2 · день '+day)}<h1>${esc(question)}</h1>
      <small>Два верных ответа · +10 XP один раз в день. Ошибки можно исправить. Серия не меняется.</small>
      ${code?'<pre>'+esc(code)+'</pre>':''}
      ${round.order.map(j=>btn('answerBonus '+j,esc(options[j]),'option '+(round.answer===j?(right===j?'good':'bad'):''),round.answer===right?'disabled':'')).join('')}
      ${round.answer!==undefined?'<p class="notice">'+(round.answer===right?'Верно. ':'Попробуй ещё раз. ')+esc(note)+'</p>':''}
      ${round.answer===right?btn('advanceBonus',round.i?'Завершить':'Далее','primary'):''}
      </article></section>`
  }
  function answer(j){
    if(!round || !round.questions[round.i])return
    const q=round.questions[round.i]
    if(round.answer===q[3])return
    round.answer=j
    if(j!==q[3]&&!round.wrong.includes(q[6]))round.wrong.push(q[6])
    render(false)
  }
  async function advance(){
    if(!round||!round.questions[round.i]||round.answer!==round.questions[round.i][3])return
    round.i++
    round.answer=round.order=undefined
    if(round.i===2 && !s.bonuses?.[today] && round.date===today){
      for(const q of round.questions){
        const key=q[6]
        if(key.startsWith('bonus-'))continue
        const v=s.stats[key] ??= {wrong:0,correct:0,level:0}
        if(round.wrong.includes(key)){
          v.wrong++
          v.level=0
          v.due=today
        }else{
          v.correct++
          if(v.level<4 && (!v.due || v.due<=today)){
            v.level++
            v.due=v.level<=3?dateAdd(today,[0,1,3,7][v.level]):null
          }
        }
      }
      s.bonuses={...s.bonuses,[today]:{questions:round.questions.map(q=>q[6]),mistakes:round.wrong}}
      await save()
      round.earned=true
    }
    render()
  }
  function reset(){round=null;go('bonus')}
  return {cards,project,checkStage,exportApp,help,intro,teach,bonus,answer,advance,reset}
})()
