import * as T from 'three'
import {mesh,V,sin,cos,PI,group,cyl,iron,mat,ball,pack} from './model.js'
import {form,hide,bronze,gilt} from './workshop.js'
import {grid,loft} from './skycraft.js'

// In bind space the horse faces -Z. A smooth union of tapered sections
// retains the outlines of the scapula and thigh under one continuous skin.
function smooth(a,b,k){
 const u=Math.max(0,k-Math.abs(a-b))
 return Math.min(a,b)-u*u/(4*k)
}
function oval(x,y,z,a,b,c){
 return (Math.sqrt((x/a)**2+(y/b)**2+(z/c)**2)-1)*Math.min(a,b,c)
}
function section(y,rows){
 if(y<=rows[0][0]||y>=rows.at(-1)[0])return null
 let j=1
 while(rows[j][0]<y)j++
 const b=rows[j-1],c=rows[j],a=rows[j-2]||b,d=rows[j+1]||c
 const u=(y-b[0])/(c[0]-b[0])
 return b.map((v,i)=>v+(c[i]-v)*u*u*(3-2*u)+.5*u*(1-u)*((c[i]-a[i])*(1-u)-(d[i]-b[i])*u))
}
const chest=[
 [-1.07,1.39,.005,.016],[-.965,1.4,.23,.321],[-.716,1.411,.387,.47],[-.418,1.408,.408,.501],[-.07,1.378,.431,.455],[.28,1.397,.379,.389],[.56,1.422,.403,.434],[.737,1.455,.411,.431],[.95,1.46,.335,.383],[1.086,1.485,.195,.245],[1.142,1.48,.01,.007]]
const throat=[
 [1.19,-.711,.079,.083],[1.421,-.697,.318,.36],[1.634,-.718,.347,.404],[1.78,-.73,.287,.398],[1.977,-.768,.227,.322],[2.18,-.852,.188,.254],[2.378,-1,.173,.211],[2.49,-1.091,.124,.118],[2.536,-1.09,.005,.005]]
const front=[
 [.129,-.656,.012,.015],[.172,-.658,.073,.069],[.241,-.619,.077,.083],[.333,-.635,.052,.056],[.512,-.648,.054,.059],[.639,-.643,.077,.09],[.725,-.657,.071,.083],[.841,-.602,.095,.115],[.985,-.552,.112,.141],[1.114,-.56,.153,.171],[1.29,-.664,.158,.196],[1.427,-.721,.169,.199],[1.6,-.638,.138,.185],[1.81,-.477,.013,.016]]
const back=[
 [.127,.57,.012,.01],[.17,.577,.069,.064],[.238,.61,.072,.084],[.33,.636,.052,.056],[.511,.68,.057,.067],[.681,.699,.082,.094],[.764,.656,.081,.108],[.893,.562,.112,.15],[1.016,.49,.157,.181],[1.141,.517,.18,.251],[1.299,.663,.201,.313],[1.481,.714,.213,.366],[1.672,.719,.179,.301],[1.82,.697,.112,.176],[1.88,.682,.016,.031]]
const {smoothstep}=T.MathUtils
const skins=[]
function sculpt(hero){
 const index=hero?1:0
 if(skins[index])return skins[index]
 const h=hero?.024:.048,mid=hero?24:12,frontEdge=hero?57:29,nx=mid*2+1,ny=hero?110:56,nz=hero?111:56,plane=nx*ny
 const dist=new Float32Array(plane*nz),ids=new Uint32Array(dist.length)
 const step=[1,nx,plane],corner=[0,1,nx,nx+1,plane,plane+1,plane+nx,plane+nx+1]
 const pos=[],uv=[],tint=[],bones=[],weights=[],faces=[]
 const levels=Array.from({length:ny},(_,j)=>[throat,front,back].map(rows=>section(j*h,rows)))
 for(let k=0;k<nz;k++){
  const z=(k-frontEdge)*h,R=section(z,chest)
  for(let j=0;j<ny;j++){
   const y=j*h,[N,F,B]=levels[j]
   for(let i=0;i<nx;i++){
    const x=Math.abs(i-mid)*h
    let d=R?oval(x,y-R[1],0,R[2],R[3],1):1
    if(N)d=smooth(d,oval(x,0,z-N[1],N[2],1,N[3]),.113)
    if(y>1.36&&z<-.31){
     // brachiocephalic muscle running up the lateral neck
     const u=y-1.87,v=z+.84
     d=smooth(d,oval(x-.236+.224*u,u*.89-v*.456,v*.89+u*.456,.057,.447,.113),.039)
    }
    if(F)d=smooth(d,oval(x-.249,0,z-F[1],F[2],1,F[3]),.082)
    if(B)d=smooth(d,oval(x-.236,0,z-B[1],B[2],1,B[3]),.091)
    if(y>1.11&&z>.41)d=smooth(d,oval(x-.184,y-1.492,z-.87,.195,.346,.279),.068)
    dist[k*plane+j*nx+i]=d
   }
  }
 }
 // Surface nets. One vertex per boundary cell at the mean of its
 // interpolated edge crossings. Quad winding follows the field gradient.
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  const p=i+j*nx+k*plane
  let mask=0
  for(let c=0;c<8;c++)if(dist[p+corner[c]]<0)mask|=1<<c
  if(!mask||mask===255)continue
  let X=0,Y=0,Z=0,n=0
  for(let a=0;a<3;a++)for(let c=0;c<8;c++){
   if(c&(1<<a))continue
   const m=p+corner[c],s=dist[m],e=dist[m+step[a]]
   if((s<0)===(e<0))continue
   const f=s/(s-e)
   X+=(c&1)+(a===0?f:0);Y+=((c>>1)&1)+(a===1?f:0);Z+=(c>>2)+(a===2?f:0);n++
  }
  const x=(i-mid+X/n)*h,y=(j+Y/n)*h,z=(k-frontEdge+Z/n)*h
  ids[p]=pos.length/3
  pos.push(x,y,z);uv.push(.5+.389*z+.05*x,1-y*.378)
  const leg=(z>0?2:0)+(x>0?1:0)
  const joint=1+leg*2
  const limb=(1-smoothstep(y,1.018,1.565)) * smoothstep(Math.abs(z),.179,.466) * smoothstep(Math.abs(x),.02,.144)
  const bend=1-smoothstep(y,.587,.802)
  bones.push(0,joint,joint+1,0);weights.push(1-limb,limb*(1-bend),limb*bend,0)
  const value=(.27+.73*smoothstep(y,.38,1.1))*(.69+.34*smoothstep(y,.93,1.7))*(1-.18*smoothstep(y,2,2.51))
  tint.push(value,value*.976,value*.955)
  for(let a=0;a<3;a++){
   if((dist[p]<0)===(dist[p+step[a]]<0))continue
   const b=step[(a+1)%3],c=step[(a+2)%3]
   const A=ids[p],B=ids[p-b],C=ids[p-b-c],D=ids[p-c]
   if(dist[p]<0)faces.push(A,B,C,A,C,D)
   else faces.push(A,D,C,A,C,B)
  }
 }
 const g=new T.BufferGeometry()
 for(const [name,data,size] of [['position',pos,3],['uv',uv,2],['color',tint,3],['skinWeight',weights,4]])
  g.setAttribute(name,new T.Float32BufferAttribute(data,size))
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4))
 g.setIndex(faces);g.computeVertexNormals()
 skins[index]=g;return g
}

// Gait keys are distance along the ground and height of the fetlock.
// During the weight-bearing part of the stride it follows the passing road.
const foreStride=[[0,-.595,0],[.123,.608,0],[.212,.783,.18],[.383,.493,.481],[.529,-.033,.613],[.742,-.784,.443],[.878,-.973,.228],[1,-.595,0]]
const hindStride=[[0,-.588,0],[.123,.615,0],[.262,1.024,.314],[.42,.59,.464],[.633,-.325,.363],[.804,-.808,.225],[.931,-.803,.099],[1,-.588,0]]
function stepAt(u,hind){
 const rows=hind?hindStride:foreStride
 if(u<.123)return [0,rows[0][1]+u*(2*PI/.642),0]
 return section(u,rows)
}
function gait(leg,phase,run,offset){
 const {hip,shin,foot,a,hind}=leg
 let u=(phase/(2*PI)+a*.056+(hind?.428:0)+1)%1
 const [,z,h]=stepAt(u,hind)
 const dy=Math.max(.36,1.31+offset-.178-run*h)
 const dz=z*run
 const knee=hind?.11:-.011,sign=hind?-1:1
 const L=Math.hypot(.622,knee),M=Math.hypot(.51,knee)
 const distance=Math.min(L+M-.001,Math.hypot(dy,dz))
 const direction=Math.atan2(-dz,dy)
 const adj=Math.acos((L*L+distance*distance-M*M)/(2*L*distance))
 const flex=Math.acos((distance*distance-L*L-M*M)/(2*L*M))
 hip.position.y=1.31-(Math.hypot(dy,dz)-distance)*cos(direction)
 hip.position.z=(hind?.586:-.634)+(Math.hypot(dy,dz)-distance)*(-sin(direction))
 hip.rotation.x=direction+sign*adj+Math.atan2(knee,.622)
 shin.rotation.x=-sign*flex-Math.atan2(knee,.622)-Math.atan2(knee,.51)
 foot.rotation.x=-hip.rotation.x-shin.rotation.x+run*h*(hind?-1.3:-1.96)
}
export function warhorse(body,coat,red,hero){
 const root=new T.Bone(),bones=[root],legs=[]
 for(let hind of [0,1])for(let a of [-1,1]){
  const hip=new T.Bone(),shin=new T.Bone(),knee=hind?.11:-.011
  root.add(hip);hip.add(shin);bones.push(hip,shin)
  hip.position.set(a*(hind?.236:.249),1.31,hind?.586:-.634)
  shin.position.set(0,-.622,knee)
  const foot=group(shin,0,-.51,-knee)
  form(foot,iron,'y',[[0,-.178,-.056,.131,.099],[0,-.142,-.051,.128,.097],[0,-.083,-.027,.098,.084],[0,-.049,-.017,.084,.073]],8,18)
  if(hero)form(foot,coat,'y',[[0,-.068,-.023,.091,.079],[0,-.009,.001,.074,.07],[0,.041,.009,.06,.06]],6,14)
  if(hero){
  pack(foot)
  const boot=group(shin,0,-.354,hind?-.052:.024)
  boot.rotation.x=hind?.23:-.057
  cyl(boot,red,0,0,0,.072,.069,.105,14)
  for(let y of [-.048,.048])cyl(boot,gilt,0,y,0,.074,.074,.014,14)
  ball(boot,bronze,a*.069,0,0,.013,.033,.033)
  pack(boot)
  }
  legs.push({hip,shin,foot,a,hind})
 }
 const material=mat(coat).clone()
 material.vertexColors=true;material.onBeforeCompile=mat(coat).onBeforeCompile
 const m=new T.SkinnedMesh(sculpt(hero),material)
 m.add(root);m.bind(new T.Skeleton(bones));m.frustumCulled=false
 m.castShadow=m.receiveShadow=true
 body.add(m)
 return (phase,run,offset)=>{for(const l of legs)gait(l,phase,run,offset)}
}

export function rein(parent,frame,body,face,side,a){
 const A=V(),B=V(),C=V(),D=V(),point=V()
 const curve=new T.CatmullRomCurve3([A,B,C,D])
 const {pos,finish,o}=grid(parent,hide,25,6,true)
 o.castShadow=true
 return (t,run)=>{
  A.set(a*.158,-.377,-.465).applyQuaternion(face.quaternion).add(face.position).add(body.position)
  D.set(side*.426,1.59,-.71).applyQuaternion(frame.quaternion).add(frame.position)
  B.set(a*.487,1.808-.036*(1-run),-.39).add(body.position)
  C.set(a*.553,1.694+.067*run,.823).add(body.position)
  for(let j=0;j<=25;j++){
   let u=j/25
   curve.getPoint(u,point)
   point.y+=sin(PI*u)*(.019*sin(7*t-11*u)-.047*(1-run))
   for(let k=0;k<=6;k++){
    const w=k*PI/3
    pos.setXYZ(j*7+k,point.x+.011*cos(w),point.y+.018*sin(w),point.z)
   }
  }
  finish()
 }
}

// Clumps are lofted along the direction of growth. Their longitudinal UV
// is also the weight of the wind field, so roots cannot slide on the skin.
export function groom(body,random,id=0){
 const mane=group(body),tail=group(body,0,1.713,1.043)
 const colors=id===2?[0x643e2b,0xa16637,0x664025,0x845034,0x4b2823,0x9d6741]:[0x200f0f,0x3b1913,0x150c12,0x371613,0x251016,0x52241c]
 const tufts=id?53:121
 for(let i=0;i<tufts;i++){
  const u=i/tufts,a=random()<.77?1:-1,l=.54+random()*.61
  const y=2.518-u*.634,z=-.896+.48*u+.044*sin(3.1*u)
  const w=(id?.03:.022)+random()*.025,dx=(.174+.112*u)*a
  const curl=.045*sin(i*1.61)
  loft(mane,colors[i%6],[[0,y-.068,z,w],[.018*a,y+.071,z+.063,w*1.15],[dx*.41,y+.061,z+.119,w],[dx*.88,y-.104*l,z+.131+curl,.73*w],[dx,y-.248*l,z+.142+curl,.46*w],[dx*.94,y-.351*l,z+.226+curl,.001]],id?8:13,5)
 }
 for(let i=0;i<(id?24:76);i++){
  const a=(random()-.5)*.254,z=random()*.197,l=.68+random()*.623
  const w=.017+random()*.027
  loft(tail,colors[i%6],[[a*.24,.033,.006,w],[a*.61,-.07,.149+z*.36,w*1.08],[a,-.309,.236+z,w],[a*.7-.031,-l*.68,.263+z,.72*w],[a*1.12,-l*.94,.397+z,.41*w],[a*1.39+.013,-l,.492+z,.001]],id?8:16,5)
 }
 const wind=new T.Vector2()
 for(let part of [mane,tail]){
  pack(part)
  const hair=part.children[0],depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  hair.material=hair.material.clone();hair.material.roughness=.45
  hair.customDepthMaterial=depth
  for(const m of [hair.material,depth]){
   m.customProgramCacheKey=()=>part===mane?'crestWaves':'sweepWaves'
   m.onBeforeCompile=s=>{
    s.uniforms.wind={value:wind}
    s.vertexShader='uniform vec2 wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float u=uv.x, w=u*u, speed=wind.y;
     float q=wind.x*5.2-u*4.+position.x*6.+position.z*5.;
     ${part===mane?`
      transformed.z+=w*(.031*sin(q)+.194*speed);
      transformed.y+=w*(.029*cos(q)+speed*(.076+.041*sin(1.7*q)));
      transformed.x+=w*.019*cos(q);
     `:`
      transformed.x+=w*(.133+.068*speed)*sin(q);
      transformed.y+=w*(.06+.092*speed)*sin(q+1.98);
      transformed.z+=w*.12*speed;
     `}
    `)
   }
  }
 }
 return (t,run)=>{
  wind.set(t,run)
  tail.rotation.x=-.063-.57*run+.048*sin(t*4)
  tail.rotation.z=.123*sin(3.16*t)
 }
}
