import numpy as np, wave, subprocess
SR=44100; D=14; N=D*SR; t=np.arange(N)/SR; r=np.random.default_rng(2)
lp=lambda x,k: np.convolve(x,np.ones(k)/k,'same')
amb=.05*(np.sin(2*np.pi*55*t)+.6*np.sin(2*np.pi*58.3*t))+.06*lp(r.standard_normal(N),60)*(.6+.4*np.sin(2*np.pi*.11*t))
for k in range(int(D*2.4)):  # passos (7.5 rad/s -> ~2.4 passos/s)
    a=int((.2+k/2.387)*SR); L=int(.09*SR)
    if a+L<N: amb[a:a+L]+=.12*lp(r.standard_normal(L),12)*np.exp(-np.linspace(0,7,L))
w=wave.open('narr.wav'); v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768
voz=np.zeros(N); a=int(1.0*SR); voz[a:a+len(v)]=v[:N-a]
duck=lp(np.where(lp((np.abs(voz)>.02)*1.,8000)>.05,.4,1.),6000)
out=amb*.55*duck+voz; out[:int(SR)]*=np.linspace(0,1,int(SR)); out[-int(SR):]*=np.linspace(1,0,int(SR))
w=wave.open('trilha.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.tanh(out)*.9*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i','video_mudo.mp4','-i','trilha.wav','-af','loudnorm=I=-14:TP=-1.5','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','teste_2.5d_silent_hill.mp4'],check=True)
