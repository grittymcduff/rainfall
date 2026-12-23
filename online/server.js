// Development arena. Loopback only, no remote identity or billing service.
import {createServer} from 'node:http'
import {createReadStream} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
import {WebSocketServer} from 'ws'
import {arenaMatch,rosterSize} from './engine.js'
const db=new DatabaseSync(process.env.RAINFALL_DB||'arena.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS pilot (id TEXT PRIMARY KEY, name TEXT, rating INTEGER, games INTEGER)')
const origin='http://127.0.0.1:3067'
const server=createServer((req,res)=>{
 if(req.headers.host!==origin.slice(7)||req.url!=='/'){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
 createReadStream(new URL('../Rainfall-Resonance.html',import.meta.url)).pipe(res)
})
const io=new WebSocketServer({server,path:'/arena',maxPayload:512,verifyClient:i=>i.origin===origin&&i.req.headers.host===origin.slice(7)})
const waiting=[],active=new Set()
const send=(p,obj)=>{if(p.readyState===1)p.send(JSON.stringify(obj))}
const rows=()=>db.prepare('SELECT name,rating,games FROM pilot WHERE games>0 ORDER BY rating DESC LIMIT 10').all()
function match(a,b){
 const game=arenaMatch(a.hero,b.hero,(a.hero+b.hero)%4)
 const pair=[a,b]
 let over=false
 function done(winner){
  if(over)return
  over=true;clearInterval(timer)
  let score=winner===-1?.5:winner===0?1:0
  const delta=Math.round(32*(score-1/(1+10**((b.rating-a.rating)/400))))
  db.exec('BEGIN')
  pair.forEach((p,i)=>db.prepare('UPDATE pilot SET games=games+1,rating=rating+? WHERE id=?').run(i?-delta:delta,p.id))
  db.exec('COMMIT')
  pair.forEach((p,i)=>{send(p,{type:'end',winner,delta:i?-delta:delta,board:rows()});p.close()})
 }
 const timer=setInterval(()=>{
  const s=game.advance()
  for(const p of pair)if(p.bufferedAmount<128000)send(p,{type:'state',s})
  if(s.done)done(s.wins[0]===s.wins[1]?-1:s.wins[0]>s.wins[1]?0:1)
 },1000/30)
 pair.forEach((p,i)=>{
  send(p,{type:'start',left:a.hero,right:b.hero,seat:i,zone:(a.hero+b.hero)%4})
  p.input=m=>game.input(i,m.key,m.down,m.tick)
  p.once('close',()=>done(1-i))
 })
}
io.on('connection',p=>{
 let allowance=90,last=Date.now()
 p.on('message',data=>{
  const now=Date.now()
  allowance=Math.min(90,allowance+(now-last)*.04)-1;last=now
  if(allowance<0)return p.close()
  let m
  try{m=JSON.parse(data)}catch{return p.close()}
  if(!p.id){
   if(!Number.isInteger(m?.hero)||m.hero<0||m.hero>=rosterSize)return p.close()
   const pilot=db.prepare('SELECT * FROM pilot WHERE id=?').get(typeof m.id==='string'?m.id:'')
   if(pilot&&active.has(pilot.id))return p.close()
   p.hero=m.hero;p.id=pilot?.id||randomUUID();p.rating=pilot?.rating||1000
   if(!pilot)db.prepare('INSERT INTO pilot VALUES (?,?,1000,0)').run(p.id,'Pilot '+p.id.slice(0,6))
   active.add(p.id)
   send(p,{type:'queue',id:p.id,rating:p.rating,board:rows()})
   if(waiting.length)match(waiting.shift(),p);else waiting.push(p)
  }else if(typeof m?.down==='boolean'&&Number.isSafeInteger(m.tick)&&['a','d','s','w','duck','j','u','l','k','i','o'].includes(m.key))p.input?.(m)
 })
 p.on('error',()=>p.terminate())
 p.on('close',()=>{active.delete(p.id);const i=waiting.indexOf(p);if(i>=0)waiting.splice(i,1)})
})
server.listen(3067,'127.0.0.1',()=>console.log(origin))
