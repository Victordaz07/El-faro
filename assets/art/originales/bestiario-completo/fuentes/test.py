from base import *
import base64
models=[]
for n in full:
 g,b=read(n,'pilot');o,ob=read(n);assert b[:len(ob)]==ob
 for k in ['nodes','meshes','skins','materials','textures','images']:assert o[k]==g[k]
 assert g['animations'][0]==o['animations'][0]
 for a,d in zip(g['animations'][-4:],[1,.8,.3,1]):
  for c in a['channels']:
   s=a['samplers'][c['sampler']];t=arr(g,b,s['input']);v=arr(g,b,s['output'])
   assert np.isfinite(v).all() and np.isclose(t[-1],d) and np.all(np.diff(t[:,0])>0)
   if c['target']['path']=='rotation':assert np.allclose(np.linalg.norm(v,axis=1),1)
   if a['name']!='Death':assert np.allclose(v[0],v[-1])
   else:assert np.allclose(v[-1],v[-2])
 models.append(base64.b64encode(open('pilot/enemigo-'+n+'.glb','rb').read()).decode())
 print(n,'OK')
