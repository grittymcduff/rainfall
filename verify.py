from playwright.sync_api import sync_playwright
with sync_playwright() as q:
 b=q.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1280,'height':720})
 p.on("pageerror",lambda e:print('ERROR',e))
 p.set_content(open('Rainfall-Resonance.html').read().replace('requestAnimationFrame(loop)','void 0'))
 p.wait_for_selector('[data-do=choose9]')
 p.screenshot(path='select.png')
 p.evaluate("kind='practice';hero=4;rival=5;arena=2;begin();render()")
 p.screenshot(path='game.png')
 for k,v in [('u','j'),('Space','j'),('i','u'),('o','l'),('j','k'),('k','i'),('l','o')]:
  p.evaluate("clearKeys();reset()")
  p.keyboard.down(k)
  assert p.evaluate(f'!!keys.{v}'),k
  p.keyboard.up(k)
  if k in ['k','l']:assert p.evaluate('!!P.a.cmd.ultimate')==(k=='l')
 for seq,move in [('addio','TEMPEST'),('dadiu','UNDERTOW')]:
  p.evaluate('clearKeys();reset();nowInput=()=>1000')
  for key in seq:p.keyboard.press(key)
  assert p.evaluate('confirmed')==move
 p.evaluate('clearKeys();reset();nowInput=()=>performance.now()')
 print(p.evaluate("""()=>{
 let stats=[]
 for(let id=0;id<roster.length;id++){
 hero=id;rival=(id+1)%roster.length;arena=id%4;let row=[]
 for(let k of ['i','o']){
 clearKeys();reset();P.x=345;E.x=825;press(k);release(k)
 let hits=0
 for(let n=0;n<470;n++){let hp=E.hp;step(1/120);if(E.hp<hp)hits++;if(n%40===0)render()}
 row.push([hits,total])
 if(hits!==(k==='i'?arts[id].steps.length:7))throw Error('Hits '+id+' '+k+JSON.stringify(row))
 }
 stats.push(row)
 }
 return stats
 }"""),flush=True)
 print(p.evaluate("""()=>{
 clearKeys();practice=false;hero=0;rival=4;round=1;reset();intro=0;press('o');release('o')
 if(burst||ascent)throw Error('early')
 ai=60;P.x=460;E.x=700
 for(let k of 'addul'){press(k);release(k)}
 for(let n=0;n<213;n++)step(1/120)
 let earned=ascent
 if(!earned||earned>=100)throw Error('charge')
 round++;reset();if(ascent!==earned)throw Error('carry')
 intro=0;charge(100);press('o');release('o');if(!burst||ascent||!usedAscent)throw Error('spend')
 round++;reset();charge(100);if(ascent)throw Error('repeat')
 return earned
 }"""))
