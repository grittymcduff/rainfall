from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 players=[]
 for i in (10,18):
  p=b.new_page()
  players.append(p)
  p.on('pageerror',lambda e:print('JS',e,flush=True))
  p.goto('http://127.0.0.1:3067/')
  for k in ['choose'+str(i),'more','online']:p.click('[data-do='+k+']')
 a,b=players
 for p in players:p.wait_for_function("mode==='fight'&&!intro",timeout=13000)
 a.keyboard.down('d')
 a.wait_for_function('E.x-P.x<160',timeout=4000)
 a.keyboard.up('d');a.keyboard.press('u')
 for p in players:p.wait_for_function('E.hp<100',timeout=4000)
 b.keyboard.press('o')
 for p in players:p.wait_for_function('P.hp<100',timeout=4000)
 print([p.evaluate('[P.id,E.id,P.hp,E.hp,onlineSeat]') for p in players],flush=True)
 a.click('#pause')
 b.wait_for_selector('text=WIN +16',timeout=5000)
 print('Rankings',b.locator('#lobby').inner_text())
