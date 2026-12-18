import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {V,mesh,texture,rng,PI,sin,cos,group,rod,ring,ball} from './model.js'
export const finish=(color,metalness,roughness,details={})=>{
 const m=new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,...details})
 m.userData.standalone=true
 return m
}
export const gilt=finish(0xffbd5e,.76,.265),bronze=finish(0xa95c2d,.64,.37),steel=finish(0x263345,.69,.31),polish=finish(0x551514,.25,.3),hide=finish(0x351419,.09,.58)
export const assets={}
export async function loadFinishes(){
 const loader=new T.TextureLoader()
 await Promise.all(Object.entries({damask:'CAPE_TEX',relief:'PANEL_TEX',mark:'YUFENG_ART',spray:'LEAF_ART',board:'BOARD_ART',bark:'BARK_ART'}).map(async ([key,url])=>{
 const t=await loader.loadAsync(url)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;assets[key]=t
 }))
 assets.carving=finish(0xffffff,.34,.43,{map:assets.relief,bumpMap:assets.relief,bumpScale:.012})
 assets.weave=finish(0xffffff,.075,.64,{map:assets.damask,bumpMap:assets.damask,bumpScale:.003})
}
// Environment radiance for polished fittings. The bright side corresponds to
// the sun over the road, with a cool zenith and a darker broken horizon.
export function sunrise(scene){
 const w=512,h=256,field=new Uint16Array(w*h*4)
 const sun=V(.39,.49,-.78).normalize()
 for(let i=0;i<h;i++)for(let j=0;j<w;j++){
  const a=(j/w-.5)*PI*2,b=(i/h-.5)*PI
  const normal=V(cos(a)*cos(b),sin(b),sin(a)*cos(b))
  const zenith=new T.Color(.11,.51,.76),white=new T.Color(1.3,1.08,.82)
  let y=normal.y,sky=white.lerp(zenith,Math.max(y,0)**.67)
  if(y<.033+.082*cos(9*a)+.09*sin(4*a))sky.setRGB(.051,.067,.072)
  if(y<-.13)sky.setRGB(.28,.195,.16).multiplyScalar(.95+.43*sin(4*a+3*b))
  const spot=Math.max(0,normal.dot(sun))
  const glow=8*spot**24+106*spot**475
  const arch=Math.max(0,cos(a*7)*.84+.17)**4*Math.exp(-Math.abs(y-.04)*7)
  sky.r+=glow+arch*2;sky.g+=.66*glow+arch*.84;sky.b+=.36*glow+arch*.3
  let offset=(i*w+j)*4
  for(const c of [sky.r,sky.g,sky.b,1])field[offset++]=T.DataUtils.toHalfFloat(c)
 }
 const env=new T.DataTexture(field,w,h,T.RGBAFormat,T.HalfFloatType)
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 scene.environment=env;scene.environmentIntensity=.76
}
const cache=new Map()
export function bevel(parent,m,x,y,z,a,b,c,r=.018){
 const key=[a,b,c,r].join()
 if(!cache.has(key))cache.set(key,new RoundedBoxGeometry(a,b,c,1,r))
 return mesh(parent,cache.get(key),m,x,y,z)
}
// Cross-sections along a shared axis are interpolated with smooth cubic
// tangents. The seam normals are welded, even when UVs need a duplicate row.
export function form(parent,material,axis,profile,steps=30,sides=22,sculpt=null){
 let path=new T.CatmullRomCurve3(profile.map(k=>V(k[0],k[1],k[2])) ,false,'catmullrom',.46)
 let radii=new T.CatmullRomCurve3(profile.map(k=>V(k[3],k[4]??k[3],0)),false,'catmullrom',.42)
 let pos=[],uv=[],ix=[]
 for(let i=0;i<=steps;i++){
  const t=i/steps,C=path.getPoint(t),R=radii.getPoint(t)
  for(let j=0;j<=sides;j++){
   const u=j/sides,a=2*PI*u,x=Math.max(.001,R.x)*cos(a),y=Math.max(.001,R.y)*sin(a)
   const v=axis==='z'?V(x,y,0):axis==='x'?V(0,x,y):V(y,0,x)
   v.add(C);if(sculpt)sculpt(v,a,t,C)
   pos.push(v.x,v.y,v.z);uv.push(u,t)
   let d=i*(sides+1)+j
   if(i*j>0)ix.push(d-sides-2,d-sides-1,d,d-sides-2,d,d-1)
  }
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
 let n=g.attributes.normal
 for(let i=0;i<=steps;i++){
 let a=i*(sides+1),b=a+sides,N=V().fromBufferAttribute(n,a).add(V().fromBufferAttribute(n,b)).normalize()
 n.setXYZ(a,N.x,N.y,N.z);n.setXYZ(b,N.x,N.y,N.z)
 }
 return mesh(parent,g,material)
}
export function rosette(parent,x,y,z,r,c=0x137678){
 const g=group(parent,x,y,z)
 ring(g,gilt,0,0,0,r,.091*r,24)
 ring(g,bronze,0,0,0,r*.69,.2*r,20)
 ball(g,c,0,0,r*.09,.586*r,.586*r,.35*r,12)
 for(let j=0;j<8;j++){
 const a=PI*j/4
 ball(g,gilt,r*.795*cos(a),r*.795*sin(a),.141*r,.176*r,.11*r,.13*r,6).rotation.z=a
 }
 return g
}
