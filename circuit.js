// Three fighter-specific techniques. The sequence controls pose, damage,
// launch direction and recovery. The shared input grammar stays learnable.
const techniques=[
 ['GUST','CROSSWIND','MONSOON'],['EMBER','COAL RAKE','BACKDRAFT'],['BLINK','MOONCUT','MIRAGE'],
 ['QUARRY','RIFT','LANDSLIDE'],['REWIRE','LIVE RAIL','OVERLOAD'],['PALM SEAL','TEMPLE SWEEP','KARMA'],
 ['HAIL','ICE PICK','AVALANCHE'],['IAI','SHEATH','BLOOD OATH'],['CORONA','SUN DIAL','DAYBREAK'],['UNDERTOW FIST','BLACK TIDE','MAELSTROM']
]
function makeTechniques(){
 return techniques.map((names,id)=>names.map((name,k)=>{
  let order=[3,4,13],idx=id+techniques.length*k
  let seq=[order[k],order[id%3],order[Math.floor(id/3)%3],order[Math.floor(id/9)], [13,4,5][k]]
  return {motion:['aad','daa','ada'][k],pair:'jl',name,code:String.fromCharCode(0x400+idx),steps:seq.map((pose,i)=>
    [pose,i===4?[11,10,8][k]:3,i===0?.083+.002*id:.073,i===4?.26:.085,i===4?1360+id*16:255,i===4?[470,-380,940][k]:0])}
 }))
}
