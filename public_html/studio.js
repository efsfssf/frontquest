'use strict'

window.FrontQuestStudio = (() => {
  const modes = ['JavaScript', 'TypeScript', 'JSX', 'TSX', 'CSS', 'HTML', 'Текст']
  const choices = new Map()
  let view, play

  function languageFor(day) {
    if (focusLessons[day]) return focusLessons[day].mode
    if ([8, 9, 10, 15, 17].includes(day)) return 'TypeScript'
    if ([11, 12, 13, 14].includes(day)) return 'TSX'
    if ([19, 20].includes(day)) return 'CSS'
    if ([6, 16, 18, 21, 22, 23, 25, 26, 27, 28, 30].includes(day)) return 'Текст'
    return 'JavaScript'
  }

  // Use explicit templates instead of inspecting runtime objects in the student's page.
  const templates = [
    ['useState', 'useState(${initial})', 'Состояние компонента'],
    ['useEffect', 'useEffect(() => {\n  ${}\n}, [${deps}])', 'Эффект и зависимости'],
    ['useRef', 'useRef(${null})', 'Стабильная ссылка'],
    ['useMemo', 'useMemo(() => ${value}, [${deps}])', 'Кэш вычисления'],
    ['useCallback', 'useCallback(() => {\n  ${}\n}, [${deps}])', 'Кэш функции'],
    ['console', 'console.log(${value})', 'Вывод в консоль'],
    ['setTimeout', 'setTimeout(() => {\n  ${}\n}, ${1000})', 'Таймер'],
    ['fetch', 'fetch(${url})', 'Запрос → Promise<Response>'],
    ['Promise', 'Promise', 'Асинхронный результат'],
    ['Array', 'Array', 'Массив'],
    ['Map', 'Map()', 'Коллекция ключей и значений'],
    ['Set', 'Set()', 'Уникальные значения'],
    ['Object', 'Object', 'Объект'],
    ['JSON', 'JSON', 'Преобразование JSON'],
    ['AbortController', 'AbortController()', 'Отмена запроса']
  ]
  const methods = {
    console: [['log', 'log(${value})', 'Вывести значение'], ['error', 'error(${error})', 'Сообщить об ошибке'], ['table', 'table(${rows})', 'Таблица']],
    Promise: [['all', 'all(${promises})', 'Все результаты'], ['resolve', 'resolve(${value})', 'Создать промис'], ['allSettled', 'allSettled(${promises})', 'Все исходы']],
    JSON: [['parse', 'parse(${text})', 'Прочитать JSON'], ['stringify', 'stringify(${value})', 'Сериализовать']],
    Object: [['keys', 'keys(${object})', 'Ключи'], ['values', 'values(${object})', 'Значения'], ['entries', 'entries(${object})', 'Пары ключ-значение']],
    Array: [['isArray', 'isArray(${value})', 'Проверка массива'], ['from', 'from(${items})', 'Построить массив']]
  }
  const common = [
    ['map', 'map(item => ${item})', 'Массив · преобразование'],
    ['filter', 'filter(item => ${condition})', 'Массив · отбор'],
    ['find', 'find(item => ${condition})', 'Первое совпадение'],
    ['reduce', 'reduce((acc, item) => ${acc}, ${initial})', 'Свернуть массив'],
    ['some', 'some(item => ${condition})', 'Хотя бы один'],
    ['every', 'every(item => ${condition})', 'Все элементы'],
    ['includes', 'includes(${value})', 'Проверить вхождение'],
    ['length', 'length', 'Длина'],
    ['trim', 'trim()', 'Убрать крайние пробелы'],
    ['toLowerCase', 'toLowerCase()', 'Нижний регистр'],
    ['then', 'then(value => ${value})', 'Promise · успех'],
    ['catch', 'catch(error => ${error})', 'Promise · ошибка'],
    ['apply', 'apply(${thisArg}, ${args})', 'Контекст и массив аргументов'],
    ['bind', 'bind(${thisArg})', 'Закрепить контекст'],
    ['call', 'call(${thisArg}, ${arg})', 'Вызвать с контекстом']
  ]

  function suggestions(context) {
    const member = context.matchBefore(/(?:[\w$]+)?\.[\w$]*$/)
    const word = context.matchBefore(/[\w$]+/)
    if (!member && !word && !context.explicit) return null
    const receiver = member?.text.split('.')[0]
    const entries = member
      ? (Object.hasOwn(methods, receiver) ? methods[receiver] : common)
      : templates
    const options = entries.map(([label, template, detail]) =>
      FQCode.snippetCompletion(template, {label, detail, type: member ? 'method' : 'function'}))
    return {from: word?.from ?? context.pos, options, validFor: /^[\w$]*$/}
  }

  function support(mode) {
    if (mode === 'CSS') return FQCode.css()
    if (mode === 'HTML') return FQCode.html()
    if (mode === 'Текст') return []
    const language = FQCode.javascript({
      jsx: mode.endsWith('X'),
      typescript: ['TSX', 'TypeScript'].includes(mode)
    })
    return [language, language.language.data.of({autocomplete: suggestions})]
  }

  function syntaxMarkers(editor) {
    const diagnostics = []
    FQCode.syntaxTree(editor.state).iterate({
      enter(node) {
        if (node.type.isError && diagnostics.length < 12) {
          diagnostics.push({from: node.from, to: node.to, severity: 'error',
            message: 'Проверь синтаксис рядом с этим местом.'})
        }
      }
    })
    return diagnostics
  }

  function mount(textarea, day, hasTests) {
    const key = textarea.dataset.draft
    const languages = key.startsWith('project') ? ['TSX'] : hasTests ? ['JavaScript', 'TypeScript'] : modes
    let saved = choices.get(key)
    if (!focusLessons[day]) try { saved ||= localStorage.getItem('fq-mode-' + key) } catch {}
    const mode = key.startsWith('project') ? 'TSX' : languages.includes(saved) ? saved : focusLessons[day]?.mode || (hasTests ? 'JavaScript' : languageFor(day))
    const shell = document.createElement('section')
    shell.className = 'studio'
    shell.innerHTML = `
      <div class="studio-tools">
        <select aria-label="Язык редактора"></select>
        <button type="button" data-tool="copyCode" title="Копировать код" aria-label="Копировать код"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 5q0-2-2-2H5q-2 0-2 2v9q0 2 2 2"/></svg></button>
        <button type="button" data-tool="undo" aria-label="Отменить" title="Отменить">↶</button>
        <button type="button" data-tool="redo" aria-label="Вернуть" title="Вернуть">↷</button>
        <button type="button" data-tool="suggest" title="Ctrl + Пробел">Подсказки</button>
        <button type="button" data-tool="expand" title="Развернуть редактор" aria-label="Развернуть редактор">⛶</button>
      </div>
      <div class="studio-doc"></div>
      <div class="studio-bottom"><span></span><output></output></div>
    `
    const select = shell.querySelector('select')
    for (const name of languages) select.add(new Option(name, name))
    select.value = mode
    const tools = shell.querySelector('.studio-tools')
    const suggestButton = tools.querySelector('[data-tool=suggest]')
    const position = shell.querySelector('output')
    const modeExtension = new FQCode.Compartment()
    const status = shell.querySelector('.studio-bottom span')
    function showHelp() {
      suggestButton.hidden = select.value === 'Текст'
      status.textContent = suggestButton.hidden ? 'Текстовый ответ' : 'Ctrl + Пробел · подсказки'
    }
    showHelp()
    function updatePosition(state) {
      const head = state.selection.main.head
      const line = state.doc.lineAt(head)
      position.textContent = 'Стр. ' + line.number + ' · Стлб. ' + (head - line.from + 1)
    }
    const instance = new FQCode.EditorView({
      doc: textarea.value,
      parent: shell.querySelector('.studio-doc'),
      extensions: [
        FQCode.Prec.highest(FQCode.keymap.of([
          {key: 'Tab', run: FQCode.acceptCompletion}, FQCode.indentWithTab
        ])),
        FQCode.basicSetup, FQCode.oneDark, FQCode.EditorView.lineWrapping,
        FQCode.EditorView.contentAttributes.of({'aria-label':'Редактор решения', spellcheck:'false'}),
        modeExtension.of(support(mode)),
        FQCode.linter(syntaxMarkers, {delay: 550}),
        FQCode.EditorState.changeFilter.of(tr => {
          if (tr.newDoc.length <= textarea.maxLength || tr.newDoc.length <= tr.startState.doc.length) return true
          status.textContent = 'Лимит — '+textarea.maxLength+' символов'
          return false
        }),
        FQCode.EditorView.updateListener.of(update => {
          if (update.docChanged) {
            textarea.value = update.state.doc.toString()
            textarea.dispatchEvent(new Event('input', {bubbles:true}))
            play?.change()
            showHelp()
          }
          if (update.docChanged || update.selectionSet) updatePosition(update.state)
        })
      ]
    })
    view = instance
    updatePosition(instance.state)
    textarea.hidden = true
    textarea.closest('.editor').after(shell)
    play = window.FQPlay?.mount(shell, instance, select)
    select.onchange = () => {
      choices.set(key, select.value)
      try { localStorage.setItem('fq-mode-' + key, select.value) } catch {}
      instance.dispatch({effects:modeExtension.reconfigure(support(select.value))})
      showHelp()
      instance.focus()
    }
    function expand() {
      const maximized = shell.classList.toggle('expanded')
      shell.parentElement.classList.toggle('lab-full',maximized)
      const button = shell.querySelector('[data-tool=expand]')
      button.title = maximized ? 'Свернуть редактор' : 'Развернуть редактор'
      button.setAttribute('aria-label',button.title)
      button.textContent = maximized ? '×' : '⛶'
      instance.requestMeasure()
    }
    shell.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !e.defaultPrevented && shell.classList.contains('expanded')) expand()
    })
    tools.addEventListener('mousedown', e => {
      if (e.target.closest('button')) e.preventDefault()
    })
    tools.onclick = e => {
      const action = e.target.closest('button')?.dataset.tool
      if (!action) return
      instance.focus()
      if (action === 'copyCode') {
        const code = instance.state.doc.toString()
        if (navigator.clipboard) navigator.clipboard.writeText(code).then(() => toast('Код скопирован'), () => toast('Используй Ctrl + A и Ctrl + C'))
        else toast('Используй Ctrl + A и Ctrl + C')
      }
      if (action === 'undo') FQCode.undo(instance)
      if (action === 'redo') FQCode.redo(instance)
      if (action === 'suggest') FQCode.startCompletion(instance)
      if (action === 'expand') expand()
    }
  }

  function refresh(page, route, day, step) {
    play?.destroy()
    play = null
    view?.destroy()
    view = null
    const textarea = page.querySelector('textarea[data-draft]')
    if (textarea && textarea.tagName==='TEXTAREA' && !textarea.dataset.draft.startsWith("idea_") && !textarea.dataset.draft.startsWith('oral') && window.FQCode) {
      mount(textarea, route === 'lesson' ? day : 0, !!page.querySelector('#results'))
    }
    if (route === 'lesson' && !focusLessons[day] && (step === 0 || step === 2)) {
      const anchor = page.querySelector(step === 0 ? '.resource' : '.lesson > details')
      if (anchor) window.FrontQuestDiagrams?.insert(anchor, day, step === 2)
    }
  }
  return {refresh}
})()

