from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 p.on('pageerror',lambda e:print('JS',e))
 p.set_content(open('Rainfall-Resonance.html').read().replace('requestAnimationFrame(loop)','void 0'))
 p.wait_for_selector('[data-do=arcade]')
 p.screenshot(path='phone-menu.png')
 for k in ['choose19','practice','next','choose12','next','next']:p.tap('[data-do='+k+']')
 p.evaluate('render()')
 c=p.context.new_cdp_session(p)
 def touch(action,keys):
  points=[]
  for i,k in enumerate(keys):
   dx,dy={'c':(0,0),'a':(-1,0),'d':(1,0),'w':(0,-1),'v':(0,1)}.get(k,(0,0))
   box=p.locator('#stick' if k in 'cadwv' else '[data-key='+k+']').bounding_box()
   box['x']+=dx*box['width']*.34
   box['y']+=dy*box['height']*.34
   points.append(dict(x=box['x']+box['width']/2,y=box['y']+box['height']/2,id=i))
  c.send('Input.dispatchTouchEvent',dict(type='touch'+action,touchPoints=points))
 def tap(k):touch('Start',k);touch('End','')
 for w,h in [(390,844),(844,390),(667,375),(320,568)]:
  p.set_viewport_size(dict(width=w,height=h))
  p.evaluate('clearKeys();reset();render()')
  p.screenshot(path=f'phone-{w}.png')
  covered=p.evaluate("""()=>[...document.querySelectorAll('button:not([hidden])')].filter(x=>x.offsetWidth).filter(x=>{
   let r=x.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')!==x
  }).map(x=>x.textContent)""")
  assert not covered,(w,covered)
  print(w,'controls reachable')
  touch('Start','cj');touch('Move','al');touch('End','')
  assert p.evaluate('visualViewport.scale===1&&!scrollX&&!scrollY')
  p.evaluate('clearKeys();reset()')
  touch('Start','c');touch('Move','v')
  assert p.evaluate('step(1/120);P.crouched&&P.pose===2')
  touch('Cancel','')
  assert p.evaluate('!keys.duck')
  touch('Start','w')
  assert p.evaluate('step(1/120);P.y>0')
  assert p.evaluate('for(let t=0;t<180;t++)step(1/120);P.y===0')
  touch('End','')
  touch('Start','c');touch('Move','d');touch('Start','dj')
  assert p.evaluate('keys.d&&keys.j')
  touch('End','')
  assert p.evaluate('!keys.d&&!keys.j')
  p.evaluate('clearKeys();reset();nowInput=()=>1000')
  tap('d');tap('d')
  assert p.evaluate('P.dash>0')
  assert p.evaluate('visualViewport.scale===1&&!scrollX&&!scrollY')
  p.evaluate('clearKeys();reset()')
  for k in 'add':tap(k)
  touch('Start','u');touch('Move','l');touch('End','')
  assert p.evaluate("confirmed==='TEMPEST'"),p.evaluate('history')
  p.evaluate("for(let t=0;t<300;t++)step(1/120)")
  assert p.evaluate('total===40'),p.evaluate('total')
  for button in ['i','o']:
   p.evaluate('clearKeys();reset()');tap(button);assert p.evaluate('burst>0')
  # During an automatic Ascension keep buttons usable at their original
  # locations. Their configured opacity returns when the player recovers.
  p.evaluate('for(let i=0;i<215;i++)step(1/120);render()')
  assert p.evaluate("nav.classList.contains('casting')"),p.evaluate('[hero,mode,cinema,castSeat,burst,pulse,P.a?.index]')
  if w>h:
   p.wait_for_function('Number(getComputedStyle(nav).opacity)<.12',timeout=3000)
  else:
   assert p.evaluate('Number(getComputedStyle(nav).opacity)>.9')
  p.evaluate('for(let i=0;i<300;i++)step(1/120);render()')
  p.wait_for_function("!nav.classList.contains('casting')&&Number(getComputedStyle(nav).opacity)>.9",timeout=3000)
  p.tap('#moves')
  assert p.evaluate('book.open')
  p.keyboard.press('Escape')
  assert p.evaluate('!book.open')
 print(p.evaluate("""()=>{
 kind='arcade';hero=0;show('select')
 let pad={mapping:'standard',axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))}
 Object.defineProperty(navigator,'getGamepads',{value:()=>pad?[pad]:[]})
 function tap(...n){for(let j of n)pad.buttons[j].pressed=true;gamepad();for(let j of n)pad.buttons[j].pressed=false;gamepad()}
 tap(4);if(kind!=='local')throw Error('local versus')
 tap(4);tap(14);if(hero!==19)throw Error('wrap to Volt')
 tap(15);tap(15);tap(0);tap(0);tap(0)
 if(!practice||hero!==1||mode!=='fight')throw Error('menu')
 pad.axes[1]=1;gamepad();if(!keys.duck)throw Error('crouch')
 pad.axes[1]=0;gamepad();if(keys.duck)throw Error('release')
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
