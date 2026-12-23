// Joint-space animation for the Circuit fighters. Feet and fists are targets,
// solved back to knees and elbows so the ends stay planted during windup.
function rig(ctx,f,portrait=false){
 const n=f.id-10,r=roster[f.id],lit=r.color,base=r.paint,ink='#071126',steel='#364564'
 const [height,width,lean,step,bounce,reach,hz]=r.stance
 const phase=reduced?0:(t||0)*hz+n,beat=Math.sin(phase),walk=f.run?Math.sin(f.stride*.77):0
 const a=f.a,u=a?a.t-a.wind:0,pose=a?.m[0],kick=pose===12||pose===13,low=pose===4,upper=pose===5
 const ease=x=>.5-.5*Math.cos(Math.PI*clamp(x,0,1))
 const hit=a?ease((u+.072)/.072)*(1-ease((u-.032)/Math.max(.066,a.m[3]-.032))):0
 const wind=a?Math.sin(Math.PI*clamp(a.t/a.wind,0,1)):0
 const down=f.crouched||f.pose===2,air=f.y>0,damage=f.hp<36
 const hip=-97+(down?49:0)+wind*13+hit*(low?36:upper?-16:0)+(f.run?9*Math.abs(walk):beat*bounce*.48)
 const tilt=lean+(f.run?.33:0)+(f.dash?.6:0)-wind*.28+hit*(kick?-.46:.24)-(f.stun?.5:0)
 const win=mode==='ko'&&f.hp>0&&!portrait
 const c=ctx
 function poly(color,pts,line=ink,w=2){
  c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.closePath();c.fillStyle=color;c.fill();if(w){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
 }
 function disk(x,y,rad,color,stroke=ink,line=2){
  c.beginPath();c.arc(x,y,rad,0,Math.PI*2);c.fillStyle=color;c.fill()
  if(line){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
 }
 function joint(x,y,size){
  disk(x,y,size,steel);disk(x,y,size*.68,ink,'#8392ae',1);disk(x,y,size*.36,lit)
 }
 function local(x,y,angle,fn){c.save();c.translate(x,y);c.rotate(angle);fn();c.restore()}
 function plate(x,y,w,h,b=base){
  let m=c.createLinearGradient(x-w,y,x+w,y+h)
  for(let [s,col] of [[0,'#ffffff'],[.2,b],[.52,b],[.53,steel],[.95,ink]])m.addColorStop(s,col)
  poly(m,[x-w,y+h*.22,x-w*.53,y,x+w*.68,y,x+w,y+.22*h,x+w*.73,y+h*.86,x,y+h,x-w*.8,y+h*.8])
  poly('#ffffffaa',[x-w,y+h*.22,x-w*.53,y,x+w*.68,y,x-w*.44,y+3],null,0)
  poly(lit,[x-w*.74,y+h*.42,x+w*.78,y+h*.32,x+w*.6,y+h*.4,x-w*.64,y+h*.51],null,0)
 }
 function segment(x,y,X,Y,size,color){
  local(x,y,Math.atan2(y-Y,X-x)*-1-Math.PI/2,()=>{
   let len=Math.hypot(X-x,Y-y)
   c.fillStyle=ink;c.fillRect(-size*.68,-3,size*1.36,len+8)
   plate(0,-3,size,len+6,color)
   for(let j=0;j<3;j++){c.fillStyle='#8eacc9';c.fillRect(-size*.54,len*.64+j*3,size*.68,1)}
  })
 }
 function limb(x,y,X,Y,arm,side){
  let d=Math.max(1,Math.hypot(X-x,Y-y)),bend=Math.sqrt(Math.max(0,(arm?43:57)**2-d*d/4))*(arm?1:-1)
  let mx=(X+x)/2-(Y-y)*bend/d,my=(Y+y)/2+(X-x)*bend/d
  if(arm&&my<y+9&&!win)my=y+9
  const size=width*(arm?10:13),color=side===1?base:steel
  segment(x,y,mx,my,size,steel);joint(mx,my,size*.84);segment(mx,my,X,Y,size*1.18,color)
  if(arm){
   plate(X,Y-size,size*1.28,size*2.3,color)
   for(let j=0;j<3;j++)disk(X+size*.7,Y+5-j*4,2.6,lit)
   if(n===2||n===4||n===8)poly(lit,[X-9,Y+4,X+38,Y-29,X+11,Y+2,X,Y+9])
  }else local(X,Y,kick&&side===1?-hit*.92:0,()=>{
   poly(color,[-12,-10,7,-13,26,-3,27,6,-14,6])
   poly(lit,[-12,2,24,1,26,4,-12,5],ink,.8)
  })
 }
 function leg(side){
  let x=side*(down?42:step*.76)+walk*side*step*.82,y=-7-(f.run?Math.max(0,Math.cos(f.stride*.77)*side)*40:0)
  if(air){x+=17;y-=side===1?56:26}
  if(f.dash){x=side*66;y-=7}
  if(kick&&side===1){x+=(130-x)*hit;y+=((pose===12?-76:-137)-y)*hit-wind*52}
  limb(side*11,hip,x,y,false,side)
 }
 function arm(side){
  let x=side===1?reach:reach*.38,y=side===1?-64:-84
  if(f.run){x-=side*walk*58;y+=side*walk*15}
  if(f.guard){x=41+side*8;y=-89+side*15}
  if(win){x=side*46;y=-136}
  if(!kick&&side===(a?.index%2||low?-1:1)){
   x+=(122-x)*hit-wind*42;y+=((upper?-135:low?-5:-61)-y)*hit+wind*14
  }
  limb(side*14,-55,x,y+beat*3,true,side)
  plate(side*14,-74,17*width,30,side===1?steel:base)
 }
 function crest(){
  switch(n){
   case 0:for(let i=0;i<5;i++)poly(i%2?lit:base,[-18,-60+i*7,-99+i*9,-119+i*25,-46,-52+i*9]);break
   case 1:for(let i=0;i<3;i++){plate(-44+i*12,-96-i*7,7,74);disk(-44+i*12,-91-i*7,4,lit)}break
   case 2:for(let i=0;i<2;i++)poly(base,[-19,-57,-64-i*12,-122+i*35,-55,-64+i*20,-15,-29]);break
   case 3:case 6:for(let i=0;i<3;i++)disk(-9,-77,45+i*9,'#040a1711',i===1?base:lit,2)
    for(let i=0;i<8;i++)joint(-9+Math.cos(i*.785+phase*.17)*54,-77+Math.sin(i*.785+phase*.17)*54,n===3?4:8);break
   case 4:poly(base,[-13,-5,-60,-88,-28,-108,24,-82,12,-50]);for(let j=0;j<5;j++)disk(-40+j*4,-83+j*8,4,lit);break
   case 5:poly(base,[-28,-21,-67,-42,-73,-92,-33,-72,-19,-53]);joint(-42,-55,18);break
   case 7:for(let i=0;i<6;i++)poly(i%2?base:steel,[-18,-71,-79+i*6+beat*11,8+i*12,-13,-33]);break
   case 8:for(let i=0;i<6;i++)poly(base,[-15,-25,-79+6*i,-40-i*14,-11,-66]);break
   case 9:for(let i=0;i<3;i++)poly(lit,[-18,-44-i*9,-75,-43-i*6,-56,-55-i*8,-116,-43-i*18,-32,-68-i*6]);break
  }
 }
 c.save();c.scale(height,height)
 if(f.pose===15){c.translate(-8,-26);c.rotate(-1.49)}
 else if(f.down&&air)c.rotate(-.86)
 leg(-1);leg(1)
 local(0,hip,tilt,()=>{
  crest();arm(1)
  for(let j=0;j<4;j++)plate(0,-31+7*j,width*(18+j),15,steel)
  plate(0,-72,31*width,53)
  joint(12,-47,12);disk(12,-47,4,'#fff',lit,3)
  local(4,-86,-tilt*.62+wind*.14,()=>{
   if([1,5,8].includes(n))poly(base,[-20,0,-38,-38,-10,-17,23,-40,18,3])
   if([0,2,6,9].includes(n))poly(lit,[-12,4,-41,-29,8,-13,24,-31,12,-2])
   plate(0,-20,21,41);poly(ink,[-13,-5,24,-10,18,5,6,9,-12,4])
   poly(lit,[-11,-4,24,-7,15,0,6,3],lit,1);joint(-15,1,8)
   // Each pilot has a different shell, eye assembly and jaw.
   if(n===0){
    poly(base,[-23,-15,7,-22,32,-9,0,-5,-12,11]);poly(lit,[10,2,34,-4,13,15])
   }else if(n===1){
    plate(-2,-26,26,20);poly(steel,[-15,3,24,0,25,17,7,25,-13,21])
    for(let j=0;j<5;j++){c.fillStyle=ink;c.fillRect(-6+j*6,5,3,11)}
   }else if(n===2){
    for(let s of [-1,1]){segment(4,-16,6+27*s,-39,3,base);disk(6+27*s,-39,3,lit)}
    disk(6,-5,12,lit);disk(10,-7,7,ink)
    poly(base,[-5,0,12,12,22,8,10,26])
   }else if(n===3){
    disk(0,-6,24,base);disk(6,-6,18,ink);disk(10,-6,11,lit);disk(13,-8,6,ink,lit)
    poly(lit,[-24,-3,-21,-42,-14,-21,-3,-50,3,-23,18,-34,12,-15,-8,-13])
   }else if(n===4){
    poly(base,[-23,-9,-10,-25,20,-14,36,0,19,0,7,-6])
    for(let x of [11,23])poly('#f8f2ce',[x,1,x+7,0,x+3,18])
    poly(lit,[3,-14,22,-8,10,-6])
   }else if(n===5){
    poly(base,[-9,2,32,1,31,21,10,25,-12,14]);disk(21,10,7,steel)
    poly('#ffe9c0',[-3,-8,-18,-1,-51,-21,-58,-48,-40,-30,-16,-22])
   }else if(n===6){
    disk(6,-4,24,steel,'#99c9ff',3);disk(11,-4,19,ink)
    poly(lit,[-3,-16,22,-16,29,-4,21,-9,-6,-8]);disk(19,5,4,'white')
   }else if(n===7){
    poly(base,[-30,15,-25,-28,0,-38,26,-19,27,-10,-4,-12,-14,10,-22,31])
    poly(ink,[-8,-9,22,-10,15,28,-12,12]);poly(lit,[-6,-5,22,-8,9,-1])
   }else if(n===8){
    for(let j=0;j<3;j++)poly(base,[-12,-12,-35+j*19,-30-j*9,6+j*5,-18])
    poly(steel,[-10,3,22,-7,17,24,4,20]);poly(lit,[15,0,13,20,9,6])
   }else{
    poly(lit,[-4,-11,-49,-38,-24,-12,-45,-17,-12,2])
    poly(base,[-25,-23,5,-28,29,-12,6,-10]);disk(-10,1,10,steel);disk(-10,1,5,lit)
   }
   if(n===0||n===9)for(let j=0;j<3;j++)poly(steel,[4+j*4,9,7+j*4,7,5+j*4,15],ink,1)
  })
  arm(-1)
  if(damage)for(let j=0;j<4;j++)poly(ink,[-9+j*3,-60,-14+j*7,-43,-22+j*6,-29],lit,.75)
 })
 c.restore()
}
function circuitPortrait(ctx,id,x,y,w,h){
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
 const color=roster[id].color
 let bg=ctx.createRadialGradient(x+w*.57,y+h*.46,0,x+w*.55,y+h*.42,w*.75)
 bg.addColorStop(0,color);bg.addColorStop(.56,'#183755');bg.addColorStop(1,'#050816')
 ctx.fillStyle=bg;ctx.fillRect(x,y,w,h)
 for(let i=0;i<40;i++){ctx.fillStyle=color+'4d';ctx.fillRect(x+(i*57%107)/107*w,y+(i*17%43)/43*h,w*.24,1+i%3)}
 const scale=w/134
 ctx.translate(x+w*.39,y+h*.37+scale*176);ctx.scale(scale/roster[id].stance[0],scale/roster[id].stance[0])
 rig(ctx,{id,stride:0,hp:100},true);ctx.restore()
}
// Composite a rig once per frame. Shadows and Echo grading then run on
// the assembled silhouette instead of on every screw and plate.
const rigBuffers=new WeakMap()
let rigFrame=0
function drawRig(f){
 let entry=rigBuffers.get(f)
 if(!entry){
  let canvas=surface();canvas.width=448;canvas.height=376
  entry={canvas,ctx:canvas.getContext('2d')};rigBuffers.set(f,entry)
 }
 if(entry.frame!==rigFrame){
  const ctx=entry.ctx
  ctx.clearRect(0,0,448,376);ctx.save();ctx.translate(237,327);rig(ctx,f);ctx.restore()
  entry.frame=rigFrame
 }
 g.drawImage(entry.canvas,-237,-327)
}
