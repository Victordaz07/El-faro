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
 if n=='sardina':
  move(.022*beat(2),.013*wave()+.026*j-.09*q+.024*h,-.08*a+.135*l-.075*h)
  rot(2,-9*a+4*l-18*h+11*f,12*beat(2)+14*a-8*l,9*wave()+16*h+107*f)
  for k,i in enumerate([3,4,7]):
   rot(i,7*h+5*j,(14+6*k)*beat(2,1.45*(k+1))+(16-k*7)*a-17*l+20*j*sin(5*p-k)+7*f)
  for i,r in [(5,-1),(6,1)]:rot(i,0,r*(21*a-17*l),r*(13*beat(3)+28*h-24*f))
 elif n=='anguila':
  move(.037*wave(),.014*wave(1)+.026*h+.05*a-.077*q,-.065*a+.09*l-.072*h)
  rot(2,-19*a+7*l-20*h+8*f,12*wave()-12*a,9*wave(1)+15*h+84*f)
  last=0
  for k in range(7):
   i=k+3
   z=g['nodes'][min(9,i+1)]['translation']
   rest=np.degrees(np.arctan2(-z[0],-z[2]))
   yaw=(29+2*k)*wave(.86*k+.55)-rest*W+(12*k-25)*a+(-9*k+16)*l+8*h*k+f*(15*k-34)+j*12*sin(p*2-k)
   rot(i,4*wave(k)+6*a-5*l+5*j,yaw-last,6*l*sin(8*p-k))
   last=yaw
 elif n=='pez-globo':
  swell=A*(ramp(.12,.52)-ramp(.62,.80))
  size=1+.035*wave()+.52*swell+.14*h-.61*f+.055*j*sin(6*p)
  scale(2,size,size,size)
  move(0,.024*wave(1)+.026*h-.11*q,-.055*a+.065*l-.06*h)
  rot(2,5*wave()-12*a+8*l-17*h+23*f,6*wave(1),6*wave()+14*h+18*j*sin(5*p)+99*f)
  for i,r in [(5,-1),(6,1)]:rot(i,0,r*(23*beat(4)+24*swell),r*(26*beat(4,.7)+14*h-20*f))
  for k,i in enumerate([3,4,7]):rot(i,8*h, (7+6*k)*beat(2,k)+12*a-12*l+19*j*sin(5*p-k))
 elif n=='tortuga':
  move(0,.021*wave(.6)+.032*h+.035*l-.13*q,-.049*a+.069*l-.055*h)
  rot(2,6*wave()-16*a+9*l-13*h+54*f,4*wave(.8),6*wave(1)+11*h+20*q)
  offset(3,0,-.014*a+.019*l,-.089*a+.066*l-.087*h-.126*f)
  rot(3,-10*wave(.45)-16*a+12*l+11*h+18*f,6*wave(1))
  for side,r in enumerate([-1,1]):
   for leg in range(2):
    k=4+side*4+2*leg;u=leg*2.6
    rot(k,0,r*((32-leg*13)*wave(u)+29*a-22*l+20*h+39*f),r*((24-leg*9)*wave(u+1.4)+15*a-18*l+9*h-28*f))
    rot(k+1,0,r*(15*wave(u+.9)+12*h),r*(19*wave(u+1.8)+23*f))
 elif n=='ermitano':
  move(.027*wave(),.011*beat(2)-.025*a+.026*l+.03*h+.044*j-.024*q,-.034*a+.063*l-.041*h)
  rot(2,6*wave(1)+11*a-7*l-12*h,5*wave(),7*wave(.5)+14*h+105*q)
  tuck=a+.73*h+f
  for side,r in enumerate([-1,1]):
   for k in range(3):
    i=3+12*side+3*k;u=2*k+side*pi
    lift=max(0,beat(2,u))
    offset(i,-r*.045*tuck,0,-.014*tuck)
    rot(i,0,r*(17*beat(2,u+1.57)+14*tuck),r*(18*lift-38*tuck))
    rot(i+1,0,0,r*(-15*lift+58*tuck))
    rot(i+2,0,0,r*(16*lift+22*tuck))
   i=12+12*side
   offset(i,-r*.055*tuck,0,-.094*tuck+.034*l)
   rot(i,-9*r*wave()-23*tuck+7*l,r*(8*tuck-18*l),r*(14*tuck-12*l))
   rot(i+1,8*tuck-11*l,r*(-31*tuck+10*l))
   rot(i+2,0,-r*(11*W+10*r*wave()+22*a-5*l+8*h))
 else:
  pulse=A*(ramp(.2,.53)-ramp(.56,.8))
  scale(2,1+.19*pulse,1+.09*pulse,1+.14*pulse)
  move(.012*wave(),.044*wave()-.023*a+.06*l+.018*h-.115*q,-.026*a+.04*l-.045*h)
  rot(2,11*wave(.8)-17*a+6*l-24*h+39*f,9*wave(1)+91*f,5*wave()+12*h+60*q)
  rot(3,-9*wave(1.1)-19*a+4*l-10*h+30*f,8*wave(2))
  for k in range(4):
   rot(4+k,(13+k*3)*wave(k*.75)+13*a-9*l+10*h+[8,46,66,49][k]*f,9*wave(k)+9*j,6*wave(.7*k))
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
