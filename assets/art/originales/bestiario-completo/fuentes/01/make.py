from base import *
from math import sin,cos,pi
def smooth(t,a,c):
 x=max(0,min(1,(t-a)/(c-a)));return x*x*(3-2*x)
def pose(n,clip,t):
 m={}
 W=float(clip=='Swim');p=t*2*pi
 def wave(x=0):return W*sin(p-x)
 def ramp(a,c):return smooth(t,a,c)
 A=float(clip=='Attack');D=float(clip=='Death')
 a=A*(ramp(0,.44)-ramp(.45,.58));l=A*(ramp(.44,.58)-ramp(.61,.8))
 h=float(clip=='Hit')*(ramp(0,.075)-1.16*ramp(.075,.22)+.16*ramp(.22,.30))
 f=D*ramp(.06,.84);j=D*(ramp(0,.25)-ramp(.28,.76));q=D*ramp(.36,.96)
 def rot(i,x=0,y=0,z=0):m[i,'rotation']=R.from_euler('xyz',[x,y,z],degrees=True).as_quat()
 def move(x,y,z):m[2,'translation']=np.array(g['nodes'][2]['translation'])+[x,y,z]
 if n=='tiburon':
  move(.017*wave(),.012*wave(1)+.034*h+.038*l+.055*j-.096*q,-.065*a+.13*l-.075*h)
  rot(2,3*wave(1)-11*a+6*l-15*h-9*j,11*wave()+12*a-6*l,6*wave(1)+12*h+177*f)
  for k in range(3):rot(3+k,5*j,(17+5*k)*wave(1.2+k*1.25)+(14-k*9)*a-17*l+13*h+18*j*sin(p*2-k)+6*f)
  for r in [-1,1]:rot(6+(r==1),0,0,r*(10*wave(1)+24*a-18*l-22*h-31*f))
  rot(8,4*W+3*wave()+40*a+7*l+17*h+24*j+13*f)
 elif n=='cangrejo':
  move(.032*wave(),.009*W*sin(2*p)-.024*a+.024*l+.03*h+.165*j-.022*q,-.042*a+.084*l-.061*h)
  rot(2,6*a-6*l-15*h+9*j,5*wave(),5*wave(1)-12*h+179*D*ramp(.13,.66))
  for side,r in enumerate([-1,1]):
   for k in range(4):
    i=3+15*side+3*k;u=p-k*1.6+side*pi;s=W*sin(u);lift=W*max(0,cos(u));kick=j*sin(4*p-k*2+side*pi)
    rot(i,0,r*(19*s+12*kick+11*h),r*(19*lift+12*a-11*l+28*kick-32*f))
    rot(i+1,0,r*9*s,r*(-15*lift+10*a-22*kick+31*f))
    rot(i+2,0,0,r*(14*lift-16*f+12*kick))
   i=15+side*15
   rot(i,-10*r*wave()-39*a+11*l-19*h+31*f,r*(14*a-22*l+8*h),r*(14*a-21*f))
   rot(i+1,-11*a+7*l+16*f,r*(-9*a+12*l+18*f),r*12*h)
   rot(i+2,0,-r*(12*W+11*r*wave(1)+31*a-4*l+18*h+16*j),0)
 elif n=='medusa':
  pulse=W*(.5-.5*cos(p+.55*sin(p)))
  move(0,.04*wave(.9)+.045*a+.024*l+.045*h-.128*q,-.045*a+.088*l-.057*h)
  rot(2,5*wave()+10*a-14*l-12*h+19*f,7*wave(1),5*wave(2)+13*h+14*f)
  x=1-.21*pulse-.24*a+.085*l+.1*h-.42*q
  m[2,'scale']=[x,1+.2*pulse+.21*a-.12*l-.18*h-.65*f,x]
  for k in range(8):
   u=k*pi/4
   for z in range(3):
    bend=(12+z*4)*wave(z*.98+.22*k)-13*a+6*l+10*h-15*f
    lash=A*(ramp(.42+z*.035,.57+z*.033)-ramp(.65+z*.02,.8))
    rot(3+k*3+z,-cos(u)*bend-[47,24,10][z]*lash+8*a+6*f,4*wave(u),sin(u)*bend+7*wave(z+u)+13*h)
 else:
  move(.013*wave(),.018*wave(1)+.02*l+.028*h-.116*q,-.056*a+.094*l-.044*h)
  rot(2,5*wave(1)-23*a+25*l-19*h+23*f,12*wave()+18*a-9*l,8*wave(1)+16*h+59*f)
  for k in range(3):rot(3+k,11*wave(k)-14*a+12*l+18*f,22*wave(1+k)+23*a-17*l+26*f,10*h+13*j)
  rot(6,-6*wave()+4*a+17*l-16*h+31*f,-13*wave(1)-19*a,9*h)
  rot(7,6*wave(1)+30*a-36*l+8*h+24*f,9*wave()-8*a,8*j)
  for side,r in enumerate([-1,1]):
   rot(8+8*side,0,0,r*(29*W*sin(2*p)+32*a-26*l-17*f))
   for k in range(7):rot(9+8*side+k,16*wave(.55*k)+11*a-16*l+14*f,r*(14*wave(k*.55+1)+23*a+19*h-18*f),r*(10*j+7*wave(k)))
 return m
def put(x):
 x=np.array(x,dtype='<f4');idx=len(g['accessors']);v=len(g['bufferViews'])
 g['bufferViews'].append(dict(buffer=0,byteOffset=len(b),byteLength=x.nbytes));b.extend(x.tobytes())
 g['accessors'].append(dict(bufferView=v,componentType=5126,count=len(x),type={1:'SCALAR',3:'VEC3',4:'VEC4'}[x.shape[1]],min=x.min(0).tolist(),max=x.max(0).tolist()))
 return idx
def chunk(s,t):return struct.pack('<I4s',len(s),t)+s
for n in names:
 g,b=read(n)
 for a in g['animations']:
  if a['name']=='Attack':a['name']='Attack_Original'
 for clip,d in [('Swim',1),('Attack',.8),('Hit',.3),('Death',1)]:
  times=np.linspace(0,d,int(d*60)+1);frames=[pose(n,clip,t) for t in times]
  if clip=='Swim':frames[-1]=frames[0]
  ch=[];sam=[];ti=put(times[:,None])
  for i,path in frames[0]:
   x=np.array([f[i,path] for f in frames])
   if np.ptp(x,axis=0).max()<1e-6 and np.allclose(x[0],g['nodes'][i].get(path,[0,0,0,1] if path=='rotation' else [1]*3)):continue
   if path=='rotation':
    for k in range(1,len(x)):
     if x[k]@x[k-1]<0:x[k]*=-1
   ch.append(dict(sampler=len(sam),target=dict(node=i,path=path)));sam.append(dict(input=ti,output=put(x),interpolation='LINEAR'))
  g['animations'].append(dict(name=clip,channels=ch,samplers=sam))
 g['buffers'][0]['byteLength']=len(b)
 s=json.dumps(g,separators=(',',':')).encode();s+=b' '*(-len(s)%4)
 data=chunk(s,b'JSON')+chunk(b,b'BIN\0')
 open('pilot/enemigo-'+n+'.glb','wb').write(struct.pack('<4sII',b'glTF',2,len(data)+12)+data)
 print(n,len(data))
