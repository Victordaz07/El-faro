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
 def offset(i,x=0,y=0,z=0):m[i,'translation']=np.array(g['nodes'][i]['translation'])+[x,y,z]
 def scale(i,x,y,z):m[i,'scale']=[x,y,z]
 def beat(k=1,lag=0):return W*sin(k*p-lag)
 if n=='estrella':
  move(.013*wave(),.012*wave(2)+.054*a+.034*h+.051*j-.057*q,-.022*a+.052*l-.035*h)
  rot(2,5*wave()+11*l-19*h+44*f,8*wave(1)+19*a-9*l+222*f,5*wave(2)+13*h+47*q)
  for k in range(5):
   u=k*2*pi/5
   for tip in [0,1]:
    c=(17+tip*9)*wave(u+tip*.8)+(20+tip*13)*a-(51+19*tip)*l+17*h+(46+18*tip)*f
    rot(3+2*k+tip,-cos(u)*c,7*wave(u+.45),sin(u)*c)
 elif n=='langosta':
  move(.032*wave(),.009*W*sin(2*p)-.024*a+.024*l+.03*h+.082*j-.022*q,-.042*a+.084*l-.061*h)
  rot(2,6*a-6*l-15*h+9*j,5*wave(),5*wave(1)-12*h+179*D*ramp(.13,.66))
  for side,r in enumerate([-1,1]):
   for k in range(4):
    i=3+15*side+3*k;u=p-k*1.6+side*pi;s=W*sin(u);lift=W*max(0,cos(u));kick=j*sin(4*p-k*2+side*pi)
    rot(i,0,r*(16*s+12*kick+11*h),r*(19*lift+12*a-11*l+28*kick-32*f))
    rot(i+1,0,r*9*s,r*(-15*lift+10*a-22*kick+31*f))
    rot(i+2,0,0,r*(14*lift-16*f+12*kick))
   i=15+side*15
   rot(i,-10*r*wave()-27*a+11*l-19*h+31*f,r*(17*a-25*l+8*h),r*(14*a-21*f))
   rot(i+1,-11*a+7*l+16*f,r*(-9*a+12*l+18*f),r*12*h)
   rot(i+2,0,-r*(12*W+11*r*wave(1)+31*a-4*l+18*h+16*j),0)
  for k in range(5):
   rot(33+k,6*wave(.71*k)-13*a+17*l-8*h-25*f+5*j*sin(3*p-k),4*wave(.8*k),0)
 elif n=='pez-leon':
  move(.014*wave(),.025*wave(.9)+.02*a+.022*h-.13*q,-.064*a+.106*l-.074*h)
  rot(2,4*wave()-10*a+5*l-17*h+14*f,9*wave()+10*a-6*l,7*wave(1)+16*h+104*f)
  for k,i in enumerate([3,4,7]):rot(i,4*wave(k)+9*h,(12+6*k)*wave(1.3*k+1)+11*a-18*l+12*j*sin(3*p-k))
  for r,i in [(-1,5),(1,6)]:
   rot(i,0,r*(24*wave(1)+38*a+17*l-20*h-34*f),r*(17*wave()+26*a+9*l-25*f))
   scale(i,1+.14*a,1+.12*a,1+.1*a)
 elif n in ('narval','foca'):
  seal=n=='foca'
  move(.018*wave(),(.046 if seal else .026)*wave(.6)+.04*a-.014*l+.022*h+.044*j-(.16 if seal else .098)*q,-.081*a+(.103 if seal else .135)*l-.067*h)
  rot(2,(12 if seal else 6)*wave()+(-23 if seal else 14)*a+(10 if seal else -2)*l-17*h+12*f,5*wave(.7)+8*a-4*l,(14 if seal else 6)*wave(1)+17*h+(114 if seal else 95)*f)
  for k,i in enumerate([3,4,7]):
   rot(i,(13+5*k)*wave(1.3+k*1.38)+(12 if seal else -10)*a-8*l+10*h+8*j*sin(3*p-k),6*wave(1+k)+6*f)
  for r,i in [(-1,5),(1,6)]:
   rot(i,5*wave(1),r*((25 if seal else 12)*wave(1)+24*a-13*l+17*h),r*((27 if seal else 12)*wave(.2)+15*a-25*l-31*f))
 elif n in ('pez-igneo','rape'):
  deep=n=='rape';u=1.1 if deep else 2.1
  move(.016*wave(),.024*wave(1)+.026*a+.04*h+.032*j-.132*q,-.055*a+(.11 if deep else .06)*l-.057*h)
  rot(2,6*wave()-13*a+6*l-18*h+19*f,7*wave(.8)+9*a,6*wave(1)+13*h+(113 if deep else 164)*f)
  for k,i in enumerate([3,4,7]):
   rot(i,8*h,((8 if deep else 13)+6*k)*beat(1 if deep else 2,1+k*1.15)+11*a-17*l+15*j*sin(3*p-k)+5*f)
  for r,i in [(-1,5),(1,6)]:rot(i,0,r*(14*wave(1)+25*a-11*l),r*(u*12*wave()+16*h-23*f))
  if deep:
   rot(8,6*W+5*wave()+48*a+15*l+19*h+21*f)
   rot(9,17*wave(1)+33*a-13*l-24*h+59*f,13*wave(),13*j)
  else:
   scale(2,1+.16*a+.029*wave(),1+.085*a,1-.045*a)
   rot(8,7*W+6*wave(1)+14*a+38*l+12*h+16*j)
 elif n=='tortuga-volcanica':
  move(0,.014*wave(.6)+.032*h+.035*l-.13*q,-.049*a+.069*l-.055*h)
  rot(2,6*wave()-16*a+9*l-13*h+46*f,4*wave(.8),6*wave(1)+11*h+20*q)
  offset(3,0,-.014*a+.019*l,-.089*a+.066*l-.087*h-.126*f)
  rot(3,-10*wave(.45)-16*a+12*l+11*h+18*f,6*wave(1))
  for side,r in enumerate([-1,1]):
   for leg in range(2):
    k=4+side*4+2*leg;u=leg*2.6
    rot(k,0,r*((27-leg*12)*wave(u)+29*a-22*l+20*h+39*f),r*((20-leg*8)*wave(u+1.4)+15*a-18*l+9*h-28*f))
    rot(k+1,0,r*(15*wave(u+.9)+12*h),r*(19*wave(u+1.8)+23*f))
 elif n=='medusa-fantasma':
  pulse=W*(.5-.5*cos(p+.22*sin(p)))
  move(0,.03*wave(.9)+.045*a+.024*l+.045*h+.098*q,-.045*a+.088*l-.057*h)
  rot(2,5*wave()+10*a-14*l-12*h+19*f,7*wave(1),5*wave(2)+13*h+14*f)
  x=1-.21*pulse-.24*a+.085*l+.1*h-.73*q
  m[2,'scale']=[x,1+.2*pulse+.21*a-.12*l-.18*h+.29*f-.78*q,x]
  for k in range(10):
   u=k*pi/5
   for z in range(3):
    bend=(12+z*4)*wave(z*.98+.22*k)-13*a+6*l+10*h-15*f
    lash=A*(ramp(.42+z*.035,.57+z*.033)-ramp(.65+z*.02,.8))
    rot(3+k*3+z,-cos(u)*bend-[45,22,10][z]*lash+8*a+6*f,4*wave(u),sin(u)*bend+7*wave(z+u)+13*h)
 elif n=='marinero':
  crouch=D*ramp(.04,.51)
  move(.021*wave(),.019*beat(2)+.022*a-.016*l+.02*h-.112*crouch+.23*q,-.027*a+.041*l-.044*h)
  rot(2,5*beat(2)-13*a+19*l-18*h+33*crouch-24*q,12*wave()+25*a-19*l+14*f,6*wave(1)+15*h-10*f)
  rot(3,13*wave(1)-19*crouch,19*wave(2),16*wave()+11*h)
  rot(4,-4*beat(2)-9*a-11*l-19*h+26*crouch-34*q,-8*wave()-17*a+12*l,4*wave())
  arm=-22*wave()-64*a-23*l-26*h+15*f
  fore=-12*wave(1)-14*a+32*l+12*h+24*f
  rot(5,arm,-12*a+17*l,-13*a)
  rot(6,fore,-11*a)
  rot(7,4*wave(2)+13*l)
  rot(8,-arm-fore+17*wave(1.25)+17*a-39*l-14*f,0,14*wave()+13*h)
  rot(9,25*wave()+23*a-28*l+17*h+16*f,12*l,19*a-18*l)
  rot(10,-19*wave(1)-27*a+18*l-22*f)
  rot(11,11*wave(1)+22*h)
  scale(2,1-.57*q,1-.21*crouch+.52*q,1-.55*q)
 elif n=='raya':
  move(.017*wave(),.046*wave(1.2)+.093*a-.063*l+.032*h+.047*j-.128*q,-.042*a+.084*l-.068*h)
  rot(2,-8*wave()-26*a+25*l-17*h+7*f,6*wave(1)+9*a,8*wave(2)+14*h+177*f)
  for r,i in [(-1,3),(1,6)]:
   rot(i,6*wave(1),r*7*wave(),r*(30*wave()+37*a-36*l+26*h-14*f))
   rot(i+1,4*wave(2),0,r*(26*wave(1.45)+26*a-21*l+23*h-25*f))
   rot(i+2,16*wave(.7)-21*a+18*l,r*(16*a-11*l))
  for k in range(3):rot(9+k,14*wave(1+k)+21*a-27*l+14*h-9*f,17*wave(k)+9*j)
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
