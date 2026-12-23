// The second division. Stance values are height, armor width, lean, step,
// bounce, guard reach, rhythm, and jump velocity.
const division=[
 ['KITE','#64ffd8','WING RUNNER','Higher jumps and stronger aerial kicks',1.16,'#128575','WING SHEAR','SKY CATHEDRAL',[1.03,.82,.16,59,9,59,7,1040],[13,3,13,4,3]],
 ['ANVIL','#ffac72','FORGE MASTER','Shrugs off two damage from heavy blows',.78,'#bb4826','PILE DRIVER','MOLTEN CORE',[1.08,1.28,.31,44,3,35,4,830],[4,13]],
 ['MANTIS','#c7ff58','BLADE DANCER','Faster recovery from missed kicks',1.13,'#6da22c','SCISSOR LOCK','JADE EXECUTION',[1.04,.76,.23,64,6,72,8,970],[13,13,3,4]],
 ['HALO','#ffffb1','ORACLE','A timed parry restores health',.98,'#ddd3ab','LIGHT WHEEL','CROWN OF DAWN',[1.07,.88,-.09,36,8,68,3,930],[3,4,13]],
 ['COBRA','#ff86c4','COIL FIGHTER','Longer low lunge and faster low startup',1.08,'#812663','FANG RUSH','VENOM CASCADE',[.94,.91,.4,55,5,51,6,960],[4,13,4,3,4]],
 ['BISON','#ff6858','SIEGE ENGINE','Guarded hits move you half as far',.82,'#a72b29','STAMPEDE','REDLINE IMPACT',[1.05,1.39,.36,49,4,44,5,860],[3,3]],
 ['NOVA','#81bbff','STAR PILOT','Gains extra Super when hurt',1.06,'#366ad1','ION TRAIL','BLUE SUPERNOVA',[.99,.95,.08,52,11,52,6.4,990],[3,13,3,13]],
 ['WRAITH','#b793ff','PHASE WALKER','Dash stays invulnerable through recovery',1.11,'#513b8c','VOID STEP','NIGHT PROCESSION',[1.1,.79,.19,61,4,28,4.3,980],[13,4,3,3,13]],
 ['THORN','#a2ff95','BRIAR KNIGHT','First jab punishes guarding with chip damage',.94,'#307a4b','BRAMBLE BREAK','EMERALD RUIN',[1.02,1.11,.1,46,7,40,5.6,895],[4,3,4,13]],
 ['VOLT','#fff371','ARC RACER','Successful jabs reset dash cooldown',1.19,'#db9d14','ARC REACTOR','THUNDER CIRCUIT',[.98,.84,.29,65,8,63,9,945],[3,13,4,13,3,4]]
]
function extendRoster(){
 for(const [name,color,role,trait,speed,paint,superName,ultimate,stance,seq] of division){
  const id=roster.length,n=id-10
  roster.push({name,color,role,trait,speed,paint,stance})
  const strikes=(poses,damage)=>poses.map((p,i)=>[p,Math.floor(damage/poses.length)+(i<damage%poses.length?1:0),.065+(p%4)*.008,.082+.005*n,260+i*18,0])
  arts.push({name:superName,super:true,code:'ABCDEFGHIK'[n],steps:[
   ...strikes(seq,19),[5,8,.1,.12,380,800+n*24],[n%2?4:12,15,.11,.28,1620+n*85,-1350-68*n]]})
  ascents.push({name:ultimate,ultimate:true,super:true,code:'MNOPQRSTUV'[n],steps:[
   ...strikes(Array.from({length:4},(_,j)=>seq[j%seq.length]),20),
   [5,8,.09,.125,410,940+n*17],[n%2?13:3,6,.078,.1,355,540],[n%3?12:4,20,.127,.36,2050+n*75,-1830]]})
 }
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
  let order=[3,4,13],idx=id+20*k
  let seq=[order[k],order[id%3],order[Math.floor(id/3)%3],order[Math.floor(id/9)], [13,4,5][k]]
  return {motion:['aad','daa','ada'][k],pair:'jl',name,code:String.fromCharCode(0x400+idx),steps:seq.map((pose,i)=>
    [pose,i===4?[11,10,8][k]:3,i===0?.083+.002*id:.073,i===4?.26:.085,i===4?1360+id*16:255,i===4?[470,-380,940][k]:0])}
 }))
}
