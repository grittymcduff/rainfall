const prefs=document.querySelector('#layout')
const fields=[['size','Button size',76,100,100],['opacity','Visibility',40,100,100],['lift','Raise attacks',0,10,0],['inset','Move inward',0,8,0],['stick','Stick size',76,104,100]]
function applyLayout(){
 const v=profile.touch||{}
 for(let [key,,min,max,defaultValue] of fields){
  let value=clamp(Number(v[key]??defaultValue),min,max)
  nav.style.setProperty('--'+key,['size','opacity','stick'].includes(key)?value/100:value+'vw')
 }
}
function editLayout(){
 lobby.hidden=true;nav.hidden=false;prefs.hidden=false
 prefs.innerHTML=fields.map(([key,label,min,max,defaultValue])=>'<label>'+label+'<input type=range data-opt="'+key+'" min="'+min+'" max="'+max+'" value="'+(Number(profile.touch?.[key]??defaultValue))+'"></label>').join('')+
 '<button id=defaults>RESET</button><button id=doneLayout>DONE</button>'
 prefs.oninput=e=>{profile.touch??={};profile.touch[e.target.dataset.opt]=+e.target.value;applyLayout()}
 document.querySelector('#defaults').onclick=()=>{profile.touch={};applyLayout();editLayout()}
 document.querySelector('#doneLayout').onclick=()=>{save();prefs.hidden=true;show('more')}
}
applyLayout()
let attractTime=0,attractFrame=0
function attract(now){
 if(screen!=='select'||reduced||!prefs.hidden||document.hidden||now-attractTime<15500||now-attractFrame<42)return
 attractFrame=now
 let phase=(now-attractTime-15500)/1000,i=Math.floor(phase/3.6)%20
 let side=i%2?-1:1,v=(phase%3.6)/3.6
 const panel=document.querySelector('#showcase')
 panel.hidden=false;const ctx=panel.getContext('2d')
 ctx.save();arenaArt(ctx,i%4);ctx.fillStyle='#060824b0';ctx.fillRect(0,0,1280,720)
 ctx.translate(640,340);ctx.scale(side*(1+.16*v),1+.16*v)
 if(i>=10)circuitPortrait(ctx,i,-396,-270,792,545)
 else if(i>=4)ctx.drawImage(expansionFaces,4+(i-4)%3*512,4+Math.floor((i-4)/3)*512,504,502,-396,-326,792,784)
 else ctx.drawImage(faces,i%2*627+4,(i>>1)*627+4,619,619,-396,-326,792,784)
 ctx.restore()
 ctx.textAlign='center';ctx.fillStyle='#031325ef';ctx.fillRect(0,510,1280,210)
 ctx.fillStyle=roster[i].color;ctx.font='italic 900 80px Arial';ctx.fillText(roster[i].name,640,586)
 ctx.fillStyle='#fff';ctx.font='bold 28px Arial';ctx.fillText(ascents[i].name+'     /     TAP TO RETURN',640,648)
}
function wakeMenu(){
 const panel=document.querySelector('#showcase')
 const active=!panel.hidden
 panel.hidden=true;attractTime=performance.now();return active
}
for(let type of ['pointerdown','keydown'])window.addEventListener(type,e=>{
 if(wakeMenu()){e.stopImmediatePropagation();e.preventDefault()}
 if(!prefs.hidden&&type==='keydown'){if(e.key==='Escape')document.querySelector('#doneLayout').click();e.stopImmediatePropagation()}
},true)
function finisherFX(){
 if(reduced||finish!=='ASCENSION KO')return
 const f=P.hp>0?P:E,col=roster[f.id].color
 const age=2.4-delay
 g.save();rect(0,0,1280,720,'#010416bb')
 g.translate(640,345);emblem(f.id,age,180+age*70,col)
 for(let i=0;i<4;i++){
  let rad=clamp(age*540-130*i,0,1500)
  if(rad<=0)continue
  g.strokeStyle=col;g.lineWidth=9-i*2;g.globalAlpha=Math.max(0,1-rad/780)
  g.beginPath();g.arc(0,0,rad,0,6.29);g.stroke()
 }
 g.restore()
 if(age>.44){portrait(f.id,f===E,296,306,688,189,f.echo);rect(296,489,688,7,col)}
}
function signatureTrail(f){
 if(!f.a?.cmd?.super||reduced||burst)return
 const id=f.id,age=f.a.t/Math.max(.01,f.a.wind),p=clamp(age*.95,0,1)
 const colors=[roster[id].color,'#fbffff']
 g.save();g.translate(f.x,floor-f.y-105);g.scale(f.d,1)
 const sweep=id%5,style=Math.floor(id/5)
 for(let j=0;j<=style+1;j++){
  let pts=[]
  for(let i=0;i<=24;i++){
   const v=i/24,theta=v*3.8+p*3+j*.4,r=62+12*j
   if(sweep===0)pts.push([v*334-192+67*p,Math.sin(v*4+age+j*.4)*r*.6])
   if(sweep===1)pts.push([v*178-51,83+j*8-v*v*(89+65*p)+Math.sin(v*12+age)*16])
   if(sweep===2)pts.push([Math.cos(theta)*r*1.66+37,Math.sin(theta)*r])
   if(sweep===3)pts.push([50+j*22+Math.cos(i*.84+age)*8,135-v*270*p])
   if(sweep===4)pts.push([-90+260*v,Math.sin(i*36+j*15+Math.floor(age*9))*26+j*14-38])
  }
  filament(pts,(2+style)*p,colors[j%2])
 }
 g.restore()
}
if(location.hostname==='pixellabarcade.com'&&'serviceWorker' in navigator){
 const link=document.createElement('link')
 link.rel='manifest';link.href='/games/rainfall/app.webmanifest';document.head.append(link)
 navigator.serviceWorker.register('/games/rainfall/sw.js',{scope:'/games/rainfall'}).catch(()=>{})
}
