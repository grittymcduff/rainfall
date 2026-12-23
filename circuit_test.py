from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=1280,height=720))
 p.on('pageerror',lambda e:print('JS',e,flush=True))
 p.add_init_script("const raf=window.requestAnimationFrame;window.requestAnimationFrame=(fn)=>fn.name==='loop'?0:raf.call(window,fn)")
 from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
 import threading
 server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
 threading.Thread(target=server.serve_forever,daemon=True).start()
 p.goto(f'http://127.0.0.1:{server.server_port}/Rainfall-Resonance.html')
 p.wait_for_selector('[data-do=choose19]',timeout=12000)
 p.screenshot(path='circuit.png')
 for i in range(10):
  p.evaluate(f"kind='practice';hero={i};rival={i+10};arena=2;begin();render()")
  p.screenshot(path=f'pair{i}.png')
 print(p.evaluate("""()=>{
 if(roster.length!==20||[skills,arts,ascents,tales].some(arr=>arr.length!==roster.length))throw Error('roster mismatch')
 if(new Set(roster.map(r=>r.img)).size!==20||combatSheets.length!==10)throw Error('missing artwork')
 const tile=surface();tile.width=tile.height=320
 const ctx=tile.getContext('2d',{willReadFrequently:true})
 for(const [id,image] of combatSheets.entries()){
  if(image.width!==1280||image.height!==1280)throw Error('sheet '+id)
  for(let pose=0;pose<16;pose++){
   ctx.clearRect(0,0,320,320)
   ctx.drawImage(image,pose%4*320,(pose>>2)*320,320,320,0,0,320,320)
   const data=ctx.getImageData(0,0,320,320).data
   let count=0,bottom=0
   for(let pixel=0;pixel<320*320;pixel++)if(data[pixel*4+3]>128){
    count++;bottom=Math.floor(pixel/320)
    if(pixel%320===0||pixel%320===319||bottom===0)throw Error('clipped art '+id+' / '+pose)
   }
   if(count<8000||bottom!==314)throw Error('frame '+id+' / '+pose+' '+count+' '+bottom)
  }
 }
 for(let i=0;i<roster.length;i++){
  hero=i
  for(alternate of [true,false]){
   const ids=ladder()
   if(ids.length!==4||new Set(ids).size!==4||ids.slice(0,3).includes(hero)||ids.some(id=>!roster[id]))throw Error('invalid ladder '+ids)
  }
  hero=i;rival=(i+1)%roster.length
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
 show('select');navigate('choose19');check(hero===19,'last fighter')
 navigate('local');navigate('choose19');navigate('next');navigate('choose10');navigate('next');navigate('next')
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
 check(E.eclipse&&E.id===9,'eclipse')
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
