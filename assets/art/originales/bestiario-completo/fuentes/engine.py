from base import *
import ctypes as ct,subprocess as sp,sys
draw=ct.CDLL('./r.so').draw
draw.argtypes=[ct.c_void_p]*2+[ct.c_int]*2+[ct.c_void_p]*2+[ct.c_int,ct.c_void_p];draw.restype=None
def ptr(a):return a.ctypes.data
class Model:
 def __init__(s,n):
  g,b=read(n,'pilot');s.nodes=g['nodes'];sk=g['skins'][0];s.joints=sk['joints'];s.inv=arr(g,b,sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
  s.clips={}
  for a in g['animations']:
   s.clips[a['name']]=[(c['target']['node'],c['target']['path'],arr(g,b,a['samplers'][c['sampler']]['output'])) for c in a['channels']]
  s.prim=[]
  for p in g['meshes'][0]['primitives']:
   pos,no,uv,col,j,w=[arr(g,b,p['attributes'][x])for x in ['POSITION','NORMAL','TEXCOORD_0','COLOR_0','JOINTS_0','WEIGHTS_0']]
   m=g['materials'][p['material']];tex=m['pbrMetallicRoughness'].get('baseColorTexture')
   if tex:
    v=g['bufferViews'][g['images'][g['textures'][tex['index']]['source']]['bufferView']];o=v.get('byteOffset',0)
    tex=np.frombuffer(sp.check_output(['convert','png:-','-resize','1024x1024!','-depth','8','rgb:-'],input=bytes(b[o:o+v['byteLength']])),np.uint8)
   else:tex=np.full(1024*1024*3,255,'u1')
   s.prim.append((np.c_[pos,np.ones(len(pos))],no,uv,col,j,w,arr(g,b,p['indices']).astype('i4'),tex,'emissiveFactor' in m))
 def show(s,im,z,clip,t,x,y,scale,angle):
  N=len(s.nodes);M=np.tile(np.eye(4),(N,1,1));M[:,:3,3]=[v.get('translation',[0]*3)for v in s.nodes]
  for k,path,a in s.clips[clip]:
   u=t*(len(a)-1);i=int(u);p=a[i]*(1-u+i)+a[min(i+1,len(a)-1)]*(u-i)
   if path=='rotation':M[k,:3,:3]=R.from_quat(p).as_matrix()
   if path=='translation':M[k,:3,3]=p
   if path=='scale':M[k,:3,:3]*=p
  for k,v in enumerate(s.nodes):
   for child in v.get('children',[]):M[child]=M[k]@M[child]
  elev=32;cam=R.from_euler('yx',[angle,elev],degrees=True).as_matrix()
  mats=cam@(M[s.joints]@s.inv)[:,:3,:]
  for pos,no,uv,col,j,w,f,tex,emit in s.prim:
   mat=np.einsum('ij,ijkl->ikl',w,mats[j]);P=np.einsum('ijk,ik->ij',mat,pos);norm=np.einsum('ijk,ik->ij',mat[:,:,:3],no);norm/=np.maximum(.001,np.linalg.norm(norm,axis=1,keepdims=True))
   P=(P-s.center@cam.T)*[scale,-scale,1]+[x,y,0]
   light=np.maximum(0,norm@[-.45,.74,.5])[:,None];rim=(1-abs(norm[:,2:3]))**3
   rgb=col**.4545*(.84+.63*light+.55*emit)+rim*[.09,.21,.27]+.25*light**22
   v=np.ascontiguousarray(np.c_[P,rgb,uv],dtype='f4')
   draw(ptr(im),ptr(z),im.shape[1],im.shape[0],ptr(v),ptr(f),f.size,ptr(tex))
