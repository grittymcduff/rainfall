// Elemental artwork, four illustrations per sheet. These bright-on-black
// plates are composited with screen blending in the layer behind the cast.
const ascentArt=[
 'data:image/webp;base64,ASCENT_ART_0',
 'data:image/webp;base64,ASCENT_ART_1',
 'data:image/webp;base64,ASCENT_ART_2',
 'data:image/webp;base64,ASCENT_ART_3',
 'data:image/webp;base64,ASCENT_ART_4'
].map(texture)
// Horizontal cuts in each column, then vertical cuts in each row.
const ascentCuts=[[628,626,626,617],[562,577,605,625],[608,612,629,616],[596,604,620,618],[620,612,627,630]]
const elements=[
 ['#4cefff','#cfffff','vortex'], ['#ff4816','#ffcf45','claws'],
 ['#cc5bff','#8aa5ff','prism'], ['#ffac20','#ffed87','stone'],
 ['#ff3939','#54cfff','arcs'], ['#ffab1f','#ffef75','petals'],
 ['#57caff','#d4ffff','ice'], ['#ff1636','#ff957e','blade'],
 ['#ff9419','#ffe862','rays'], ['#954bff','#589dff','gravity'],
 ['#23f5df','#ffe28a','feathers'], ['#ff501e','#ffbb53','forge'],
 ['#a9f714','#2affb2','scythes'], ['#ffe8a6','#f5bbff','crown'],
 ['#ff3399','#bc54ff','venom'], ['#ff282d','#ffa66a','horns'],
 ['#517aff','#ff9e56','meteors'], ['#992aff','#efaaff','ghosts'],
 ['#2be297','#ff3129','briars'], ['#ffd132','#53baff','thunder']
]
function apparition(id,x,y,size,side,opacity){
 const n=id>>2,col=id%2,row=(id>>1)%2,cut=ascentCuts[n]
 const h=cut[col],w=cut[row+2],sw=col?1254-w:w,sh=row?1254-h:h
 const k=size/Math.max(sw,sh)
 g.save();g.translate(x,y);g.scale(side,1)
 g.globalCompositeOperation='screen';g.globalAlpha*=opacity
 g.drawImage(ascentArt[n],(col?w:0)+3,(row?h:0)+3,sw-6,sh-6,-sw*k/2,-sh*k/2,sw*k,sh*k)
 g.restore()
}
// Frame the highest pose and the outer edges of both fighters, including
// early knockouts on the launcher. The floor stays fixed as the lens opens.
function ascensionCamera(){
 const air=Math.max(P.y,E.y)
 const z=Math.min(zoom,415/(air+225),1230/(E.x-P.x+224))
 const drift=reduced?0:Math.sin(105*t)*shake*.29
 const dx=clamp(640-pan*z,1280*(1-z),0)
 const floorY=floor+Math.min(.22,zoom-1)*118
 g.save()
 g.translate(dx,floorY-floor*Math.max(1.07,z));g.scale(Math.max(1,z),Math.max(1.07,z))
 arenaArt(g,arena);g.restore()
 const caster=castSeat?E:P,side=caster.ascentFX?.side||caster.d
 const midpoint=(P.x+E.x)*.5
 const frame=clamp((640+side*208)-(dx+midpoint*z),-147,147)
 const weight=reduced?0:clamp(pulse*2,0,1)*clamp((440-E.x+P.x)/300,0,1)
 const tx=clamp(dx+drift+frame*weight,120-P.x*z,1160-E.x*z)
 g.translate(tx,floorY-floor*z);g.scale(z,z)
}
function titleBurst(){
 const [col,accent]=elements[hero],v=1-burst/1.18
 if(reduced){
  rect(0,0,1280,132,'#030a19')
  words(roster[hero].name+'    /    ASCENSION',640,47,21,col)
  words(ascents[hero].name,640,104,48)
  return
 }
 const advance=1-(1-clamp(v*5,0,1))**3
 rect(0,0,1280,720,'#020511')
 halo(986,272,620,470,col,.27)
 for(let i=0;i<45;i++){
  const x=1300-(v*(340+i*16)+i*211)%870,y=12+i*131%690
  rect(x,y,16+i%6*14,1+i%2,i%4?col+'45':accent+'60')
 }
 apparition(hero,989+(1-advance)*300,278,503,1,advance)
 g.save();g.translate(-800*(1-advance),0)
 g.beginPath();g.moveTo(0,22);g.lineTo(764,22);g.lineTo(633,698);g.lineTo(0,698);g.closePath();g.clip()
 portrait(hero,false,-128,18,894,685,P.echo)
 g.restore()
 filament([[762,28],[703,336],[635,686]],5,col)
 const bar=g.createLinearGradient(480,0,1130,0)
 bar.addColorStop(0,'#04071900');bar.addColorStop(.22,'#030713f5');bar.addColorStop(1,'#030713')
 rect(470,501,810,171,bar)
 rect(0,19,1280,3,col);rect(0,698,1280,3,col)
 words(roster[hero].name+'    /    ASCENSION',934,554,24,accent)
 words(ascents[hero].name,934,630,Math.min(63,924/ascents[hero].name.length))
 halo(1280*v,698,201,15,col,1)
}
function ascensionMeter(f){
 const hits=f.ascentFX?.hits||0,col=roster[f.id].color
 g.save();g.translate(640,handheld.matches&&innerWidth>innerHeight?597:625)
 words(ascents[f.id].name,0,1,22,'#f5faff')
 for(let i=0;i<7;i++)rect(i*32-109,11,27,4,i<hits?col:'#647899')
 if(hits)words(hits+' HIT'+(hits>1?'S':''),196,1,18,col,'left')
 g.restore()
}
function ascensionResult(){
 const f=P.hp?P:E,age=2.4-delay,[col,accent]=elements[f.id]
 // Keep even the longest finisher and the full score inside the header.
 g.save()
 const bg=g.createLinearGradient(0,0,0,121)
 bg.addColorStop(0,'#020613');bg.addColorStop(.72,'#030619ed');bg.addColorStop(1,'#03061900')
 rect(0,0,1280,121,bg)
 const title=g.createLinearGradient(0,15,0,80)
 title.addColorStop(0,'#ffffff');title.addColorStop(.56,'#fffbdd');title.addColorStop(1,col)
 words('ASCENSION KO',640,77,62,title)
 words(roster[f.id].name,54,45,24,col,'left')
 words(lastBlow,54,76,22,'#fff','left')
 words(wins.join('   /   '),1222,72,44,accent,'right')
 const d=reduced?1:1-(1-clamp((age+.012)*4.5,0,1))**3
 for(let side of [-1,1])filament([[640,96],[640+side*170*d,96],[640+side*310*d,96]],2.1,col)
 if(!reduced&&age<.6)halo(330+620*age/.6,96,107,7,col,.95)
 g.restore()
}

// Tapered blades get a sharp core, a coloured inner edge and a thin wake.
function crescent(x,y,rotation,length,bow,width,col){
 g.save();g.translate(x,y);g.rotate(rotation)
 const r=length*.5
 const ink=g.createLinearGradient(-r,0,r,0)
 ink.addColorStop(0,col+'00');ink.addColorStop(.24,col);ink.addColorStop(.64,'#fffff4');ink.addColorStop(1,col+'00')
 g.fillStyle=ink;g.beginPath();g.moveTo(-r,0)
 g.quadraticCurveTo(0,bow,r,0);g.quadraticCurveTo(0,bow+width*2,-r,0);g.fill()
 g.strokeStyle=col;g.lineWidth=1.25
 g.beginPath();g.moveTo(-r*.87,0);g.quadraticCurveTo(0,bow+width*3,r*.89,0);g.stroke()
 g.restore()
}
// Energy travels from a source in the illustration to the point of contact.
// Use simulation time for all noise so a replay never invents new flashes.
function arcDischarge(ax,ay,x,y,seed,age,col,power){
 // Correlated bends at three scales give the stroke a branching spine
 // rather than a regular zigzag. The endpoints remain on the two actors.
 const pts=[],dx=x-ax,dy=y-ay,len=Math.max(1,Math.hypot(dx,dy))
 const jitter=k=>Math.sin(k*k*1.84+seed*39.7+age*9)+.49*Math.sin(k*7.8+age*18+seed)
 const noise=v=>{
  const k=Math.floor(v)
  return jitter(k)+(jitter(k+1)-jitter(k))*(v-k)
 }
 const scale=Math.min(len*.21,81)
 for(let i=0;i<=48;i++){
  const u=i/48,v=u+.009*jitter(i)
  const bend=(noise(v*4)*.64+noise(v*14)*.32+noise(v*37)*.17)*scale*Math.sin(Math.PI*u)
  pts.push([ax+dx*u-dy/len*bend,ay+dy*u+dx/len*bend])
 }
 filament(pts,3.1*power,col)
 for(let i of [8,17,28,37]){
  const [bx,by]=pts[i],s=jitter(i)*scale*.98
  const branch=[[bx,by]]
  for(let k=1;k<=9;k++){
   const v=k/9,d=s*v+jitter(20+i+k)*11
   branch.push([bx+dx*.21*v-dy/len*d,by+dy*.21*v+dx/len*d])
  }
  filament(branch,.83*power,col)
 }
}
function energyStream(style,ax,ay,x,y,age,beat,hits,col,accent){
 const dx=x-ax,dy=y-ay,phase=age*6
 if(style==='thunder'||style==='arcs'){
  const fork=style==='thunder'
  for(let j=-1;j<=1;j++){
   const sy=fork?ay+j*24:ay+j*92
   arcDischarge(ax,sy,x,y+j*47,19+j*3,age,j?accent:col,(j?.46:.97)+beat*.64)
  }
  if(hits>=5)arcDischarge(x+Math.cos(age*13)*96,-2,x,y,7,age,col,1.7)
  return
 }
 // Three strands corkscrew around the same animated spine. The head of
 // each wave advances independently of the scrolling sparks.
 const wrapped=['vortex','venom','briars','gravity','ghosts'].includes(style)
 const turns=style==='venom'?11:style==='briars'?7:style==='vortex'?14:5
 for(let j=0;j<3;j++){
  const path=[],tone=j===1?accent:col
  for(let k=0;k<=24;k++){
   const v=k/24,u=style==='gravity'?1-v:v
   const wave=Math.sin(u*turns-phase*1.9+j*2.1)+.24*Math.cos(19*u+phase*.61+j)
   const amp=Math.sin(Math.PI*u)
   const bow=wrapped?wave*64:(j-1)*78+wave*12
   const h=ay+u*dy+amp*bow
   const w=ax+u*dx
   path.push([w,h])
   if(style==='briars'&&k%4===2){
    const s=k%8===2?1:-1
    g.fillStyle=tone;g.beginPath();g.moveTo(w-4,h)
    g.quadraticCurveTo(w+9,h+s*9,w+18,h+s*29);g.lineTo(w+7,h);g.fill()
   }
  }
  const q=Math.floor(((age*2+j/3)%1)*15)
  filament(path.slice(q,q+11),1.9+beat*2,tone)
  if(wrapped)filament(path,style==='ghosts'?4:1.3,tone)
 }
}
// Attack-specific motion around the target. Every group uses different
// launch and contact geometry, with the seventh strike driving the crash.
function strikeField(style,x,y,ground,age,beat,hits,side,col,accent){
 g.save();g.translate(x,y);g.scale(side,1)
 const a=age*6,reach=1+beat*.42,launch=hits>=5
 const h=ground-y,flip=hits%2?1:-1
 switch(style){
 case 'blade':case 'scythes':case 'claws':case 'horns':case 'feathers':{
  if(style==='blade'){
   crescent(0,0,-.56*flip,690,46,12*reach,col)
   crescent(0,26,-.56*flip,580,43,3,accent)
  }else if(style==='scythes'){
   for(const s of [-1,1])crescent(0,0,s*(.98-.56*beat),570,-137,15*reach,s<0?col:accent)
  }else if(style==='claws'){
   for(let i=-1;i<=1;i++)crescent(i*43,-28+i*6,-.92,430+i*23,140,10*reach,i===0?accent:col)
  }else if(style==='horns'){
   for(const s of [-1,1])crescent(s*44,18,s*1.12,420,-s*248,26*reach,col)
  }else{
   for(let i=0;i<5;i++)crescent(-60,66-27*i,-.3-i*.12,430+i*30,-112,i===0?12:3,i%2?accent:col)
  }
  break
 }
 case 'stone':case 'forge':case 'ice':case 'prism':{
  const rock=style==='stone'||style==='forge'
  for(let j=-5;j<=5;j++){
   const u=Math.abs(j)/5,ext=(launch?216:72)+56*beat+54*Math.cos(j*4.8+a)
   const height=Math.max(20,ext*(1.08-u*.61))
   const w=(rock?35:16)*(1+.32*Math.sin(j*2.4)),px=j*(rock?46:35),tint=j%2?col:accent
   g.save();g.translate(px,h);g.rotate(j*(rock?.067:.12)+Math.sin(j*5.3)*.12)
   if(style==='prism'){g.translate(-px,-h);g.rotate(j*.64+age*.46)}
   if(style==='forge')g.rotate(j*.08)
   const fill=g.createLinearGradient(0,0,0,-height)
   fill.addColorStop(0,tint+'05');fill.addColorStop(.58,rock?'#3f202f':tint+'78');fill.addColorStop(1,tint)
   g.fillStyle=fill;g.strokeStyle=tint;g.lineWidth=1.2
   g.beginPath();g.moveTo(-w,0);g.lineTo(-w,-height*.63);g.lineTo(0,-height);g.lineTo(w,-height*(rock?.93:.49));g.lineTo(w,0);g.fill();g.stroke()
   g.fillStyle=rock?'#401b1bea':'#94c4f866'
   g.beginPath();g.moveTo(0,-height);g.lineTo(-w,-height*.63);g.lineTo(-w*.17,-height*.38);g.lineTo(w*.42,-height*.69);g.fill()
   g.fillStyle=rock?'#160f1add':'#5ca9ff9c'
   g.beginPath();g.moveTo(-w,0);g.lineTo(-w,-height*.63);g.lineTo(w*.5,-height*.46);g.lineTo(w,0);g.fill()
   g.fillStyle=rock?'#ffe4a0ab':'#ffffffca'
   g.beginPath();g.moveTo(0,-height);g.lineTo(w*.18,-height*.71);g.lineTo(-w*.17,-height*.38);g.fill()
   g.lineWidth=1.2;g.strokeStyle=accent
   g.beginPath();g.moveTo(w,-height*.61);g.lineTo(-w*.26,-height*.41);g.lineTo(w*.18,-height*.36);g.lineTo(-w,-height*.12);g.stroke()
   for(let k=0;k<4;k++){
    const v=(age*2+Math.abs(j)*.22+k*.31)%1
    g.fillStyle=k%2?col:accent
    g.beginPath();g.moveTo(w*(k-2),-height-v*63);g.lineTo(w*(k-2)-4,-height-v*63-8);g.lineTo(w*(k-2)+5,-height-v*63-11);g.fill()
   }
   g.restore()
  }
  if(style==='forge')halo(0,h,390,31,col,1)
  break
 }
 case 'rays':case 'crown':case 'petals':case 'meteors':{
  for(let i=-3;i<=3;i++){
   const meteor=style==='meteors',d=(i*13+age*460)%390,tint=i%2?col:accent
   if(style==='petals'){
    const p=i*.42+Math.sin(a+i)*.07
    g.save();g.translate(0,h);g.rotate(p)
    const r=(launch?310:180)*reach
    const paint=g.createLinearGradient(0,0,0,-r)
    paint.addColorStop(0,'#fa6b1099');paint.addColorStop(.55,tint+'40');paint.addColorStop(1,'#fffad6d2')
    g.fillStyle=paint;g.strokeStyle=tint;g.lineWidth=1.7
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-78,-r*.47,-42,-r*.79,0,-r)
    g.bezierCurveTo(42,-r*.79,78,-r*.47,0,0);g.fill();g.stroke()
    crescent(0,-r*.5,-Math.PI/2,r*.9,26,3,tint);halo(0,-r,9,31,tint,.8)
    g.restore()
   }else{
    const s=style==='rays'?Math.sin(a*.36+i*.46)*371:meteor?-370:i*13
    const tx=i*51,ty=meteor?(d+i*121+1080)%380-268:h
    filament([[tx+s,ty-475],[tx,ty]],(2.5+beat*4)*(i===0?2:1),tint)
    halo(tx,ty,meteor?27:36,meteor?27:8,tint,.84)
    const spark=(d+i*53+770)%355/355
    halo(tx+s*spark,ty-475*spark,33,3,tint,.97)
    halo(tx+s*spark,ty-475*spark,3,23,tint,.97)
   }
  }
  break
 }
 case 'arcs':case 'thunder':
  for(let j=-1;j<=1;j+=2)arcDischarge(0,0,j*217,h,23*j,age,j===-1?col:accent,reach)
  break
 default:{
  const inward=style==='gravity',trail=style==='ghosts'
  for(let j=0;j<4;j++){
   const pts=[],r=reach*(110+j*27)
   g.save();g.rotate((inward?-.43:trail?.37:.21)*Math.sin(age*4+j))
   for(let k=0;k<=28;k++){
    const v=k/28,angle=a*(inward?-1:1)+v*4.8+j*1.57
    const rad=r*(inward?1.35-v*.94:.85+Math.sin(angle*2+a)*.17)
    const lift=style==='vortex'?(v-.5)*275:trail?-v*165+111:0
    pts.push([Math.sin(angle)*rad,Math.cos(angle)*rad*(inward?.75:.38)+lift])
   }
   filament(pts,trail?6:2.8,j%2?accent:col)
   if(trail)halo(...pts.at(-1),13,29,'#bb9cff',.9)
   else if(style==='briars'||style==='venom'){
    for(let i of [3,9,14,20,26]){
     const [x,y]=pts[i]
     g.fillStyle=i%2?accent:col
     g.beginPath();g.moveTo(x-4,y);g.quadraticCurveTo(x+20,y-8,x+10,y-24)
     g.quadraticCurveTo(x-11,y-16,x-4,y);g.fill()
    }
   }else halo(...pts.at(-1),19,12,col,.63)
   g.restore()
  }
 }
 }
 g.restore()
}
function ascensionStage(f,o){
 const {start,side,hits,hit,x:hitX,y:hitY}=f.ascentFX
 const [col,accent,style]=elements[f.id]
 const age=t-start,since=hit==null?10:t-hit
 const beat=clamp(1-since/.19,0,1)**2
 const fade=clamp(age*9,0,1)*clamp(pulse*2.35,0,1)*(mode==='ko'?clamp((delay-1.31)*2.3,0,1):1)
 if(!fade)return
 const m=g.getTransform(),sx=v=>m.a*v+m.e,sy=v=>m.d*v+m.f
 const ground=sy(floor)
 const x=sx(o.x),y=sy(floor-o.y-(o.down?49:95))
 const cx=sx(f.x),cy=sy(floor-f.y-96)
 const focus=side>0?Math.min(x,cx):1280-Math.max(x,cx)
 const size=clamp(focus*.78,363,493)
 const edge=clamp(focus*.46,202,373)
 const ax=side===1?edge:1280-edge,ay=351-13*Math.sin(age*2)
 g.save();g.resetTransform()
 g.globalAlpha=fade
 rect(0,0,1280,720,'#03041ede')
 halo(ax,ay,size*.87,size*.69,col,.23+beat*.16)
 halo(x,ground,412,29,col,.78)
 const end=hits===7||mode==='ko'
 const finishAge=end?since:0
 // Draw the summon in the open part of the shot. The body of the attack
 // is driven by the position of the fighters, including during hit stop.
 apparition(f.id,ax,ay,size,side,(.76+beat*.21)*clamp(1.26-finishAge*1.6,0,1))
 const sourceX=ax+side*size*.27
 g.save()
 g.globalAlpha*=end?clamp(1-since*2.4,0,1):.81
 energyStream(style,sourceX,ay,x,y,age,beat,hits,col,accent)
 if(hits)strikeField(style,x,y,ground,age,beat,hits,f.d,col,accent)
 g.restore()
 // Sparks stream out along the contact vector. On the last hit they
 // break into a ballistic shower which keeps falling after the KO.
 if(hits){
  const px=sx(hitX),py=sy(hitY)
  const life=end?.8:.24
  const u=clamp(since/life,0,1)
  g.save();g.globalAlpha*=(1-u)**1.3
  halo(px,py,177,74,col,.92);halo(px,py,347,7,accent,.96)
  for(let i=0;i<(end?76:29);i++){
   const dir=i*2.4+hits*.77,speed=(end?1.42:1)*((i*173)%648+212)
   const vx=Math.cos(dir)*speed,vy=Math.sin(dir)*speed-(end?295:110)
   const dx=px+vx*since,dy=py+vy*since+718*since*since
   if(dy>ground)continue
   g.fillStyle=i%4===0?'#fffdf7':i%3?accent:col
   g.beginPath();g.moveTo(dx,dy);g.lineTo(dx-vx*.027,dy-(vy+1436*since)*.027)
   g.lineTo(dx-vx*.008+Math.sin(dir)*3,dy-(vy+1436*since)*.008-Math.cos(dir)*3);g.fill()
  }
  g.restore()
 }
 // Floor contact releases a separate shock front. Never lay a second
 // full-screen effect on top of the knockout.
 if(end&&o.y===0&&o.down){
  const q=clamp(1-o.down/.34,0,1)
  g.save();g.globalAlpha*=(1-q)**2
  halo(x,ground,615,45,col,.9)
  for(let s of [-1,1]){
   const points=[]
   for(let j=0;j<=17;j++){
    const d=j/17
    points.push([x+s*d*(150+635*q),ground-d*d*142*(1-q)+Math.sin(d*12+q*9)*12])
   }
   filament(points,4,col)
  }
  g.restore()
 }
 // Cool separation behind the silhouettes, especially on bright gold FX.
 for(const [px,py] of [[cx,cy],[x,y]]){
  const shade=g.createRadialGradient(px,py,20,px,py,146)
  shade.addColorStop(0,'#03081886');shade.addColorStop(1,'#03081800')
  rect(px-146,py-146,292,292,shade)
 }
 g.restore()
}
