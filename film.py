"""Render the actual game and mixer from one 120 Hz gameplay timeline."""
from playwright.sync_api import sync_playwright
import subprocess as sp,base64,sys,json
from pathlib import Path
audio_only='--audio' in sys.argv
fps=60;frames=1200
with sync_playwright() as q:
 b=q.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page()
 source=Path('Rainfall-Resonance.html').read_text().replace('requestAnimationFrame(loop)','void 0').replace('rand=Math.random','rand=(()=>{let seed=483;return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)})()')
 from http.server import BaseHTTPRequestHandler,HTTPServer
 import threading
 class Handler(BaseHTTPRequestHandler):
  def do_GET(self):
   self.send_response(200);self.send_header('Content-Type','text/html');self.end_headers()
   if self.path=='/':self.wfile.write(source.encode())
 server=HTTPServer(('127.0.0.1',0),Handler)
 threading.Thread(target=server.serve_forever,daemon=True).start()
 p.goto(f'http://127.0.0.1:{server.server_port}/',timeout=60000);p.wait_for_selector('[data-do=arcade]')
 p.on("pageerror",lambda e:print("ERROR",e,flush=True))
 p.evaluate("""async frames=>{
 window.tm=0
 sound=new OfflineAudioContext(2,frames*800,48000)
 mix=makeMixer(sound,()=>tm);await mix.ready()
 nowInput=()=>tm*1000
 window.events=[]
 window.frame=i=>{
 let scene=i<330?0:i<600?1:i<900?2:3
 let n=i-[0,330,600,900][scene]
 if(!n){
 mix.stop();clearKeys();kind='duel';hero=[10,15,12,19][scene];rival=[7,16,18,14][scene];arena=[0,1,2,3][scene]
 screen='';lobby.hidden=true;mode='fight';practice=false;round=1;wins=[0,0];best=0;reset()
 intro=scene===0?1.72:0;life=0;P.x=[262,352,331,328][scene];E.x=[886,910,882,930][scene]
 ai=[.96,1.5,1.4,1.6][scene];power=100;ascent=scene>=2?100:0
 if(scene===3){E.hp=E.lag=52;wins=[1,0]}
 mix.roundStart()
 }
 if(scene===0&&E.a?.counter&&E.a.wind-E.a.t<.093)press('k')
 let seq=[{109:'s',124:'j',137:'j',150:'l',163:'j',176:'l'},{20:'i'},{31:'o'},{29:'o'}][scene]
 if(scene===1&&E.a?.counter&&E.a.wind-E.a.t<.09)press('k')
 if(scene===2&&E.a?.counter&&E.a.wind-E.a.t<.09)press('k')
 for(let k of seq[n]||''){press(k);release(k)}
 for(let j=0;j<2;j++){
 let hp=E.hp,was=burst
 step(1/120)
 if(hp>E.hp||(!burst&&was))events.push([i,scene,Math.round(tm*1000),E.hp,route,call])
 tm=(i*2+j+1)/120
 }
 }
 }""",frames)
 if audio_only:
  p.evaluate('frames=>{for(let i=0;i<frames;i++)frame(i)}',frames)
 else:
  proc=sp.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate',str(fps),'-i','-','-vcodec','libx264','-threads','3','-preset','veryfast','-pix_fmt','yuv420p','-crf','17','-an','picture.mp4'],stdin=sp.PIPE)
  for i in range(frames):
   data=p.evaluate("i=>{frame(i);render();return c.toDataURL('image/jpeg',.94).split(',')[1]}",i)
   proc.stdin.write(base64.b64decode(data))
   if i%300==299:print(i,flush=True)
  proc.stdin.close();assert proc.wait()==0
 timeline=p.evaluate('events')
 print(timeline,flush=True)
 Path('timeline.json').write_text(json.dumps(timeline,indent=1))
 p.evaluate("async()=>{window.finalMix=await sound.startRendering()}")
 with open('mix.f32','wb') as f:
  for i in range(0,frames*800,48000):
   data=p.evaluate("""i=>{
    let l=finalMix.getChannelData(0),r=finalMix.getChannelData(1),x=new Float32Array(96000)
    for(let j=0;j<48000;j++){x[j*2]=l[i+j];x[j*2+1]=r[i+j]}
    let y=new Uint8Array(x.buffer),s=''
    for(let k=0;k<y.length;k+=8192)s+=String.fromCharCode(...y.subarray(k,k+8192))
    return btoa(s)
   }""",i)
   f.write(base64.b64decode(data))
if not audio_only:
 sp.run(['ffmpeg','-loglevel','error','-y','-i','picture.mp4','-f','f32le','-ar','48000','-ac','2','-i','mix.f32','-c:v','copy','-af','afade=t=out:st=19.6:d=0.4','-c:a','aac','-b:a','224k','-movflags','+faststart','Circuit-gameplay.mp4'],check=True)
