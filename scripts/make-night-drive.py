import numpy as np, wave
sr=44100; beat=60/144; bars=32; n=round(sr*beat*4*bars); out=np.zeros((n,2),np.float32);rng=np.random.default_rng(34)
def add(t,d,fn,amp,pan=0):
 i=round(t*sr);x=np.arange(round(d*sr))/sr; y=fn(x)*amp; ix=(i+np.arange(len(x)))%n;out[ix,0]+=y*np.sqrt((1-pan)/2);out[ix,1]+=y*np.sqrt((1+pan)/2)
def hz(m):return 440*2**((m-69)/12)
for b in range(bars):
 root=[38,41,36,43,38,46,41,43][b%8]; start=b*4*beat; full=b%16>=4
 for k in range(16):
  t=start+k*beat/4
  if k%4==0:add(t,.24,lambda x:np.sin(2*np.pi*(48*x+48*(1-np.exp(-x*35))/35))*np.exp(-x*17),.65)
  if k in (4,12):add(t,.17,lambda x:(rng.normal(0,1,len(x))*.65+np.sin(2*np.pi*175*x)*.35)*np.exp(-x*24),.27)
  if k%2==0 or full:add(t,.055,lambda x:np.diff(rng.normal(0,1,len(x)+1))*np.exp(-x*65),.075,(-1)**k*.4)
  if k in (0,2,3,6,8,10,11,14):
   f=hz(root+(12 if k in (3,11) else 0));add(t,.19,lambda x,f=f:(np.sin(2*np.pi*f*x)+.28*np.sin(2*np.pi*f*2*x)+.13*np.sin(2*np.pi*f*3*x))*np.minimum(x/.009,1)*np.exp(-x*10),.26)
  if full and k in (1,5,7,10,13,15):
   f=hz(root+24+[0,7,3,10,5,7][(k+b)%6]);add(t,.24,lambda x,f=f:(np.sin(2*np.pi*f*x)+.35*np.sin(2*np.pi*f*1.003*x)+.15*np.sin(2*np.pi*f*2*x))*np.minimum(x/.012,1)*np.exp(-x*13),.12,(-1)**k*.35)
 for interval in (0,3 if root in (38,41,46) else 4,7):
  f=hz(root+12+interval);add(start,beat*4,lambda x,f=f:(np.sin(2*np.pi*f*x)+.2*np.sin(2*np.pi*f*2*x))*np.minimum(x/.16,1)*np.minimum((beat*4-x)/.2,1),.045,.2)
out=np.tanh(out*1.35);out*=.92/max(.92,np.max(abs(out)))
with wave.open('/tmp/night-drive.wav','wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((out*32767).astype('<i2').tobytes())
