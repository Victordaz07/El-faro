import os, math, json, struct, zipfile
import numpy as np, trimesh as tm
from PIL import Image,ImageDraw,ImageFont
from collections import OrderedDict
from helpers import rgb,paint,ell,tube,ring,combine,spike,raster
from trimesh.transformations import rotation_matrix
D=os.path.dirname(__file__); M=os.path.join(D,'assets/models'); V=os.path.join(D,'vistas')
# Vertex-painted palette, smooth surfaces and deliberately faceted armor.
ICE='#1E4E6E'; ICER='#2E6F8F'; BEL='#5FA8C8'; FROST='#DDF3FF'; CRYST='#A8E6FF'; FOAM='#E8F6FF'; DARK='#111827'
RED='#8E1F22'; OR='#D2482E'; CRE='#3E0E12'; BONE='#E6D7B8'; IRON='#2B2F36'; PEARL='#F4EFE6'; EYE='#FFC23D'
ROCK='#2A1E1A'; BAS='#4A3A32'; LAVA='#FF6A1E'; HOT='#FFD44A'; AB='#14122A'; PL='#39335B'; CY='#5FF2FF'; VIO='#B57BFF'
SPECS={'Skin':(0,.48,None),'Bone':(0,.72,None),'Iron':(.22,.65,None),'Foam':(0,.72,None),'Amber':(0,.48,[1,.55,.08]),'Ice':(0,.35,[.18,.37,.48]),'Cyan':(0,.43,[.35,.9,1]),'Rock':(0,.76,[1,.24,.045]),'Lava':(0,.58,[1,.20,.025]),'Hot':(0,.50,[1,.72,.13]),'Violet':(0,.46,[.55,.22,1]),'Acid':(0,.45,[.67,1,.14]),'Cloth':(0,.68,None)}
def add(p,name,ms,pivot=(0,0,0),parent=None,mat='Skin'):
    g=combine(ms) if isinstance(ms,list) else ms;g.fix_normals();p[name]=(g,np.array(pivot,float),parent,mat)
def append(p,name,ms):
    g,pi,pa,ma=p[name];add(p,name,[g]+ms,pi,pa,ma)
def box(p,s,c):
    g=tm.creation.box(extents=s);g.apply_translation(p);return paint(g,c)
def mix(a,b,t):return rgb(a)*(1-t)+rgb(b)*t
def colored_ell(p,s,c,edge,sub=2):
    m=ell(p,s,c,sub); v=m.vertices; t=np.clip(.25+.6*(v[:,1]-p[1])/s[1],0,1);return paint(m,rgb(c)*(1-t[:,None])+rgb(edge)*t[:,None],.055)
def flat(m):
    m.vertices[:,1]=np.maximum(m.vertices[:,1],0);m.update_faces(m.nondegenerate_faces());m.remove_unreferenced_vertices();m.merge_vertices();m.update_faces(m.unique_faces());m.fix_normals();return m
# closed tapered dome, with a level bottom, top ridges and colored plates
def dome(cx,cz,rx,rz,h,c,edge,n=44,rows=14,lobes=7):
    vs=[];fs=[]
    for i in range(rows):
        t=i/(rows-1)*np.pi/2; r=max(.035,np.cos(t))**.78
        for j in range(n):
            a=j*2*np.pi/n; k=1+.035*np.cos(lobes*a);vs.append([cx+rx*r*k*np.cos(a),h*np.sin(t),cz+rz*r*k*np.sin(a)])
    for i in range(rows-1):
        for j in range(n):
            a=i*n+j;b=i*n+(j+1)%n;fs.extend([[a,b,b+n],[a,b+n,a+n]])
    vs.extend([[cx,0,cz],[cx,h+.001,cz]]); k=len(vs)-2
    for j in range(n):fs.extend([[k,(j+1)%n,j],[k+1,(rows-1)*n+j,(rows-1)*n+(j+1)%n]])
    m=tm.Trimesh(vs,fs,process=False);m.fix_normals();v=m.vertices;a=np.arctan2((v[:,2]-cz)/rz,(v[:,0]-cx)/rx);t=np.clip(.20+.4*v[:,1]/h+.23*np.cos(lobes*a),0,1);return paint(m,rgb(c)*(1-t[:,None])+rgb(edge)*t[:,None],.045)
def foam(cx,cz,rx,rz,c=FOAM,count=15):
    ms=[]
    for i,a in enumerate(np.linspace(0,2*np.pi,count,endpoint=False)):
        aa=np.linspace(a-.15,a+.15,5); pp=np.column_stack([cx+rx*np.cos(aa),np.full(5,.013),cz+rz*np.sin(aa)]);ms.append(tube(pp,[.005,.009,.012,.009,.005],c if i%3 else '#A4C6E1',8))
    return ms
def bone(p,d,l,r,c=BONE,n=10):return spike(p,d,l,r,c,n)
def eye(p,s,c,slit=True):
    g=ell(p,s,c,2); v=g.vertices;co=g.visual.vertex_colors.copy();xx=(v[:,0]-p[0])/s[0];yy=(v[:,1]-p[1])/s[1];zz=(v[:,2]-p[2])/s[2];mask=(zz>.48)&(abs(xx)<(.24 if slit else .38));co[mask,:3]=rgb('#090B19');co[(zz>.55)&(yy>.35)&(xx<-.18)&~mask,:3]=rgb('#FFF7DF');g.visual.vertex_colors=co;return g
def barnacles(pos):
    out=[]
    for x,y,z,r in pos:out += [ell((x,y,z),(r,r*.65,r),'#B8B2A4',1),ring((x,y+r*.5,z),r*.63,r*.23,'#E1D8C5',(0,1,0),10,5)]
    return out
def ironjunk(pos):
    out=[]
    for q,d in pos:
        q=np.array(q,float);d=np.array(d,float);d/=np.linalg.norm(d);e=q+d*.12;out += [tube([q,e],[.009,.009],'#82766C',8),bone(e,d,.034,.019,'#A3ADBA',8),ring(q+d*.035,.023,.007,IRON,d,12,5)]
    return out
def crab():
    p=OrderedDict();shell=[dome(0,-.045,.252,.203,.285,RED,OR,lobes=9)]
    # ridged crown-like carapace: three nested overlapping chitin ridges
    for z,w,y in [(-.15,.16,.215),(-.065,.215,.248),(.04,.223,.198)]:
        xs=np.linspace(-w,w,11); pts=[[x,y-.11*(abs(x)/w)**1.7,z+.024*np.cos(x/w*np.pi)] for x in xs]; shell.append(tube(pts,[.009]+[.014]*9+[.009],OR,10))
    for x in np.linspace(-.21,.21,9):shell.append(bone((x,.133,.126+.035*(1-abs(x)/.23)),[x*.6,.30,1],.060,.022,OR))
    add(p,'Shell',shell)
    ms=[]
    for i,x in enumerate(np.linspace(-.105,.105,7)):
        y=.265+.032*(1-abs(x)/.11);z=.025;h=.065+.028*(1-abs(x)/.11);ms.append(tube([[x,y,z],[x*1.12,y+h*.6,z-.006],[x*1.25,y+h,z-.016]],[.018,.013,.006],'#FF6B5B',10));ms.append(ell((x*1.25,y+h,z-.016),(.014,.016,.014),PEARL,1))
    add(p,'Crown',ms,mat='Bone');add(p,'Barnacles',barnacles([(-.17,.196,-.09,.022),(-.12,.25,-.13,.022),(.17,.19,-.10,.026),(.10,.26,-.12,.020),(.18,.15,.04,.017)]),mat='Bone');add(p,'Spears',ironjunk([((-.14,.24,-.06),(-.6,.7,-.2)),((.13,.25,-.12),(.5,.8,-.1))]),mat='Iron')
    for side in [-1,1]:
        x=side*.15;z=-.09; y=.243; anchor=[tube([[x,y,z-.04],[x,y+.02,z+.024]],[.010,.010],IRON,8),tube([[x-.031,y,z-.02],[x+.031,y,z-.02]],[.008,.008],IRON,8),tube([[x-.040,y,z+.006],[x-.027,y,z+.035],[x,y,z+.039],[x+.027,y,z+.035],[x+.040,y,z+.006]],[.008]*5,IRON,8)];append(p,'Spears',anchor)
    for s,l in [(-1,'L'),(1,'R')]:
        x=s*.090;q=(x,.171,.13); ep=(x+s*.016,.238,.199);add(p,'Eye_'+l,[tube([q,(x,.21,.165),ep],[.025,.022,.026],OR,12),ell(ep,(.039,.039,.035),CRE,2),eye((ep[0],ep[1],ep[2]+.025),(.027,.027,.018),EYE)],q,mat='Amber')
    ms=[]
    for s in [-1,1]:ms += [ell((s*.044,.088,.17),(.051,.035,.054),'#F0B07A',2),bone((s*.04,.088,.207),(-s*.7,-.15,1),.046,.020,CRE)]
    add(p,'Mandibles',ms,(0,.10,.15))
    for s,l in [(-1,'L'),(1,'R')]:
        piv=np.array([s*.195,.095,.025]); wrist=np.array([s*.29,.12,.19]); palm=np.array([s*.326,.125,.265]);hinge=np.array([s*.307,.127,.278]);claw=[tube([piv,[s*.267,.10,.07],wrist],[.052,.057,.052],RED,14),colored_ell(palm,(.09,.074,.108),RED,OR,3)]
        # fixed outer finger hooks inward; other finger pivots at base
        pts=[[s*.378,.128,.293],[s*.405,.130,.361],[s*.384,.122,.419],[s*.345,.115,.433]];claw.append(tube(pts,[.052,.043,.027,.005],RED,14));
        for j in range(3):claw.append(bone((s*(.365+.005*j),.125,.335+j*.027),[-s*.85,.05,.3],.027,.014,BONE,8))
        add(p,'Claw_'+l,claw,piv)
        pts=[hinge,[s*.264,.131,.337],[s*.271,.124,.395],[s*.312,.116,.427]]; pin=[tube(pts,[.039,.044,.028,.005],OR,14)]
        for j in range(3):pin.append(bone((s*(.29+.004*j),.126,.327+j*.029),[s,.03,.10],.023,.011,BONE,8))
        add(p,'Pincer_'+l,pin,hinge,'Claw_'+l)
        for i,z in enumerate([.055,-.055,-.15]):
            q=np.array([s*.208,.093,z]);e=np.array([s*(.39-.018*i),.116,z-.035-i*.028]);tip=np.array([s*(.49-.035*i),.031,z-.09-i*.032]);ms=[tube([q,q*.45+e*.55,e],[.040,.049,.039],RED,12),ell(e,(.048,.047,.045),'#F0B07A',2),tube([e,e*.46+tip*.54,tip],[.039,.027,.009],OR,12),bone(e+[0,.02,0],[s*.6,.8,-.2],.052,.024,RED)]
            add(p,f'Leg_{l}{i+1}',ms,q)
    add(p,'Foam_Ring',foam(0,-.035,.34,.23),mat='Foam');return p

def ice_skin(g):
    v=g.vertices; t=np.clip(.25+.4*np.sin(v[:,1]*33+v[:,2]*12)+.22*np.cos(v[:,0]*45),0,1);return paint(g,rgb(ICE)*(1-t[:,None])+rgb(ICER)*t[:,None],.04)
def serpent():
    p=OrderedDict(); points=np.array([[0,0,-.11],[0,.195,-.14],[0,.38,-.125],[0,.56,-.07],[0,.735,.012]]);rs=[.125,.115,.102,.095,.091]
    for i in range(4):
        a=points[i];b=points[i+1]; vec=b-a; q0=a if i==0 else a-vec*.10; q1=b+vec*.12; rr=rs[i];rr2=rs[i+1];pp=[q0,a+vec*.12,a+vec*.45,a+vec*.77,q1];ms=[ice_skin(tube(pp,[rr*.88,rr,rr*.98,rr2,rr2*.88],ICE,24))]
        for f in [.29,.67]:
            q=a+vec*f;ms.append(colored_ell(q+[0,0,rr*.72],(.078-i*.006,.044,.035),BEL,FROST,2));ms.append(bone(q+[0,0,-rr*.78],[0,.35,-1],.073-i*.005,.023,CRYST,9))
            for s in [-1,1]:ms.append(ell(q+[s*rr*.85,.012,0],(.023,.037,.047),ICER,2))
        add(p,f'Neck_{i+1}',ms,a,None if i==0 else f'Neck_{i}')
    h=points[-1];head=[colored_ell((0,.766,.071),(.139,.105,.146),ICE,ICER,2),colored_ell((0,.75,.196),(.100,.057,.125),ICER,BEL,2),ell((0,.706,.176),(.102,.032,.119),'#14263E',2)]
    for s in [-1,1]:
        head += [tube([[s*.035,.816,.185],[s*.085,.838,.127],[s*.137,.804,.071]],[.022,.025,.014],ICER,12),ell((s*.042,.773,.289),(.021,.014,.016),'#122B43',1)]
        for k in range(3):head.append(ell((s*(.091-.012*k),.779,.124+k*.045),(.022,.016,.025),BEL,1))
    add(p,'Head',head,h,'Neck_4')
    jawp=(0,.707,.085);add(p,'Jaw',[colored_ell((0,.666,.189),(.104,.038,.127),ICE,BEL,2),ell((0,.691,.19),(.080,.013,.099),'#273C58',1)],jawp,'Head')
    upper=[];lower=[]
    for s in [-1,1]:
        for i in range(6):
            z=.125+i*.026;x=s*(.079-.004*i);upper.append(bone((x,.717,z),[0,-1,.06],.035,.011,FROST,8));lower.append(bone((x*.94,.691,z),[0,1,.08],.027,.009,FROST,8))
    append(p,'Head',upper);add(p,'Teeth',lower,jawp,'Jaw','Bone')
    for s,l in [(-1,'L'),(1,'R')]:add(p,'Eye_'+l,eye((s*.093,.797,.15),(.036,.024,.028),'#9FF4FF'),(s*.09,.797,.13),'Head','Cyan')
    add(p,'Breath_Glow',ell((0,.702,.176),(.047,.018,.067),'#7FE8FF',1),jawp,'Head','Cyan')
    cr=[]; fins=[]
    for i in range(7):
        x=(i-3)*.035;cr.append(bone((x,.829+.025*(1-abs(x)/.13),.04),[x*3,.92,-.33],.09+.04*(1-abs(x)/.13),.027,CRYST,10))
    for s in [-1,1]:
        for i in range(4):fins.append(bone((s*.112,.77+i*.018,.026-i*.018),[s,.25+i*.12,-.32],.095-i*.009,.028,BEL,9))
    add(p,'Ice_Crown',cr,h,'Head','Ice');add(p,'Fins',fins,h,'Head');add(p,'Chains',ironjunk([((-.083,.46,-.09),(-.8,.45,.3)),((.084,.50,-.075),(.8,.45,0))]),points[2],'Neck_3','Iron');add(p,'Foam_Ring',foam(0,-.11,.15,.15,count=10),mat='Foam');return p

def arch():
    p=OrderedDict();t=np.linspace(0,np.pi,40); points=np.column_stack([-.43*np.cos(t),.33*np.sin(t),np.zeros_like(t)]);r=.092; # clip endpoints analytically with horizontal tangent at top; tube clipped below water and seal after
    # Raise endpoints enough to make watertight capped section entirely above water; ends meet at y=0
    points[:,1]+=.018; points[0,1]=0;points[-1,1]=0; radii=np.full(len(t),r);radii[:4]=[.072,.077,.084,.090];radii[-4:]=radii[:4][::-1]
    g=tube(points,radii,ICE,28); v=g.vertices;v[:,1]=np.maximum(v[:,1],0);g.update_faces(g.nondegenerate_faces());g.remove_unreferenced_vertices();g.merge_vertices();g.update_faces(g.unique_faces());g.fix_normals();co=np.clip(.35+.28*np.cos(v[:len(g.vertices),2]*20),0,1) if False else None
    # use flat-base cut only if all faces remain; end cross section sits primarily vertical direction, clipping only minor portions
    g=ice_skin(g); v=g.vertices; c=g.visual.vertex_colors.copy(); angle=np.arctan2(v[:,2],v[:,1]-.18); wave=np.sin(v[:,0]*88+np.cos(angle*8)*1.2); sel=wave>.62; c[sel,:3]=np.clip(c[sel,:3].astype(float)*1.22,0,255); g.visual.vertex_colors=c; add(p,'Arch',g);ms=[]
    for i in range(4,36,4):
        a=t[i];q=points[i]+[0,.065,0];ms.append(bone(q,[-.45*np.cos(a),.86,0],.085,.024,CRYST,10));
    add(p,'Spikes',ms,mat='Ice');add(p,'Splash',foam(-.42,0,.075,.095,count=7)+foam(.42,0,.075,.095,count=7),mat='Foam');return p
def rock(p,s,seed=0):
    g=tm.creation.icosphere(subdivisions=2);v=g.vertices.copy(); r=1+.13*np.sin(v[:,0]*17+v[:,1]*11+seed)+.07*np.cos(v[:,2]*19-seed);g.vertices=v*r[:,None]*np.array(s)+p;g.fix_normals();return paint(g,np.tile(rgb(BAS),(len(v),1))*(.65+.35*np.clip((v[:,1]+1)/2,0,1))[:,None],.06)
def titan():
    p=OrderedDict();add(p,'Torso',[dome(0,-.06,.32,.195,.385,ROCK,BAS,lobes=8),colored_ell((0,.26,.055),(.22,.15,.13),ROCK,'#48332C',2)] ,mat='Rock')
    hp=(0,.39,.025);head=[rock((0,.427,.055),(.117,.098,.106),1),rock((0,.402,.13),(.09,.045,.076),3)]
    for s in [-1,1]:head.append(rock((s*.057,.455,.133),(.064,.035,.037),s))
    add(p,'Head',head,hp,mat='Rock');add(p,'Jaw',[rock((0,.374,.13),(.079,.032,.065),3)],(0,.39,.08),'Head','Rock')
    for s,l in [(-1,'L'),(1,'R')]:add(p,'Eye_'+l,ell((s*.047,.43,.161),(.035,.014,.015),HOT,2),hp,'Head','Hot')
    vents=[]
    for x in [-.17,-.08,.06,.16]:
        q=(x,.31,-.17);vents += [rock((x,.36,-.15),(.059,.105,.064),x*20),ring((x,.445,-.15),.035,.013,BAS,(0,1,0),12,6)]
    add(p,'Vents',vents,mat='Rock');add(p,'Core',[ell((0,.238,.127),(.105,.108,.079),'#FFB02E',3),ell((0,.238,.203),(.061,.065,.016),'#FFF1B8',1)],(0,.245,.17),mat='Hot')
    # Six visibly independent basalt plates, thick edges with a broad non-emissive cracked face.
    for i,(x,y,z,sx,sy) in enumerate([(-.073,.30,.235,.084,.084),(.073,.30,.235,.084,.084),(-.070,.16,.235,.085,.079),(.070,.16,.235,.085,.079),(-.247,.328,.10,.095,.085),(.247,.328,.10,.095,.085)],1):
        g=rock((x,y,z),(sx,sy,.056),i*3);# vary colors to define fractured ridges
        crack=tube([(x-sx*.52,y+sy*.43,z+.042),(x-sx*.08,y+sy*.13,z+.055),(x-sx*.27,y-sy*.12,z+.053),(x+sx*.44,y-sy*.58,z+.037)],[.007,.009,.007,.006],LAVA,8)
        add(p,f'Plate_{i}',[g,crack],(x,y,z),mat='Rock')
    # Glow seams under plates; when plates are hidden the core remains on its own.
    seams=[]
    for s,l in [(-1,'L'),(1,'R')]:
        shoulder=np.array([s*.27,.32,.035]);elbow=np.array([s*.40,.22,.10]);fist=np.array([s*.405,.095,.27]);
        upper=[rock((s*.325,.29,.06),(.113,.105,.106),2*s),rock((s*.385,.246,.085),(.077,.09,.082),5*s)];add(p,'Arm_'+l,upper,shoulder,mat='Rock')
        fore=[rock((s*.409,.155,.18),(.088,.104,.119),s*8),rock((s*.419,.107,.21),(.077,.07,.083),s*2)];add(p,'Forearm_'+l,fore,elbow,'Arm_'+l,'Rock')
        hand=[rock(fist,(.112,.088,.104),s*3)];
        for k in range(4): hand.append(rock((s*.405+(k-1.5)*.042,.083,.326),(.031,.048,.039),k))
        add(p,'Fist_'+l,hand,fist,'Forearm_'+l,'Rock')
        seams.append(tube([[s*.27,.30,.123],[s*.31,.26,.15],[s*.36,.265,.152]],[.009,.014,.008],LAVA,9));seams.append(tube([[s*.39,.21,.255],[s*.42,.17,.265],[s*.40,.12,.282]],[.011,.014,.008],LAVA,9))
    # glow at vents and body seams, same node Vents to keep exact names (separate material via vertex colors; visible color only)
    append(p,'Vents',[ell((x,.448,-.15),(.026,.013,.026),LAVA,2) for x in [-.17,-.08,.06,.16]])
    # seams attached to corresponding movable limbs instead of floating at rest
    for s,l in [(-1,'L'),(1,'R')]:
        append(p,'Arm_'+l,[tube([[s*.27,.30,.123],[s*.31,.26,.15],[s*.36,.265,.152]],[.009,.014,.008],LAVA,9)])
        append(p,'Forearm_'+l,[tube([[s*.39,.21,.255],[s*.42,.17,.265],[s*.40,.12,.282]],[.011,.014,.008],LAVA,9)])
    add(p,'Steam_Ring',foam(0,-.035,.34,.25,'#DCDCDC'),mat='Foam');return p

def leviathan():
    p=OrderedDict(); h=[dome(0,-.07,.29,.25,.30,AB,PL,lobes=7),colored_ell((0,.157,.136),(.245,.125,.158),AB,PL,2),ell((0,.103,.237),(.202,.075,.09),'#08070F',2)]
    for s in [-1,1]:
        for i in range(4): h.append(colored_ell((s*(.246-.018*i),.17+i*.025,-.13+i*.056),(.040,.04,.063),AB,PL,2))
    add(p,'Head',h);br=[]
    for s in [-1,1]:
        br.append(tube([[s*.045,.205,.20],[s*.11,.27,.185],[s*.177,.264,.155],[s*.234,.21,.096]],[.023,.031,.032,.021],PL,16));br.append(bone((s*.185,.242,.045),[s*.6,.70,-.4],.085,.033,PL,12))
    add(p,'Brow',br)
    jp=(0,.105,.108);jm=[tube([[-.211,.107,.14],[-.19,.06,.25],[-.11,.041,.306],[0,.039,.327],[.11,.041,.306],[.19,.06,.25],[.211,.107,.14]],[.031,.037,.037,.036,.037,.037,.031],PL,16),ell((0,.048,.238),(.156,.039,.090),AB,2)];add(p,'Jaw',jm,jp)
    for s,l in [(-1,'L'),(1,'R')]:add(p,'Eye_'+l,eye((s*.122,.207,.245),(.045,.033,.030),'#D8FF5A'),(s*.122,.209,.205),mat='Acid')
    lower=[];upper=[]
    for x in np.linspace(-.17,.17,13):
        z=.31-.10*(abs(x)/.17)**1.6;y=.145+.016*abs(x)/.17; upper.append(bone((x,y,z),[0,-1,.1],.072-.020*abs(x)/.17,.011,'#E6E2F0',8));lower.append(bone((x*.95,.067+.018*abs(x)/.17,z+.008),[0,1,.12],.062-.013*abs(x)/.17,.009,'#E6E2F0',8))
    append(p,'Head',upper);add(p,'Teeth',lower,jp,'Jaw','Bone')
    small=[]; spots=[]
    for s in [-1,1]:
        for i in range(5):small.append(ell((s*(.19+.012*i),.183-i*.014,.17-i*.045),(.015,.012,.015),'#9DF7F5',1))
        for i in range(7):
            a=(i+1)*.35; spots.append(ell((s*(.18+.065*np.sin(a)),.12+.10*np.sin(a),-.22+i*.045),(.018,.013,.015),VIO if i%2 else CY,2))
    add(p,'Small_Eyes',small,mat='Cyan');add(p,'Bio_Spots',spots,mat='Violet')
    lp=(0,.285,.036);pts=[[0,.285,.036],[0,.35,.045],[0,.413,.085],[0,.438,.153],[0,.409,.214],[0,.355,.254]];add(p,'Lure_Stalk',tube(pts,[.022,.018,.015,.014,.016,.019],PL,16),lp);add(p,'Lure_Bulb',ell((0,.337,.26),(.041,.047,.036),'#BFFBFF',2),(0,.355,.254),'Lure_Stalk','Cyan')
    # Fin membranes are closed tapered blades, with rib geometry.
    def fin_mesh(qs,thick,color):
        q=np.array(qs);delta=np.array([0,thick,0]) if np.ptp(q[:,1])<.10 else np.array([thick,0,0]);v=np.vstack([q+delta,q-delta]);n=len(q);f=[]
        for i in range(1,n-1):f += [[0,i,i+1],[n,n+i+1,n+i]]
        for i in range(n):j=(i+1)%n;f += [[i,j,n+j],[i,n+j,n+i]]
        g=tm.Trimesh(v,f,process=False);g.fix_normals();return paint(g,color,.04)
    df=[]
    for i in range(4):
        z=-.22+i*.055;y=.21+.025*i;df.append(bone((0,y,z),[0,.86,-.5],.13-.018*i,.022,PL,10))
    df.append(fin_mesh([[0,.16,-.27],[.009,.32,-.28],[.005,.38,-.22],[0,.28,-.12],[0,.21,-.04]],.018,'#3A2466'))
    add(p,'Dorsal_Fin',df)
    for s,l in [(-1,'L'),(1,'R')]:
        pivot=(s*.22,.085,-.04); # flat flipper broad silhouette
        pts=[[s*.22,.084,.015],[s*.33,.075,.015],[s*.46,.027,-.085],[s*.49,.025,-.15],[s*.35,.055,-.19],[s*.23,.09,-.10]]
        fl=fin_mesh(pts,.016,'#3A2466');ms=[fl]
        for j in range(3):ms.append(tube([pivot,[s*.32,.082,-.055-j*.033],[s*(.43-.024*j),.043,-.085-j*.036]],[.017,.013,.007],PL,10))
        add(p,'Fin_'+l,ms,pivot)
    b=[]
    for s in [-1,1]:
        for i in range(2):b.append(tube([[s*(.115+.042*i),.065,.26],[s*(.15+.05*i),.035,.30],[s*(.18+.06*i),.02,.34],[s*(.22+.055*i),.025,.36]],[.013,.010,.008,.004],PL,10))
    add(p,'Barbels',b);add(p,'Foam_Ring',foam(0,-.04,.37,.26,'#CFC8F0'),mat='Foam');return p

def lure():
    p=OrderedDict();pts=[[0,0,0],[0,.18,0],[0,.36,-.045],[.02,.56,-.02],[.025,.72,.02]];add(p,'Stalk',tube(pts,[.13,.125,.10,.084,.075],PL,20));bulb=(.025,.76,.02);g=ell(bulb,(.19,.22,.18),'#BFFBFF',3);v=g.vertices-np.array(bulb);a=np.arctan2(v[:,2],v[:,0]);colors=g.visual.vertex_colors.copy();mask=np.abs(np.sin(a*5+v[:,1]*12))<.19;colors[mask,:3]=rgb(VIO);g.visual.vertex_colors=colors;add(p,'Bulb',g,bulb,'Stalk','Cyan');ms=[]
    for i,a in enumerate(np.linspace(0,2*np.pi,7,endpoint=False)):
        q=np.array([.025+.15*np.cos(a),.77,.02+.14*np.sin(a)]);points=[q,q+[.055*np.cos(a),-.09,.055*np.sin(a)],q+[.095*np.cos(a),-.17,.095*np.sin(a)],q+[.13*np.cos(a),-.25,.13*np.sin(a)]];ms.extend([tube(points,[.018,.014,.010,.005],VIO,9),ell(points[-1],(.022,.027,.022),VIO,1)])
    add(p,'Filaments',ms,bulb,'Bulb','Violet');add(p,'Ripple',foam(0,0,.29,.26,'#CFC8F0',10),mat='Foam');return p
def export(parts,name,axis,lo,hi):
    from scipy.spatial import cKDTree
    def count():return sum(len(g.faces) for g,*_ in parts.values())
    print(name,'initial',count(),flush=True)
    while count()<lo:
        candidates=sorted([(len(g.faces),n) for n,(g,*_) in parts.items() if count()+3*len(g.faces)<=hi],reverse=True)
        if not candidates:break
        _,n=candidates[0];g,pi,pa,ma=parts[n];vv,ff=tm.remesh.subdivide(g.vertices,g.faces);colors=g.visual.vertex_colors;_,ind=cKDTree(g.vertices).query(vv,k=2);cc=colors[ind].mean(1);cc[:len(g.vertices)]=colors;new=tm.Trimesh(vv,ff,process=False);new.visual.vertex_colors=cc.astype('u1');parts[n]=(new,pi,pa,ma)
    while count()>hi:
        changed=False
        for _,n in sorted([(len(g.faces),n) for n,(g,*_) in parts.items()],reverse=True):
            g,pi,pa,ma=parts[n]
            try:
                simp=g.simplify_quadric_decimation(face_count=max(100,int(len(g.faces)*.75)));_,idx=cKDTree(g.vertices).query(simp.vertices);simp.visual.vertex_colors=g.visual.vertex_colors[idx];simp.fix_normals()
                if simp.is_watertight and len(simp.faces)<len(g.faces):parts[n]=(simp,pi,pa,ma);changed=True;break
            except Exception:pass
        if not changed:break
    for n,(g,pi,pa,ma) in parts.items():
        if g.bounds[0,1]<-1e-7:g.vertices[:,1]-=g.bounds[0,1]
    allv=np.vstack([g.vertices for g,*_ in parts.values()]);mi=allv.min(0);mx=allv.max(0);dims=mx-mi;sc=1/(max(dims[[0,2]]) if axis=='wide' else dims[0] if axis=='x' else dims[1]);off=np.array([-(mi[0]+mx[0])/2,-mi[1],-(mi[2]+mx[2])/2]);scene=tm.Scene();mats={}
    for n,(g,pi,pa,ma) in parts.items():
        m=g.copy();m.apply_translation(-pi);m.apply_scale(sc);T=np.eye(4);T[:3,3]=(pi+off if pa is None else pi-parts[pa][1])*sc;scene.add_geometry(m,node_name=n,geom_name=n,parent_node_name=pa or scene.graph.base_frame,transform=T);mats[n]=ma
    raw=tm.exchange.gltf.export_glb(scene,include_normals=True);jl=struct.unpack_from('<I',raw,12)[0];j=json.loads(raw[20:20+jl]);binchunk=raw[20+jl:];order=list(dict.fromkeys(mats.values()));j['materials']=[]
    for k in order:
        met,rough,em=SPECS[k];j['materials'].append({'name':k,'pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'metallicFactor':met,'roughnessFactor':rough},'emissiveFactor':em or [0,0,0],'alphaMode':'OPAQUE'})
    for nd in j['nodes']:
        if nd.get('name') in mats:
            for pr in j['meshes'][nd['mesh']]['primitives']:pr['material']=order.index(mats[nd['name']])
    import io
    bl=struct.unpack_from('<I',binchunk,0)[0];blob=bytearray(binchunk[8:8+bl]);
    def buf(raw,target=None):
        blob.extend(b'\0'*((-len(blob))%4));d={'buffer':0,'byteOffset':len(blob),'byteLength':len(raw)};blob.extend(raw)
        if target:d['target']=target
        j['bufferViews'].append(d);return len(j['bufferViews'])-1
    b=io.BytesIO();Image.fromarray(np.tile(np.arange(256,dtype=np.uint8).repeat(2),(512,1))).convert('RGB').save(b,format='PNG');idx=buf(b.getvalue());j['images']=[{'bufferView':idx,'mimeType':'image/png'}];j['textures']=[{'source':0}]
    for nd in j['nodes']:
        k=mats.get(nd.get('name'));em=SPECS[k][2] if k else None
        if not em:continue
        j['materials'][order.index(k)]['emissiveTexture']={'index':0}
        for pr in j['meshes'][nd['mesh']]['primitives']:
            ac=j['accessors'][pr['attributes']['COLOR_0']];bv=j['bufferViews'][ac['bufferView']];typ=ac['componentType'];dt={5121:np.uint8,5126:np.float32,5123:np.uint16}[typ];nc=int(ac['type'][-1]);c=np.frombuffer(blob,dtype=dt,count=ac['count']*nc,offset=bv.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,nc).astype(float);c/=255 if typ==5121 else 65535 if typ==5123 else 1
            u=np.clip((c[:,:3].max(1)-.16)/.84,0,1);
            if k=='Rock':u=np.clip((c[:,0]-.65)*3,0,1)*np.clip((c[:,0]-c[:,2]-.35)*3,0,1)
            if k=='Amber':u*=np.clip((c[:,1]-.35)*4,0,1)
            uv=np.column_stack([u,np.full(len(u),.5)]).astype('<f4');bi=buf(uv.tobytes(),34962);j['accessors'].append({'bufferView':bi,'componentType':5126,'count':len(uv),'type':'VEC2'});pr['attributes']['TEXCOORD_0']=len(j['accessors'])-1
    blob.extend(b'\0'*((-len(blob))%4));j['buffers'][0]['byteLength']=len(blob);binchunk=struct.pack('<I4s',len(blob),b'BIN\0')+blob
    jb=json.dumps(j,separators=(',',':')).encode();jb+=b' '*((-len(jb))%4);path=os.path.join(M,name+'.glb');open(path,'wb').write(struct.pack('<4sII',b'glTF',2,20+len(jb)+len(binchunk))+struct.pack('<I4s',len(jb),b'JSON')+jb+binchunk)
    s=tm.load(path,force='scene');b=s.bounds;dims=b[1]-b[0];tris=sum(len(g.faces) for g in s.geometry.values());nodes={n['name']:n for n in j['nodes'] if 'name' in n};parents={j['nodes'][i]['name']:n.get('name') for n in j['nodes'] for i in n.get('children',[])};checks={'nodes':set(parts).issubset(nodes),'hierarchy':all(parents.get(n)==pa for n,(_,_,pa,_) in parts.items() if pa),'triangle_budget':lo<=tris<=hi,'waterline':abs(b[0,1])<.01,'size':abs((max(dims[[0,2]]) if axis=='wide' else dims[0] if axis=='x' else dims[1])-1)<.02,'materials':len(order)<=(4 if name.endswith(('anillo','senuelo')) else 8) and all('metallicFactor' in m['pbrMetallicRoughness'] for m in j['materials']),'normals':all('NORMAL' in pr['attributes'] for m in j['meshes'] for pr in m['primitives']),'closed':all(g.is_watertight for g in s.geometry.values()),'outward':all(g.is_winding_consistent and g.volume>0 for g in s.geometry.values())};rep={'triangles':tris,'bounds':b.tolist(),'checks':checks,'materials':j['materials'],'nodes':{n:{'parent':parents.get(n),'translation':nodes[n].get('translation',np.array(nodes[n].get('matrix',np.eye(4).flatten())).reshape(4,4).T[:3,3].tolist())} for n in parts}};print(name,tris,checks,flush=True);return path,rep

def render(parts,path,yaw=26,pitch=32,pose=None,hidden=(),dark=False):
    s=tm.load(path,force='scene',process=False);worlds={};meshes=[];pose=pose or {}
    for n,(m,p,parent,mat) in parts.items():
        world,geom=s.graph[n];local=world.copy() if parent is None else np.linalg.inv(s.graph[parent][0])@world
        if n in pose:
            ang,axis=pose[n];local=local@rotation_matrix(np.radians(ang),axis)
        worlds[n]=local if parent is None else worlds[parent]@local
        if n in hidden:continue
        src=s.geometry[geom];c=(src.visual.vertex_colors if hasattr(src.visual,'vertex_colors') else src.visual.vertex_attributes['color']).copy();g=src.copy();g.visual.vertex_colors=c;g.apply_transform(worlds[n]);meshes.append((g,mat))
    y,p=np.radians([yaw,pitch]);look=np.array([np.sin(y)*np.cos(p),np.sin(p),np.cos(y)*np.cos(p)]);right=np.array([np.cos(y),0,-np.sin(y)]);up=np.cross(look,right);R=np.array([right,up,look]);allv=np.vstack([g.vertices@R.T for g,ma in meshes]);mi=allv.min(0);mx=allv.max(0);ce=(mi+mx)/2;W=680;sc=580/max((mx-mi)[:2]);yy,xx=np.mgrid[:W,:W];shade=np.exp(-((xx-W*.5)**2+(yy-W*.46)**2)/(W*.42)**2);img=np.zeros((W,W,3),float);img[:]=0 if dark else np.array([8,16,31])+shade[:,:,None]*np.array([10,25,43]);dep=np.full((W,W),-1e8)
    for g,ma in meshes:
        v=g.vertices@R.T;v[:,0]=(v[:,0]-ce[0])*sc+W/2;v[:,1]=W/2-(v[:,1]-ce[1])*sc;n=g.vertex_normals@R.T;c=g.visual.vertex_colors[:,:3].astype(float);em=SPECS[ma][2]
        if dark and em is None:c*=.14
        raster(v,g.faces.astype(np.int64),c,n,.38 if em else 0.,img,dep)
    return Image.fromarray(np.uint8(np.clip(img,0,255)))
def main():
    specs=[('jefe-cangrejo-mega',crab,'wide',12000,18000,[('32',26,32,{},(),False),('frente',0,0,{},(),False),('pinzas',15,32,{'Claw_L':(25,[0,1,0]),'Claw_R':(-25,[0,1,0]),'Pincer_L':(30,[0,1,0]),'Pincer_R':(-30,[0,1,0])},(),False)]),('jefe-serpiente-cabeza',serpent,'height',10000,16000,[('32',26,32,{},(),False),('frente',0,0,{},(),False),('aliento',26,32,{**{f'Neck_{i}':(-8,[1,0,0]) for i in range(1,5)},'Jaw':(35,[1,0,0])},(),False)]),('jefe-serpiente-anillo',arch,'x',2500,5000,[('32',26,32,{},(),False),('lado',0,0,{},(),False)]),('jefe-titan-mega',titan,'wide',12000,18000,[('32',26,32,{},(),False),('frente',0,0,{},(),False),('nucleo',20,32,{},tuple(f'Plate_{i}' for i in range(1,7)),False),('lanzamiento',26,32,{'Arm_R':(-70,[1,0,0]),'Forearm_R':(-40,[1,0,0])},(),False)]),('jefe-leviatan-mega',leviathan,'wide',12000,18000,[('32',26,32,{},(),False),('frente',0,0,{},(),False),('ataque',26,32,{'Jaw':(40,[1,0,0]),'Lure_Stalk':(-20,[1,0,0])},(),False),('oscuridad',26,32,{},(),True)]),('jefe-leviatan-senuelo',lure,'height',1500,3500,[('32',26,32,{},(),False),('oscuridad',26,32,{},(),True)])]
    report={}
    for name,fn,axis,lo,hi,views in specs:
        p=fn();path,rep=export(p,name,axis,lo,hi);report[name]=rep
        for tag,yaw,pitch,pose,hide,dark in views:render(p,path,yaw,pitch,pose,hide,dark).save(os.path.join(V,name+'-'+tag+'.png'))
        json.dump(report,open(os.path.join(D,'verificacion.json'),'w'),indent=2,default=lambda x:x.item() if hasattr(x,'item') else str(x))
    sheet=Image.new('RGB',(1200,840),'#091322');dr=ImageDraw.Draw(sheet);font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20)
    labels=['Rey Cangrejo','Serpiente · Cabeza','Serpiente · Anillo','Titán de Magma','Leviatán','Señuelo abisal']
    for i,(name,*_) in enumerate(specs):
        x=i%3*400;y=i//3*420;im=Image.open(os.path.join(V,name+'-32.png')).resize((390,390),Image.Resampling.LANCZOS);sheet.paste(im,(x+5,y+3));dr.text((x+14,y+393),labels[i],font=font,fill='#E2E8F0')
    sheet.save(os.path.join(D,'catalogo.png'))
if __name__=='__main__': main()
