import numpy as np,json,struct,itertools as it
from pathlib import Path
def unit(x):return x/np.linalg.norm(x)
D=np.array([unit(np.roll([0,a,b*1.61803399],i)) for i in range(3) for a,b in it.product([-1,1],repeat=2)])
C=[unit(a+b+c) for a,b,c in it.combinations(D,3) if min(a@b,b@c,c@a)>.4]
colors=['312037','633447','ae4230','ff5a10','ffae23','fff18a','ffc347','f05718','71222c']
g=dict(asset=dict(version='2.0',generator='Faro | Lava'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(name='BolaLava',children=list(range(1,13)))],meshes=[],materials=[],accessors=[],bufferViews=[],animations=[])
B=bytearray()
for i,c in enumerate(colors):
 rgb=(np.array(list(bytes.fromhex(c)))/255)**2.2
 g['materials'].append(dict(name=['Basalto','Bisel','Oxido','Fisura','Magma','Fuego','Nucleo','Interior','Costra'][i],pbrMetallicRoughness=dict(baseColorFactor=[*rgb,1],roughnessFactor=.67,metallicFactor=.08),emissiveFactor=list(rgb*(.86 if 3<=i<=7 else .17))))
def acc(v,n=3):
 a=np.array(v,dtype='<f4').reshape(-1,n);i=len(g['accessors'])
 g['bufferViews'].append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes));B.extend(a.tobytes())
 g['accessors'].append(dict(bufferView=i,componentType=5126,count=len(a),type={1:'SCALAR',3:'VEC3',4:'VEC4'}[n],min=a.min(0).tolist(),max=a.max(0).tolist()));return i
parts=[]
for id,d in enumerate(D):
 x=unit(np.cross(d,[.3,.7,.6]));y=np.cross(d,x)
 corners=sorted([v for v in C if v@d>.79],key=lambda v:np.arctan2(v@y,v@x))
 v=[];f=[];pivot=d*.68;N=15
 for j in range(N):
  k=j//3;u=j%3/3
  e=unit(corners[k]*(1-u)+corners[(k+1)%5]*u);r=unit(e-d*(e@d))
  for a,h in [(.133,.934),(.169,.941),(.191,.993),(.235,1.01)]:
   v.append(unit(d+a*r)*h)
  v.extend([unit(.51*d+.49*e)*1.003,unit(.042*d+.958*e),unit(.012*d+.988*e)*.973,e*.918,e*.41])
 v.extend([d*.947,d*.21])
 for j in range(N):
  a=j*9;b=(j+1)%N*9
  f.append([-2,a,b,5]);f.append([-1,b+8,a+8,6])
  for l,m in enumerate([4,3,2,1,0,8,3,7]):
   A=a+l;H=b+l;f.extend([[A,A+1,H,m],[H,A+1,H+1,m]])
 v=np.array(v)-pivot
 parts.append([pivot.tolist(),v.tolist(),[[a%len(v),b%len(v),c%len(v),m] for a,b,c,m in f]])
 prim=[]
 for m in range(9):
  arr=np.array([v[[a,b,c]] for a,b,c,j in f if j==m])
  normals=np.array([unit(np.cross(b-a,c-a)) for a,b,c in arr])
  prim.append(dict(attributes=dict(POSITION=acc(arr),NORMAL=acc(normals.repeat(3,0))),material=m))
 g['nodes'].append(dict(name='Fragmento_%02d'%id,mesh=id,translation=pivot.tolist()))
 g['meshes'].append(dict(primitives=prim))
def track(node,path,values):
 sam=anim['samplers'];anim['channels'].append(dict(sampler=len(sam),target=dict(node=node,path=path)))
 sam.append(dict(input=times,output=acc(values,len(values[0])),interpolation='LINEAR'))
def rot(axis,a):return [*(unit(axis)*np.sin(a/2)),np.cos(a/2)]
for name in ['Giro','Impacto']:
 anim=dict(name=name,channels=[],samplers=[]);g['animations'].append(anim)
 U=np.linspace(0,1,25);times=acc(U*(1.7 if name=='Giro' else .76),1)
 if name=='Giro':track(0,'rotation',[rot([.68,1,.24],u*2*np.pi) for u in U])
 else:
  for i,d in enumerate(D):
   track(i+1,'translation',[d*(.68+u*(4.2+i%3)) + [0,2*u-5*u*u,0] for u in U])
   track(i+1,'rotation',[rot([d[1],-d[0],.47],u*(4+i%4)) for u in U])
   track(i+1,'scale',[[max(0,min(1,(1-u)*2))]*3 for u in U])
g['buffers']=[dict(byteLength=len(B))]
j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
Path('Bola-de-lava.glb').write_bytes(struct.pack('<4sIIII',b'glTF',2,len(j)+len(B)+28,len(j),0x4e4f534a)+j+struct.pack('<II',len(B),0x004e4942)+B)
Path('geom.json').write_text(json.dumps([colors,parts],separators=(',',':')))
