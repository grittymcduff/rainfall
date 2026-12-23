// Each sequence is a unique ground string, launch and aerial finish.
function addFinishers(id,superName,ultimate,seq){
 const n=id-10
  const strikes=(poses,damage)=>poses.map((p,i)=>[p,Math.floor(damage/poses.length)+(i<damage%poses.length?1:0),.065+(p%4)*.008,.082+.005*n,260+i*18,0])
  arts.push({name:superName,super:true,code:'ABCDEFGHIK'[n],steps:[
   ...strikes(seq,19),[5,8,.1,.12,380,800+n*24],[n%2?4:12,15,.11,.28,1620+n*85,-1350-68*n]]})
  ascents.push({name:ultimate,ultimate:true,super:true,code:'MNOPQRSTUV'[n],steps:[
   ...strikes(Array.from({length:4},(_,j)=>seq[j%seq.length]),20),
   [5,8,.09,.125,410,940+n*17],[n%2?13:3,6,.078,.1,355,540],[n%3?12:4,20,.127,.36,2050+n*75,-1830]]})
}
// Three fighter-specific techniques. The sequence controls pose, damage,
// launch direction and recovery. The shared input grammar stays learnable.
const techniques=[
 ['GUST','CROSSWIND','MONSOON'],['EMBER','COAL RAKE','BACKDRAFT'],['BLINK','MOONCUT','MIRAGE'],
 ['QUARRY','RIFT','LANDSLIDE'],['REWIRE','LIVE RAIL','OVERLOAD'],['PALM SEAL','TEMPLE SWEEP','KARMA'],
 ['HAIL','ICE PICK','AVALANCHE'],['IAI','SHEATH','BLOOD OATH'],['CORONA','SUN DIAL','DAYBREAK'],['UNDERTOW FIST','BLACK TIDE','MAELSTROM'],
 ['TAILWIND','FEATHER CUT','UPDRAFT'],['RIVET','SLAG','DROP HAMMER'],['PINCER','SICKLE','PRUNING CUT'],
 ['PRISM','ORBIT','HALATION'],['SPIT','SIDEWINDER','KING FANG'],['GORE','HOOF','BULL RUN'],
 ['PULSAR','COMET','TAKEOFF'],['HAUNT','NIGHTFALL','POSSESSION'],['BARB','ROOT','WILD ROSE'],['SPARK','TRIPWIRE','RAILGUN']
]
function makeTechniques(){
 return techniques.map((names,id)=>names.map((name,k)=>{
  let order=[3,4,13],idx=id+techniques.length*k
  let seq=[order[k],order[id%3],order[Math.floor(id/3)%3],order[Math.floor(id/9)], [13,4,5][k]]
  return {motion:['aad','daa','ada'][k],pair:'jl',name,code:String.fromCharCode(0x400+idx),steps:seq.map((pose,i)=>
    [pose,i===4?[11,10,8][k]:3,i===0?.083+.002*id:.073,i===4?.26:.085,i===4?1360+id*16:255,i===4?[470,-380,940][k]:0])}
 }))
}
