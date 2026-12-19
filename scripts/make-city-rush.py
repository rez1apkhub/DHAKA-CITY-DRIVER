# Original 152 BPM arcade-racing loop; no sampled or existing song material.
import numpy as np, wave
sr=44100; bpm=152; beat=60/bpm; bars=32; n=round(sr*beat*4*bars)
audio=np.zeros((n,2),np.float32);rng=np.random.default_rng(43)
def note(m): return 440*2**((m-69)/12)
def add(t,d,synth,amp,pan=0):
    x=np.arange(round(d*sr))/sr; y=synth(x)*amp
    ix=(round(t*sr)+np.arange(len(x)))%n
    audio[ix,0]+=y*np.sqrt((1-pan)/2);audio[ix,1]+=y*np.sqrt((1+pan)/2)
def env(x,d):return np.minimum(x/.008,1)*np.minimum(np.maximum(d-x,0)/.035,1)
def synth(x,f,d):
    phase=2*np.pi*f*x
    return np.tanh(1.8*(np.sin(phase)+.42*np.sin(phase*2)+.26*np.sin(phase*3)+.14*np.sin(phase*5)))*env(x,d)
def lead(x,f,d):
    phase=2*np.pi*f*x+.18*np.sin(2*np.pi*5*x)
    return (np.sin(phase)+.36*np.sin(phase*2)+.21*np.sin(phase*1.007))*env(x,d)*np.exp(-x*1.4)
roots=[40,43,38,45,40,47,43,38]
mel=[64,67,71,72,71,67,69,74,67,64,62,69,71,74,76,71]
for b in range(bars):
    base=b*4*beat; r=roots[b%8]; energetic=b%16 not in (8,9)
    for k in range(16):
        t=base+k*beat/4
        if k%4==0 or (energetic and k in (7,15)):add(t,.26,lambda x:np.sin(2*np.pi*(47*x+85*(1-np.exp(-x*45))/45))*np.exp(-17*x),.78)
        if k in (4,12):add(t,.19,lambda x:(rng.normal(0,1,len(x))*.6+np.sin(2*np.pi*185*x)*.4)*np.exp(-21*x),.28)
        if k%2==0 or energetic:add(t,.045 if k%4!=2 else .12,lambda x:np.diff(rng.normal(0,1,len(x)+1))*np.exp(-38*x),.05,(-1)**k*.35)
        if k in (0,2,3,5,6,8,10,11,13,14):
            f=note(r+(12 if k in (3,11) else 0));add(t,.105,lambda x,f=f:synth(x,f,.105),.25,-.14)
            if energetic:add(t,.105,lambda x,f=f:synth(x,f*1.5,.105),.13,.35)
        if energetic and k in (0,3,6,8,11,14):
            f=note(mel[(b*3+k//2)%16]);d=.20 if k in (0,8) else .13
            add(t,d,lambda x,f=f,d=d:lead(x,f,d),.18,.15)
            add(t+beat*.75,d,lambda x,f=f,d=d:lead(x,f,d),.05,-.35)
    for interval in (0,7,12):
        f=note(r+interval);d=beat*4
        add(base,d,lambda x,f=f,d=d:lead(x,f,d),.05,-.2)
audio=np.tanh(audio*1.3);audio*=.93/max(.93,np.max(np.abs(audio)))
with wave.open('/tmp/city-rush-v43.wav','wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((audio*32767).astype('<i2').tobytes())
