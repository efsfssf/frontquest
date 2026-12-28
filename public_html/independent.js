'use strict'
const FQSolo = (() => {
  // Each row is a fresh contract. Only the first example appears before a run.
  const groups = [
    ['Условие и накопление',8,
      'Представь, что считаешь красные карточки. До начала их ноль. Синяя ничего не меняет, красная увеличивает счёт. Только после последней карточки отдаёшь ответ. Проверь на пустой стопке и на синей перед красной.',
      [
        ['positive','Сколько чисел строго больше нуля?', [[-1,0,3,2],2],[[],0],[[0,-4],0],[[1,-2,3,4],3]],
        ['cost','Сложи только цены от 10 включительно.',[[9,12,10],22],[[],0],[[10],10],[[1,2],0],[[11,0,13],24]],
        ['short','Посчитай непустые строки длиной до трёх символов включительно. Пробел считается символом.',[['','cat','book'],1],[[],0],[['a','ab','abc','abcd'],3],[['',' '],1]],
        ['balance','Каждый плюс даёт два балла, минус снимает один. Остальное пропусти. Верни итог с нуля.',[['+','-','?'],1],[[],0],[['-','-'],-2],[['?','+','+'],4]],
        ['firstDebt','Верни первое отрицательное число или null, если таких нет.',[[0,-3,-2],-3],[[],null],[[0,1],null],[[-1,0],-1]],
        ['allPaid','Верни true, если все числа больше нуля. Пустой список тоже подходит.',[[1,0,2],false],[[],true],[[2,3],true],[[-1,2],false]]
      ]],
    ['Список объектов',8,
      'Чтобы выписать имена взрослых, возьми пустой список. Для каждой записи реши, подходит ли возраст. Если да, запиши только имя. Входная запись и то, что добавляешь в результат, могут иметь разную форму.',
      [
        ['openIds','Верни массив id незакрытых заявок (closed равно false) в исходном порядке.',[[{id:2,closed:true},{id:4,closed:false}],[4]],[[],[]],[[{id:0,closed:false},{id:1,closed:false}],[0,1]],[[{id:8,closed:true}],[]]],
        ['labels','Верни непустые названия из поля title, убрав пробелы с краёв. Порядок сохрани.',[[{title:' A '},{title:' '}],['A']],[[],[]],[[{title:''},{title:' x y '},{title:'x'}],['x y','x']]],
        ['double','Удвой поле n только у активных записей. Верни весь массив объектов со всеми полями, не меняя вход.',[[{active:true,n:2}],[{active:true,n:4}]],[[],[]],[[{active:false,n:1},{active:true,n:3,id:9}],[{active:false,n:1},{active:true,n:6,id:9}]]],
        ['unique','Верни id в порядке первого появления, без повторов. Число 1 и строка "1" различны.',[[{id:3},{id:1},{id:3}],[3,1]],[[],[]],[[{id:0},{id:'0'},{id:0}],[0,'0']]],
        ['totals','Верни стоимость каждой позиции (price умножить на qty), пропусти позиции с qty равным нулю.',[[{price:4,qty:2}],[8]],[[],[]],[[{price:0,qty:2},{price:3,qty:0},{price:5,qty:3}],[0,15]]],
        ['names','Верни имена тех, у кого score не меньше 5, в обратном порядке входа.',[[{name:'A',score:4},{name:'B',score:7}],['B']],[[],[]],[[{name:'x',score:5},{name:'y',score:9}],['y','x']]]
      ]],
    ['Соседи и границы',8,
      'На ленте A A B B C три группы. Начало первой видно сразу. Потом сравнивай соседа с предыдущим. На смене закрой старую группу и начни новую, даже если старая длиной один. После цикла проверь, осталось ли что записать. На пустой ленте первой группы нет.',
      [
        ['changes','Сколько раз значение меняется между соседними элементами? У пустого массива и одного элемента ответ 0.',[[2,2,5,2],2],[[],0],[[7],0],[[-2,-2,-2],0],[[1,2,3,3,4],3]],
        ['drops','Верни индексы чисел, которые строго меньше предыдущего. Первый индекс равен 0.',[[4,2,2,1],[1,3]],[[],[]],[[3],[]],[[-2,-1,-3],[2]],[[3,2,1],[1,2]]],
        ['compact','Оставь по одному элементу от каждой группы одинаковых соседей. Разделённые группы сохрани.',[[1,1,2,1],[1,2,1]],[[],[]],[[0],[0]],[[-1,-1,0,0],[-1,0]]],
        ['lengths','Верни длины всех групп одинаковых соседей.',[[1,1,4,6,6,6],[2,1,3]],[[],[]],[[5],[1]],[[1,2,1],[1,1,1]],[[0,0],[2]]],
        ['streaks','Верни длины непрерывных серий единиц. Нули разделяют серии.',[[1,1,0,1],[2,1]],[[],[]],[[0,0],[]],[[1],[1]],[[0,1,0,0,1,1,0],[1,2]]],
        ['gaps','В отсортированных минутах начало сеанса — первая отметка или разрыв больше 5. Верни минуты начала всех сеансов.',[[1,6,12,13],[1,12]],[[],[]],[[0],[0]],[[1,1,9,15],[1,9,15]]]
      ]],
    ['Замыкание',10,
      'У двух касс отдельная выручка. Начальное значение хранится при создании кассы. Возвращённая функция видит эту переменную при каждом вызове. Проверь два вызова одной кассы и первый вызов другой.',
      [
        ['counter','Создай функцию без аргументов. Первый вызов возвращает переданное при создании число, каждый следующий на 1 больше.',[3,[3,4,5]],[0,[0,1,2]],[-3,[-3,-2,-1]]],
        ['down','Создай функцию без аргументов. Первый вызов возвращает начальное число, затем уменьшай на 1 до нуля и оставайся на нуле.',[1,[1,0,0]],[0,[0,0,0]],[4,[4,3,2]]],
        ['stepBy','Создай функцию без аргументов. На каждом вызове прибавляй к накопленной сумме переданный при создании шаг. Начни с нуля.',[2,[2,4,6]],[-1,[-1,-2,-3]],[0,[0,0,0]]],
        ['once','Создай функцию без аргументов, которая вернёт переданное значение один раз, потом null.',[7,[7,null,null]],[0,[0,null,null]],[false,[false,null,null]]]
      ]],
    ['Асинхронные вызовы',12,
      'Вызов job() запускает работу. await ждёт её результат. Если промис отклонён, управление переходит в catch вокруг await. Подумай, нужно ли запускать следующую работу после ошибки. Для ручного теста подойдут async () => 2 и async () => { throw Error() }.',
      [
        ['safe','Вызови переданную функцию один раз. Верни её результат, а при ошибке null. В примерах «!» означает отказ промиса.',[[2],2],[['!'],null],[[false],false],[[0],0]],
        ['twice','Вызови функцию. Только при ошибке повтори один раз. Верни успешное значение или null после двух ошибок.',[['!',3],3],[[0],0],[['!','!'],null],[['!',false],false]],
        ['pair','Вызови функцию дважды последовательно. Верни оба результата массивом, заменяя каждый отказ на null.',[[1,2],[1,2]],[['!',4],[null,4]],[[0,'!'],[0,null]],[['!','!'],[null,null]]],
        ['stop','Сделай два последовательных вызова, но остановись при первой ошибке. Верни массив полученных до неё результатов.',[[3,'!'],[3]],[['!'],[]],[[0,5],[0,5]]]
      ]],
    ['Порядок выполнения',9,
      'Сначала пройди синхронные строки. Затем выпиши микрозадачи в порядке добавления. Новые микрозадачи идут в конец очереди. До следующего таймера очередь должна опустеть.',
      [
        ['orderOne', "log('K')\nsetTimeout(() => log('L'), 0)\nPromise.resolve().then(() => log('M'))\nlog('N')",['','KNML']],
        ['orderTwo', "queueMicrotask(() => { log('P'); queueMicrotask(() => log('Q')) })\nPromise.resolve().then(() => log('R'))\nlog('S')",['','SPRQ']],
        ['orderThree', "async function run(){ log('V'); await 0; log('W') }\nlog('X')\nrun()\nqueueMicrotask(() => log('Y'))\nlog('Z')",['','XVZWY']],
        ['orderFour', "setTimeout(() => { log('A'); queueMicrotask(() => log('B')) }, 0)\nsetTimeout(() => log('C'), 0)\nlog('D')",['','DABC']]
      ]],
    ['HTTP и данные',13,
      'Сетевой отказ и ответ с кодом ошибки проходят разными путями. На полученном ответе проверь статус, затем форму данных. Курсор следующей страницы берётся из ответа сервера.',
      [
        ['isOK','Верни массив логических значений для HTTP-статусов. Успех — от 200 до 299 включительно.',[[201,404],[true,false]],[[],[]],[[199,200,299,300,500],[false,true,true,false,false]]],
        ['nextPage','У каждой страницы есть nextCursor. Верни массив курсоров, пропуская только null.',[[{nextCursor:'p2'},{nextCursor:null}],['p2']],[[],[]],[[{nextCursor:0},{nextCursor:'a'}],[0,'a']]],
        ['conflicts','Верни id записей с несовпадающими версиями local и server.',[[{id:1,local:2,server:3}],[1]],[[],[]],[[{id:2,local:1,server:1},{id:0,local:3,server:2}],[0]]],
        ['retries','Верни id только тех запросов, у которых method равен GET и status равен 503.',[[{id:1,method:'GET',status:503}],[1]],[[],[]],[[{id:3,method:'POST',status:503},{id:2,method:'GET',status:500}],[]]]
      ]]
  ]
  const day = () => s.start ? Math.min(30,1+Math.round((Date.parse(today)-Date.parse(s.start))/86400000)) : 0
  const records = () => s.solo || {}
  const stages = [11,12,15,18,20,24,30]
  function status(i) {
    const [name,start,,rows]=groups[i]
    const wins=rows.map(([key])=>records()[key]).filter(r=>r?.pass && !r.help)
    const first=wins[0]?.date
    const delayed=wins.find(r=>r.date>first)
    const retained=delayed && wins.find(r=>r.date>=dateAdd(first,3)&&r.date>delayed.date)
    const due=!first?dateAdd(s.start||today,start-1):!delayed?dateAdd(first,1):!retained?[dateAdd(first,3),dateAdd(delayed.date,1)].sort().pop():null
    const row=rows.find(([key])=>!records()[key]?.pass && !records()[key]?.released)
    return {name,i,row,due,level:retained?3:delayed?2:first?1:0}
  }
  const stats=()=>groups.map((_,i)=>status(i))
  const ready=()=>stats().slice(0,3).every(g=>g.level>=2)
  const queue=()=>stats().filter(g=>g.row&&g.due&&g.due<=today).sort((a,b)=>a.due.localeCompare(b.due))
  function focus(){
    const d=day()
    if(d<=8)return 'Три короткие функции с чистого листа. По 12 минут на первую попытку, затем разбор. Оставь 15 минут на ошибки дня 7.'
    if(d<=10)return ready()?'Добавь типы к своей функции и опиши два состояния заявки. Объясни, где понадобится проверка данных.':'Повтори JS на новых условиях. На знакомой функции подпиши типы параметров и результата. Обобщённые типы оставь на потом.'
    return ({
      11:'Собери карточку с кнопкой. Объясни, какое значение увидит отложенный обработчик.',
      12:'Добавь форму и список. Проверь две заявки с одинаковым названием.',
      13:'Смоделируй два запроса. Добейся, чтобы запоздалый ответ не затёр новый.',
      14:'Без образца собери список с фильтром за 30 минут. Объясни ключи и обновление состояния.',
      15:'Добавь поиск и удаление. Покажи, какие данные можно вычислить без хранения в состоянии.',
      16:'Опиши JSON двух страниц, PATCH с версией и повтор после тайм-аута. Сравни HTTP 500 и отказ сети.',
      17:'Напиши тесты функции из своей очереди. Сломай одну ветку и проверь, что тест упал.',
      18:'Добавь ошибку и повтор загрузки. Проверь поведение глазами пользователя.',
      19:'Пройди форму клавиатурой и проверь ширину 360 px.',
      20:'Добавь подробности и вернись назад без потери поиска.',
      21:'За 30 минут реализуй новое условие без образца — архив и возврат заявки. Объясни хранение состояния.',
      22:'Подбери компоненты VKUI для очереди. Объясни, что останется рабочим вне VK.',
      23:'Проверь сценарий назад из карточки и прямой переход по ссылке.',
      24:'Примени события версий 2, 2, 1. Объясни результат.',
      25:'Измерь задержку ввода в поиске и предложи одно проверяемое ускорение.',
      26:'Проведи ревью своей функции и объясни, как бы оформил исправление в Git.',
      27:'Напиши инструкцию запуска проекта и назови узкое место сборки.',
      28:'Нарисуй путь данных от сервера до карточки. Назови сбои и способы восстановления.',
      29:'Лайвкодинг без подсказок. Запиши время, граничные тесты и объясни сложность.',
      30:'Собери очередь с пустого файла и проведи репетицию интервью. Отдельно зафиксируй, где нужна была помощь.'
    })[d]
  }
  function card(){
    if(day()<7)return ''
    const d=day(), q=queue(), total=stats().slice(0,3).filter(g=>g.level>=2).length
    return '<article class="card soloCard"><small>Самостоятельный JS · повторно подтверждено '+total+' из 3</small><h2>'+
      (d===7?'Завтра · диагностика JS':q.length?'Сначала практика · '+q[0].name:'Практика по плану')+
      '</h2><p>'+focus()+'</p>'+btn('go solo',q.length?'К проверкам →':'Открыть маршрут','primary')+(d>=9?btn('go '+(stages.includes(d)?'project/'+(stages.indexOf(d)+1):'day/'+d),stages.includes(d)?'К проекту':'Урок '+d,'text'):'')+'</article>'
  }
  function dashboard(){
    const d=day(), q=queue(), stage=stages.indexOf(d)+1
    const target=stage?'project/'+stage:'day/'+d
    return '<section class="narrow">'+back('home','Сегодня')+'<article class="card lesson"><small>День '+d+' · '+formatDate(today)+'</small><h1>Самостоятельная практика</h1><p>'+focus()+'</p>'+
      (d>=11?'<p>До 25 минут на повторение, 50 на основную работу, 15 на объяснение и проверку. Если времени мало, начни с одного повтора.</p>':'<p>Уроки 8–10 остаются в плане курса. Вместо полного урока 8 — диагностика, затем типы на своём коде. С дня 11 работаем над приложением по расписанию.</p>')+
      (q.length?btn('go solo/'+q[0].row[0],'Начать · '+q[0].name,'primary'):'<p class="notice">На сегодня новых проверок нет.</p>')+
      (d>=9?btn('go '+target,stage?'Открыть этап проекта':'Тема дня · '+esc(course[d-1].title),'soft'):'')+
      '<h3>Навыки</h3><p>Для перехода к полной практике TypeScript реши по две разные задачи каждого из первых трёх разделов без помощи в разные дни. Третья проверка — не раньше чем через три дня после первой.</p>'+
      stats().map(g=>{
        const open=q.some(item=>item.i===g.i), state=['Нет зачёта','Решено один раз','Подтверждено повторно','Закреплено'][g.level]
        const detail=!g.due?'':!g.row?' · нужны новые условия от наставника':open?' · доступно':' · '+formatDate(g.due)
        return btn('go solo/'+g.row?.[0],'<span class="grow"><strong>'+g.name+'</strong><small>'+state+detail+'</small></span>'+(open?arr:''),'row',open?'':'disabled')
      }).join('')+
      '<details><summary>Как оценивать результат</summary><p>План и объяснение проверяем с наставником. Автотесты проверяют примеры поведения. Можно исправлять ошибки самому. Если понадобился чужой код или совет, отметь помощь. Такой вариант останется тренировкой. За новую попытку с помощью XP и серия не меняются.</p><p>Дни 14 и 21 — самостоятельные изменения интерфейса. Дни 29 и 30 — незнакомая функция и сборка приложения без образца. Запиши время и объясни два крайних случая. Успех в JS сам по себе не подтверждает готовность к интервью.</p></details>'+
      '<h3>История</h3>'+Object.entries(records()).reverse().map(([k,r])=>'<details><summary>'+esc(k)+' · '+(r.help?'с помощью':r.pass?'самостоятельно':'в работе')+' · проверок '+(r.count||0)+'</summary><p>'+esc(s.drafts['idea_'+k])+'</p><pre>'+esc(r.code||s.drafts['solo_'+k])+'</pre><p>'+esc(r.report)+'</p></details>').join('')+'</article></section>'
  }
  function view(key){
    if(day()<7)return home()
    const g=queue().find(g=>g.row[0]===key)
    if(!g)return dashboard()
    const [id,task,[input,expected]]=g.row, r=records()[id]||{}
    if(g.i===5)return '<section class="narrow">'+back('solo','Навыки')+'<article class="card lesson"><h1>В каком порядке появятся буквы?</h1><p>log выводит букву. Запиши прогноз без запуска и объясни, что ждёт в каждой очереди.</p><pre>'+esc(task)+'</pre><textarea aria-label="Объяснение" data-draft="idea_'+id+'" maxlength="1200">'+esc(s.drafts['idea_'+id])+'</textarea><input aria-label="Порядок букв" placeholder="Буквы по порядку" data-draft="solo_'+id+'" maxlength="30" value="'+esc(s.drafts['solo_'+id])+'"><div id="results" role="status">'+esc(r.report)+'</div>'+(r.help?'<p class="notice">'+groups[5][2]+'</p>':'<label class="tick"><input type="checkbox" id="alone">Без помощи и запуска</label>')+btn('soloCheck '+id,'Проверить','primary')+(r.help?btn('soloSkip '+id,'Другой вариант','soft'):btn('soloHelp '+id,'С помощью','soft'))+'</article></section>'
    const arg=g.i===4?'job':g.i===3?'initial':'items'
    const stub=(g.i===4?'async ':'')+'function '+id+'('+arg+') {\n  \n}'
    const example=(g.i===4?'Ответы job по очереди ':g.i===3?'Начальное значение → первые три вызова. ':'')+JSON.stringify(input)+' → '+JSON.stringify(expected)
    return '<section class="narrow lesson-page">'+back('solo','Навыки')+'<article class="card lesson"><small>'+g.name+' · '+(r.help?'тренировка с помощью':'самостоятельная попытка')+'</small><h1>'+id+'('+arg+')</h1><p>'+task+'</p><pre>'+esc(example)+'</pre>'+
      (g.i===4?'<p>В примерах «!» означает отклонённый промис. На вход приходит функция job.</p>':g.i<3?'<p>Не изменяй исходный массив.</p>':'')+
      (r.started?'<details><summary>Мой план</summary><p class="pre">'+esc(s.drafts['idea_'+id])+'</p></details>'+
        (r.help?'<p class="notice">'+groups[g.i][2]+'</p>':'')+
        editor('solo_'+id,stub,'Решение',false)+
        '<div id="results" class="pre" role="status">'+esc(r.report)+'</div>'+
        (r.help?'':'<label class="tick"><input type="checkbox" id="alone">Решаю без чужих подсказок и готового кода</label>')+
        btn('soloCheck '+id,'Проверить','primary')+
        (r.help?btn('soloSkip '+id,'Оставить в истории и сменить задачу','soft'):btn('soloHelp '+id,'Нужен разбор или уже была помощь','soft')):
        '<h3>Сначала план своими словами</h3><p>Что получишь на входе, что сделаешь по порядку и что вернёшь? Добавь свой пример с ожидаемым ответом.</p><textarea aria-label="Мой план" data-draft="idea_'+id+'" maxlength="1200">'+esc(s.drafts['idea_'+id])+'</textarea>'+
        btn('soloStart '+id,'Перейти к коду','primary')+btn('soloHelp '+id,'Не знаю, с чего начать · с помощью','soft'))+'</article></section>'
  }
  function checks(g){
    const [id,,...examples]=g.row
    return examples.map(([x,y])=>{
      const input=JSON.stringify(x), expected=JSON.stringify(y)
      const run=g.i===3?
        'const f='+id+'(input),other='+id+'(input);const actual=[f(),f(),f()];if(other()!==expected[0])return false;':
        g.i===4?
        'let n=0,busy=false,overlap=false;const actual=await '+id+'(async()=>{if(busy)overlap=true;busy=true;const v=input[n++];await Promise.resolve();busy=false;if(v==="!")throw Error();return v});if(overlap||n!==input.length)return false;':
        'const before=JSON.stringify(input),actual='+id+'(input);if(before!==JSON.stringify(input))return false;'
      return [input+' → '+expected,'const input='+input+',expected='+expected+';'+run+
        'const norm=v=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v;return JSON.stringify(actual,(_,v)=>norm(v))===JSON.stringify(expected,(_,v)=>norm(v))']
    })
  }
  async function act(op,id){
    const g=queue().find(g=>g.row[0]===id)
    if(!g)return
    const idea=s.drafts['idea_'+id]?.trim()
    if((op==='soloStart'||(op==='soloCheck'&&g.i===5))&&(!idea||idea.length<12))return toast('Запиши план и свой пример.')
    s.solo={...s.solo}
    const r=s.solo[id]??={started:today,day:day(),task:g.row[1]}
    if(op==='soloHelp')r.help=true
    if(op==='soloSkip'&&r.help)r.released=true
    if(op==='soloCheck'){
      if(!r.help&&!$('#alone')?.checked)return toast('Подтверди самостоятельность или отметь помощь.')
      const code=s.drafts['solo_'+id]
      if(!code?.trim())return toast('Напиши решение.')
      const cases=g.i===5?[['Порядок букв']]:checks(g)
      let output
      if(g.i===5)output=[code.toUpperCase().replace(/[^A-Z]/g,'')===g.row[2][1]]
      else try{
        const js=$('.studio select')?.value==='TypeScript'?FQLib.transform(code,{transforms:['typescript']}).code:code
        output=await evaluateCases(js,cases)
      }catch(e){output=e.message}
      if(s.solo[id]!==r||code!==s.drafts['solo_'+id]||!$('#results')||location.hash!=='#solo/'+id||r.released)return
      r.count=(r.count||0)+1
      r.pass=Array.isArray(output)&&output.length===cases.length&&output.every(v=>v===true)
      r.date=today
      r.code=code
      r.report=Array.isArray(output)?cases.map(([label],idx)=>(output[idx]===true?'✓ ':'✗ ')+label+(typeof output[idx]==='string'?' · '+output[idx]:'')).join('\n'):String(output).slice(0,400)
      if(!r.pass){
        $('#results').textContent=r.report
        await save()
        return
      }
    }
    await save()
    if(r.pass||r.released){
      go('solo')
      toast(r.help?'Тренировка сохранена. Для зачёта нужно другое условие.':'Проверки пройдены. Объясни свой алгоритм вслух.')
    }else render(false)
  }
  return {day,card,view,act}
})()
