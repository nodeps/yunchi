import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const PI=Math.PI, sin=Math.sin, cos=Math.cos, V=(...v)=>new T.Vector3(...v)
export function group(g,x=0,y=0,z=0){const o=new T.Group();g?.add(o);o.position.set(x,y,z);return o}
const mats=new Map(),geo=new Map(),c=(key,fn)=>{if(!geo.has(key))geo.set(key,fn());return geo.get(key)}
export function mat(col){
 if(col?.isMaterial)return col
 if(!mats.has(col))mats.set(col,typeof col=='string'&&col[0]=='!'?new T.MeshBasicMaterial({color:col.slice(1)}):new T.MeshStandardMaterial({color:col,roughness:.65}))
 return mats.get(col)
}
export function mesh(g,geometry,k,x=0,y=0,z=0){let m=new T.Mesh(geometry,mat(k));m.position.set(x,y,z);g.add(m);m.castShadow=m.receiveShadow=true;return m}
export function box(g,k,x,y,z,a,b,d){let m=mesh(g,c('box',()=>new T.BoxGeometry()),k,x,y,z);m.scale.set(a,b,d);return m}
export function ball(g,k,x,y,z,a,b,d,n=10){let m=mesh(g,c('ball'+n,()=>new T.SphereGeometry(1,n,Math.max(5,n*.66|0))),k,x,y,z);m.scale.set(a,b,d);return m}
export function cyl(g,k,x,y,z,rt,rb,h,n=12){return mesh(g,c([rt,rb,h,n].join(),()=>new T.CylinderGeometry(rt,rb,h,n)),k,x,y,z)}
export function rod(g,k,a,b,r,s=r,n=8){let u=V(...a),v=V(...b),d=v.clone().sub(u),m=cyl(g,k,...u.lerp(v,.5).toArray(),s,r,Math.round(d.length()*1000)/1000,n);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m}
export function rope(g,k,pts,r,n=12){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,6,false),k)}
export function ring(g,k,x,y,z,r,b,n=32){return mesh(g,c('r'+[r,b,n],()=>new T.TorusGeometry(r,b,7,n)),k,x,y,z)}
export function surface(g,k,pos,uv,ix){let b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(pos,3));b.setAttribute('uv',new T.Float32BufferAttribute(uv,2));b.setIndex(ix);b.computeVertexNormals();return mesh(g,b,k)}
export function texture(w,h,paint){let a=document.createElement('canvas');a.width=w;a.height=h;paint(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
export function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
const lit=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,side:T.DoubleSide}),unlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
// Pack fixed geometry into a handful of draw calls while keeping animation pivots.
export function pack(g){
 let lists=new Map()
 g.updateWorldMatrix(true,true)
 const inv=g.matrixWorld.clone().invert()
 g.traverse(m=>{if(!m.isMesh)return
 let a=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
 a.applyMatrix4(inv.clone().multiply(m.matrixWorld))
 const k=m.material, dest=k.userData.standalone||k.map||k.transparent?k:k.isMeshBasicMaterial?unlit:lit
 if(dest===lit||dest===unlit){
 let arr=new Float32Array(a.attributes.position.count*3)
 for(let j=0;j<arr.length;j+=3)k.color.toArray(arr,j)
 a.setAttribute('color',new T.BufferAttribute(arr,3))}
 if(!lists.has(dest))lists.set(dest,[])
 lists.get(dest).push(a)})
 g.clear()
 lists.forEach((l,m)=>mesh(g,mergeGeometries(l),m))
 return g
}
export const gold=0xe6a54b,hi=0xffdb81,wood=0x492127,iron=0x202531,red=0xaf2220,leather=0x331c1b
export function emblem(ctx,x,y,r){
 ctx.save();ctx.translate(x,y);ctx.scale(r,r);ctx.strokeStyle='#ffdf8c';ctx.lineWidth=.045
 for(let i=0;i<8;i++){
 ctx.rotate(PI/4);ctx.beginPath();ctx.moveTo(0,.17);ctx.lineTo(.19,.47);ctx.lineTo(0,.86);ctx.lineTo(-.19,.47);ctx.closePath();ctx.stroke()
 }
 for(let r of [.13,.93,1]){ctx.beginPath();ctx.arc(0,0,r,0,2*PI);ctx.stroke()}
 ctx.restore()
}
