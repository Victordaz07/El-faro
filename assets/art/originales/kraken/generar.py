import numpy as np, trimesh as tm, math, json, struct, os, zipfile
from PIL import Image, ImageDraw
from numba import njit
from trimesh.transformations import rotation_matrix
from collections import OrderedDict
D=os.path.dirname(__file__); rng=np.random.default_rng(55)
def rgb(s): return np.array([int(s[i:i+2],16) for i in (1,3,5)],float)
SK='#4B2A6B'; RID='#8855AD'; DARK='#2A1638'; PINK='#E8A3C4'; RIM='#A05A80'; BONE='#D9C9A8'; TIP='#3A2A2A'; FOAM='#E8F6FF'; EYE='#FFC23D'; HOT='#FFF1B8'
def paint(m,c,noise=0):
    a=np.tile(rgb(c),(len(m.vertices),1)) if isinstance(c,str) else np.array(c,float)
    if noise: a*=1+rng.uniform(-noise,noise,(len(a),1))
    m.visual.vertex_colors=np.column_stack([np.clip(a,0,255).astype('u1'),np.full(len(a),255,'u1')]); return m

def ell(p,s,c,sub=2,noise=0):
    m=tm.creation.icosphere(subdivisions=sub); m.apply_scale(s); m.apply_translation(p); return paint(m,c,noise)
def tube(points,radii,c,n=12, colorfunc=None):
    p=np.array(points,float); r=np.asarray(radii,float); v=[]
    for i,q in enumerate(p):
        t=p[min(i+1,len(p)-1)]-p[max(0,i-1)]; t/=np.linalg.norm(t); ref=np.array([0.,1,0]) if abs(t[1])<.92 else np.array([0.,0,1]); u=np.cross(t,ref); u/=np.linalg.norm(u); w=np.cross(t,u)
        for j in range(n):
            th=j*2*np.pi/n; v.append(q+r[i]*(u*np.cos(th)+w*np.sin(th)))
    f=[]
    for i in range(len(p)-1):
        for j in range(n):
            a=i*n+j;b=i*n+(j+1)%n; f.extend([[a,b,b+n],[a,b+n,a+n]])
    v.extend([p[0],p[-1]]); k=len(v)-2
    for j in range(n): f.extend([[k,(j+1)%n,j],[k+1,(len(p)-1)*n+j,(len(p)-1)*n+(j+1)%n]])
    m=tm.Trimesh(v,f,process=False); m.fix_normals(); return paint(m,c if colorfunc is None else colorfunc(m.vertices),.035)
def ring(p,major,minor,c,axis=(0,0,1),n=12,k=6):
    v=[];f=[]
    for i in range(n):
        a=i*2*np.pi/n
        for j in range(k):
            b=j*2*np.pi/k; v.append([(major+minor*np.cos(b))*np.cos(a),(major+minor*np.cos(b))*np.sin(a),minor*np.sin(b)])
    for i in range(n):
        for j in range(k):
            a=i*k+j;b=((i+1)%n)*k+j;d=i*k+(j+1)%k;e=((i+1)%n)*k+(j+1)%k; f.extend([[a,b,e],[a,e,d]])
    m=tm.Trimesh(v,f,process=False);m.apply_transform(tm.geometry.align_vectors([0,0,1],axis));m.apply_translation(p);m.fix_normals();return paint(m,c,.025)
def combine(ms):
    vs=np.vstack([m.vertices for m in ms]); fs=[];co=[];k=0
    for m in ms: fs.append(m.faces+k);k+=len(m.vertices);co.append(m.visual.vertex_colors)
    out=tm.Trimesh(vs,np.vstack(fs),process=False);out.visual.vertex_colors=np.vstack(co);return out

def spike(p,d,l,r,c=BONE,n=10):
    p=np.array(p);d=np.array(d,float);d/=np.linalg.norm(d); side=np.cross(d,[0.,0.,1.]);
    if np.linalg.norm(side)<.001: side=np.array([1.,0,0])
    side/=np.linalg.norm(side); pts=[p,p+d*l*.36,p+d*l*.71+side*l*.06,p+d*l*.97+side*l*.14];m=tube(pts,[r,r*.78,r*.43,.001],c,n);a=m.visual.vertex_colors.copy();
    if c==BONE: a[-n-2:-2,:3]=rgb(TIP);a[-1,:3]=rgb(TIP);
    m.visual.vertex_colors=a;return m

def mantle():
    # closed, flat underside, custom domed silhouette with sculpted longitudinal lobes
    n=48; rows=16; v=[]; f=[]
    for i in range(rows):
        t=(i/(rows-1))*np.pi/2; y=.335*np.sin(t); radius=max(.012,np.cos(t))**.78
        for j in range(n):
            a=j*2*np.pi/n; lob=1+.055*np.cos(9*a+1.2*t)+.022*np.sin(17*a+3*t); x=.253*radius*np.cos(a)*lob; z=-.028+.055*np.sin(t)+.203*radius*np.sin(a)*lob;v.append([x,y,z])
    for i in range(rows-1):
        for j in range(n):
            a=i*n+j;b=i*n+(j+1)%n;f.extend([[a,b,b+n],[a,b+n,a+n]])
    v.extend([[0,0,-.028],[0,.338,.027]]);k=len(v)-2
    for j in range(n):f.extend([[k,(j+1)%n,j],[k+1,(rows-1)*n+j,(rows-1)*n+(j+1)%n]])
    m=tm.Trimesh(v,f,process=False);m.fix_normals();v=m.vertices; a=np.arctan2(v[:,2]+.028,v[:,0]); t=np.clip(v[:,1]/.335,0,1); h=np.clip(.32+.28*np.cos(9*a+1.2*t)+.22*t,.0,1);return paint(m,rgb(SK)[None,:]*(1-h[:,None])+rgb(RID)[None,:]*h[:,None],.08)

def mesh_add(parts,name,ms,pivot=(0,0,0),parent=None,mat='Skin'):
    m=combine(ms) if isinstance(ms,list) else ms; m.fix_normals();parts[name]=(m,np.array(pivot,float),parent,mat)

def armcurve(side,i):
    # three separate sweeping silhouettes on either side; curl tips upward, with suckers visible on top
    ang=[.55,-.15,-.9][i]; start=np.array([side*.18,.060, [.075,-.04,-.15][i]])
    t=np.linspace(0,1,16); endx=[.44,.49,.40][i]; endz=[.24,-.055,-.32][i]; x=side*(.18+(endx-.18)*np.sin(t*np.pi*.62)); z=start[2]+(endz-start[2])*t+.045*np.sin(t*np.pi*1.8);y=.061+.014*np.sin(t*np.pi)+.034*t**5; p=np.column_stack([x,y,z]); p[-3:,0]-=side*np.array([0,.007,.023]);p[-3:,2]+=np.array([0,.011,.03]);r=.061*(1-t)**.72+.009; r=np.minimum(r,y-.003)
    def color(v):
        # warm upper inner ridge, dark sides
        h=np.clip((v[:,1]-.04)/.12,0,1);return rgb(SK)*(1-h[:,None])+rgb(RID)*h[:,None]
    ms=[tube(p,r,SK,12,color)]
    for k in [3,5,7,9,11,13]:
        q=p[k].copy(); q[1]+=r[k]*.99; q[0]-=side*r[k]*.13; rr=r[k]*.49;ms += [ring(q,rr*.7,rr*.29,PINK,axis=(0,1,0),n=10,k=5),ell(q+[0,.001,0],(rr*.52,.004,rr*.52),DARK,1)]
    return ms,start

def body():
    p=OrderedDict(); mesh_add(p,'Mantle',mantle())
    spikes=[]
    for a in np.linspace(-.1,np.pi+0.1,7):
        q=[.138*np.cos(a),.213+.025*np.sin(a),-.042-.060*np.sin(a)];spikes.append(spike(q,[.40*np.cos(a),.94,-.25],.118+.028*np.sin(a),.027,n=12))
    mesh_add(p,'Spikes',spikes,mat='Bone')
    # face frontal; eyes recessed in dark orbital shapes, amber eye with dark vertical pupil using colored vertex regions
    for side,lab in [(-1,'L'),(1,'R')]:
        x=side*.095; y=.206;z=.158
        m=ell((x,y,z),(.063,.060,.046),DARK,2); brow=tube([[x-side*.06,.232,.175],[x-side*.026,.263,.192],[x+side*.019,.275,.177],[x+side*.066,.253,.145]],[.027,.035,.030,.015],RID,12)
        # brow built into mantle part, separate glow ring
        existing=p['Mantle'][0];p['Mantle']=(combine([existing,m,brow]),p['Mantle'][1],None,'Skin')
        eye=ell((x,y,z+.027),(.046,.042,.025),EYE,2);v=eye.vertices; co=eye.visual.vertex_colors.copy(); q=(v[:,2]>z+.035)&(abs(v[:,0]-x)<.010+ .007*(1-np.minimum(1,abs(v[:,1]-y)/.04)));co[q,:3]=rgb('#180D23');hot=(v[:,2]>z+.044)&(v[:,1]>y+.012)&(~q);co[hot,:3]=rgb(HOT);eye.visual.vertex_colors=co
        # pupil independent colored vertices, no emissive black
        mesh_add(p,'Eye_'+lab,eye,(x,y,z+.027),mat='Eyes')
        mesh_add(p,'Eye_Glow_'+lab,ring((x,y,z+.025),.052,.007,'#A75B26',n=20,k=6),(x,y,z),mat='Eyes')
    # dark mouth set in front, separate articulated lower beak
    mouth=ell((0,.103,.184),(.122,.061,.055),DARK,2);p['Mantle']=(combine([p['Mantle'][0],mouth]),np.zeros(3),None,'Skin')
    jaw=tube([[-.12,.103,.168],[-.096,.064,.211],[-.045,.042,.235],[0,.039,.242],[.045,.042,.235],[.096,.064,.211],[.12,.103,.168]],[.026,.028,.029,.029,.029,.028,.026],SK,12)
    mesh_add(p,'Jaw',jaw,(0,.095,.173))
    teeth=[]
    for x in np.linspace(-.091,.091,9):
        z=.214+.024*(1-abs(x)/.10);y=.131+.012*abs(x)/.10; teeth.append(spike([x,y,z],[0,-1,.16],.025+.014*(1-abs(x)/.1),.010,c='#EDE6D6',n=8))
    # Upper row stays fixed to mantle; lower row follows hinged jaw.
    p['Mantle']=(combine([p['Mantle'][0]]+teeth),np.zeros(3),None,'Skin');teeth=[]
    for x in np.linspace(-.071,.071,7): teeth.append(spike([x,.067,.239-.016*abs(x)/.08],[0,1,.10],.022,.008,c='#EDE6D6',n=8))
    mesh_add(p,'Teeth',teeth,(0,.095,.173),'Jaw','Bone')
    for s,l in [(-1,'L'),(1,'R')]:
        for i in range(3): ms,piv=armcurve(s,i);mesh_add(p,f'Arm_{l}{i+1}',ms,piv)
    barn=[]
    for x,y,z,r in [(-.19,.19,-.045,.023),(-.17,.24,-.08,.019),(.16,.23,-.07,.023),(.20,.17,.02,.021),(-.08,.30,-.09,.022),(.09,.29,-.07,.019)]:
        barn += [ell((x,y,z),(r,r*.7,r),'#A6A092',1),ring((x,y+r*.5,z),r*.62,r*.24,'#D4C9B2',axis=(0,1,0),n=10,k=5)]
    mesh_add(p,'Barnacles',barn,mat='Skin')
    har=[]
    for x,z,d in [(-.15,-.02,[-.65,.65,.12]),(.13,-.07,[.5,.85,-.15])]:
        q=np.array([x,.25,z]); d=np.array(d);e=q+d*.11;har.extend([tube([q,e],[.009,.009],'#776C61',8),spike(e,d,.036,.015,c='#A6ABB0',n=8),ring(q+d*.025,.021,.006,'#C8B68A',axis=d,n=10,k=5)])
    # scars are broad dark purple slashes integrated into head
    for s in [-1,1]:har.append(tube([[s*.13,.29,.04],[s*.15,.265,.074],[s*.17,.23,.09]],[.006,.008,.005],DARK,8))
    mesh_add(p,'Harpoons',har,mat='Iron')
    foam=[]
    for i,a in enumerate(np.linspace(0,2*np.pi,20,endpoint=False)):
        aa=np.linspace(a-.13,a+.13,5); pts=np.column_stack([.39*np.cos(aa),np.full(5,.012),.26*np.sin(aa)]); foam.append(tube(pts,[.004,.009,.012,.008,.003],['#ABCBE5',FOAM,'#79A9CB'][i%3],8))
    mesh_add(p,'Foam_Ring',foam,mat='Foam');return p

def tentacle():
    p=OrderedDict(); splash=[]
    for a in np.linspace(0,2*np.pi,10,endpoint=False):
        aa=np.linspace(a-.29,a+.29,5);pts=np.column_stack([.097*np.cos(aa),np.full(5,.013),.097*np.sin(aa)]);splash.append(tube(pts,[.004,.010,.013,.010,.004],FOAM,6))
    mesh_add(p,'Splash',splash,mat='Foam')
    h=.0835
    for i in range(10):
        y=i*h; r=.09*(1-i/12)**.92; r2=.09*(1-(i+1)/12)**.92; lower=0 if i==0 else y-.018; upper=y+h+.018
        pts=[[0,lower,0],[0,y+.015,0],[0,y+h*.5,0],[0,y+h-.005,0],[0,upper,0]]; rr=[r*.83,r,r*.98,r2,r2*.88]
        def col(v):
            z=v[:,2]/r; return rgb(DARK)+(rgb(RID)-rgb(DARK))*np.clip(.43+.36*z,0,1)[:,None]
        ms=[tube(pts,rr,SK,n=14,colorfunc=col)]
        for sign in [-1,1]:
            q=np.array([sign*r*.40,y+h*.52,r*.87]); rr0=r*.34;axis=np.array([sign*.40,0,.92]); ms.extend([ring(q,rr0*.75,rr0*.28,PINK,axis,n=10,k=5),ell(q-axis*.001,(rr0*.54,rr0*.54,.004),RIM,0)])
        # two dorsal ridges shaped into back
        ms.append(ell((0,y+h*.5,-r*.78),(r*.47,h*.31,r*.31),RID,1))
        name=f'Seg_{i+1:02d}';mesh_add(p,name,ms,(0,y,0),None if i==0 else f'Seg_{i:02d}')
    y=10*h; ms=[ell((0,y+.044,0),(.045,.083,.043),RID,2)]
    for a in [-1.1,0,1.1,3.14]:
        q=[.033*np.sin(a),y+.065,.034*np.cos(a)];ms.append(spike(q,[np.sin(a),.75,np.cos(a)],.064,.016,n=10))
    mesh_add(p,'Club',ms,(0,y,0),'Seg_10');return p

def export(parts,name,target,axis):
    vertices=np.vstack([v[0].vertices for v in parts.values()]); mi=vertices.min(0);ma=vertices.max(0)
    scale=target/(max((ma-mi)[[0,2]]) if axis=='wide' else (ma-mi)[1]); off=np.array([-(mi[0]+ma[0])/2,-mi[1],-(mi[2]+ma[2])/2]);
    # keep centered Y chain: tentacle symmetric X and approximately centered Z; root coordinates adjusted globally
    s=tm.Scene(); mats={}
    for n,(m,p,parent,mat) in parts.items():
        mesh=m.copy();mesh.apply_translation(-p);mesh.apply_scale(scale); T=np.eye(4);T[:3,3]=(p+off if parent is None else p-parts[parent][1])*scale
        s.add_geometry(mesh,node_name=n,geom_name=n,parent_node_name=parent or s.graph.base_frame,transform=T); mats[n]=mat
    path=os.path.join(D,name+'.glb'); data=tm.exchange.gltf.export_glb(s,include_normals=True); jl,tag=struct.unpack_from('<I4s',data,12); j=json.loads(data[20:20+jl]); binchunk=data[20+jl:];
    # assign material by explicit mesh index for each node. Color_0 retains painted palette.
    spec={'Skin':(0,.45,[0,0,0]),'Bone':(0,.72,[0,0,0]),'Eyes':(0,.48,[.65,.36,.08]),'Iron':(.2,.64,[0,0,0]),'Foam':(0,.7,[0,0,0])}; order=list(dict.fromkeys(mats.values()));j['materials']=[{'name':k,'pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'metallicFactor':spec[k][0],'roughnessFactor':spec[k][1]},'emissiveFactor':spec[k][2],'alphaMode':'OPAQUE'} for k in order]
    # Emissive factor on eye meshes with vertex colors; black pupil stays dark in our renderer but glTF uniform emission would wash out pupil. Embed emissive texture? use low constant + vertex color. 
    for nd in j['nodes']:
        if nd.get('name') in mats:
            for pr in j['meshes'][nd['mesh']]['primitives']: pr['material']=order.index(mats[nd['name']])
    if 'Eyes' in order:
        import io
        bl,bt=struct.unpack_from('<I4s',binchunk,0); blob=bytearray(binchunk[8:8+bl])
        def append_buf(raw,target=None):
            blob.extend(b'\x00'*((-len(blob))%4)); start=len(blob);blob.extend(raw); d={'buffer':0,'byteOffset':start,'byteLength':len(raw)}
            if target: d['target']=target
            j['bufferViews'].append(d);return len(j['bufferViews'])-1
        # Black-to-white mask: colored pupils do not glow, orange iris does.
        grad=np.tile(np.arange(256,dtype=np.uint8).repeat(2),(512,1)); mask=Image.fromarray(grad).convert('RGB');b=io.BytesIO();mask.save(b,format='PNG'); idx=append_buf(b.getvalue());j.setdefault('images',[]).append({'bufferView':idx,'mimeType':'image/png'});j.setdefault('textures',[]).append({'source':len(j['images'])-1});j['materials'][order.index('Eyes')]['emissiveTexture']={'index':len(j['textures'])-1};j['materials'][order.index('Eyes')]['emissiveFactor']=[.78,.43,.10]
        for nd in j['nodes']:
            if mats.get(nd.get('name'))!='Eyes':continue
            for pr in j['meshes'][nd['mesh']]['primitives']:
                ac=j['accessors'][pr['attributes']['COLOR_0']];bv=j['bufferViews'][ac['bufferView']];typ=ac['componentType'];dt={5121:np.uint8,5126:np.float32,5123:np.uint16}[typ];nc=int(ac['type'][-1]);c=np.frombuffer(blob,dtype=dt,count=ac['count']*nc,offset=bv.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,nc).astype(float);c/=255 if typ==5121 else 65535 if typ==5123 else 1
                uu=np.clip((c[:,0]-.13)/.87,0,1);uv=np.column_stack([uu,np.full(len(uu),.5)]).astype('<f4');bi=append_buf(uv.tobytes(),34962);j['accessors'].append({'bufferView':bi,'componentType':5126,'count':len(uv),'type':'VEC2'});pr['attributes']['TEXCOORD_0']=len(j['accessors'])-1
        blob.extend(b'\x00'*((-len(blob))%4));j['buffers'][0]['byteLength']=len(blob);binchunk=struct.pack('<I4s',len(blob),b'BIN\x00')+blob
    jb=json.dumps(j,separators=(',',':')).encode(); jb+=b' '*((-len(jb))%4); data=struct.pack('<4sII',b'glTF',2,20+len(jb)+len(binchunk))+struct.pack('<I4s',len(jb),b'JSON')+jb+binchunk;open(path,'wb').write(data)
    return path,j,scale,off

@njit(cache=True)
def raster(v,f,col,norm,em,img,dep):
    for i in range(len(f)):
        a,b,c=f[i];x0,y0,z0=v[a];x1,y1,z1=v[b];x2,y2,z2=v[c]; den=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2)
        if abs(den)<1e-7:continue
        xmin=max(0,int(np.floor(min(x0,x1,x2)))); xmax=min(img.shape[1]-1,int(np.ceil(max(x0,x1,x2)))); ymin=max(0,int(np.floor(min(y0,y1,y2)))); ymax=min(img.shape[0]-1,int(np.ceil(max(y0,y1,y2))))
        for y in range(ymin,ymax+1):
            for x in range(xmin,xmax+1):
                w=((y1-y2)*(x+.5-x2)+(x2-x1)*(y+.5-y2))/den; u=((y2-y0)*(x+.5-x2)+(x0-x2)*(y+.5-y2))/den; t=1-w-u
                if w<0 or u<0 or t<0:continue
                z=w*z0+u*z1+t*z2
                if z<=dep[y,x]:continue
                dep[y,x]=z
                no=w*norm[a]+u*norm[b]+t*norm[c]; no=no/(np.sqrt(np.sum(no*no))+1e-9); diff=max(0.,no[0]*(-.43)+no[1]*.74+no[2]*.52); rim=max(0.,no[0]*.65+no[1]*.15-no[2]*.74); shine=max(0.,no[0]*(-.24)+no[1]*.49+no[2]*.838)**20
                cc=w*col[a]+u*col[b]+t*col[c]
                for k in range(3):img[y,x,k]=min(255.,cc[k]*(.53+.65*diff+.17*rim+em)+shine*23.)

def render(parts,path,yaw=26,pitch=32,pose=0):
    # World transforms from actual GLB coordinates, including local rotations for pose testing
    scene=tm.load(path,force='scene',process=False); worlds={}; meshes=[]
    for n,(m,p,parent,mat) in parts.items():
        world,geom=scene.graph[n]; local=world.copy() if parent is None else np.linalg.inv(scene.graph[parent][0])@world
        if n.startswith('Seg_') and pose:local=local@rotation_matrix(np.radians(pose),[1,0,0]);
        worlds[n]=local if parent is None else worlds[parent]@local
        src=scene.geometry[geom]; colors=(src.visual.vertex_colors if hasattr(src.visual,'vertex_colors') else src.visual.vertex_attributes['color']).copy();g=src.copy();g.visual.vertex_colors=colors;g.apply_transform(worlds[n]); meshes.append((g,mat))
    yaw,pitch=np.radians([yaw,pitch]); look=np.array([np.sin(yaw)*np.cos(pitch),np.sin(pitch),np.cos(yaw)*np.cos(pitch)]); right=np.array([np.cos(yaw),0,-np.sin(yaw)]); up=np.cross(look,right);R=np.array([right,up,look]); allv=np.vstack([g.vertices@R.T for g,mat in meshes]); mi=allv.min(0);ma=allv.max(0);cen=(mi+ma)/2;W=900;scale=760/max((ma-mi)[:2]);
    yy,xx=np.mgrid[:W,:W]; shade=np.exp(-((xx-W*.5)**2+(yy-W*.46)**2)/(W*.42)**2);img=np.zeros((W,W,3),float);img[:]=np.array([8,16,31])+shade[:,:,None]*np.array([10,25,43]);dep=np.full((W,W),-1e8)
    for g,mat in meshes:
        v=g.vertices@R.T; v[:,0]=(v[:,0]-cen[0])*scale+W/2;v[:,1]=W/2-(v[:,1]-cen[1])*scale; normals=g.vertex_normals@R.T; color=(g.visual.vertex_colors if hasattr(g.visual,"vertex_colors") else g.visual.vertex_attributes["color"])[:,:3].astype(float);raster(v,g.faces.astype(np.int64),color,normals,.32 if mat=='Eyes' else 0.,img,dep)
    return Image.fromarray(np.uint8(np.clip(img,0,255))).resize((720,720),Image.Resampling.LANCZOS)

def check(parts,path,j,kind):
    s=tm.load(path,force='scene'); b=s.bounds; dims=b[1]-b[0]; tris=sum(len(g.faces) for g in s.geometry.values()); mats=j['materials']; nodes={n['name']:n for n in j['nodes'] if 'name' in n}; parents={j['nodes'][i]['name']:n.get('name') for n in j['nodes'] for i in n.get('children',[])}; required=set(parts); chain=all(parents.get(k)==parent for k,(_,_,parent,_) in parts.items() if parent is not None); closed=all(g.is_watertight for g in s.geometry.values()); outward=all(g.is_winding_consistent and g.volume>0 for g in s.geometry.values()); checks={'nodes':required.issubset(set(nodes)), 'budget':(12000<=tris<=18000 if kind=='body' else 4000<=tris<=7000),'y=0':abs(b[0,1])<.01,'size':abs((max(dims[[0,2]]) if kind=='body' else dims[1])-1)<.02,'materials':len(mats)<=(8 if kind=='body' else 5) and all('metallicFactor' in m['pbrMetallicRoughness'] for m in mats),'normals':all('NORMAL' in p['attributes'] for m in j['meshes'] for p in m['primitives']),'closed':closed,'outward':outward,'hierarchy':chain};return {'triangles':tris,'bounds':b.tolist(),'checks':checks,'materials':mats,'nodes':{k:{'parent':parents.get(k),'translation':nodes[k].get('translation',np.array(nodes[k].get('matrix',np.eye(4).flatten())).reshape(4,4).T[:3,3].tolist())} for k in parts}}

if __name__=='__main__':
    results={}
    for name,parts,kind,axis,views in [('kraken-mega',body(),'body','wide',[(26,32,0,'32'),(0,0,0,'frente')]),('kraken-tentaculo',tentacle(),'tentacle','height',[(25,32,0,'reposo'),(65,32,12,'curva'),(65,32,16,'golpe')])]:
        path,j,_,_=export(parts,name,1,axis); report=check(parts,path,j,kind); print(name,report['triangles'],report['checks'],report['bounds'],flush=True);results[name]=report
        for yaw,pitch,pose,suffix in views:
            im=render(parts,path,yaw,pitch,pose);im.save(os.path.join(D,f'{name}-{suffix}.png'))
    json.dump(results,open(os.path.join(D,'verificacion.json'),'w'),indent=2,default=lambda x: x.item() if hasattr(x,"item") else str(x)); 
