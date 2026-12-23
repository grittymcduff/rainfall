"""Exercise actual inputs, hit-stop, rendering order and replay in Chromium."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

with ThreadingHTTPServer(('127.0.0.1', 0), SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page()
    page.add_init_script("""const tickRAF=window.requestAnimationFrame
      window.requestAnimationFrame=f=>f.name==='loop'?0:tickRAF.call(window,f)""")
    page.goto(f'http://127.0.0.1:{server.server_port}/Rainfall-Resonance.html', timeout=60000)
    page.wait_for_selector('[data-do=choose19]')
    print(page.evaluate("""()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg)}
      const stepN=n=>{for(let i=0;i<n;i++)step(1/120)}
      function cast(id,right=false,hp=41){
        clearKeys();tape=[];recordTime=0
        kind='local';hero=right?0:id;rival=right?id:1;arena=id%4
        mode='fight';screen='';practice=false;round=1;wins=[0,0];reset()
        intro=0;P.x=301;E.x=924
        const defender=right?P:E
        defender.hp=defender.lag=hp
        if(right){other.ascent=100;secondInput('o',true);secondInput('o',false)}
        else{ascent=100;press('o');release('o')}
        check(cinema&&castSeat===right&&burst>0,'trigger '+id)
      }

      const order=[],seen=new Set()
      const originalRender=render
      render=()=>{order.length=0;originalRender()}
      const oldDraw=drawF,oldStage=ascensionStage,oldTitle=apparition
      drawF=(f,alpha=1)=>{
        if(alpha===1){
          const m=g.getTransform(),x=m.a*f.x+m.e,y=m.d*(floor-f.y)+m.f
          check(x>=105&&x<=1175&&y>=300&&y<=590,'camera '+[f.id,x,y])
          order.push(f.id)
        }
        oldDraw(f,alpha)
      }
      ascensionStage=(f,o)=>{order.push('stage');oldStage(f,o)}
      apparition=(id,...args)=>{seen.add(id);oldTitle(id,...args)}
      const origText=g.fillText.bind(g),origImage=g.drawImage.bind(g)
      g.fillText=(txt,x,y,...args)=>{
        if(mode==='ko')check(y<100,'KO over the action '+txt)
        origText(txt,x,y,...args)
      }
      g.drawImage=(img,...args)=>{
        if(mode==='ko'&&[faces,expansionFaces,...divisionFaces,...ascentArt].includes(img))
          check(order.length<2,'foreground art on KO')
        origImage(img,...args)
      }
      for(let id=0;id<roster.length;id++){
        const right=!!(id%2)
        cast(id,right)
        stepN(70);render()
        stepN(127);render()
        check(order[0]==='stage'&&order.at(-1)===id,'draw order '+id)
        for(let i=0;i<185&&mode==='fight';i++)stepN(1)
        check(finish==='ASCENSION KO'&&(right?E:P).ascentFX.hits===7,'KO '+id)
        render()
        check(order[0]==='stage'&&order.at(-1)===id,'KO draw order '+id)
        const hold=snapshot()
        stepN(66);render();stepN(128);render()
        check(pulse===0,'frozen effect '+id)
        playFrame(hold);render()
        check(order.at(-1)===id,'replay '+id)
      }
      check(seen.size===20&&elements.length===20,'missing art')
      for(const hp of [1,21,29]){
        cast(19,false,hp);stepN(300);render()
        check(finish==='ASCENSION KO'&&P.ascentFX.hits<7,'early KO')
        stepN(82);render()
      }
      for(const parried of [false,true]){
        cast(19);other.keys.k=true;other.parry=parried?1:0
        stepN(191);render()
        check(E.hp===41&&!pulse&&!P.ascentFX.hits,'guard / parry')
      }
      cast(19);P.x=112;E.x=1168;stepN(265);render()
      check(E.hp===41&&!pulse&&!P.ascentFX.hits,'miss')
      reduced=true;cast(19);seen.clear()
      stepN(65);render();stepN(148);render();stepN(119);render()
      check(finish==='ASCENSION KO'&&!seen.size,'reduced motion')
      return '20 attacks, both seats, replay, early KOs, block, parry, miss and reduced motion passed'
    }"""))
    browser.close()
    server.shutdown()
