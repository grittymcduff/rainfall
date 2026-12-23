from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=1280,height=720))
 p.on('pageerror',lambda e:print('JS',e,flush=True))
 p.add_init_script("const raf=window.requestAnimationFrame;window.requestAnimationFrame=(fn)=>fn.name==='loop'?0:raf.call(window,fn)")
 p.route('http://localhost:3031/',lambda r:r.fulfill(path='Rainfall-Resonance.html',content_type='text/html'))
 p.goto('http://localhost:3031/')
 p.wait_for_selector('[data-do=choose19]',timeout=12000)
 p.screenshot(path='circuit.png')
 for i in range(10,20,2):
  p.evaluate(f"kind='practice';hero={i};rival={i+1};arena=2;begin();render()")
  p.screenshot(path=f'rig{i}.png')
 print(p.evaluate("""()=>{
 for(let i=0;i<roster.length;i++){
  hero=i;rival=(i+1)%20
  for(let cmd of skills[i]){
   clearKeys();reset();nowInput=()=>1000
   for(let k of cmd.motion+'jl'){press(k);release(k)}
   if(confirmed!==cmd.name)throw Error('input '+cmd.name)
   for(let j=0;j<300;j++)step(1/120)
   if(total<16)throw Error('damage '+cmd.name+' '+total)
  }
 }
 return '60 techniques OK'
 }"""))
 print(p.evaluate("""()=>{
 const tick=n=>{while(n-->0)step(1/120)}
 function check(v,name){if(!v)throw Error(name)}
 show('select');navigate('local');navigate('choose19');navigate('next');navigate('choose10');navigate('next');navigate('next')
 check(P.id===19&&E.id===10,'roster')
 intro=0;P.x=530;E.x=730;other.power=100
 secondInput('i',true);secondInput('i',false);render()
 check(other.power===0&&power===25&&castSeat,'independent meters')
 tick(360);check(P.hp<=62&&E.hp===100,'P2 super '+P.hp)
 reset();intro=0;E.x=P.x+130
 press('l');secondInput('l',true);tick(20)
 check(call==='CLASH','clash')
 show('select')
 for(let k of ['survival','daily','sprint']){
  navigate(k);navigate('next');intro=0
  tick(61);E.hp=0;tick(310)
  check(screen==='result'&&grade()!=='D',k)
  if(k==='survival'){navigate('next');check(streak===1&&mode==='fight','survival carry')}
  show('select')
 }
 navigate('practice');navigate('next');navigate('next');navigate('next')
 cues=['guard','jump','hook','idle'];tick(5);check(E.guard,'dummy');tick(105);check(E.y>0,'jump')
 show('select');navigate('trials');navigate('next')
 for(let [cmd] of trials()){route=cmd;scoreTrial()}
 check(profile.medals[hero],'trials')
 show('select');navigate('arcade');navigate('next');navigate('path')
 level=3;ladderPage();navigate('next')
 check(E.eclipse&&E.id===17,'eclipse')
 intro=0;wins=[1,0];tick(20);E.hp=0;tick(320)
 check(profile.eclipse&&screen==='result','complete')
 return 'Modes OK'
 }"""))
 p.click('[data-do=highlight]')
 p.wait_for_timeout(200)
 assert p.evaluate('replaying')
 p.evaluate("if(replaying)document.querySelector('#endReplay').click()")
 assert p.evaluate("screen==='result'&&!replaying")
 print('Replay OK')
