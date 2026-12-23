// Only the loopback development server advertises matchmaking.
const localArena=location.origin==='http://127.0.0.1:3067'
let net=null,onlineSeat=0,netTick=0,netHeld=new Set(),onlinePick=0
function wireInput(k,down){
 if(!net||screen||net.readyState!==1)return false
 if(netHeld.has(k)===down)return true
 if(down)netHeld.add(k);else netHeld.delete(k)
 net.send(JSON.stringify({key:k,down,tick:netTick}))
 return true
}
function disconnect(){
 const old=net;net=null;netHeld.clear();old?.close()
}
function leaderboard(title,board=[]){
 disconnect();kind='duel';hero=onlinePick;show('more')
 lobby.innerHTML=heading('LOCAL SERVER   /   RANKED',title)+
 board.slice(0,5).map((p,i)=>caption((i+1)+'　'+p.name+'　/　'+p.rating+' PTS　·　'+p.games+' MATCHES')).join('')+
 row(btn('ROSTER','home')+btn('SEARCH AGAIN','online'))
}
function joinArena(){
 if(!localArena)return
 onlinePick=hero;show('more');lobby.innerHTML=heading('LOCAL SERVER','CONNECTING')+row(btn('CANCEL','home'))
 const socket=net=new WebSocket('ws://127.0.0.1:3067/arena')
 socket.onopen=()=>socket.send(JSON.stringify({hero,id:localStorage.getItem('rf-pilot')}))
 socket.onclose=()=>{if(socket===net)leaderboard('DISCONNECTED')}
 socket.onmessage=({data})=>{
  if(net!==socket)return
  const m=JSON.parse(data)
  if(m.type==='queue'){
   localStorage.setItem('rf-pilot',m.id)
   lobby.innerHTML=heading('RATING '+m.rating,'FINDING RIVAL')+caption('Pilot '+m.id.slice(0,6)+'   /   '+roster[hero].name)+row(btn('CANCEL','home'))
  }else if(m.type==='start'){
   kind='online';hero=m.left;rival=m.right;arena=m.zone;onlineSeat=m.seat;netTick=0
   begin();guide.hidden=true;pauseBtn.textContent='EXIT'
  }else if(m.type==='state'){
   const s=m.s;netTick=s.tick
   if(s.P.hp<P.hp||s.E.hp<E.hp)mix?.play('smash',.58)
   if(s.burst&&!burst)mix?.ability(s.cinema)
   if(!s.burst&&burst)mix?.releaseBurst()
   playFrame(s);best=s.best;render()
   words('YOU   /   P'+(onlineSeat+1),640,149,18,onlineSeat?red:ice)
  }else if(m.type==='end'){
   leaderboard((m.winner===-1?'DRAW':m.winner===onlineSeat?'WIN':'LOSS')+'   '+(m.delta>=0?'+':'')+m.delta,m.board)
  }
 }
}
