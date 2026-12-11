import numpy as np, json, wave
SR=44100; J=json.load(open('times.json')); TT=J['total']; ST=[s['start'] for s in J['times']]
N=int(SR*(TT+0.5)); t=np.arange(N)/SR; rng=np.random.default_rng(1)
def f(n): return 440*2**((n-69)/12)
def lp(x,fc):
    X=np.fft.rfft(x); fr=np.fft.rfftfreq(len(x),1/SR); X/=np.sqrt(1+(fr/fc)**4); return np.fft.irfft(X,len(x))
def env(a,r,d):
    e=np.ones(len(d)); e=np.minimum(d/a,1)*np.exp(-np.maximum(d,0)/r); return e*(d>=0)
mus=np.zeros(N)
# acordes Dm  Bb  F  C  (4 s cada), pad com ataque lento
ch=[[50,53,57,62],[46,50,53,58],[41,45,48,53],[48,52,55,60]]
L=4.0
for k in range(int(TT/L)+1):
    t0=k*L; m=(t>=t0)&(t<t0+L+1.5); d=t[m]-t0
    e=np.minimum(d/1.2,1)*np.clip((L+1.5-d)/1.5,0,1)
    for n in ch[k%4]:
        for det in (-0.12,0.12):
            fr=f(n+det)
            mus[m]+=e*(np.sin(2*np.pi*fr*d)+0.35*np.sin(4*np.pi*fr*d)+0.15*np.sin(6*np.pi*fr*d))*0.05
    # violoncelo/drone na tônica do acorde
    root=ch[k%4][0]-12; vib=1+0.004*np.sin(2*np.pi*5*d)
    mus[m]+=e*(np.sin(2*np.pi*f(root)*vib*d)+0.5*np.sin(4*np.pi*f(root)*vib*d)+0.3*np.sin(6*np.pi*f(root)*d))*0.09
mus=lp(mus,1800)
# piano: arpejo lento
arp=[74,69,65,69, 70,65,62,65, 72,69,65,69, 72,67,64,67]
for i in range(int(TT/1.0)):
    t0=i*1.0; n=arp[i%16]; m=(t>=t0)&(t<t0+3); d=t[m]-t0
    mus[m]+=np.exp(-d*2.2)*(np.sin(2*np.pi*f(n)*d)+0.3*np.sin(4*np.pi*f(n)*d))*0.06*np.minimum(d/0.005,1)
# dinâmica: cresce na explosão e no final, fade-in/out
dyn=0.75+0.25*np.clip((t-ST[1])/1,0,1)*np.clip((ST[3]-t)/1,0.4,1)+0.35*np.clip((t-ST[7])/3,0,1)
mus*=dyn*np.clip(t/1.5,0,1)*np.clip((TT-t)/1.5,0,1)
# ondas: ruído filtrado com ondulação lenta
wn=lp(rng.standard_normal(N),500); wn/=np.abs(wn).max()
waves=wn*(0.5+0.5*np.sin(2*np.pi*t/6.5)**2)*0.22
waves*=np.clip(t/1,0,1)*np.clip((TT-t)/1.5,0,1)
# explosão
sfx=np.zeros(N); t0=ST[1]+J['ev']['boom']; m=t>=t0; d=t[m]-t0
boom=lp(rng.standard_normal(N),300)[m]*np.exp(-d*2.0)*2.2 + np.sin(2*np.pi*(55-15*np.minimum(d,1))*d)*np.exp(-d*3)*0.9
sfx[m]+=boom
# bolhas no naufrágio
for i in range(40):
    t0=ST[2]+rng.uniform(0.2,J['times'][2]['dur']); m=(t>=t0)&(t<t0+0.08); d=t[m]-t0
    sfx[m]+=np.sin(2*np.pi*(400+rng.uniform(0,500))*(1+8*d)*d)*np.exp(-d*50)*0.25
# sinal "ding" quando o anzol fica pronto
t0=ST[5]+J['times'][5]['dur']*0.78; m=(t>=t0)&(t<t0+1.5); d=t[m]-t0
sfx[m]+=np.sin(2*np.pi*1760*d)*np.exp(-d*5)*0.15
# whoosh + toque na entrada de cada destaque
for h in J.get('hls',[]):
    t0=h['start']-0.2; m=(t>=t0)&(t<t0+0.6); d=t[m]-t0
    nz=rng.standard_normal(m.sum()); e=np.sin(np.pi*np.clip(d/0.45,0,1))**2
    sfx[m]+=lp(nz,2500)*e*0.5
    m2=(t>=t0+0.2)&(t<t0+1.2); d2=t[m2]-t0-0.2
    sfx[m2]+=(np.sin(2*np.pi*660*d2)+0.5*np.sin(2*np.pi*990*d2))*np.exp(-d2*9)*0.12
out=mus*1.0+waves+sfx
out/=np.abs(out).max()*1.05
s=(np.stack([out,out],1)*32767).astype(np.int16)
w=wave.open('bed.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(s.tobytes()); w.close()
