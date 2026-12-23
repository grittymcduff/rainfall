from playwright.sync_api import sync_playwright
with sync_playwright() as q:
 b=q.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1024,'height':576},has_touch=True)
 p.on('pageerror',lambda e:print('ERROR',e,flush=True))
 p.route("http://localhost:3024/",lambda r:r.fulfill(path='Rainfall-Resonance.html',content_type='text/html'))
 p.set_default_timeout(60000)
 def load():
  p.goto('http://localhost:3024/');p.wait_for_selector('[data-do=arcade]')
 def pick(s):p.click('[data-do='+s+']')
 def snap(s):p.screenshot(path=''+s+'.jpg')
 load();pick('choose2');snap('roster');pick('next');snap('ladder');pick('next')
 print(p.evaluate('[mode,hero,rival,arena,P.id,E.id]'))
 p.wait_for_timeout(650);snap('match')
 def play():
  return p.evaluate("""()=>{let tick=0;nowInput=()=>tick*1000/120;let n=0
  for(;tick<40000&&mode!=='lobby';tick++){
  if(mode==='fight'&&!P.a&&!P.down&&!P.stun&&!chainMove&&!queue.length&&freeze<=0){
   if(E.a?.counter&&E.a.t>E.a.wind-.1){press('k')}
   else if(!E.a?.counter){release('k');for(let k of 'addul'){press(k);release(k)}}
  }
  step(1/120)
  }nowInput=()=>performance.now();return [screen,level,points,wins,tries,hero,rival,arena,best]}""")
 print(play(),flush=True);snap('result')
 load();pick('choose2');pick('next');print('resumed',p.evaluate('[level,points,hero]'))
 for n in range(8):
  pick('next');print(play(),flush=True)
  if p.evaluate('level===4'):break
  pick('next')
 snap('final')
 pick('home');pick('practice');pick('choose3');pick('next');pick('choose2');pick('next');pick('choose3');snap('arena');pick('next')
 p.wait_for_timeout(300);snap('practice');p.click('#stage');p.keyboard.press('p');p.click('#train');pick('duel');pick('next');pick('next');pick('next');print(p.evaluate('[kind,mode,P.id,E.id]'))
 load();pick('choose2');pick('skin');pick('duel');pick('next');pick('next');pick('next')
 assert p.evaluate('P.echo')
 p.keyboard.press('p');p.click('#train');pick('arcade');pick('choose0');pick('next');pick('next')
 print('loss',p.evaluate("""()=>{for(let i=0;i<40000&&mode!=='lobby';i++)step(1/120);return [screen,level,tries,wins]}"""))
 assert p.evaluate('tries===1&&level===0')
 pick('next');pick('next');assert p.evaluate("mode==='fight'&&E.id===2&&P.id===0")
 p.set_viewport_size({'width':844,'height':390})
 p.tap('#pause');p.tap('#train');p.tap('[data-do=practice]');p.tap('[data-do=choose1]');p.tap('[data-do=next]');p.tap('[data-do=choose3]');p.tap('[data-do=next]');p.tap('[data-do=choose2]');p.tap('[data-do=next]')
 print('touch',p.evaluate('[kind,hero,rival,arena]'));snap('touch')
 print('specials',p.evaluate("""()=>{let check=[]
 for(let i=0;i<4;i++){hero=i;rival=(i+1)%4;arena=i;reset();P.x=776;E.x=930;press('i');release('i');let hits=0
 for(let n=0;n<460;n++){let hp=E.hp;step(1/120);if(E.hp<hp)hits++}
 check.push([i,hits,total,props.some(r=>r.broken),scars.length]);if(hits!==arts[i].steps.length)throw Error('Incomplete super '+i)}
 return check}"""))
 p.keyboard.press('p');p.click('#music');p.click('#motion');p.keyboard.press('p')
 print('settings',p.evaluate('[music,reduced,mode]'))
 print('simulated gamepad',p.evaluate("""()=>{
 let pad={mapping:'standard',axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))}
 Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
 reset();pad.buttons[7].pressed=true;gamepad();pad.buttons[7].pressed=false;gamepad()
 return [burst>0,P.a?.cmd?.name]
 }"""))
