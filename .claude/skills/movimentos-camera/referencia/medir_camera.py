# Mede a câmera de qualquer vídeo, quadro a quadro (zoom, pan, rotação). Requer: pip install opencv-python-headless
# Uso: python3 medir_camera.py video.mp4 saida.json  -> por quadro: t, s (zoom relativo), dx/dy (px em 1080 de largura), rot (graus), inl (pontos confiáveis)
import cv2, numpy as np, json, sys
V=sys.argv[1]; out=sys.argv[2]
cap=cv2.VideoCapture(V); fps=cap.get(cv2.CAP_PROP_FPS)
prev=None; rows=[]; i=0
orb=cv2.ORB_create(3000)
bf=cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
while True:
    ok,f=cap.read()
    if not ok: break
    g=cv2.cvtColor(cv2.resize(f,(540,960)),cv2.COLOR_BGR2GRAY)
    # ignore caption band (y 0.72-0.84)
    mask=np.ones_like(g)*255; mask[int(960*0.72):int(960*0.84),:]=0
    kp,des=orb.detectAndCompute(g,mask)
    r={"f":i,"t":round(i/fps,3)}
    if prev is not None and des is not None and prev[1] is not None and len(kp)>20:
        m=bf.match(prev[1],des)
        if len(m)>20:
            a=np.float32([prev[0][x.queryIdx].pt for x in m]); b=np.float32([kp[x.trainIdx].pt for x in m])
            M,inl=cv2.estimateAffinePartial2D(a,b,method=cv2.RANSAC,ransacReprojThreshold=2.0)
            if M is not None:
                s=float(np.hypot(M[0,0],M[1,0])); rot=float(np.degrees(np.arctan2(M[1,0],M[0,0])))
                # translation of frame centre
                c=np.array([270,480,1.0]); nc=M@c
                r.update(s=s,rot=rot,dx=float(nc[0]-270)*2,dy=float(nc[1]-480)*2,inl=int(inl.sum()),n=len(m))
    diff=None
    if prev is not None: diff=float(np.mean(cv2.absdiff(prev[2],g)))
    r["diff"]=diff
    rows.append(r); prev=(kp,des,g); i+=1
json.dump(rows,open(out,"w"))
print(len(rows),fps)
