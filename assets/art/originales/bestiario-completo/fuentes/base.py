import numpy as np,json,struct
from scipy.spatial.transform import Rotation as R
names=['estrella','langosta','pez-leon','narval','foca','pez-igneo','tortuga-volcanica','rape','medusa-fantasma','marinero','raya']
def read(n,folder='faro/assets/models/v3'):
 b=open(f'{folder}/enemigo-{n}.glb','rb').read()
 x=20+int.from_bytes(b[12:16],'little')
 return json.loads(b[20:x]),bytearray(b[x+8:])
def arr(g,b,i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']]
 return np.frombuffer(b,{5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']],count=a['count']*dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)[a['type']],offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],-1)
pending=['sardina','anguila','pez-globo','tortuga','ermitano','caballito']+names
full=['tiburon','cangrejo','medusa','dragon-algas']+pending
