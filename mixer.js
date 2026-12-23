// All event sources use the same clock, including the offline preview.
let mix=null
const clips=__CLIPS__, encodedBank='__BANK__', backing=__BACKING__
function bytes(text){
 const raw=atob(text),data=new Uint8Array(raw.length)
 for(let i=0;i<data.length;i++)data[i]=raw.charCodeAt(i)
 return data.buffer
}
function makeMixer(ctx,clock=()=>ctx.currentTime){
 const pcm=new Int16Array(bytes(encodedBank)),bank=ctx.createBuffer(1,pcm.length,32000),out=bank.getChannelData(0)
 for(let i=0;i<pcm.length;i++)out[i]=pcm[i]/32768
 function gain(value,target){
  let v=ctx.createGain();v.gain.value=value;v.connect(target);return v
 }
 const master=gain(muted?0:.83,ctx.destination)
 const limit=ctx.createWaveShaper()
 limit.curve=Float32Array.from({length:4097},(_,i)=>.88*Math.tanh((i/2048-1)*1.56))
 limit.connect(master)
 const comp=ctx.createDynamicsCompressor()
 comp.threshold.value=-9;comp.knee.value=9;comp.ratio.value=3.6;comp.attack.value=.009;comp.release.value=.13
 comp.connect(limit)
 const bus=gain(.49,comp),fx=gain(1,bus),voice=gain(.72,bus),bed=gain(1,bus),score=gain(music?.46:0,bed),amb=gain(.138,bed)
 const store=new Map(),decoded=new Map(),playing=new Set()
 let bg=[],generation=0,fast=false,serial=0,current=-1,dramatic=false
 const offline=typeof ctx.startRendering==='function'
 function ramp(node,v,d=.014,delay=0){
  let when=clock()+delay
  node.gain.cancelScheduledValues(when)
  node.gain.setTargetAtTime(v,when,d)
 }
 function load(k){
  if(!store.has(k))store.set(k,ctx.decodeAudioData(bytes(backing[k])).then(b=>{decoded.set(k,b);return b}))
  return store.get(k)
 }
 function play(name,vol=1,rate=1,pan=0,delay=0,dest=fx){
  if(muted||!clips[name]||(!offline&&playing.size>60))return
  const src=ctx.createBufferSource(),amp=gain(vol,dest)
  src.buffer=bank;src.playbackRate.value=rate
  if(pan&&ctx.createStereoPanner){
   let pos=ctx.createStereoPanner();pos.pan.value=clamp(pan,-1,1);src.connect(pos).connect(amp)
  }else src.connect(amp)
  let [offset,len]=clips[name]
  src.start(clock()+delay,offset/32000,len/32000)
  playing.add(src);src.onended=()=>{playing.delete(src);amp.disconnect()}
  return src
 }
 function say(name,delay=0){return play(name,.52,1,0,delay,voice)}
 function stop(){
  generation++;current=-1
  for(let src of [...bg,...playing]){try{src.stop(clock())}catch{}}
  bg=[];playing.clear();dramatic=false;fast=false
  ramp(bed,1);ramp(bus,.49)
 }
 function startBeds(idx){
  const id=++generation
  current=idx
  for(let src of bg)src.stop(clock())
  bg=[];fast=false;dramatic=false
  ramp(bed,1,.065)
  for(let [key,dest] of [['score'+idx,score],['amb'+idx,amb]]){
   function loopTrack(buffer){
    if(id!==generation)return
    let src=ctx.createBufferSource()
    src.buffer=buffer;src.loop=true;src.connect(dest)
    if(dest===score){src.isMusic=true;src.playbackRate.value=fast?1.115:1}
    src.start(clock());bg.push(src)
   }
   if(decoded.has(key))loopTrack(decoded.get(key))
   else load(key).then(loopTrack).catch(()=>store.delete(key))
  }
 }
 let announcer,roundCalled=false
 function roundStart(){
  if(current!==arena)startBeds(arena)
  ramp(bed,1,.1);dramatic=false
  roundCalled=false
  if(!practice&&intro>1)announcer=say('one',.04)
  else if(!practice&&intro>0){announcer=play(round===2?'two':'final',.46,1.21,0,0,voice);roundCalled=true}
 }
 function tick(){
  if(!roundCalled&&!practice&&intro<=(round===1?.53:.12)){
   if(!intro&&announcer)try{announcer.stop(clock())}catch{}
   say('fight');roundCalled=true
  }
  let urgent=Math.min(P.hp,E.hp)<30
  if(fast!==urgent){
   fast=urgent
   for(let src of bg)if(src.isMusic)src.playbackRate.setTargetAtTime(fast?1.115:1,clock(),.5)
  }
  if(dramatic&&!burst&&pulse<=.38){dramatic=false;ramp(bed,1,.23)}
 }
 function duck(amount,hold){
  ramp(bed,amount,.009);ramp(bed,1,.085,hold)
 }
 function signature(id,x,v,rate=1,delay=0){play('id'+(id%10),v,rate*(id>=10?.68+id*.027:1),(x-640)/1290,delay);if(id>=10)play('id'+((id+3)%10),v*.6,rate*.74,(x-640)/1290,delay+.055)}
 function ability(ultimate){
  dramatic=true;ramp(bed,ultimate?.012:.18,.028)
  play(ultimate?'rise':'rush',.39)
  signature(hero,P.x,.32,.95)
  if(ultimate){
   say('call'+hero,.05)
   play('dash',.25,1.12,.53,.71)
   play('dash',.19,1.32,-.53,.78)
  }
 }
 function releaseBurst(){
  play('quake',.5,1.05)
  signature(hero,P.x,.34,1.22)
  ramp(bed,.16,.12)
 }
 function hit(f,o,a,block,perfect,heavy,link){
  const side=(o.x-640)/1270,variant=serial++%4,final=a.cmd?.super&&!link
  if(!dramatic)duck(heavy?.29:.61,heavy?.18:.072)
  if(block){
   play(perfect?'parry':'guard',perfect?.79:.59,1,side)
   play('jab1',.32,.78,side);if(perfect)play('dash',.29,.67,-side,.065)
   return
  }
  const kick=[4,12,13].includes(a.m[0]),rate=[1.02,.96,1.055,.984][variant]
  play(heavy?'smash':(kick?'kick':'jab')+variant,heavy?.89:.73,rate*(a.cmd?.ultimate?1+a.index*.038:1),side)
  if(heavy||final)play('kick'+variant,.38,.78,-side,.022)
  if(a.cmd?.super||heavy||variant===0)signature(f.id,o.x,final?.43:heavy?.24:.145,final?.8:1.19+variant*.067,.008)
  if(o.id===3||o.id===4)play('guard',.18,.57,side,.028)
  if(final){
   play('quake',.66,.86);play('shatter',.36,1.12,-side,.055)
   if(a.cmd.ultimate){
    play('smash',.51,.76,side,.094)
    signature(f.id,o.x,.32,1.33,.164)
    play('dash',.28,.56,-side,.125)
   }
  }
 }
 function endRound(){
  dramatic=false;ramp(bed,.085,.04)
  play('quake',.59,.74);if(finish==='K.O.'||finish==='ASCENSION KO')say('ko',.17)
  if(Math.max(...wins)>=2&&P.hp!==E.hp)say(P.hp>E.hp?'win':'lose',1.25)
 }
 return {menu:idx=>{if(current!==idx)startBeds(idx)},play,hit,tick,stop,roundStart,ability,releaseBurst,endRound,
  ready:()=>Promise.all(Object.keys(backing).map(load)),
  music:()=>ramp(score,music?.46:0),
  sound:()=>ramp(master,muted?0:.83),
  pause:()=>{if(!offline)ctx.suspend().catch(()=>{})},
  resume:()=>{if(!offline)ctx.resume().catch(()=>{})},
  get time(){return clock()}}
}
function unlock(){
 try{
  if(!mix){sound=new AudioContext({latencyHint:'interactive'});mix=makeMixer(sound)}
  mix.resume()
 }catch{}
}
