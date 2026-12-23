"""Original sound bank and four seamless arena scores. Python + NumPy, SciPy, FFmpeg with Flite."""
import numpy as np, subprocess as sp,json
from scipy import signal as sig
from pathlib import Path
out=Path(__file__).parent/'audio'
out.mkdir(exist_ok=True)
rng=np.random.default_rng(88301)
sr=32000
def time(d):return np.arange(round(sr*d))/sr
def sine(f,t):return np.sin(2*np.pi*f*t)
def sweep(t,a,b,k):return np.sin(2*np.pi*(b*t+(a-b)*(1-np.exp(-t*k))/k))
def decay(t,d,a=.001):return (1-np.exp(-t/a))*np.exp(-t/d)
def norm(x):return x/max(np.abs(x).max(),.00001)
def rms(x):return np.sqrt(np.mean(x*x))
def filt(x,lo,hi):return sig.sosfilt(sig.butter(3,[lo,hi],'bandpass',fs=sr,output='sos'),x)
def air(t,lo,hi):
 x=filt(rng.normal(size=len(t)),lo,hi)
 return x/rms(x)
def bell(t,f,d=1,ratios=(1,2.01,3.8,5.43,7.14)):
 return sum(sine(f*r,t)*decay(t,d/(1+.67*i))/(1+.73*i) for i,r in enumerate(ratios) if f*r<14500)
def put(x,y,sec,vol=1):
 n=round(sec*sr)
 if n<len(x):x[n:n+len(y)]+=y[:len(x)-n]*vol
def echo(x,d=.35,v=.28):
 ir=air(time(d),220,6200);ir*=decay(time(d),d/5,.02)
 return x+v*sig.fftconvolve(x,ir/np.linalg.norm(ir))[:len(x)]
def fade(x,d=.012):
 n=min(len(x)//2,int(sr*d));x[-n:]*=np.linspace(1,0,n);x[:16]*=np.linspace(0,1,16);return x
def encode(name,x,rate):
 sp.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(sr),'-ac',str(1 if x.ndim==1 else x.shape[1]),'-i','-','-b:a',str(rate)+'k',str(out/(name+'.mp3'))],input=x.astype('<f4').tobytes(),check=True)
bank={}; buffers=[];index=0
def add(name,x,sat=1.3):
 global index
 x=fade(norm(np.tanh(norm(x)*sat)))
 bank[name]=[index,len(x)]
 buffers.extend([x,np.zeros(480)])
 index+=len(x)+480
# Four layers, independently pitched: short snap, fist, chest resonance, secondary contact.
def hit(size,f):
 t=time(.34+size*.44)
 x=sweep(t,f*3,f,84)*decay(t,.039+.046*size)
 x+=.65*sweep(t,560,148,71)*decay(t,.036+.023*size)
 x+=.75*air(t,320,1610)*decay(t,.019+.016*size)
 x+=.64*air(t,1800,10800)*decay(t,.008)
 for n in range(3):put(x,air(t,670,5300)*decay(t,.009),.012+n*.011,.36/(1+n))
 put(x,sweep(t,136,54,22)*decay(t,.078),.019,.74*size)
 return echo(np.tanh(1.2*x)*(.57+.65*np.exp(-t*23)),.25+.32*size,.19)
for i in range(4):
 add('jab'+str(i),hit(.18,137+i*8))
 add('kick'+str(i),hit(.78,84+i*6))
add('smash',hit(1.25,73),1.6)
t=time(1.55)
add('quake',echo(np.tanh(1.4*(sweep(t,206,42,44)*decay(t,.21)+air(t,54,390)*decay(t,.24)*.81+air(t,560,3600)*decay(t,.11)*.55)),1.2,.58))
add('guard',echo(air(t,770,6900)*decay(t,.021)+bell(t,589,.105)*.85+sweep(t,770,121,67)*decay(t,.07)))
add('parry',echo(.77*bell(t,880,.44)+bell(t,1319,.36)*.42+air(t,2800,13100)*decay(t,.027),.98,.56))
add('ready',bell(t,740,.18)+np.roll(bell(t,1108,.28),3100))
add('confirm',bell(time(.22),659,.06))
add('select',bell(time(.13),392,.027))
for i in range(3):
 t=time(.26+i*.07)
 x=air(t,190,1050)*.8+air(t,1600,7400)*.22
 add('swing'+str(i),(x+sweep(t,610,74,14)*.35)*np.exp(-((t-.068)/(.036+i*.008))**2))
t=time(.39)
add('dash',echo((air(t,120,1700)+air(t,2300,6700)*.32+sweep(t,800,90,17)*.75)*decay(t,.064,.045)))
add('step',air(t,102,700)*decay(t,.033)+air(t,1200,6300)*decay(t,.024)*.56)
t=time(1.1)
x=air(t,100,750)*decay(t,.11)
for i in range(28):
 put(x,bell(time(.34),rng.uniform(420,2260),.048)*rng.uniform(.1,.45),rng.uniform(.01,.38))
add('shatter',echo(x,.5,.39))
# Timbres: wind, combustion, glass, piston, arc, temple gong, ice, blade, choir, roar.
for i in range(10):
 t=time(1.42)
 if i==0:x=(air(t,360,1280)+air(t,2200,7000)*.38)*decay(t,.21,.09)*(1+.44*sine(9,t))
 if i==1:x=(air(t,70,460)+.4*air(t,760,3200))*decay(t,.32)*(1+.22*sine(26,t))
 if i==2:x=sum(np.roll(bell(t,f,.28),j*1670) for j,f in enumerate([622,932,1244,1864]))
 if i==3:x=bell(t,104,.36,[1,2.11,4.72,7.2,11.81])+air(t,230,610)*decay(t,.14)
 if i==4:
  ph=2*np.pi*(94*t+.59*sine(13,t)+.08*sine(231,t))
  x=(np.tanh(5*np.sin(ph))+air(t,860,8200)*.56)*decay(t,.25)*(.38+.62*(sine(24,t)>0))
 if i==5:x=bell(t,196,.66,[1,1.47,2.07,2.73,3.91,5.43])+bell(t,391,.58)*.62
 if i==6:
  x=air(t,4600,10400)*decay(t,.127)*.29
  for j in range(10):put(x,bell(time(.44),rng.uniform(960,3680),.084),j*.023,.56)
 if i==7:x=bell(t,431,.31,[1,2.68,4.21,6.57])+air(t,900,8100)*decay(t,.077)*.74
 if i==8:x=sum(sine(f,t)*.7+sine(f*2.005,t)*.34 for f in [294,370,440,554])*decay(t,.44,.064)
 if i==9:
  ph=2*np.pi*(53*t+4*(1-np.exp(-t*11))+.24*sine(14,t))
  x=sig.sawtooth(ph,.17)+.22*air(t,87,1270)
  x=(filt(x,310,590)*2.5+filt(x,824,1080)+x)*decay(t,.36,.049)
 add('id'+str(i),echo(x,.83,.41))
# Buildup cuts away before the release; the actual attack drives the rest.
for name,d in [('rise',1.18),('rush',.56)]:
 t=time(d);u=t/d
 y=sum(np.sin(2*np.pi*f*d*(np.exp(u*1.9)-1)/1.9)*a for f,a in [(73,1),(73.8,.78),(146,.41),(219,.25)])
 y=(y+air(t,380,7400)*u*.92)*u**1.1
 y*=np.clip((.936-u)*25,0,1)
 y+=sweep(t,163,41,27)*decay(t,.2)*1.55
 add(name,y,1.84)
# Local synthetic announcer. Double the clean voice with a pitched-down shadow.
for key,word in [('one','Round one'),('two','Round two'),('final','Final round'),('fight','Fight!'),('ko','K O!'),('ascend','Ascension!'),('win','Victory!'),('lose','Defeat!')]:
 raw=sp.check_output(['ffmpeg','-loglevel','error','-f','lavfi','-i',f'flite=text={word}:voice=rms','-ar',str(sr),'-f','f32le','-'])
 x=np.frombuffer(raw,'<f4');ix=np.where(abs(x)>.008)[0];x=x[max(ix[0]-400,0):ix[-1]+760]
 x=np.tanh(norm(filt(x,83,7800))*3)
 x=sig.resample(x,round(len(x)*min(1.08,(.76 if key=='ascend' else .88)*sr/len(x))))
 y=np.zeros(len(x)+sr//2);put(y,x,0);put(y,sig.resample(x,int(len(x)*1.23)),.012,.33)
 put(y,x,.138,.15);add(key,echo(y,.48,.36),1.12)
# Character calls use a separate seed so the original backing tracks stay stable.
state=rng.bit_generator.state
calls=['Eye of the storm','Inferno','Star fracture','Earth shatter','Grid failure','Golden lotus','Absolute zero','Scarlet eclipse','Solar flare','Event horizon','Sky cathedral','Molten core','Jade execution','Crown of dawn','Venom cascade','Red line impact','Blue supernova','Night procession','Emerald ruin','Thunder circuit']
for i,word in enumerate(calls):
 voice=['rms','awb','slt','kal'][i%4]
 raw=sp.check_output(['ffmpeg','-loglevel','error','-f','lavfi','-i',f'flite=text={word}:voice={voice}','-ar',str(sr),'-f','f32le','-'])
 x=np.frombuffer(raw,'<f4');ix=np.where(abs(x)>.008)[0];x=x[max(ix[0]-400,0):ix[-1]+760]
 x=sig.resample(np.tanh(norm(filt(x,90,7600))*2.6),int(sr*(.91+i%5*.044)))
 y=np.zeros(len(x)+sr//3);put(y,x,0);put(y,sig.resample(x,int(len(x)*1.16)),.018,.43)
 put(y,x,.136,.21);add('call'+str(i),echo(y,.41,.25),1.08)
rng.bit_generator.state=state
(out/'bank.json').write_text(json.dumps(bank))
(out/'bank.pcm').write_bytes((np.concatenate(buffers)*32700).astype('<i2').tobytes())
# 16-bar stereo scores. Wrap instrument tails across the seam.
def track(id,bpm,root,prog,melody,kicks):
 beat=60/bpm
 dur=beat*64;t=time(dur);mix=np.zeros((len(t),2))
 def note(pos,x,g,pan=0):
  n=round(sr*beat*pos)%len(t)
  v=x[:,None]*np.sqrt([1-pan,1+pan])*g
  take=min(len(v),len(t)-n);mix[n:n+take]+=v[:take]
  if take<len(v):mix[:len(v)-take]+=v[take:]
 a=time(.48)
 kick=norm(np.tanh(1.75*sweep(a,194,53,42)*decay(a,.091)+air(a,2000,8200)*decay(a,.005)*.45))
 snare=norm(echo(np.tanh(sweep(a,356,189,90)*decay(a,.044)+air(a,870,9200)*decay(a,.062)*.73)))
 hats=air(a,6500,13500)
 for bar in range(16):
  q=bar*4;base=root*2**(prog[bar%len(prog)]/12)
  section=bar//4
  for k in kicks[bar%2]:note(q+k,kick,.69)
  for k in ([2] if id==3 or section==2 else [1,3]):note(q+k,snare,.42)
  for i in range(8):
   if section==2 and i%2==0:continue
   note(q+i*.5,hats*decay(a,.018 if i%2==0 else .041),.032 if i%2==0 else .061,(-1)**i*.39)
  if bar%4==3:
   for j in range(4):note(q+3+j*.25,snare,.105+j*.044,.27*j-.37)
  for j,k in enumerate([[0,.75,1.5,2.5,3.5],[0,.5,1.75,2,2.75,3.5],[0,1,1.5,2.5,3],[0,1.5,2,3.25]][id]):
   f=base*(2 if j==2 and bar%2 else 1)
   b=time(.56*beat)
   body=np.tanh((1.1*sine(f,b)+.36*sine(2*f,b)+.27*sine(3*f,b)+.19*sine(5*f,b))*1.45)
   note(q+k,fade(body*decay(b,.215,.012)),.35)
  b=time(beat*5.5)
  for j,interval in enumerate([12,19,26 if bar%2 else 24]):
   f=base*2**(interval/12)
   pad=sum(sine(f*z,b) for z in [.994,1,1.007])*.26+.14*sine(f*2,b)
   note(q,fade(pad*decay(b,1.9,.38),.72),.119,(j-1)*.61)
  for i,v in enumerate(melody[(bar//2)%2]):
   if v is None or section==2 and i%2:continue
   f=root*4*2**((v+(12 if section==3 and bar%2 else 0))/12)
   b=time(1.35)
   if id==0:lead=bell(b,f,.23,[1,2,3.01,5.02])
   if id==1:lead=np.tanh(2*(sine(f,b)+.52*sine(f*1.501,b)+.25*sine(f*3,b)))*decay(b,.13)
   if id==2:lead=(np.sin(2*np.pi*f*b+2.4*sine(f*2,b)*np.exp(-32*b))+.32*sine(3*f,b))*decay(b,.14)
   if id==3:lead=(sine(f,b)+.55*sine(f*1.006,b)+.15*sine(f*2,b))*decay(b,.34,.068)
   gain=.081 if section==0 else .108
   note(q+i*.5,lead,gain,.23)
   note(q+i*.5+.75,lead,gain*.4,-.64)
   note(q+i*.5+1.5,lead,gain*.17,.75)
 x=np.tanh(mix*1.32);x=x*.199/rms(x)
 encode('score'+str(id),x,144)
track(0,138,55,[0,-4,-5,-2],[[12,None,7,10,None,7,3,None],[7,10,None,14,None,12,None,7]],[[0,1.5,2.75],[0,.75,2,3.5]])
track(1,150,49,[0,0,1,-2],[[0,0,None,7,1,None,7,0],[12,None,7,13,12,None,7,None]],[[0,1,2,3],[0,1,2,2.75,3]])
track(2,128,65.406,[0,-5,-2,3],[[0,3,7,None,10,7,None,3],[12,None,10,7,3,5,3,None]],[[0,1.5,2],[0,.75,2.5,3.5]])
track(3,144,58.27,[0,-2,-5,-4],[[7,None,None,12,None,14,None,10],[3,None,7,None,5,None,None,7]],[[0,1.75,3],[0,1.5,2.75]])
def weather(i):
 t=time(11)
 if i==0:
  x=air(t,540,7900)*.45+air(t,135,530)*.23
  for _ in range(760):
   b=time(.06);put(x,sine(rng.uniform(940,5300),b)*decay(b,.008),rng.uniform(0,11),rng.random()*2)
  b=time(4);put(x,air(b,42,132)*decay(b,.88,.139),4.3,4.3)
 if i==1:
  x=air(t,56,340)*(.57+.13*sine(.26,t))+.17*air(t,1400,5100)
  for _ in range(170):
   b=time(.07);put(x,air(b,760,5100)*decay(b,.009),rng.uniform(0,11),rng.uniform(.1,1.3))
 if i==2:
  x=air(t,224,1430)*.3+air(t,50,193)*.47
  for j in range(6):put(x,bell(time(1.5),[1046,1568,1175][j%3],.44),[1,1.34,1.82,6,6.5,8][j],1.6)
 if i==3:
  x=(.52+.19*sine(.18,t)+.12*sine(.49,t))*air(t,130,1340)+.23*air(t,46,183)
  x+=np.sin(2*np.pi*432*t+29*sine(.31,t))*(.18+.17*sine(.19,t))
 return fade(x,.24)
for i in range(4):
 x=np.column_stack([weather(i),weather(i)])
 encode('amb'+str(i),np.tanh(x*.31),112)
