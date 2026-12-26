"""Offline regression check. Run with Playwright and Chromium, e.g. python tests/learning.py."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = (root / 'public_html' / 'index.html' if (root/'public_html').exists() else root/'index.html').as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = b.new_page(viewport={'width':1280,'height':880})
    page.set_default_timeout(4000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(url+'#lesson/5/2')
    js=page.evaluate
    js("""async()=>{
        s.steps = Object.fromEntries([1,2,3,4,5].map(d=>[d,{0:true,1:true,2:true,3:true}]))
        s.start=dateAdd(today,-4)
        s.bonuses={[dateAdd(today,-3)]:{questions:['1.1','bonus-0']}}
        s.stats={'4.0':{level:1,due:today,wrong:1,correct:1},'5.1':{level:1,due:today,wrong:0,correct:1},'6.1':{level:1,due:today}}
        await save()
    }""")
    def goto(route):
        js('route=>{history.replaceState(null,"","#"+route);render()}',route)
    def click(selector):
        page.locator(selector).first.click()
    for selector in ['.mini-code','.studio']:
        page.get_by_text('Разминка' if selector=='.mini-code' else 'Задача',exact=True).first.click()
        click(selector+' .cm-content')
        page.keyboard.press('Control+Home')
        page.keyboard.press('Shift+End')
        page.wait_for_timeout(160)
        assert js("""s=>{
          const area=document.querySelector(s)
          return area.querySelector('.cm-selectionBackground').getBoundingClientRect().width>30 &&
            getComputedStyle(area.querySelector('.cm-activeLine')).backgroundColor.startsWith('rgba')
        }""",selector)
    page.locator('.flow-tools button').nth(1).click()
    page.fill('[data-studyfield=plan]','Мой план')
    click('.ask')
    assert not page.locator('.route-list').is_visible()
    click('.flow-play')
    click('.trace .toolrow button:last-child')
    assert 'ожидание' in page.locator('.trace output').inner_text()
    page.keyboard.press('Escape')
    js('flush()')
    page.reload()
    assert page.input_value('[data-studyfield=plan]')=='Мой план'
    assert js('s.study[5].maxHint')==1
    for code,expected in [
        ('async function retry(job,n){try{return await job()}catch(e){return false}}',False),
        ('async function retry(job,n){let last;for(let i=0;i<n;i++){try{return await job()}catch(e){last=e}}throw last}',True)
    ]:
        click('.studio .cm-content')
        page.keyboard.press('Control+a')
        page.keyboard.insert_text(code)
        click('[data-act="run 5"]')
        page.wait_for_function("s.runs[5]!==undefined")
        assert js("s.runs[5].pass")==expected,js('s.runs[5]')
    assert js('s.study[5].attempts.length')==2
    for route in ['home','plan','drill','bonus']:
        goto(route)
        assert page.locator('[data-act=review]').count()==1
        assert '6.1' not in js('FQLab.queue()')
    before=js('xp()')
    click('[data-act=review]')
    page.wait_for_selector('[data-act="pick 1"]')
    for _ in range(2):
        click('[data-act="pick 1"]')
        click('[data-act=nextq]')
    page.wait_for_timeout(220)
    assert js('xp()')==before+10
    assert js('s.stats["4.0"].due===dateAdd(today,3)')
    js('FQLab.reward("1.0")')
    assert js('xp()')==before+10
    assert js('count()===5 && streak()===5')
    if page.locator('dialog[open]').count():page.keyboard.press('Escape')
    page.set_viewport_size({'width':360,'height':840})
    js("()=>{s.start=dateAdd(today,-5)}")
    assert js("!!FQLab.rest()")
    page.once("dialog",lambda dialog:dialog.accept())
    js("FQLab.pause()")
    assert js("numberDays()===5 && streak()===5 && !available(6)")
    for d in range(1,31):
        for i in range(4):
            goto(f'lesson/{d}/{i}')
            if i in (0,2) and d not in (28,30):
                js("""()=>{
                  document.querySelector('.flow-play,.flow-tools button:not([aria-pressed])').click()
                  const dialog=document.querySelector('dialog')
                  for(let i=0;i<11;i++){
                    if (!dialog.querySelector('.focusline')||!dialog.querySelector('output').textContent) throw Error('Missing frame')
                    dialog.querySelector('.trace .toolrow button:last-child').click()
                  }
                  if(dialog.scrollWidth>dialog.clientWidth+1)throw Error('dialog overflow')
                  dialog.close()
                }""")
            if i==2:
                assert page.locator('[data-studyfield=plan]').count()==1
                assert page.locator('#reflection').count()==1
                assert page.locator('.mini').count()==1
            assert js('document.body.scrollWidth')<=360,(d,i)
    assert not errors,errors
    print('OK: selections, plans, retry, review intervals, XP, streak and 120 lesson views')
    b.close()
