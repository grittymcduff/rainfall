"""Extract the same match simulator used by the browser, without its DOM or audio."""
from pathlib import Path
out=Path(__file__).resolve().parent
root=out.parent
src=(root/'game.html.in').read_text()
def piece(a,b):
    start=src.index(a)
    return src[start:src.index(b,start)]
count=piece('const roster=[','/*CIRCUIT*/').count('{name:')
parts=[f'export const rosterSize={count}', '''export function arenaMatch(left,right,zone){
const buttons={},book={open:false},rand=Math.random,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),floor=538,ice='#70faff',red='#ff7047'
let mix=null, reduced=true, replaying=false, elapsed=0, tick=0, done=false, extras=[],recordTime=Infinity
function result(){done=true}
function scoreTrial(){}
function wireInput(){return false}
function clearKeys(){keys={};other.keys={};queue=[];other.queue=[];clearMotion()}
''',piece('let keys={}','const train='),piece('const arts=[','let music=true'),piece('function resetStage','function drawProps'),
piece('const roster=[','/*CIRCUIT*/'),(root/'circuit.js').read_text(),piece('addFinishers(10,','const lobby='),piece('function boss()','function enemyName'),
(root/'versus.js').read_text(),piece('function fighter(x,d)','function start(training'),piece('const commands=[','const book='),piece('function clearMotion','function toggleBook'),piece('function release(k)','// The pad owns'),piece('function spray(','function rect(x,y,w,h,col)'),'''
kind='online';screen='';hero=left;rival=right;arena=zone;reset();mode='fight';nowInput=()=>tick*1000/120
// Store a short history of combat state. Re-run late input at its original tick.
// Particles and debris do not determine hit detection or scoring.
const frames=new Map(),events=new Map()
function run(){
 frames.set(tick,structuredClone({P,E,first:seatState(),other,time,mode,t,freeze,shake,flash,cut,delay,intro,round,wins,best,pan,zoom,finish,lastBlow,burst,pulse,cinema,castSeat,life,call,props,scars}))
 for(const [side,k,v] of events.get(tick)||[])if(side)secondInput(k,v);else if(v)press(k);else release(k)
 step(1/120)
 frames.delete(tick-12);events.delete(tick-12);tick++
}
function input(side,k,v,at){
 at=Math.max(0,tick-10,Math.min(tick,at))
 if(!events.has(at))events.set(at,[])
 events.get(at).push([side,k,v])
 if(at===tick)return
 const end=tick,s=frames.get(at)
 ;({P,E,other,time,mode,t,freeze,shake,flash,cut,delay,intro,round,wins,best,pan,zoom,finish,lastBlow,burst,pulse,cinema,castSeat,life,call,props,scars}=s)
 useState(s.first);particles=[];debris=[];rings=[];tick=at
 while(tick<end&&!done)run()
}
return {input,advance(count=4){
 for(let i=0;i<count&&!done;i++)run()
 return {tick,done,best,P,E,time,t,mode,pan,zoom,round,call,life,finish,delay,lastBlow,burst,pulse,cinema,castSeat,power,ascent,route,windowLeft,shake,flash,cut,intro,arena,wins,other:{power:other.power,ascent:other.ascent},props,scars,rings,particles:particles.slice(0,25)}
}}
}''']
(out/'engine.js').write_text('\n'.join(parts))
