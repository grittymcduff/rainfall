from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as q:
 b=q.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page()
 p.add_init_script("let seed=1;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)")
 p.goto("about:blank")
 p.set_content(open(sys.argv[1] if len(sys.argv)>1 else 'Rainfall-Resonance.html').read().replace('requestAnimationFrame(loop)','void 0'))
 p.wait_for_selector('[data-do=arcade]')
 print(p.evaluate("""()=>{
 let report=[]
 screen='';kind='arcade';muted=true;practice=false
 for(let technique of ['u','ul','addul','idle'])for(level of [0,3]){
 let damage=0,taken=0,wins=0
 for(let n=0;n<16;n++){
 let tick=0;nowInput=()=>tick*1000/120
 clearKeys();hero=n%4;rival=(hero+1)%4;mode='fight';reset();intro=0;P.x=480;E.x=705
 for(;tick<1200&&mode==='fight';tick++){
 if(!P.a&&!P.stun&&!P.down&&!chainMove&&!queue.length&&freeze<=0&&P.dash<=0&&technique!=='idle'){
 for(let k of technique){press(k);release(k)}
 }
 step(1/120)
 }
 damage+=100-E.hp;taken+=100-P.hp;wins+=E.hp===0
 }
 report.push([technique,level,damage/16,taken/16,wins])
 }
 return report}"""))
