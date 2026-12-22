from engine import *
import os,math
def bake(n):
 m=Model(n);xyz=np.vstack([a[0][:,:3] for a in m.prim]);mx=xyz.max(0);mn=xyz.min(0);m.center=(mn+mx)/2;m.center[1]=mn[1]
 length=max((mx-mn)[[0,2]])
 old=json.load(open('faro/assets/art/enemigos/meta.json'))[n]
 half=old['px']/2/old['ppu'];dy=(old['oy']-old['ox'])/old['ppu']
 actions=[('Attack',t/.8) for t in [0,.25,.45,.58]]+[('Hit',t/.3) for t in [.075,.22]]+[('Death',t) for t in [.22,.48,.72,1]]
 # Calculate the common framing for all directions and clips before rasterizing.
 mats=[]
 for clip,t in [('Swim',i/8) for i in range(8)]+actions:
  N=len(m.nodes);M=np.tile(np.eye(4),(N,1,1));M[:,:3,3]=[v.get('translation',[0]*3)for v in m.nodes]
  for k,path,a in m.clips[clip]:
   u=t*(len(a)-1);i=int(u);p=a[i]*(1-u+i)+a[min(i+1,len(a)-1)]*(u-i)
   if path=='rotation':M[k,:3,:3]=R.from_quat(p).as_matrix()
   if path=='translation':M[k,:3,3]=p
   if path=='scale':M[k,:3,:3]*=p
  for k,v in enumerate(m.nodes):
   for child in v.get('children',[]):M[child]=M[k]@M[child]
  bones=(M[m.joints]@m.inv)[:,:3,:]
  for pos,no,uv,col,j,w,f,tex,emit in m.prim:
   mat=np.einsum('ij,ijkl->ikl',w,bones[j]);P=(np.einsum('ijk,ik->ij',mat,pos)-m.center)/length
   radial=np.hypot(P[:,0],P[:,2])
   half=max(half,1.06*radial.max(),1.06*(abs(P[:,1]*.848048-dy)+.52992*radial).max())
 half=math.ceil(half*1000)/1000
 px=128;ss=2;size=ss*px;ppu=px/(2*half);ox=px/2;oy=ox+dy*ppu
 for folder,dirs,times in [('nado',16,[('Swim',i/8)for i in range(8)]),('acciones',8,actions)]:
  dest=f'sheets/{folder}/{n}';frames=len(times)
  sheet=np.empty((dirs*size,frames*size,4),'u1')
  for d in range(dirs):
   for k,(clip,t) in enumerate(times):
    im=np.zeros((size,size,3),'u1');z=np.full((size,size),-100,'f4')
    m.show(im,z,clip,t,ox*ss,oy*ss,ss*ppu/length,90-360*d/dirs)
    mask=z>-99
    assert mask.any() and not(mask[[0,-1]].any() or mask[:,[0,-1]].any()),(n,clip,t,d)
    cell=sheet[d*size:(d+1)*size,k*size:(k+1)*size];cell[:,:,:3]=im;cell[:,:,3]=mask*255
  sp.run(['convert','-size',f'{frames*size}x{dirs*size}','-depth','8','rgba:-','-resize','50%','-quality','92',dest+'.webp'],input=sheet.tobytes(),check=True)
  json.dump(dict(px=px,dirs=dirs,frames=frames,ox=ox,oy=oy,ppu=ppu),open(dest+'.json','w'))
 print(n,half,flush=True)
if __name__=='__main__':bake(sys.argv[1])
