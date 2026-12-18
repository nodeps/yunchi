import * as T from 'three'
import {V,PI,sin,cos,mesh,pack} from './model.js'

export const up=V(0,1,0), zAxis=V(0,0,1)
const m=new T.Matrix4()
export function align(node,forward,roll=0){
 const side=V().crossVectors(forward,up).normalize()
 const normal=V().crossVectors(side,forward)
 node.quaternion.setFromRotationMatrix(m.makeBasis(forward,normal,side))
 if(roll)node.rotateX(roll)
}

// The same directional light illuminates the road, the scales and each vane.
// A grazing highlight and a small amount of warm atmospheric scatter keep
// silhouettes legible at the far end of each orbit.
export function skyMaterial(config={},fire=false){
 let mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.45,metalness:.09,fog:false,...config})
 mat.customProgramCacheKey=()=>fire?'plumes':'jade'
 mat.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 viewDir=normalize(vViewPosition);
 vec3 sunward=normalize((viewMatrix*vec4(.42,.56,-.78,0.)).xyz);
 float edge=pow(1.0-clamp(dot(normal,viewDir),0.,1.),2.4);
 float rim=0.28+0.94*smoothstep(-0.66,0.33,dot(sunward,normal));
 outgoingLight+=edge*rim*vec3(1.,.631,.215)*${fire?'0.58':'0.69'};
 outgoingLight+=diffuseColor.rgb*${fire?'0.20':'0.105'};
 outgoingLight=mix(outgoingLight,vec3(1.,.755,.47),smoothstep(37.,102.,length(vViewPosition))*.113);
 #include <opaque_fragment>`)
 }
 return mat
}
let skin,flame
export function fixed(node,fire=false){
 pack(node)
 skin??=skyMaterial({vertexColors:true})
 flame??=skyMaterial({vertexColors:true},true)
 for(let o of node.children){
 if(o.material.isMeshStandardMaterial&&!o.material.map)o.material=fire?flame:skin
 o.castShadow=o.receiveShadow=false
 }
 return node
}

// A generalized elliptical loft. Width and height of every cross section
// vary independently; horn tips, talons and locks of hair taper to a point.
export function loft(parent,color,keys,n=14,k=9){
 const path=new T.CatmullRomCurve3(keys.map(p=>V(...p.slice(0,3))))
 const pos=[],uv=[],idx=[]
 let side=V(0,0,1)
 for(let i=0;i<=n;i++){
 const u=i/n,f=u*(keys.length-1),j=Math.min(keys.length-2,Math.floor(f)),a=f-j
 const P=path.getPoint(u),D=path.getTangent(u)
 if(Math.abs(D.dot(side))>.998)side=V(1,0,0)
 let N=V().crossVectors(side,D).normalize()
 side.crossVectors(D,N).normalize()
 let r=keys[j][3]*(1-a)+keys[j+1][3]*a
 let w=(keys[j][4]??keys[j][3])*(1-a)+(keys[j+1][4]??keys[j+1][3])*a
 for(let t=0;t<k;t++){
 let A=t*2*PI/k,B=P.clone().addScaledVector(N,r*cos(A)).addScaledVector(side,w*sin(A))
 pos.push(B.x,B.y,B.z);uv.push(u,t/k)
 if(i){let h=i*k+t,l=i*k+(t+1)%k;idx.push(h-k,l-k,h,l-k,l,h)}
 }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return mesh(parent,g,color)
}

export function grid(parent,material,rows,cols,reverse=false){
 const geom=new T.BufferGeometry(),count=(rows+1)*(cols+1),uv=[],ix=[]
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
 uv.push(j/cols,i/rows)
 if(i&&j){
 const d=i*(cols+1)+j,a=d-cols-2,b=a+1,c=d-1
 if(reverse)ix.push(a,c,b,b,c,d)
 else ix.push(a,b,c,b,d,c)
 }
 }
 let pos=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
 geom.setAttribute('position',pos);geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geom.setIndex(ix)
 let o=mesh(parent,geom,material)
 o.frustumCulled=false;o.castShadow=o.receiveShadow=false
 return {o,geom,pos,finish(){pos.needsUpdate=true;geom.computeVertexNormals()}}
}
