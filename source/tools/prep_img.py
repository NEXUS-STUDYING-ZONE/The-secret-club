import cv2, numpy as np, sys
S='/tmp/claude-0/-home-claude/d444c838-14f2-5248-86f2-42ae195bbfbd/scratchpad/'
O='/home/claude/nexus/src/assets/img/'
im=cv2.imread(S+'sr/cover_x2.png'); H,W=im.shape[:2]; k=W/1672
g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
# text/plate removal mask
mask=np.zeros((H,W),np.uint8)
boxes=[(380,35,1300,250),(650,700,1020,745),(340,745,1330,870)]
for x0,y0,x1,y1 in boxes:
    x0,y0,x1,y1=[int(v*k) for v in (x0,y0,x1,y1)]
    roi=g[y0:y1,x0:x1].astype(np.float32)
    bg=cv2.GaussianBlur(roi,(0,0),9*k)
    m=((roi-bg)>6)|((bg-roi)>10)
    mask[y0:y1,x0:x1]|=m.astype(np.uint8)*255
mask=cv2.dilate(mask,np.ones((int(7*k)|1,int(7*k)|1),np.uint8))
# plate glass fill: smooth extra blur of the plate box after inpaint
clean=cv2.inpaint(im,mask,5,cv2.INPAINT_TELEA)
# soften inpainted zones to hide texture mismatch
soft=cv2.GaussianBlur(clean,(0,0),6*k)
mm=cv2.GaussianBlur(mask,(0,0),5*k)[...,None]/255.0
clean=(clean*(1-mm)+soft*mm).astype(np.uint8)
cv2.imwrite(S+'clean_full.png',clean)
cv2.imwrite(S+'view/clean_small.png',cv2.resize(clean,(1672,941),interpolation=cv2.INTER_AREA))
