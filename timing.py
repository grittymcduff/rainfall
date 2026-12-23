from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as q:
 b=q.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page()
 p.set_content(open(sys.argv[1] if len(sys.argv)>1 else 'Rainfall-Resonance.html').read().replace('requestAnimationFrame(loop)','void 0'))
 p.wait_for_selector('[data-do=arcade]')
 print(p.evaluate("""()=>{let results={}
 for(let id=0;id<roster.length;id++)for(let [seq,gap,spacing] of [['jjljl',220,26],['addul',700,8],['dadju',420,8],['ul',215,26],['s',700,8],['jjljl',220,36]]){
 screen='';clearKeys();hero=id;rival=(id+1)%roster.length;mode='fight';practice=true;reset();P.x=250;E.x=P.x+gap
 let hits=[],height=0,poses=new Set(),tick=0,land=0,start=P.x
 nowInput=()=>tick*1000/120
 for(;tick<400;tick++){
 if(tick%spacing===0&&seq[tick/spacing]){let k=seq[tick/spacing];press(k);release(k)}
 let hp=E.hp,air=E.y;step(1/120);if(hp>E.hp)hits.push(Math.round(nowInput()))
 if(air&&!E.y)land=Math.round(nowInput())
 height=Math.max(height,E.y);poses.add(P.pose)
 }
 results[id+seq+spacing]={hits,land,height:Math.round(height),poses:poses.size,travel:Math.round(P.x-start)}
 }
 for(let [key,r] of Object.entries(results)){
 let count=key.includes("jjljl")?5:key.includes("addul")?7:key.includes("dadju")?4:key.includes("ul")?2:0
 if(r.hits.length!==count)throw Error(key+' '+JSON.stringify(r))
 }
 return Object.fromEntries(Object.entries(results).filter(([k])=>k[0]==="0"))}"""))
 # Exercise actual browser press, queue and recovery code with a fixed clock.
 print(p.evaluate("""()=>{
 let tick=0;nowInput=()=>tick*1000/120
 function setup(gap){
  clearKeys();hero=0;rival=1;practice=true;mode='fight';reset()
  best=0;P.x=200;E.x=200+gap;tick=0
 }
 function advance(n){for(let i=0;i<n;i++){step(1/120);tick++}}
 function tap(k){press(k);release(k)}
 setup(650);tap('j');advance(34)
 if(E.hp!==100||P.x>361)throw Error('Jab homing out of range')
 setup(130);tap('s');advance(25)
 if(E.x!==330||P.x>225)throw Error('Dash pushed through guard')
 setup(165);attack(E,'hook');advance(32);press('k');advance(16)
 if(P.hp!==100||!E.stun||call!=='PERFECT PARRY')throw Error('Parry timing')
 setup(165);attack(E,'hook');press('k');advance(50)
 if(P.hp!==100||E.stun)throw Error('Held guard')
 setup(165);tap('i');tap('j');tap('s')
 if(queue.length||P.dash)throw Error('Input during super intro')
 setup(220);for(let k of 'addu'){tap(k);advance(7)}
 advance(15);tap('l');advance(95)
 if(best>2||!best)throw Error('Late chord')
 return 'Spacing, dash, parry, guard, super lock and late chord passed'
 }"""))
