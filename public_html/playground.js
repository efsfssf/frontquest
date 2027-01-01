'use strict'
window.FQPlay = (() => {
  let runtime
  function loadReact() {
    if (!runtime) runtime = new Promise((resolve, reject) => {
      const tag = document.createElement('script')
      tag.src = 'react-runtime.js?v=1'
      tag.onload = () => resolve(window.FQReactSource)
      tag.onerror = () => {
        runtime = null
        reject(new Error('React не загрузился. Попробуй ещё раз.'))
      }
      document.head.append(tag)
    })
    return runtime
  }

  function compile(source, mode) {
    const react = mode.endsWith('X')
    const transforms = ['imports']
    if (react) transforms.unshift('jsx')
    if (mode === 'TSX' || mode === 'TypeScript') transforms.unshift('typescript')
    let code = FQLib.transform(source, {transforms, production:true}).code
    const ast = FQLib.parse(code, {ecmaVersion:'latest', allowAwaitOutsideFunction:true, locations:true})
    if (!react) return code
    // Limit synchronous loops in preview without installing a timer in the host.
    const patches = []
    function visit(node) {
      if (!node || typeof node !== 'object') return
      if (/^(For(In|Of)?|While|DoWhile)Statement$/.test(node.type)) {
        patches.push([node.body.start, '{__fqGuard();'], [node.body.end, '}'])
      }
      for (const k in node) if (k !== 'loc') visit(node[k])
    }
    visit(ast)
    for (const [at, value] of patches.sort((a,b) => b[0]-a[0]))
      code = code.slice(0,at) + value + code.slice(at)
    const names = ast.body.flatMap(n => n.declarations?.map(x => x.id.name) || [n.id?.name])
      .filter(n => n && /^[A-Z]/.test(n))
    const fallback = names.includes('App') ? 'App' : names.at(-1) || 'undefined'
    return code + '\n;__fqRender(exports.default ?? ' + fallback + ')'
  }

  // This function is serialized into a sandboxed frame or its dedicated worker.
  function bridge(isReact) {
    const post = isReact ? parent.postMessage.bind(parent) : self.postMessage.bind(self)
    let count = 0
    function send(kind, text='') {
      if (count++ > 200) return
      if (count === 201) {kind = 'warn'; text = 'Показаны первые 200 сообщений.'}
      const data = {kind, text: String(text).slice(0,5000)}
      if (isReact) post(data, '*')
      else post(data)
    }
    function format(x) {
      if (x instanceof Error) return x.toString()
      if (typeof x === 'bigint') return x + 'n'
      if (!x || typeof x !== 'object') return String(x)
      const seen = new WeakSet()
      try {
        return JSON.stringify(x, (_,v) => {
          if (typeof v === 'bigint') return v+'n'
          if (v && typeof v === 'object') {
            if (seen.has(v)) return '[↻]'
            seen.add(v)
            if (v instanceof Map) return {Map:[...v]}
            if (v instanceof Set) return {Set:[...v]}
          }
          return v === undefined ? 'undefined' : v
        }, 2) ?? String(x)
      } catch { return '[Объект]' }
    }
    for (const k of ['log','warn','info','error','table','debug','dir','clear'])
      console[k] = (...args) => send(k,args.map(format).join(' '))
    self.addEventListener('error', e => send('error', e.message || format(e.error)))
    self.addEventListener('unhandledrejection', e => send('error',format(e.reason)))
    self.__fqDone = () => send('done')
    self.exports = {}
    self.require = name => {
      if (name === '@reduxjs/toolkit' && self.FQToolkit) return self.FQToolkit
      if (isReact && name === 'react') return FQLib.React
      throw Error('Модуль «'+name+'» недоступен. В JSX и TSX подключён React.')
    }
    if (isReact) {
      self.React = FQLib.React
      for (const key of Object.keys(React)) if (/^use[A-Z]/.test(key) || key === 'use') self[key] = React[key]
      let deadline = performance.now()+1300
      setInterval(() => deadline = performance.now()+1300, 250)
      self.__fqGuard = () => {if (performance.now() > deadline) throw Error('Слишком долгий цикл в компоненте.')}
      self.__fqRender = Component => {
        if (!Component) throw Error('Добавь export default function App() { … }')
        FQLib.createRoot(document.getElementById('root'), {
          onUncaughtError:err => send('error',format(err))
        }).render(React.isValidElement(Component) ? Component : React.createElement(Component))
      }
    }
  }

  function bootstrap() {
    window.addEventListener('message', function start(e) {
      if (e.source !== parent) return
      window.removeEventListener('message',start)
      const {runtime, script} = e.data
      if (runtime) {
        const tag = document.createElement('script')
        tag.textContent = runtime + '\n;' + script
        tag.onerror = () => parent.postMessage({kind:'error',text:'Ошибка запуска React'},'*')
        document.body.append(tag)
      } else {
        const url = URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
        const worker = new Worker(url)
        URL.revokeObjectURL(url)
        worker.onmessage = m => parent.postMessage(m.data,'*')
        worker.onerror = err => parent.postMessage({kind:'error',text:err.message},'*')
        setTimeout(() => {
          worker.terminate()
          parent.postMessage({kind:'end'},'*')
        }, 10000)
      }
    })
    parent.postMessage({kind:'ready'},'*')
  }
  const documentText = `<!doctype html><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; worker-src blob:; style-src 'unsafe-inline'; img-src data: blob:; base-uri 'none'; form-action 'none'">
    <style>
    *{box-sizing:border-box}body{margin:0;padding:20px;font:15px/1.5 system-ui;color:#252442;overflow-wrap:anywhere}
    h1,h2,h3{line-height:1.25}button,input,textarea,select{font:inherit;border:1px solid #d7d6e4;border-radius:9px;padding:8px 12px;max-width:100%}
    button{cursor:pointer;background:#6945e8;color:white;border-color:transparent;font-weight:600}button:hover{filter:brightness(1.12)}button:disabled{opacity:.55}
    </style><div id="root"></div><script>(${bootstrap})();<\/script>`

  function mount(shell, view, select) {
    const lab = document.createElement('div')
    lab.className = 'lab'
    shell.before(lab)
    lab.append(shell)
    const side = document.createElement('div')
    side.className = 'lab-side'
    side.innerHTML = `
      <div class="lab-head">
        <strong>Результат</strong>
        <label title="Перезапуск после паузы в наборе"><input type="checkbox"> Авто</label>
        <button class="lab-stop" title="Остановить" disabled>■ Стоп</button>
        <button class="lab-run" title="Ctrl + Enter"><svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M3 2Q3 0 5 1L14 7Q15 8 14 9L5 15Q3 16 3 14Z"/></svg> Запуск</button>
      </div>
      <div class="lab-preview">
        <div class="lab-bar"><b>Превью</b><button title="Переключить ширину превью">На телефоне</button></div>
        <div class="lab-stage"></div>
      </div>
      <div class="lab-bar"><b>Консоль</b><span role="status"></span><button>Очистить</button></div>
      <div class="lab-log" role="log"></div>
      <div class="lab-foot"><span>Ctrl + Enter · запуск</span><button>Пример кода</button></div>`
    lab.append(side)
    const pick = s => side.querySelector(s)
    const stage = pick('.lab-stage'), log = pick('.lab-log'), status = pick('[role=status]')
    const auto = pick('input'), stop = pick('.lab-stop'), run = pick('.lab-run')
    const react = () => select.value.endsWith('X')
    let frame, timer, limit, generation = 0, failed = false, finished = false
    function line(kind,text) {
      if (log.childElementCount >= 201) return
      const el = document.createElement('div')
      el.className = 'entry ' + kind
      el.textContent = text
      log.append(el)
      log.scrollTop = log.scrollHeight
    }
    function reset() {
      generation++
      clearTimeout(timer)
      clearTimeout(limit)
      payload = null
      window.removeEventListener('message', receive)
      frame?.remove()
      frame = null
      stop.disabled = true
      stage.replaceChildren()
    }
    function error(err) {
      failed = true
      status.textContent = 'Ошибка'
      line('error',String(err))
    }
    let payload
    function receive(e) {
      if (!frame || e.source !== frame.contentWindow || !e.data) return
      const {kind, text} = e.data
      if (kind === 'ready' && payload) {
        frame.contentWindow.postMessage(payload,'*')
        payload = null
      } else if (kind === 'done') {
        finished = true
        if (!failed) status.textContent = react() ? 'Открыто' : 'Выполнено'
        if (!log.childElementCount && !react()) line('tip','Нет вывода. Вызови функцию и передай результат в console.log().')
      } else if (kind === 'end') {
        if (!finished && !failed) error('Время вышло. Проверь циклы и ожидания.')
        reset()
      } else if (kind === 'clear') log.replaceChildren()
      else if (typeof text === 'string' && ['log','info','warn','debug','dir','table','error'].includes(kind)) {
        log.querySelector('.tip')?.remove()
        if (kind === 'error') error(text)
        else line(kind,text.slice(0,5000))
      }
    }
    async function execute() {
      reset()
      const id = generation
      log.replaceChildren()
      failed = finished = false
      const source = view.state.doc.toString()
      if (!source.trim()) {status.textContent = 'Нет кода'; line('tip','Введи код или открой пример ниже.');return}
      stop.disabled = false
      status.textContent = 'Запускаю…'
      try {
        const code = compile(source, select.value)
        const ui = react()
        const runtime = ui ? await loadReact() : null
        if (id !== generation) return
        const library = source.includes('@reduxjs/toolkit') ? window.FQToolkitSource : ''
        payload = {runtime, script: `${library}\n;(${bridge})(${ui});\n(async()=>{"use strict";\n${code}\n})().then(__fqDone, e=>console.error(e))`}
        frame = document.createElement('iframe')
        frame.title = 'Интерактивное превью React'
        frame.sandbox = 'allow-scripts'
        frame.referrerPolicy = 'no-referrer'
        frame.hidden = !ui
        frame.srcdoc = documentText
        window.addEventListener('message', receive)
        stage.replaceChildren(frame)
        limit = setTimeout(() => {
          if (!finished && !failed) {reset();error('Превышено время запуска. Проверь код.')}
        },11000)
      } catch (e) {
        if (id === generation) {reset();error(e.message)}
      }
    }
    function schedule() {
      clearTimeout(timer)
      status.textContent = 'Изменено'
      if (auto.checked) timer = setTimeout(execute,850)
    }
    function mode() {
      reset()
      side.hidden = !['JavaScript','TypeScript','JSX','TSX'].includes(select.value)
      lab.classList.toggle('ui-mode',react())
      pick('.lab-head strong').textContent = react() ? 'React 19' : select.value
      pick('.lab-foot span').textContent = select.value === 'TypeScript' || select.value === 'TSX' ? 'Без проверки типов' : 'Ctrl + Enter · запуск'
      lab.classList.toggle('single',side.hidden)
      log.replaceChildren()
      status.textContent = 'Готово к запуску'
      stage.textContent = 'Здесь появится твой компонент'
      line('tip',react() ? 'Экспортируй компонент по умолчанию или назови его App. React и хуки уже подключены.' : 'Выведи результат через console.log(). Таймеры работают до 10 секунд.')
      auto.checked = false
    }
    select.addEventListener('change',mode)
    mode()
    run.onclick = execute
    stop.onclick = () => {reset();status.textContent = 'Остановлено'}
    auto.onchange = () => {clearTimeout(timer);if (auto.checked) execute()}
    pick('.lab-preview button').onclick = e => {
      const small = stage.classList.toggle('compact')
      e.currentTarget.textContent = small ? 'Во всю ширину' : 'На телефоне'
    }
    status.nextElementSibling.onclick = () => log.replaceChildren()
    pick('.lab-foot button').onclick = () => {
      const example = react() ? `export default function App() {
  const [count, setCount] = useState(0)
  return (
    <section>
      <h2>Счётчик · {count}</h2>
      <button onClick={() => {
        setCount(n => n + 1)
        console.log("Клик", count + 1)
      }}>Добавить +1</button>
    </section>
  )
}` : `const points${select.value === 'TypeScript' ? ': number[]' : ''} = [10, 25, 40]
console.log(points.map(x => x * 2))`
      if (view.state.doc.length && !confirm('Заменить код примером? Вернуть свой код можно через Ctrl + Z.')) return
      view.dispatch({changes:{from:0,to:view.state.doc.length,insert:example}})
      execute()
    }
    shell.addEventListener('keydown', e => {
      if (!side.hidden && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault()
        e.stopPropagation()
        execute()
      }
    },true)
    return {destroy:reset, change:()=>{if (!side.hidden) schedule()}}
  }
  return {mount}
})()
