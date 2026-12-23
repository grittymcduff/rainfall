from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 p.on('pageerror',lambda e:print('JS',e))
 p.set_content(open('Rainfall-Resonance.html').read().replace('requestAnimationFrame(loop)','void 0'))
 p.wait_for_selector('[data-do=arcade]')
 p.screenshot(path='phone-menu.png')
 for k in ['practice','next','next','next']:p.tap('[data-do='+k+']')
 p.evaluate('render()')
 c=p.context.new_cdp_session(p)
 def touch(action,keys):
  points=[]
  for i,k in enumerate(keys):
   box=p.locator('[data-key='+k+']').bounding_box()
   points.append(dict(x=box['x']+box['width']/2,y=box['y']+box['height']/2,id=i))
  c.send('Input.dispatchTouchEvent',dict(type='touch'+action,touchPoints=points))
 def tap(k):touch('Start',k);touch('End','')
 for w,h in [(390,844),(844,390),(667,375),(320,568)]:
  p.set_viewport_size(dict(width=w,height=h))
  p.evaluate('clearKeys();reset();render()')
  p.screenshot(path=f'phone-{w}.png')
  print(w,p.evaluate("""()=>[...document.querySelectorAll('button:not([hidden])')].filter(x=>x.offsetWidth).filter(x=>{
   let r=x.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')!==x
  }).map(x=>x.textContent)"""))
  touch('Start','d');touch('Start','dj')
  assert p.evaluate('keys.d&&keys.j')
  touch('End','')
  assert p.evaluate('!keys.d&&!keys.j')
  p.evaluate('clearKeys();reset();nowInput=()=>1000')
  for k in 'add':tap(k)
  touch('Start','u');touch('Move','l');touch('End','')
  assert p.evaluate("confirmed==='TEMPEST'"),p.evaluate('history')
  p.evaluate("for(let t=0;t<300;t++)step(1/120)")
  assert p.evaluate('total===40'),p.evaluate('total')
  for button in ['i','o']:
   p.evaluate('clearKeys();reset()');tap(button);assert p.evaluate('burst>0')
 print(p.evaluate("""()=>{
 show('select');kind='arcade'
 let pad={mapping:'standard',axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))}
 Object.defineProperty(navigator,'getGamepads',{value:()=>pad?[pad]:[]})
 function tap(...n){for(let j of n)pad.buttons[j].pressed=true;gamepad();for(let j of n)pad.buttons[j].pressed=false;gamepad()}
 tap(4);tap(15);tap(0);tap(0);tap(0)
 if(!practice||hero!==1||mode!=='fight')throw Error('menu')
 pad.axes[0]=-1;gamepad();if(!keys.a)throw Error('left')
 pad.axes[0]=0;gamepad();tap(15);tap(15);tap(1,2)
 if(confirmed!=='TEMPEST')throw Error('chord')
 tap(6);tap(8);if(!book.open)throw Error('view')
 tap(1);tap(9);if(mode!=='paused')throw Error('pause')
 tap(0);tap(7);if(!burst)throw Error('super')
 tap(6);tap(11);if(!cinema||!burst)throw Error('ascension')
 pad=null;gamepad();if(mode!=='paused')throw Error('disconnect')
 return 'Gamepad checks passed'
 }"""))
