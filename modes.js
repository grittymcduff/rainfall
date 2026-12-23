const extras=['survival','sprint','daily','trials']
const days=()=>Math.floor(Date.now()/86400000)
const names={sprint:'TIME ATTACK',trials:'COMBO TRIALS',daily:'DAILY',survival:'SURVIVAL',local:'LOCAL VS'}
const modeName=k=>names[k]||k.toUpperCase()
let alternate=false,streak=0,elapsed=0,dailyKey=0,challenge='',carryHp=100,trial=0
const tales=[
 'Gale carries the last raincloud beyond the wall.','Cinder relights the furnace under the city.',
 'Vesper leaves a false trail across the rooftops.','Titan holds the gate until the last train passes.',
 'Relay wakes a thousand silent terminals.','Bodhi opens the mountain sanctuary to the city.',
 'Rime saves the old market beneath a shield of ice.','Ronin lays the borrowed blade at the shrine.',
 'Sol leads the night watch into daylight.','Abyss returns the drowned quarter to the surface.',
 'Kite flies a message beyond the storm.','Anvil reforges the bridge across the caldera.',
 'Mantis severs the cables binding the city.','Halo lights a path through the ash.',
 'Cobra leaves the antidote on the palace steps.','Bison clears the blockade at first light.',
 'Nova brings the orbital station back online.','Wraith finally casts a shadow.',
 'Thorn plants a forest in the broken foundry.','Volt restarts the midnight express.'
]
const trials=()=>[['jjj','STRIKE × 3'],['ul','LOW • HIGH'],['jjljl','STRIKE × 2 • HIGH • STRIKE • HIGH'],
 ...skills[hero].map((v,i)=>[v.code.repeat(v.steps.length),['← ← →','→ ← ←','← → ←'][i]+'   STRIKE + HIGH']),['xxxxxxx','← → →   LOW + HIGH']]
function scoreTrial(){
 if(kind!=='trials'||route!==trials()[trial]?.[0])return
 trial++;mix?.play('confirm',.36,1+trial*.08)
 if(trial===trials().length){
  profile.medals??={};profile.medals[hero]=true;save();label('TRIALS CLEAR')
 }
}
function beginExtra(){
 dailyKey=days();streak=elapsed=trial=0;carryHp=100;level=0
 if(kind==='daily'){hero=dailyKey%roster.length;skin=false}
 rival=(hero+(kind==='daily'?1+(dailyKey%(roster.length-1)):7))%roster.length
 arena=(kind==='daily'?dailyKey:hero)%4
 begin()
}
function extraResult(){
 const won=wins[0]>wins[1]
 if(kind==='survival'&&won){streak++;carryHp=Math.min(100,P.hp+18)}
 const val=kind==='survival'?streak:won?Math.round(elapsed*100)/100:0
 const key=kind==='daily'?'day'+dailyKey:kind+hero
 profile.times??={}
 if(val)profile.times[key]=kind==='survival'?Math.max(profile.times[key]||0,val):Math.min(profile.times[key]||Infinity,val)
 challenge=kind==='survival'?streak+' CLEARED   /   BEST '+(profile.times[key]||0):elapsed.toFixed(2)+' SEC   /   BEST '+(profile.times[key]||'—')
 save()
}
function nextExtra(){
 if(kind!=='survival'||wins[0]<=wins[1]){beginExtra();return}
 do{rival=(rival+3)%roster.length}while(rival===hero)
 arena=(arena+1)%4;begin()
}
function grade(){
 if(wins[0]<=wins[1])return 'D'
 let rank=best+P.hp/15+(wins[1]===0?2:0)
 return rank>=15?'SSS':rank>=12?'SS':rank>=10?'S':rank>=8?'A':rank>=5?'B':'C'
}
// A dummy program consists of four timed cues. Empty cues hold position.
let cues=['idle','idle','idle','idle'],cueClock=0
function dummy(f,dist,dt){
 let slot=Math.floor(cueClock/.78)%4,cmd=cues[slot];cueClock+=dt
 f.guard=cmd==='guard'
 if(cmd==='pursue')return dist>115?-1:0
 if(['hook','smash','rise'].includes(cmd)&&!f.y)attack(f,cmd)
 if(cmd==='jump'&&!f.y)f.vy=920
 if(cmd==='duck')f.crouched=true
 return 0
}
function dummyPanel(){
 const box=document.querySelector('#dummy')
 box.hidden=!practice||kind==='trials'
 box.innerHTML='<h3>TRAINING DUMMY　 /　 LOOP</h3>'+cues.map((v,i)=>'<label>0'+(i+1)+' <select aria-label="Cue '+(i+1)+'">'+['idle','pursue','guard','jump','duck','hook','smash','rise'].map(k=>'<option '+(k===v?'selected':'')+'>'+k+'</option>').join('')+'</select></label>').join(' ')
 box.querySelectorAll('select').forEach((sel,i)=>sel.onchange=()=>{cues[i]=sel.value;cueClock=0})
}
// Retain the last match at 20 fps. Drop transient particles from the archive.
let tape=[],replaying=false,highlight=false,replayPos=0,recordTime=0
function snapshot(){
 return {P:{...P,a:P.a&&{...P.a}},E:{...E,a:E.a&&{...E.a}},time,t,mode,pan,zoom,round,call,life,finish,delay,lastBlow,burst,pulse,cinema,castSeat,power,ascent,route,windowLeft,shake,flash,cut,intro,arena,wins:[...wins],other:{power:other.power,ascent:other.ascent},props:props.map(v=>({...v})),scars:scars.slice(),rings:rings.map(v=>({...v})),particles:particles.slice(0,14).map(v=>({...v}))}
}
function playFrame(s){
 ;({P,E,time,t,mode,pan,zoom,round,call,life,finish,delay,lastBlow,burst,pulse,cinema,castSeat,power,ascent,route,windowLeft,shake,flash,cut,intro,arena,wins,other,props,scars,rings,particles}=s)
}
function watchReplay(short){
 if(!tape.length||replaying)return
 const restore=snapshot(),back=screen
 let start=short?Math.max(0,tape.length-145):0
 screen='';replaying=true;lobby.hidden=true
 const stop=document.querySelector('#endReplay');stop.hidden=false
 const end=()=>{replaying=false;stop.hidden=true;playFrame(restore);show(back)}
 stop.onclick=end
 let now=performance.now(),last=-1
 function play(next){
  if(!replaying)return
  let n=start+Math.floor((next-now)/(short?80:50))
  if(n>=tape.length){end();return}
  if(n!==last&&n>=start){
   playFrame(tape[n]);render();words(short?'HIGHLIGHT   /   0.625×':'MATCH REPLAY',640,570,19,ice)
   if(last>=0&&(P.hp<tape[last].P.hp||E.hp<tape[last].E.hp))mix?.play('smash',.36,short?.71:1)
   last=n
  }
  requestAnimationFrame(play)
 }
 requestAnimationFrame(play)
}
