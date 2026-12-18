import {feathers} from './plumage.js'
import * as T from 'three'
import {V,group,ball,PI,sin,cos,texture,rng} from './model.js'
import {fixed,skyMaterial,align,grid,loft} from './skycraft.js'
const gold=0xffaa19,saffron=0xff6112,rose=0xde101e,crimson=0x961224,cream=0xffe284
const mix=(a,b,u)=>a+(b-a)*u

function firebird(parent){
 const body=group(parent),head=group(parent,1.48,.75,0)
 loft(body,rose,[[-3.16,-.22,0,.04],[-1.75,-.25,0,.68,.73],[-.25,0,0,1.018,.98],[.87,.082,0,.82,.759],[1.48,.6,0,.54,.49],[2.11,1.17,0,.404]],21,18)
 loft(body,saffron,[[-1.87,-.49,0,.29],[-.46,-.599,0,.524,.733],[.73,-.311,0,.544,.71],[1.52,.456,0,.477],[2.21,1.14,0,.331]])
 ball(head,rose,.774,.513,0,.841,.656,.62,20)
 loft(head,gold,[[1.19,.55,0,.316,.368],[1.81,.46,0,.195,.244],[2.09,.26,0,.137,.149],[2.15,.006,0,.006]],14)
 loft(head,0x742516,[[1.23,.284,0,.089,.349],[1.68,.271,0,.057,.204],[2.037,.215,0,.006]])
 for(let side of [-1,1]){
  let z=side;feathers(body,head,side)
  // Fine cheek fan, amber iris and the fine gold leading edge of the beak.
  ball(head,0x430e12,1.158,.61,z*.645,.047,.065,.027,13)
  ball(head,0xfffcdb,1.188,.645,z*.669,.024,.023,.009,9)
  loft(head,0xffdef1,[[1.341,.586,z*.302,.022],[1.657,.54,z*.293,.025],[1.953,.407,z*.187,.013],[2.13,.197,z*.086,.002]],11,5)
  for(let j=0;j<7;j++){
   const u=j/6
   loft(head,j%2?0xffc141:0xffe896,[[1.29,.517-u*.16,z*.431,.022],[.91,.42-u*.21,z*.65,.033],[.188,.54-u*.29,z*.692,.026],[-.83-.63*u,1.16-u*.68,z*.861,.002]],12,5)
  }
  for(let j=0;j<4;j++){
   const u=j/3
   loft(head,j%2?0xffdf63:0xfc7621,[[.64,1.036,z*.309,.051],[-.41,1.69+u*.41,z*.46,.061],[-2.05,2.03+u*.78,z*.811,.043],[-3.22,2.28+u*.66,z*(.93+u*.51),.024],[-3.79-u*.721,2.64+u*.98,z*1.19,.005]],24,6)
  }
  ball(head,0x3e1720,1.056,.597,z*.545,.288,.156,.084,14).rotation.z=-.28
  ball(head,'!#fff183',1.12,.621,z*.613,.113,.085,.032)
  loft(head,cream,[[1.48,.58,z*.32,.079],[1,.823,z*.566,.129],[.29,.942,z*.661,.075],[-.36,1.36,z*.83,.003]])
  for(let j=0;j<5;j++){
   let y=.375-j*.151
   loft(head,[gold,rose,saffron,crimson,cream][j],[[1,y,z*.43,.111],[.081,y-.12,z*.59,.143],[-1.337+.115*j,y+.36-.233*j,z*.65,.011]],10,6)
  }
  // Swept crown sprays and slender trailing legs.
  for(let i=0;i<4;i++){
   let h=1.84+i*.359
   loft(head,[rose,gold,saffron,cream][i],[[.886,1,z*.159,.115],[.089,1.62,z*(.12+i*.123),.142],[-.98,h-.43,z*(.18+i*.165),.083],[-1.74-i*.169,h,z*(.321+i*.198),.01]],15,6)
  }
  loft(body,gold,[[-.36,-.64,z*.44,.164],[-.91,-1.16,z*.351,.129],[-1.731,-1.24,z*.46,.084]])
  for(let i=-1;i<=1;i++)loft(body,0xb76119,[[-1.65,-1.24,z*.46,.078],[-1.998,-1.37,z*(.486+i*.122),.045],[-2.13,-1.63,z*(.48+i*.16),.013]],6,5)
 }
 fixed(body,true);fixed(head,true)
 const crestTime={value:0}
 const crest=skyMaterial({vertexColors:true},true),coat=crest.onBeforeCompile
 crest.customProgramCacheKey=()=>'crownFeathers'
 crest.onBeforeCompile=sh=>{
  coat(sh);sh.uniforms.tC=crestTime
  sh.vertexShader='uniform float tC;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float u=smoothstep(.0,3.9,-position.x);
   transformed.z+=u*.25*cos(3.*tC+position.x*1.31);
   transformed.y+=u*.34*sin(3.4*tC+position.x*1.03+.41*position.z);
  `)
 }
 head.children[0].material=crest
 return t=>{crestTime.value=t;head.rotation.z=-.059+.101*sin(t*1.93);head.rotation.y=.173*sin(t*.99)}
}

// Each flight feather has an arched cross-section, a shaft and tapered vane.
// Paint fine barbs in its own UV space; no part of the bird is a billboard.
function vaneMap(type){
 const rand=rng(79),tail=type===3
 return texture(128,512,(c,w,h)=>{
  let g=c.createLinearGradient(0,512,0,0)
  const palette=[
   ['#761126','#ba0712','#e50e1f','#f52907','#ff9522'],
   ['#9b0822','#df180b','#ff4005','#ffb42a','#fff389'],
   ['#e64608','#ffbf18','#ffec80','#ffaf18','#ff6713'],
   ['#ff850c','#ec220e','#dd0a34','#ff6920','#fff581']
  ][type]
  palette.forEach((v,i)=>g.addColorStop(i/4,v))
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<320;i++){
   c.strokeStyle=rand()>.49?'rgba(255,242,142,.28)':'rgba(126,13,2,.29)'
   let y=rand()*594
   c.beginPath();c.moveTo(64,y);c.lineTo(rand()>.49?128:0,y-rand()*48-39);c.stroke()
  }
  for(let side of [-1,1]){
   const x=64+side*64
   const band=c.createLinearGradient(64,0,x,0)
   band.addColorStop(0,'rgba(107,17,4,.17)');band.addColorStop(.63,'rgba(255,174,34,.08)')
   band.addColorStop(.88,'rgba(255,199,36,.59)');band.addColorStop(1,'#fff79d')
   c.fillStyle=band;c.fillRect(64,0,x-64,h)
  }
  c.fillStyle='#ffe884';c.fillRect(62,12,4,500)
  if(tail){
   for(let [i,k] of ['#ffd83d','#941431','#ffb429','#137e83','#73f3d9'].entries()){
    c.fillStyle=k;c.beginPath();c.ellipse(64,85-i*3,52-i*10,47-i*9,0,0,2*PI);c.fill()
   }
  }
 })
}

function wing(parent,sign,materials){
 const wing=group(parent,.54,.22,0),layers=[]
 for(let layer=0;layer<3;layer++){
  const count=layer===0?24:19,sections=20,cols=8
  const vertices=[],uv=[],ix=[],tint=[],flexion=[]
  for(let i=0;i<count;i++){
   const id=vertices.length/3,u=i/(count-1)
   // Secondary feathers span the forearm; longer primaries fan from the wrist.
   const hand=Math.max(0,(u-.51)/.49)
   const rootSpan=.22+Math.min(1,u*1.89)*4.22+hand*.738
   const rootX=.31-.708*sin(Math.min(u*2,1)*PI)+.39*u
   const tipX=-3.34-u*.82-1.78*sin(PI*hand)+hand*1.37
   const tipSpan=.66+u*5.99+hand*3.46+.24*sin(i*2.63)
   const L=[1,.549,.306][layer]
   const width=[.492,.427,.388][layer]
   for(let j=0;j<=sections;j++){
    let t=j/sections,f=t*L,r=(.006+.994*Math.pow(sin(t*PI),.64))*width*(1-.142*sin(36*t+i)**8)
    let x=mix(rootX,tipX,f)-.46*t*t*hand
    let span=mix(rootSpan,tipSpan,f)+.34*sin(t*PI)
    const sweep=Math.atan2(tipSpan-rootSpan,rootX-tipX)
    for(let k=0;k<=cols;k++){
     let a=k/cols*2-1
     let y=.153*sin(t*PI)+.102*(1-a*a)+a*.051+.081*hand*t*t
     // Layer primary and covert rows on the underside, visible from the road.
     vertices.push(x+r*a*sin(sweep),y-.16*layer-.1*t,span+r*a*cos(sweep))
     uv.push(k/cols,t)
     const value=.63+.31*t+.079*cos(.62*i)+.083*a
     tint.push(value,value*(.76+.24*t),value*(.66+.34*t))
     flexion.push(t*t*(.25+.75*hand),i*.53)

     if(j&&k){
      let d=id+j*(cols+1)+k,b=d-cols-1
      ix.push(b-1,b,d-1,b,d,d-1)
     }
    }
   }
  }
  const geom=new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array(vertices),3).setUsage(T.DynamicDrawUsage)
  geom.setAttribute('position',pos);geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(ix)
  geom.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  const o=new T.Mesh(geom,materials[layer+4])
  wing.add(o);o.frustumCulled=false
  layers.push({geom,pos,vertices,flexion})
 }
 return (phase,force,bank)=>{
  const a=.303+force*.75*sin(phase)+sign*bank
  const b=.26+force*.89*sin(phase-.51)+sign*bank
  const c=.09+force*.94*sin(phase-1.01)+sign*bank
  // Integrate a smoothly varying joint angle along the wing. Both sides
  // of each hinge share a tangent, even at the end of a strong upstroke.
  const sy=[0],sz=[0],sm=[],ds=.09
  for(let j=0;j<136;j++){
   const u=j*ds,m=a+(b-a)*T.MathUtils.smoothstep(u,1.31,2.95)+(c-b)*T.MathUtils.smoothstep(u,3.29,5.71)
   sm.push(m)
   if(j){
    sy[j]=sy[j-1]+ds*sin((sm[j-1]+m)*.5)
    sz[j]=sz[j-1]+ds*cos((sm[j-1]+m)*.5)
   }
  }
  for(let {geom,pos,vertices:v,flexion} of layers){
   for(let i=0,k=0;i<v.length;i+=3,k+=2){
    const span=v[i+2],x=v[i],q=Math.max(0,span/ds),j=q|0,u=q-j
    const m=mix(sm[j],sm[j+1],u)
    const y=mix(sy[j],sy[j+1],u),z=mix(sz[j],sz[j+1],u)
    const tip=Math.max(0,span-4.5),lag=phase-2.14
    const bend=flexion[k]*(force+.114)*(.219*sin(phase*2.16-flexion[k+1])+.421*sin(lag))
    const h=v[i+1]+tip*tip*.036*(.19+force)*sin(lag)+x*.21*force*cos(phase-span*.087)+bend
    pos.setXYZ(i/3,x-.047*tip*tip*(1-force*sin(phase))+bend*.194,y+h*cos(m),sign*(z-h*sin(m)))
   }
   pos.needsUpdate=true;geom.computeVertexNormals()
  }
 }
}

function streamers(parent,materials){
 const tail=[]
 for(let i=-10;i<=10;i++){
  const u=i/10,rows=64,cols=8
  const length=15.7+2.85*cos(i*2.25)-2.46*u*u
  let strip=grid(parent,materials[i%3===0?3:1],rows,cols)
  let width=i%3===0?.43:i%2===0?.142:.054
  tail.push((t,turn,stroke)=>{
   let x=-1.83,y=-.17,z=u*.45
   // Advect the vane along a chain of constant-length segments.
   // Direction changes reach the tips later than the body.
   for(let j=0;j<=rows;j++){
    const v=j/rows,phase=t*2.26-v*7.09+u*2.43
    const pitch=-.26*cos(3.51*v)+.156*u+.251*sin(phase)+.12*sin(3.45*t-v*13.38+u*3.15)+.082*cos(stroke-v*7.7)
    const yaw=.349*u+v*(.84*turn+.079*cos(t*.4-v*4.))+.209*cos(phase*.99)+.131*v*sin(phase*1.54+i*.4)
    const ds=length/rows
    if(j>0){
     x-=ds*cos(yaw)*cos(pitch)
     y+=ds*sin(pitch)
     z+=ds*sin(yaw)*cos(pitch)
    }
    const twist=.84+.71*u+.61*sin(phase+.41)+.42*v*sin(phase*1.71+i*.57)
    const w=width*(.6+.28*sin(v*PI)+1.38*Math.exp(-((v-.827)**2)/.007))*Math.min(1,(1-v)*9.72)
    for(let k=0;k<=cols;k++){
     const q=k/cols*2-1,h=w*(1-q*q)*.31
     const b=q*w*cos(twist)-h*sin(twist),a=q*w*sin(twist)+h*cos(twist)
     strip.pos.setXYZ(j*(cols+1)+k,x+b*sin(yaw)+a*sin(pitch)*cos(yaw),y+a*cos(pitch),z+b*cos(yaw)-a*sin(pitch)*sin(yaw))
    }
   }
   strip.finish()
  })
 }
 return (t,turn,stroke)=>tail.forEach(f=>f(t,turn,stroke))
}
export function phoenix(world){
 const g=group(world),head=firebird(g)
 const materials=[0,1,2,3].map(n=>skyMaterial({map:vaneMap(n),roughness:.56,metalness:0},true))
 for(let j=0;j<3;j++)materials.push(skyMaterial({map:materials[j].map,vertexColors:true,roughness:.49,metalness:.06},true))
 const tail=streamers(g,materials)
 const wings=[wing(g,-1,materials),wing(g,1,materials)]
 // Small falling cinders shed from the tail, in world space.
 const count=91,fire=new T.BufferGeometry(),pts=new Float32Array(count*3),rnd=rng(714)
 const stars=Array.from({length:count},()=>[rnd(),rnd()-.5,rnd()-.5])
 fire.setAttribute('position',new T.BufferAttribute(pts,3))
 const dust=new T.Points(fire,new T.PointsMaterial({color:0xffbf43,size:.093,transparent:true,opacity:.84,depthWrite:false,blending:T.AdditiveBlending,fog:false}))
 dust.frustumCulled=false;world.add(dust)
 const p=V()
 return t=>{
  const angle=t*.295+.147+.075*sin(t*.812)
  const glide=T.MathUtils.smoothstep(sin(.864*t-.89),.18,.91)
  const beat=3.56*t+2.044+.29*sin(t*1.27)
  const stroke=beat+.16*sin(beat)
  const force=(.74+.094*sin(t*1.76+.13))*(1-.947*glide)
  const depth=56-12*cos(angle)
  g.position.set(22.64-9.55*sin(angle),depth*.212+1.22*sin(angle*2.32+.46)-.41*force*sin(stroke-.62)-.48*glide,-depth)
  const dir=V(-9.55*cos(angle),1.69*sin(angle)+1.65*cos(angle*2.32+.46)-.36*force*cos(stroke-.62),-12*sin(angle)).normalize()
  align(g,dir,-.094-.203*cos(angle*1.41)-.12*glide)
  g.scale.setScalar(1.015)
  for(let i=0;i<count;i++){
   const [seed,y,z]=stars[i],v=(seed+t*.61)%1
   p.set(-3-v*16,y*6*v-1.32*sin(v*PI)-v*1.1,z*9*v+v*v*5.6).applyQuaternion(g.quaternion).add(g.position)
   p.toArray(pts,i*3)
  }
  fire.attributes.position.needsUpdate=true
  head(t);tail(t,.957+.212*cos(angle-.47),stroke)
  wings.forEach(w=>w(stroke,force,.08*cos(angle)))
 }
}
