import json,struct,io,gzip,base64
from pathlib import Path
import numpy as np
from PIL import Image
f=open('vita.vrm','rb');f.read(12);l,t=struct.unpack('<II',f.read(8));g=json.loads(f.read(l));v=g['extensions']['VRM'];l,t=struct.unpack('<II',f.read(8));buf=f.read(l)
assert v['meta']['licenseName']=='CC0'
def arr(k):
 a=g['accessors'][k];b=g['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];dt={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']];assert 'byteStride' not in b;return np.frombuffer(buf,dtype=dt,offset=b.get('byteOffset',0)+a.get('byteOffset',0),count=a['count']*n).reshape(-1,n)
out=bytearray()
def put(data):
 while len(out)%4:out.append(0)
 start=len(out);out.extend(data);return [start,len(data)]
def data(a,dtype):return put(np.array(a,dtype=dtype).tobytes())
meshes=[]
for mi,m in enumerate(g['meshes']):
 p=m['primitives'][0];a=p['attributes'];pos=arr(a['POSITION']);norm=arr(a['NORMAL']);uv=arr(a['TEXCOORD_0']);j=arr(a['JOINTS_0']);w=arr(a['WEIGHTS_0']);n=len(pos)
 # Quantized vertex attributes keep model fidelity while reducing downloads.
 parts=[]
 for mat in sorted(set(p['material'] for p in m['primitives'])):
  idx=np.concatenate([arr(p['indices']).ravel() for p in m['primitives'] if p['material']==mat]);parts.append({'mat':mat,'idx':data(idx,'<u2'),'count':len(idx)})
 pack={'n':n,'pos':data(pos*16000,'<i2'),'norm':data(np.clip(norm,-1,1)*127,'i1'),'uv':data(np.clip(uv,0,1)*65535,'<u2'),'j':data(j,'u1'),'w':data(np.clip(w,0,1)*255+.5,'u1'),'parts':parts}
 if mi==0:
  for name,index in [('blink',12),('talk',29)]:pack[name]=data(arr(p['targets'][index]['POSITION'])*16000,'<i2')
 meshes.append(pack)
mats=[]
for i,m in enumerate(g['materials']):
 p=v['materialProperties'][i];im=g['images'][g['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];b=g['bufferViews'][im['bufferView']];img=Image.open(io.BytesIO(buf[b.get('byteOffset',0):b.get('byteOffset',0)+b['byteLength']])).convert('RGBA')
 size=1024 if i in [7,9,10,11,12,13,14,15] else 512
 img.thumbnail((size,size),Image.Resampling.LANCZOS)
 # Most textures have large transparent areas; WebP preserves the alpha mask.
 stream=io.BytesIO();img.save(stream,format='WEBP',quality=88,method=6);mats.append({'name':m['name'],'image':put(stream.getvalue()),'col':p['vectorProperties']['_Color'],'shade':p['vectorProperties']['_ShadeColor'],'alpha':m.get('alphaMode','OPAQUE'),'cut':p['floatProperties'].get('_Cutoff',.5)})
parent=[-1]*len(g['nodes'])
for i,n in enumerate(g['nodes']):
 for k in n.get('children',[]): parent[k]=i
h={'name':'Vita','license':'CC0','source':'https://github.com/madjin/vrm-samples/blob/master/vroid/beta/Vita.vrm','nodes':[{'name':n.get('name',''),'parent':parent[i],'t':n.get('translation',[0,0,0])} for i,n in enumerate(g['nodes'])],'bones':{b['bone']:b['node'] for b in v['humanoid']['humanBones']},'joints':g['skins'][0]['joints'],'bind':data(arr(g['skins'][0]['inverseBindMatrices']),'<f4'),'meshes':meshes,'mats':mats}
raw=gzip.compress(bytes(out),compresslevel=9,mtime=0)
chunks=[raw[i:i+140000] for i in range(0,len(raw),140000)]
h['chunks']=len(chunks)
Path('dist/vita-meta.js').write_text('const VITA_META='+json.dumps(h,separators=(',',':'))+';\n')
for i,c in enumerate(chunks):Path(f'dist/vita-{i}.bin').write_bytes(c)
print('raw',len(out),'gzip',len(raw),'chunks',len(chunks),'triangles',sum(p['count']//3 for m in meshes for p in m['parts']))
