// Both seats run the same combat interpreter. Keep one world clock, camera
// and set of physics bodies, with independent input, meter and route state.
let other,secondSeat=false,castSeat=false
const versus=()=>kind==='local'||kind==='online'
function seatState(){
 return {keys,queue,history,pending,parry,dashCD,chainMove,confirmed,route,total,windowLeft,power,ascent,usedAscent}
}
function useState(s){
 ;({keys,queue,history,pending,parry,dashCD,chainMove,confirmed,route,total,windowLeft,power,ascent,usedAscent}=s)
}
function seat2(fn){
 const first=seatState()
 ;[P,E,hero,rival]=[E,P,rival,hero]
 useState(other);secondSeat=true
 try{return fn()}finally{
  other=seatState();useState(first);secondSeat=false
  ;[P,E,hero,rival]=[E,P,rival,hero]
 }
}
function setupSeats(){
 const carry=round>1&&other
 other={...seatState(),keys:{},history:[],queue:[],ascent:carry?other.ascent:0,usedAscent:carry?other.usedAscent:false}
 castSeat=false
}
const secondKeys={ArrowLeft:'a',ArrowRight:'d',ArrowUp:'w',ArrowDown:'duck',Numpad0:'s',Numpad4:'j',Numpad5:'u',Numpad6:'l',Numpad1:'k',Numpad2:'i',Numpad3:'o'}
function secondInput(k,active){
 if(!versus()||screen||!k)return
 seat2(()=>active?press(k):release(k))
}
function seatKey(e){
 const k=secondKeys[e.code]
 if(kind!=='local'||!k||screen)return false
 e.preventDefault()
 if(!e.repeat)secondInput(k,e.type==='keydown')
 return true
}
let secondPad=new Set()
function padTwo(pad){
 const held=new Set()
 if(pad){
  const map=['j','l','u','w','k','s',null,'i',null,null,null,'o','w','duck','a','d']
  pad.buttons.forEach((b,i)=>{if(b.pressed&&map[i])held.add(map[i])})
  if(pad.axes[0]<-.55)held.add('a')
  if(pad.axes[0]>.55)held.add('d')
  if(pad.axes[1]<-.67)held.add('w')
  if(pad.axes[1]>.67)held.add('duck')
 }
 for(let k of secondPad)if(!held.has(k))secondInput(k,false)
 for(let k of held)if(!secondPad.has(k))secondInput(k,true)
 secondPad=held
}
function clash(){
 const a=P.a,b=E.a
 if(!a||!b||a.done||b.done||a.cmd||b.cmd||!a.m[5]||!b.m[5]||E.x-P.x>179||Math.abs(P.y-E.y)>82)return
 if(Math.abs(a.t-a.wind)>.033||Math.abs(b.t-b.wind)>.033)return
 for(const f of [P,E]){f.a=null;f.v=-f.d*845;f.stun=.21;f.pose=6}
 route=other.route='';freeze=.119;cut=.37;shake=11;flash=.09
 let x=(P.x+E.x)/2,y=floor-105-P.y
 spray(x,y,84,'#aaffff',true);rings.push({x,y,col:ice,l:.22})
 label('CLASH');mix?.play('parry',.65,.77)
}
function p2Tick(dt){
 seat2(()=>{
  flushInput(nowInput());windowLeft-=dt;if(windowLeft<=0)route=''
  queue=queue.filter(q=>(q.ttl-=dt)>0)
  update(P,E,dt);parry-=dt;dashCD-=dt
 })
}
function interruptSeat(){
 other.chainMove=null;other.queue=[];other.route='';other.pending=null
}
function versusHud(){
 rect(756,97,174,7,'#0a1024');rect(938,97,184,7,'#0a1024')
 rect(756,97,1.74*other.ascent,7,'#ffdf78');rect(938,97,1.84*other.power,7,red)
 words('ASCEND '+Math.floor(other.ascent)+'%',840,123,14,'#ffdf78')
 words('SUPER '+Math.floor(other.power)+'%',1030,123,14,red)
}
