import * as T from 'three'
import {V,PI,sin,cos,rng,group,mesh,pack,ball} from './model.js'
import {assets,finish} from './workshop.js'
import {loft} from './skycraft.js'
export const breeze={value:0}
let bark,leaf,rock
function materials(){
 if(leaf)return
 const map=assets.bark
 map.wrapS=map.wrapT=T.RepeatWrapping
 bark=finish(0xdcc9bd,.018,.95,{map,bumpMap:map,bumpScale:.082})
 rock=finish(0xffffff,.014,.932,{vertexColors:true,bumpMap:map,bumpScale:.067})
 const spray=assets.spray
 spray.anisotropy=4
 leaf=finish(0xffffff,.0,.88,{map:spray,vertexColors:true,alphaTest:.395})
 leaf.userData.canopy=true
 leaf.onBeforeCompile=s=>{
  s.uniforms.clockGrove=breeze
  s.vertexShader='uniform float clockGrove; attribute float tip; varying float airy;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 p=mat3(modelMatrix)*position;
   float t=clockGrove*1.41-p.x*.86+.53*p.y+.76*p.z;
   float wave=.047*sin(t)+.023*sin(2.3*t+p.y);
   transformed.x+=tip*(wave+.054*sin(clockGrove+p.y*.92));
   transformed.y+=tip*(.049*cos(t)+.022*sin(t*2.3));
   transformed.z+=tip*.05*cos(t-.72);
   airy=tip;
  `)
  s.fragmentShader='varying float airy;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   // Sunlit edges transmit more light than the woody base of a shoot.
   float back=clamp(dot(normalize(-vViewPosition),(viewMatrix*vec4(.42,.56,-.78,0.)).xyz),0.,1.);
   outgoingLight=outgoingLight*.78+diffuseColor.rgb*(.171+.164*airy);
   outgoingLight+=diffuseColor.rgb*vec3(.61,.386,.174)*pow(back,3.)*(.18+.82*airy);
   #include <opaque_fragment>`)
 }
}
const up=V(0,1,0)
const radial=(a,r,y)=>V(cos(a)*r,y,sin(a)*r)
function sprigs(g,type,r){
 const coords=[],normals=[],st=[],color=[],tris=[],tips=[]
 const root=[.37,.34,.397,.37][type]
 function add(base,az,tilt,length,w,shade,species=type){
  const offset=coords.length/3
  const U=radial(az-PI/2,1,0),D=radial(az,cos(tilt),sin(tilt)),out=V().crossVectors(U,D)
  const roll=(r()-.5)*1.64
  U.applyAxisAngle(D,roll);out.applyAxisAngle(D,roll)
  const tint=new T.Color([0xffb793,0xffdf8f,0x98cdbd,0xffc1c6][species]).lerp(new T.Color(1,1,1),r()*.62)
  const flip=r()>.5?1:-1
  for(let j=0;j<4;j++)for(let k=0;k<4;k++){
   const u=k/3,v=j/3,l=(u-root)*flip
   const bend=sin(v*PI)*.115-.225*l*l
   const p=base.clone().addScaledVector(D,v*length).addScaledVector(U,w*l).addScaledVector(out,bend*length)
   coords.push(p.x,p.y,p.z)
   const n=out.clone().multiplyScalar(.28).addScaledVector(up,.94-v*.22).addScaledVector(U,l*.94).addScaledVector(D,.43*v).normalize()
   normals.push(n.x,n.y,n.z)
   st.push(.5*(species%2)+.005+u*.49,(species<2?.5:0)+.008+v*.484)
   const light=shade*(.45+.66*v)
   color.push(tint.r*light,tint.g*light,tint.b*light)
   tips.push(v*v)
   const d=offset+j*4+k
   if(j*k>0)tris.push(d-5,d-4,d,d-5,d,d-1)
  }
 }
 function finishTree(){
  const geom=new T.BufferGeometry()
  for(const [k,values,n] of [['position',coords,3],['normal',normals,3],['uv',st,2],['color',color,3],['tip',tips,1]])
   geom.setAttribute(k,new T.Float32BufferAttribute(values,n))
  geom.setIndex(tris)
  const o=mesh(g,geom,leaf)
  o.castShadow=true
  return o
 }
 return {add,finishTree}
}
export function tree(seed){
 materials()
 const type=seed%4,r=rng(9102+seed*731),pine=type===2,flower=type===3,fan=type===1
 const g=group(),canopy=sprigs(g,type,r),variant=seed>=4
 // Transport a non-circular section along the centre line. The texture
 // follows the grain through each bend instead of projecting onto the tree.
 function limb(path,radii,n=7,k=6){
  const o=loft(g,bark,path.map((p,i)=>[p.x,p.y,p.z,radii[i]]),n,k)
  const pos=o.geometry.attributes.position,uv=o.geometry.attributes.uv
  const seam=r(),scale=Math.min(1.36,radii[0]*2.68),len=path.slice(1).reduce((s,p,j)=>s+p.distanceTo(path[j]),0)
  for(let i=0;i<pos.count;i++){
   const t=uv.getX(i),v=uv.getY(i),a=2*PI*v
   uv.setXY(i,seam+scale*v,t*len/2.1)
   if(k>=9){
    const d=(.026*sin(5*a+7*t)+.039*cos(3*a-8*t))*(1-t)
    pos.setXYZ(i,pos.getX(i)+d*sin(a),pos.getY(i),pos.getZ(i)+d*cos(a))
   }
  }
  if(k>=9)o.geometry.computeVertexNormals()
 }
 const h=(pine?7.6:fan?9.22:flower?6.42:7.31)*(variant?1:.928)
 const lean=(pine?1.92:fan?.482:1.216)*(variant?-1:1)
 const points=[V(-.22,-4,0),V(0,0,0),V(lean*.47,.19*h,.12),V(lean*.21,.35*h,.48),V(lean*.72,.54*h,.17),V(lean*.88,.67*h,-.12),V(lean*.78,.83*h,.01),V(lean,h,-.12)]
 const trunk=new T.CatmullRomCurve3(points,false,'catmullrom',.42)
 limb(points,[.94,.64,.452,.392,.293,.197,.12,.024],32,15)
 // A broken granite outcrop supports the roots. Surface colour follows
 // slope and height, with moss on the upward-facing ledges.
 const stoneRng=rng(seed*28+42)
 function crag(cx,cy,cz,radius,h){
  const geo=new T.SphereGeometry(1,15,12),pos=geo.attributes.position
  const colors=[]
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   const fracture=sin(x*8+z*3+cx)*cos(z*9+.5*y)+.52*sin(19*z+11*x)
   const width=radius*(1+.074*fracture)
   const alt=cy-h*(1-y)**2*.53+.092*fracture
   pos.setXYZ(i,cx+x*width+.086*sin(y*9+cz),alt,cz+z*width)
   const light=.86+.143*fracture+.08*sin(z*27+y*8)
   const shade=new T.Color(0x455860).lerp(new T.Color(0x91a09a),Math.max(0,.27+y*.49+.106*fracture))
   shade.lerp(new T.Color(0x5c7543),T.MathUtils.smoothstep(y+.079*fracture,.49,.81)).multiplyScalar(light)
   colors.push(...shade.toArray())
  }
  geo.computeVertexNormals()
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh(g,geo,rock)
 }
 crag(0,.17,0,3.27,6.31)
 for(let i=0;i<9;i++){
  const a=i*2.4,d=2.07+stoneRng()*.42
  crag(cos(a)*d,-.26-stoneRng()*.51,sin(a)*d,.83+stoneRng()*.58,4.85)
  limb([trunk.getPoint(.238),radial(a,.53,.39),radial(a+.22,1.42,.093),radial(a,2.23,-.481)],[.185,.174,.084,.008],8,7)
 }
 for(let j=0;j<62;j++){
  const a=j*2.4,d=1.07+stoneRng()*1.3
  canopy.add(radial(a,d,.13-.32*(d-1)),a+stoneRng(),.42+stoneRng()*.91,.35+stoneRng()*.55,.72,.676,2)
 }
 const count=pine?11:fan?17:14
 for(let j=0;j<count;j++){
  const u=j/(count-1),az=j*2.4+(variant?.42:1.12)+r()*.4
  const P=trunk.getPoint(.324+u*.665)
  const spread=(pine?4.48:fan?2.98:3.72)*(1-.71*u**1.85)*(.81+.33*r())
  const rise=(pine?.55:fan?2.61:1.62)*(.75+r()*.51)*(1-.39*u)
  const A=P.clone().add(radial(az-.21,spread*.31,rise*.43))
  const B=P.clone().add(radial(az+.137,spread*.691,rise*.59-.13))
  const C=P.clone().add(radial(az,spread,rise))
  const thick=(pine?.184:.142)*(1-.55*u)
  limb([P,A,B,C],[thick,thick*.84,thick*.48,.027],10,8)
  for(let l=0;l<5;l++){
   const a=az+(l%2?-1:1)*(.57+r()*.69)*(l===4?.25:1)
   const fork=new T.CatmullRomCurve3([P,A,B,C]).getPoint(.405+.142*l)
   const rad=(.58+r()*.72)*(pine?1.19:.91)
   const E=fork.clone().add(radial(a,rad,pine?.33:.51+r()*.6))
   const F=fork.clone().lerp(E,.59).add(radial(a-.81,.19,.02))
   limb([fork,F,E],[thick*.442,.041,.008],5,5)
   for(let k=0;k<3;k++){
    const head=a+1.046*(k-1)+r()*.41
    const end=E.clone().add(radial(head,.39+r()*.49,pine?.18:.21+r()*.32))
    limb([E.clone().lerp(F,.335),E,end],[.022,.017,.003],4,4)
    for(let n=0;n<3;n++){
     const sprout=E.clone().lerp(end,.19+.375*n)
     const v=head+(n-1)*.94+r()*.49
     const t=(pine?.18:fan?.61:.28)+r()*(pine?.8:1.12)-.28
     const L=(pine?.998:flower?.79:1.03)*(.738+r()*.61)
     canopy.add(sprout,v,t,L,L*(pine?1.24:.97),(.66+.41*u+.17*k)*(.74+.41*r()))
    }
   }
  }
 }
 pack(g)
 canopy.finishTree()
 return g
}
