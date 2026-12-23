"""Check actual Chromium output, pause, mute, music and all twenty Ascension signatures."""
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as q:
 b=q.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page()
 errors=[]
 p.on('pageerror',lambda error:errors.append(str(error)))
 p.add_init_script("""{
 let connect=AudioNode.prototype.connect
 AudioNode.prototype.connect=function(to,...args){
 if(to===this.context.destination && this.context instanceof AudioContext){
  window.meter=this.context.createAnalyser()
  meter.fftSize=4096
  connect.call(this,meter)
 }
 return connect.call(this,to,...args)
 }
 }""")
 p.goto(f'http://127.0.0.1:{server.server_port}/Rainfall-Resonance.html',timeout=60000)
 for k in ['practice','choose4','next','choose5','next','next']:p.click('[data-do='+k+']')
 p.evaluate('mix.ready().then(()=>true)')
 def level():
  p.wait_for_timeout(430)
  return p.evaluate('''()=>{let a=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(a);return Math.max(...a.map(Math.abs))}''')
 assert p.evaluate("sound.state==='running'")
 playing=level()
 p.click('#audio');silence=level();p.click('#audio')
 p.click('#pause');p.wait_for_function("sound.state==='suspended'")
 p.click('#music');p.click('#pause')
 ambient=level()
 p.keyboard.press('l');ascend=level()
 print({'music+ambience':playing,'muted':silence,'ambient':ambient,'ascension':ascend},flush=True)
 assert 0<=silence<.0001 and 0<ambient<playing and ambient<ascend<1
 print(p.evaluate("""async()=>{
 let clk=0,ctx=new OfflineAudioContext(2,32000*66,32000),m=makeMixer(ctx,()=>clk)
 let volumes=[]
 for(let id=0;id<20;id++){
  hero=id;m.ability(true);clk+=1.18;m.releaseBurst();clk+=2.12
 }
 let output=(await ctx.startRendering()).getChannelData(0)
 for(let i=0;i<20;i++){
  let a=output.subarray(i*105600,(i+1)*105600)
  let peak=a.reduce((m,v)=>Math.max(m,Math.abs(v)),0)
  if(!(peak>.12&&peak<1))throw Error('bad peak '+peak)
  volumes.push(peak.toFixed(3))
 }
 return volumes
 }"""))
 assert not errors,errors
