import cv2, numpy as np
S='/tmp/claude-0/-home-claude/d444c838-14f2-5248-86f2-42ae195bbfbd/scratchpad/'
O='/home/claude/nexus/src/assets/img/'
im=cv2.imread(S+'clean_full.png'); H,W=im.shape[:2]; k=W/1672
# remove leftover diamond
cv2.circle(im,(int(835*k),int(688*k)),int(9*k),(0,0,0),-1) if False else None
g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)
# sharpen + gentle grain
bl=cv2.GaussianBlur(im,(0,0),1.6)
sh=cv2.addWeighted(im,1.35,bl,-0.35,0)
rng=np.random.default_rng(1)
gr=rng.normal(0,2.2,(H,W,1)).astype(np.float32)
fin=np.clip(sh.astype(np.float32)+gr,0,255).astype(np.uint8)
cv2.imwrite(S+'final_full.png',fin)
# ring mask
x0,y0,x1,y1=[int(v*k) for v in (660,370,1040,540)]
roi=g[y0:y1,x0:x1]
bg=cv2.GaussianBlur(roi,(0,0),6*k)
th=roi-bg
m=(th>28).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(m)
keep=np.zeros_like(m)
for i in range(1,n):
    if st[i,cv2.CC_STAT_AREA]>200*k*k: keep[lab==i]=1
ys,xs=np.nonzero(keep)
px=(xs+x0)/k; py=(ys+y0)/k
sel=~((px>785)&(px<905))
pts=np.stack([px[sel],py[sel]],1).astype(np.float32)
(cx,cy),(a_,b_),ang=cv2.fitEllipse(pts)
print('ellipse',cx,cy,a_/2,b_/2,ang)
np.save(S+'ell.npy',np.array([cx,cy,a_/2,b_/2,ang]))
# band mask around fitted ellipse
YY,XX=np.mgrid[y0:y1,x0:x1]; XX=XX/k; YY=YY/k
t=np.deg2rad(ang); dx=XX-cx; dy=YY-cy
u=dx*np.cos(t)+dy*np.sin(t); v=-dx*np.sin(t)+dy*np.cos(t)
r=np.sqrt((u/(a_/2))**2+(v/(b_/2))**2)
band=np.exp(-((r-1)*(a_/2)/7.0)**2)
alpha=np.clip((th-8)/50,0,1)*band
full=np.zeros((H,W),np.float32); full[y0:y1,x0:x1]=alpha
cv2.imwrite(S+'ring_mask.png',(np.clip(full*1.4,0,1)*255).astype(np.uint8))
# king silhouette (dark, central)
kx0,ky0,kx1,ky1=[int(v*k) for v in (720,260,950,700)]
kroi=cv2.GaussianBlur(g[ky0:ky1,kx0:kx1],(0,0),2*k)
km=(kroi<38).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(km)
big=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); km=(lab==big).astype(np.uint8)
km=cv2.morphologyEx(km,cv2.MORPH_CLOSE,np.ones((int(15*k),int(15*k)),np.uint8))
kf=np.zeros((H,W),np.uint8); kf[ky0:ky1,kx0:kx1]=km*255
cv2.imwrite(S+'king_mask.png',kf)
# smoke mask: painted blobs minus pieces(dark) & king
sm=np.zeros((H,W),np.float32)
def blob(cx,cy,rx,ry,a=1.0):
    t=np.zeros((H,W),np.float32); cv2.ellipse(t,(int(cx*k),int(cy*k)),(int(rx*k),int(ry*k)),0,0,360,a,-1); return t
sm=np.maximum.reduce([blob(1330,260,260,260),blob(350,370,170,130),blob(840,460,260,200,.8),blob(1060,100,200,100,.6),blob(840,690,500,60,.6)])
sm=cv2.GaussianBlur(sm,(0,0),45*k)
# keep only where image is not very dark (smoke visible) and soften
lum=cv2.GaussianBlur(g,(0,0),6*k)/255.0
sm*=np.clip((lum-0.05)*5,0,1)
kd=cv2.GaussianBlur(cv2.dilate(kf,np.ones((int(11*k),int(11*k)),np.uint8)).astype(np.float32)/255,(0,0),6*k)
sm*=1-kd
cv2.imwrite(S+'smoke_mask.png',(np.clip(sm,0,1)*255).astype(np.uint8))
cv2.imwrite(S+'view/masks.png',cv2.resize(np.hstack([cv2.cvtColor((full*255).astype(np.uint8),cv2.COLOR_GRAY2BGR),cv2.cvtColor((np.clip(sm,0,1)*255).astype(np.uint8),cv2.COLOR_GRAY2BGR)]),(1672,470)))
