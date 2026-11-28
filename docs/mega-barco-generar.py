import numpy as np, trimesh as tm, math, json, struct, pathlib, zipfile
from PIL import Image, ImageDraw, ImageFont
from collections import defaultdict
P=pathlib.Path(__file__).parent
rng=np.random.default_rng(12)
M={'Wood':(.0,.8,None),'Cloth':(0,.9,None),'Iron':(.28,.5,None),'Rope':(0,.85,None),'Lantern':(0,.5,'FFE27A'),'Gold':(.18,.5,'FFD27A')}
def rgb(h): return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])
def linear(c):return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def norm(a):return a/np.linalg.norm(a)
class Asset:
 def __init__(self,name):self.name=name;self.parts=defaultdict(list);self.piv={}
 def part(self,n,p=(0,0,0)):self.piv[n]=np.array(p,float);return n
 def add(self,n,m,hex,mat='Wood',vary=.06,colors=None):
  m.fix_normals();v=m.vertices; c=rgb(hex) if isinstance(hex,str) else np.array(hex); 
  if colors is None:
   y=v[:,1];f=(y-y.min())/(np.ptp(y)+1e-9); w=.90+.16*f+vary*(np.sin(v[:,0]*88+v[:,2]*23)*.5+np.sin(v[:,2]*73+v[:,1]*35)*.5);colors=np.clip(c[None,:]*w[:,None],0,1)
  self.parts[n].append((m,mat,np.array(colors)))
 def box(self,n,c,d,h,mat='Wood',ang=0):
  m=tm.creation.box(d);m.apply_transform(tm.transformations.rotation_matrix(ang,[0,1,0]));m.apply_translation(c);self.add(n,m,h,mat)
 def ell(self,n,c,d,h,mat='Wood',sub=1):
  m=tm.creation.icosphere(subdivisions=sub);m.apply_scale(d);m.apply_translation(c);self.add(n,m,h,mat)
 def rod(self,n,a,b,r,h,mat='Wood',r2=None,k=8):
  a,b=np.array(a),np.array(b);axis=norm(b-a);u=norm(np.cross(axis,[1,0,0] if abs(axis[0])<.8 else [0,1,0]));w=np.cross(axis,u);t=np.arange(k)*2*np.pi/k;ring=np.cos(t)[:,None]*u+np.sin(t)[:,None]*w;vs=np.vstack([a+r*ring,b+(r if r2 is None else r2)*ring,a,b]);fs=[]
  for i in range(k):j=(i+1)%k;fs.extend([(i,j,k+j),(i,k+j,k+i),(2*k,j,i),(2*k+1,k+i,k+j)])
  self.add(n,tm.Trimesh(vs,fs,process=False),h,mat)
 def tube(self,n,pts,r,h,mat='Rope',k=6):
  pts=np.array(pts);vs=[];fs=[]
  for i,p in enumerate(pts):
   axis=norm(pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]);u=norm(np.cross(axis,[0,1,0] if abs(axis[1])<.9 else [1,0,0]));w=np.cross(axis,u);t=np.arange(k)*2*np.pi/k;vs.extend(p+r*(np.cos(t)[:,None]*u+np.sin(t)[:,None]*w))
  for i in range(len(pts)-1):
   for j in range(k):a=i*k+j;b=i*k+(j+1)%k;fs.extend([(a,b,b+k),(a,b+k,a+k)])
  vs.extend([pts[0],pts[-1]]);a=len(vs)-2;b=a+1
  for j in range(k):fs.extend([(a,(j+1)%k,j),(b,(len(pts)-1)*k+j,(len(pts)-1)*k+(j+1)%k)])
  self.add(n,tm.Trimesh(vs,fs,process=False),h,mat)
 def mesh(self,n,v,f,h,mat='Wood',colors=None):self.add(n,tm.Trimesh(v,f,process=False),h,mat,colors=colors)
 def crate(self,n,c,s=.12,col='B08A52'):
  x,y,z=c;self.box(n,c,[s,s*.85,s],col)
  for j in [-1,1]:
   self.box(n,[x+j*s*.39,y+s*.435,z],[s*.16,.014,s*1.03],'674327');self.box(n,[x,y+s*.435,z+j*s*.40],[s,.014,s*.12],'D0A36C')
   self.box(n,[x+j*s*.505,y,z],[.013,s*.85,s*.16],'704726')
  self.box(n,[x,y+s*.45,z],[s*.10,.014,s*.9],'D7AD73',ang=.75)
 def barrel(self,n,c,r=.08,length=.17,axis='y',col='8A5A30',k=12):
  c=np.array(c);rot=np.eye(3) if axis=='y' else np.array([[1,0,0],[0,0,-1],[0,1,0]])
  def point(v):return c+rot@np.array(v)
  # ring profile, faceted staves with variable wood color
  vs=[];fs=[];cs=[];rad=[.82,.97,1,.97,.82];ys=np.linspace(-length/2,length/2,5)
  for i,y in enumerate(ys):
   for j in range(k):
    t=j*2*np.pi/k;vs.append(point([r*rad[i]*np.cos(t),y,r*rad[i]*np.sin(t)]));cs.append(rgb(col)*(.78+.18*(j%3)/2+.12*max(0,np.sin(t))))
  for i in range(4):
   for j in range(k):a=i*k+j;b=i*k+(j+1)%k;fs.extend([(a,b,b+k),(a,b+k,a+k)])
  vs.extend([point([0,ys[0],0]),point([0,ys[-1],0])]);cs.extend([rgb('6B4A2C')]*2)
  for j in range(k):fs.extend([(5*k,(j+1)%k,j),(5*k+1,4*k+j,4*k+(j+1)%k)])
  self.mesh(n,vs,fs,col,colors=np.clip(cs,0,1))
  for q in [-.33,0,.33]:self.rod(n,point([0,q*length-.013,0]),point([0,q*length+.013,0]),r*(1.045 if q==0 else .985),'3B2A1C','Iron',k=k)
 def lantern(self,n,c,col='FFE27A'):
  x,y,z=c;self.box(n,c,[.053,.078,.053],col,'Lantern');
  for dy in [-.046,.046]:self.box(n,[x,y+dy,z],[.068,.017,.068],'443022','Iron')
  for dx in [-.03,.03]:
   for dz in [-.03,.03]:self.rod(n,[x+dx,y-.045,z+dz],[x+dx,y+.045,z+dz],.007,'513622','Iron',k=6)
 def export(self):
  # GLB generated explicitly, one named mesh and node per articulated part
  allv=np.vstack([m.vertices for items in self.parts.values() for m,_,_ in items]);lo=allv.min(0);hi=allv.max(0);off=np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2]);scale=1/max((hi-lo)[[0,2]])
  blob=bytearray();views=[];acc=[];nodes=[];meshes=[];materials=[];mid={};render=[]
  def accessor(a,typ,component,target):
   while len(blob)%4:blob.append(0)
   st=len(blob);raw=a.tobytes();blob.extend(raw);views.append(dict(buffer=0,byteOffset=st,byteLength=len(raw),target=target));d=dict(bufferView=len(views)-1,componentType=component,count=len(a),type=typ)
   if target==34962 and typ=='VEC3':d.update(min=a.min(0).tolist(),max=a.max(0).tolist())
   acc.append(d);return len(acc)-1
  def material(k):
   if k in mid:return mid[k]
   met,rough,em=M[k];d=dict(name=k,pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=met,roughnessFactor=rough),alphaMode='OPAQUE',emissiveFactor=linear(rgb(em)).tolist() if em else [0,0,0]);mid[k]=len(materials);materials.append(d);return mid[k]
  for n,items in self.parts.items():
   piv=self.piv.get(n,np.zeros(3));pr=[]
   for mat in dict.fromkeys(x[1] for x in items):
    vv=[];ff=[];nn=[];cc=[];idx=0
    for m,k,c in items:
     if k!=mat:continue
     v=(m.vertices-piv)*scale;vv.append(v);ff.append(m.faces+idx);idx+=len(v);nn.append(m.vertex_normals);cc.append(linear(np.clip(c,0,1)));render.append(((m.vertices-off)*scale,m.faces,c,mat))
    v=np.vstack(vv).astype('<f4');f=np.vstack(ff).astype('<u4').ravel();normal=np.vstack(nn).astype('<f4');color=np.vstack(cc).astype('<f4');pr.append(dict(attributes=dict(POSITION=accessor(v,'VEC3',5126,34962),NORMAL=accessor(normal,'VEC3',5126,34962),COLOR_0=accessor(color,'VEC3',5126,34962)),indices=accessor(f,'SCALAR',5125,34963),material=material(mat)))
   meshes.append(dict(name=n,primitives=pr));nodes.append(dict(name=n,mesh=len(meshes)-1,translation=((piv-off)*scale).tolist()))
  while len(blob)%4:blob.append(0)
  g=dict(asset=dict(version='2.0',generator='Faro procedural nautical assets'),scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=meshes,materials=materials,accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(blob))]);j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4);data=struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(blob))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(blob),b'BIN\0')+blob
  out=P/'modelos'/f'{self.name}.glb';out.write_bytes(data);s=tm.load(out,force='scene',process=False);count=sum(len(m.faces) for m in s.geometry.values());b=s.bounds
  report=dict(file=out.name,triangles=count,bounds=b.tolist(),nodes=[n['name'] for n in nodes],materials=materials,closed_components=all(m.is_watertight and m.is_winding_consistent and m.volume>0 for items in self.parts.values() for m,_,_ in items),normals=all('NORMAL' in p['attributes'] for m in meshes for p in m['primitives']),size_ok=abs(max(np.ptp(b,axis=0)[[0,2]])-1)<.02 and abs(b[0,1])<.01,triangle_ok=9000<=count<=14000)
  print(self.name,count,report['closed_components'],report['size_ok'],flush=True)
  for angle,label in [(55,'32'),(135,'trasera')]:render_png(render,P/'vistas'/f'{self.name}-{label}.png',angle)
  return report

from numba import njit
@njit(cache=True)
def raster(im,depth,pts,cols):
 H,W=depth.shape
 for i in range(len(pts)):
  p=pts[i];c=cols[i];x0,y0,z0=p[0];x1,y1,z1=p[1];x2,y2,z2=p[2];den=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2)
  if abs(den)<1e-8:continue
  for y in range(max(0,int(np.floor(min(y0,y1,y2)))),min(H,int(np.ceil(max(y0,y1,y2)))+1)):
   for x in range(max(0,int(np.floor(min(x0,x1,x2)))),min(W,int(np.ceil(max(x0,x1,x2)))+1)):
    a=((y1-y2)*(x+.5-x2)+(x2-x1)*(y+.5-y2))/den;b=((y2-y0)*(x+.5-x2)+(x0-x2)*(y+.5-y2))/den;d=1-a-b
    if a>=-1e-6 and b>=-1e-6 and d>=-1e-6:
     z=a*z0+b*z1+d*z2
     if z>depth[y,x]:
      depth[y,x]=z
      for k in range(3):im[y,x,k]=min(255,max(0,int(a*c[0,k]+b*c[1,k]+d*c[2,k])))
def render_png(items,path,az):
 a=np.deg2rad(az);e=np.deg2rad(32);cam=np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)]);right=norm(np.cross([0,1,0],cam));up=np.cross(cam,right);basis=np.stack([right,up,cam],axis=1)
 vv=np.vstack([v@basis for v,_,_,_ in items]);lo=vv.min(0);hi=vv.max(0);sc=1480/max((hi-lo)[:2]);center=(hi+lo)/2;faces=[];colors=[]
 for v,f,c,mat in items:
  p=v@basis;pts=p[f];n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);n/=np.maximum(np.linalg.norm(n,axis=1)[:,None],1e-10);visible=n@cam>0;light=np.clip(.65+.46*(n@norm(np.array([-0.6,1,.6])))+.18*(n@norm(np.array([.8,.1,-.6]))),.42,1.23);color=np.clip(c[f]*light[:,None,None],0,1)
  if M[mat][2]:color=np.clip(c[f]*1.13,0,1)
  pts[:,:,:2]=(pts[:,:,:2]-center[:2])*sc;pts[:,:,0]+=900;pts[:,:,1]=900-pts[:,:,1]
  faces.append(pts[visible]);colors.append(color[visible]*255)
 yy,xx=np.ogrid[:1800,:1800];r=np.sqrt(((xx-900)/1300)**2+((yy-800)/1300)**2);arr=np.clip(np.array([25,48,70])[None,None,:]*(1-.55*np.minimum(r,1))[...,None],0,255).astype(np.uint8);depth=np.full((1800,1800),-1e10,dtype=np.float64)
 raster(arr,depth,np.vstack(faces),np.vstack(colors));Image.fromarray(arr).resize((900,900),Image.Resampling.LANCZOS).save(path)

# Stylized fantasy ship: visual meshes only, not functional mechanisms.
A=Asset('barco-mega')
M['Ember']=(.0,.50,'FF7A2E'); M['Gold']=(.22,.62,None)
# broad, tapered continuous hull, sculpted sheer and flat waterline
zs=np.array([-.50,-.46,-.38,-.28,-.16,0,.15,.28,.39,.48,.54]); widths=np.array([.125,.20,.255,.282,.294,.29,.27,.232,.17,.095,.012]); tops=np.array([.34,.33,.30,.265,.245,.24,.245,.258,.28,.305,.32]);
def w(z):return float(np.interp(z,zs,widths))
def top(z):return float(np.interp(z,zs,tops))
xz=np.vstack([np.column_stack([widths,zs]),np.column_stack([-widths[::-1],zs[::-1]])]);N=len(xz);vs=[];fs=[];cs=[]
for i,(fac,t) in enumerate([(.65,0),(.84,.19),(.96,.40),(1.0,.63),(1.01,.83),(.99,1)]):
 for x,z in xz:
  vs.append([x*fac,top(z)*t,z]);cs.append(rgb(['31251D','4A3021','5B3D27','4D3525','67472D','9E7441'][i])*(.95+.08*np.cos(z*30)))
for i in range(5):
 for j in range(N):a=i*N+j;b=i*N+(j+1)%N;fs.extend([(a,b,b+N),(a,b+N,a+N)])
vs.extend([[0,0,0],[0,.24,0]]);cs.extend([rgb('30221A'),rgb('7A5A36')]);
for j in range(N):fs.extend([(6*N,(j+1)%N,j),(6*N+1,5*N+j,5*N+(j+1)%N)])
A.part('Hull');A.mesh('Hull',vs,fs,'5B4128',colors=np.clip(cs,0,1))
# continuous curved rubbing strakes and timber bulwarks
for side in [-1,1]:
 for frac,r,c in [(.42,.012,'6C472B'),(.75,.014,'B8863A'),(.95,.017,'B8863A')]:
  pts=[[side*ww*(1.01 if frac>.6 else .965),yy*frac,z] for z,ww,yy in zip(zs,widths,tops)];A.tube('Hull',pts,r,c,'Wood',k=6)
 # broad plank/rib highlights with discrete panels below gun deck
 for z in [-.42,-.30,-.18,-.06,.06,.18,.30,.40]:
  xx=side*w(z);yy=top(z);A.rod('Hull',[xx*.94,yy*.47,z],[xx*1.005,yy*.89,z],.009,'795131',k=5)
# transom trim and windows, integrated not floating
for y in [.13,.22,.30]:A.rod('Hull',[-.125,y,-.505],[.125,y,-.505],.012,'B8863A',k=6)
A.part('Deck')
# fitted deck planks, following width and sheer
for i,z in enumerate(np.linspace(-.45,.49,24)):
 ww=w(z)*1.91;A.box('Deck',[0,top(z)+.008,z],[ww,.023,.041],['8B6239','A27647','93683B','795331'][i%4])
# sterncastle and quarterdeck layered, integrated into hull
A.box('Deck',[0,.347,-.347],[.43,.13,.25],'4B3223')
A.box('Deck',[0,.421,-.345],[.46,.035,.27],'A17844')
for i,z in enumerate(np.linspace(-.455,-.23,6)):A.box('Deck',[0,.444,z],[.44,.018,.039],['987043','B08550'][i%2])
for x in [-.16,-.055,.055,.16]:
 A.box('Deck',[x,.355,-.478],[.073,.066,.014],'B8863A','Gold');A.box('Deck',[x,.355,-.487],[.050,.043,.009],'FFE27A','Lantern');A.box('Deck',[x,.355,-.493],[.010,.046,.009],'4A3224')
for side in [-1,1]:
 # stern rail continuous, balusters with low silhouettes
 for z in [-.46,-.37,-.28,-.23]:A.rod('Deck',[side*.225,.44,z],[side*.225,.49,z],.012,'81592F',k=6)
 A.rod('Deck',[side*.225,.485,-.47],[side*.225,.485,-.22],.015,'B8863A',k=6)
 # side rail segments leave the six gun positions visibly open
 for z in [-.23,-.09,.08,.25,.37]:
  xx=side*w(z)*.93;yy=top(z)+.024;A.box('Deck',[xx,yy+.018,z],[.027,.042,.055],'80542D');A.box('Deck',[xx,yy+.042,z],[.038,.014,.058],'C0904A')
for i in range(5):A.box('Deck',[0,.27+i*.034,-.18-i*.018],[.102,.034,.038],'A77C48')
# bow figurehead, sculpted curled sea dragon
A.part('Figurehead',[0,.22,.46]);A.tube('Figurehead',[[0,.19,.44],[0,.18,.50],[0,.22,.55],[0,.29,.59],[0,.33,.61]],.033,'6A442A','Wood',k=10)
A.ell('Figurehead',[0,.34,.615],[.053,.047,.058],'4F3828',sub=2);A.ell('Figurehead',[0,.32,.664],[.036,.024,.044],'765031',sub=1)
for side in [-1,1]:
 A.ell('Figurehead',[side*.044,.352,.642],[.012,.012,.012],'FF7A2E','Ember',0)
 A.tube('Figurehead',[[side*.035,.36,.60],[side*.065,.395,.59],[side*.068,.43,.56]],.012,'D0A25A','Gold',k=6)
A.rod('Figurehead',[0,.37,.604],[0,.412,.58],.014,'B8863A','Gold',r2=.005,k=6)
# airy sails above firing decks; three varied, curved cloth profiles
# uses custom closed curved grid with painted emblem directly on vertices

def canvas(n,z,y,width,height,mark=False):
 A.part(n,[0,y+height,z]);nx=16 if mark else 12;ny=12 if mark else 10;V=[];F=[];C=[]
 for side in [-1,1]:
  for j in range(ny+1):
   v=j/ny
   for i in range(nx+1):
    u=i/nx;xx=(u-.5)*width*(.88+.12*np.sin(np.pi*v)); yy=y+v*height+.023*np.cos((u-.5)*np.pi);zz=z+.075*np.sin(np.pi*u)*np.sin(np.pi*v)+side*.007;V.append([xx,yy,zz]);col=rgb('34343D')*(.88+.19*v+.12*np.sin(u*3*np.pi)**2)
    if .10<v<.23:col=rgb('C0392B')*(.82+.14*np.sin(u*np.pi))
    if False:
     U=u-.5;T=v-.59
     skull=((U/.155)**2+(T/.18)**2<1) or (abs(U)<.085 and -.20<T<-.04)
     eye=((abs(U)-.060)/.037)**2+((T-.025)/.043)**2<1
     nose=abs(U)<.021 and -.09<T<-.045
     swords=(abs(T+.28-.66*U)<.023 or abs(T+.28+.66*U)<.023) and abs(U)<.25
     if (skull and not eye and not nose) or swords:col=rgb('E9E4D6')
     if (eye or nose) and skull:col=rgb('22252D')
    C.append(np.clip(col,0,1))
 K=(nx+1)*(ny+1)
 for layer in [0,K]:
  for j in range(ny):
   for i in range(nx):a=layer+j*(nx+1)+i;b=a+1;d=a+nx+1;F.extend([(a,b,d+1),(a,d+1,d)])
 b=list(range(nx+1))+[j*(nx+1)+nx for j in range(1,ny+1)]+[ny*(nx+1)+i for i in range(nx-1,-1,-1)]+[j*(nx+1) for j in range(ny-1,0,-1)]
 for i,a in enumerate(b):c=b[(i+1)%len(b)];F.extend([(a,c,c+K),(a,c+K,a+K)])
 A.mesh(n,V,F,'34343D','Cloth',C)
 if mark:
  for side in [-1,1]:
   def point(u,v,extra=.012):return [(u-.5)*width*(.88+.12*np.sin(np.pi*v)),y+v*height+.023*np.cos((u-.5)*np.pi),z+.075*np.sin(np.pi*u)*np.sin(np.pi*v)+side*(.007+extra)]
   # stylized skull forehead and jaw, dark eye sockets, crossed sabres
   A.ell(n,point(.5,.65),[width*.145,height*.155,.012],'E9E4D6','Cloth',1)
   A.box(n,point(.5,.51,.020),[width*.17,height*.09,.017],'E9E4D6','Cloth')
   for u in [.444,.556]:A.ell(n,point(u,.647,.027),[width*.039,height*.039,.011],'23252C','Cloth',0)
   A.ell(n,point(.5,.575,.027),[width*.020,height*.024,.009],'23252C','Cloth',0)
   for ss in [-1,1]:
    A.tube(n,[point(.5+ss*.205,.31,.018),point(.5+ss*.10,.385,.022),point(.5-ss*.08,.465,.025),point(.5-ss*.20,.46,.020)],.007,'E9E4D6','Cloth',k=5)
    A.rod(n,point(.5+ss*.17,.34,.025),point(.5+ss*.23,.39,.02),.007,'E9E4D6','Cloth',k=5)
 for yy in [y+.012,y+height+.023]:A.rod(n,[-width*.52,yy,z],[width*.52,yy,z],.012,'89623B',k=8)
 # raised cloth edge ropes follow belly
 for s in [-1,1]:A.tube(n,[[s*width*.44,y,z],[s*width*.49,y+height*.5,z+.018],[s*width*.44,y+height,z]],.006,'746A60','Rope',k=5)

for name,z,y,ww,hh,mark in [('Fore',.27,.49,.28,.225,False),('Main',-.035,.54,.39,.325,True),('Mizzen',-.32,.68,.265,.19,False)]:
 n='Mast_'+name;A.part(n,[0,top(z),z]);A.rod(n,[0,top(z),z],[0,y+hh+.085,z],.020,'87603B',r2=.012,k=10)
 A.rod(n,[0,y+hh+.025,z],[0,y+hh+.07,z],.034,'76502F',r2=.040,k=10);A.rod(n,[0,y+hh+.07,z],[0,y+hh+.085,z],.041,'B8863A',k=10)
 for side in [-1,1]:A.rod(n,[side*w(z)*.73,top(z)+.035,z-.045],[0,y+hh+.036,z],.006,'D8C9A0','Rope',k=5)
 canvas('Sail_'+name,z,y,ww,hh,mark)
# flag, simple dark waving pennant, white original mark
A.part('Flag',[0,.96,-.035]);A.rod('Flag',[0,.95,-.035],[0,1.095,-.035],.008,'8B633D',k=8)
# create flag as closed volume with taper and wave
V=[];F=[];C=[]
for s in [-1,1]:
 for i in range(9):
  u=i/8;zz=-.035+.018*np.sin(u*6)+s*.004
  for j in range(5):
   v=j/4;V.append([u*.17,1.09-v*.085*(1-.45*u),zz]);col='24242A';C.append(rgb(col))
for k in [0,45]:
 for i in range(8):
  for j in range(4):a=k+i*5+j;F.extend([(a,a+5,a+6),(a,a+6,a+1)])
b=[i*5 for i in range(9)]+list(range(41,45))+[i*5+4 for i in range(7,-1,-1)]+[3,2,1]
for i,a in enumerate(b):c=b[(i+1)%len(b)];F.extend([(a,c,c+45),(a,c+45,a+45)])
A.mesh('Flag',V,F,'24242A','Cloth',C)
for side in [-1,1]:
 def fp(u,v,ex=.005):return [u*.17,1.09-v*.085*(1-.45*u),-.035+.018*np.sin(u*6)+side*(.004+ex)]
 A.ell('Flag',fp(.46,.43),[.018,.015,.004],'E9E4D6','Cloth',1)
 A.box('Flag',fp(.46,.62,.009),[.021,.012,.008],'E9E4D6','Cloth')
 for u in [.413,.507]:A.ell('Flag',fp(u,.43,.010),[.004,.005,.003],'24242A','Cloth',0)
 for ss in [-1,1]:A.rod('Flag',fp(.46+ss*.15,.78,.009),fp(.46-ss*.13,.96,.009),.0035,'E9E4D6','Cloth',k=5)

# stern lantern plus two secondary lanterns, all under Lantern
A.part('Lantern',[0,.52,-.44]);A.lantern('Lantern',[0,.55,-.44]);A.rod('Lantern',[0,.60,-.44],[0,.635,-.44],.039,'B8863A','Gold',r2=.009,k=10)
for x in [-.125,.125]:A.lantern('Lantern',[x,.35,.39],col='FFE27A')
# cargo and wheel (decorative, no obstruction of target platforms)
A.part('Cargo',[0,.25,0]);A.crate('Cargo',[-.08,.295,.13],.065);A.crate('Cargo',[.075,.295,-.10],.067)
A.barrel('Cargo',[-.095,.30,-.13],.023,.069,k=8)
for x,z in [(.105,.16),(-.10,.04)]:
 pts=[[x+(.024-.012*t/(2*np.pi))*np.cos(t),top(z)+.025,z+(.024-.012*t/(2*np.pi))*np.sin(t)] for t in np.linspace(0,2*np.pi,12)];A.tube('Cargo',pts,.007,'D8C9A0','Rope',k=5)
# wheel on rear deck
A.rod('Cargo',[0,.45,-.265],[0,.50,-.265],.013,'8C6236',k=8)
pts=[[.043*np.cos(t),.522+.043*np.sin(t),-.265] for t in np.linspace(0,2*np.pi,13)];A.tube('Cargo',pts,.008,'C19150','Wood',k=5)
for t in np.arange(6)*np.pi/3:A.rod('Cargo',[0,.522,-.265],[.052*np.cos(t),.522+.052*np.sin(t),-.265],.006,'A77944',k=5)
# 10 visually distinct, individually named fictional game props
# each local pivot is the rear point or base; orange inset glow disk

def turret(n,x,y,z,dx,dz,big=False):
 A.part(n,[x,y+.038,z]);p=np.array([x,y+.038,z]);d=np.array([dx,0,dz]);q=np.array([-dz,0,dx]);L=.15 if big else .10;r=.035 if big else .025
 A.box(n,[x,y+.012,z],[.082 if big else .061,.028,.080 if big else .060],'A47543',ang=np.arctan2(dx,dz))
 for a in [-1,1]:
  c=p+q*a*.029+np.array([0,-.025,0]);A.rod(n,c-q*.009,c+q*.009,.018,'C08A46',k=8)
 A.rod(n,p,p+d*L,r,'68788D','Iron',r2=r*.78,k=12)
 A.rod(n,p+d*(L-.025),p+d*(L-.006),r*1.04,'B8863A','Gold',k=12)
 A.rod(n,p+d*(L-.005),p+d*(L+.002),r*.69,'22252A','Iron',k=12)
 A.rod(n,p+d*(L+.002),p+d*(L+.005),r*.47,'FF7A2E','Ember',k=10)
for i,z in enumerate([.22,.025,-.16],1):
 for side,label in [(-1,'L'),(1,'R')]:turret(f'Cannon_{label}{i}',side*w(z)*.67,top(z)+.021,z,side,0)
turret('Bow_Cannon',0,.314,.37,0,1,True)
# two oversized stern crossbow-shaped target props
for side,label in [(-1,'L'),(1,'R')]:
 n='Ballista_'+label;x=side*.13;y=.455;z=-.35;A.part(n,[x,y,z]);A.box(n,[x,y+.019,z],[.10,.035,.11],'9E6F40');A.rod(n,[x,y+.03,z],[x,y+.086,z],.023,'59687B','Iron',k=8)
 A.box(n,[x,y+.078,z+.018],[.035,.032,.14],'A97842');A.tube(n,[[x-.061,y+.074,z+.006],[x-.035,y+.082,z+.058],[x,y+.082,z+.075],[x+.035,y+.082,z+.058],[x+.061,y+.074,z+.006]],.012,'8D9CAF','Iron',k=7)
 for dx in [-.061,.061]:A.rod(n,[x+dx,y+.074,z+.006],[x,y+.078,z-.035],.006,'D8C9A0','Rope',k=5)
 A.rod(n,[x,y+.098,z-.035],[x,y+.098,z+.075],.009,'BAC5D0','Iron',k=7);A.rod(n,[x,y+.098,z+.075],[x,y+.098,z+.105],.017,'FF7A2E','Ember',r2=.004,k=7)
# mortar-like decorative turret, deliberately in open central lane before main sail
n='Mortar_Center';x=0;y=.30;z=.155;A.part(n,[x,y,z]);A.box(n,[x,y+.012,z],[.10,.027,.095],'B8863A');p=np.array([x,y+.032,z]);d=np.array([0,.87,.50]);A.rod(n,p,p+d*.085,.042,'68788D','Iron',r2=.044,k=14);A.rod(n,p+d*.067,p+d*.091,.050,'B8863A','Gold',k=14);A.rod(n,p+d*.092,p+d*.096,.036,'24272C','Iron',k=12);A.rod(n,p+d*.096,p+d*.099,.028,'FF7A2E','Ember',k=12)
A.box('Deck',[0,.277,.155],[.12,.038,.12],'96683B')
# stern cabin details on side
for side in [-1,1]:
 for z in [-.405,-.29]:
  x=side*.219;A.box('Deck',[x,.356,z],[.013,.064,.073],'B8863A','Gold');A.box('Deck',[x+side*.008,.356,z],[.012,.043,.050],'FFE27A','Lantern')
  A.box('Deck',[x+side*.016,.356,z],[.009,.048,.009],'4C3425')
# Output and detailed QA
r=A.export(); print(json.dumps(r,indent=2,default=lambda x:x.item()))
(P/'verificacion.json').write_text(json.dumps(r,indent=2,default=lambda x:x.item()),encoding='utf-8')
