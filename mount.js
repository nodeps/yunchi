import {warhorse,rein,groom} from './anatomy.js'
import * as T from 'three'
import {PI,sin,cos,group,mesh,ball,rod,rope,cyl,ring,pack,gold,hi,iron,leather,rng,texture} from './model.js'
import {assets,gilt,bronze,hide,steel,form,rosette,finish} from './workshop.js'
import {loft} from './skycraft.js'
const coats=new Map()
function pelt(k){
 if(coats.has(k))return coats.get(k)
 const random=rng(719)
 const map=texture(384,384,c=>{
  c.fillStyle='#e9dad1';c.fillRect(0,0,384,384)
  for(let i=0;i<25010;i++){
   c.strokeStyle=random()>.5?'#ffffff5c':'#4513072b'
   let x=384*random(),y=384*random()
   c.beginPath();c.moveTo(x,y);c.lineTo(x+sin(x*.043)*2+random(),y+random()*9);c.stroke()
  }
 })
 const m=finish(k,0,.53,{map,bumpMap:map,bumpScale:.0013})
 m.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float grazing=pow(1.0-max(0.,dot(normal,normalize(vViewPosition))),3.7);
   outgoingLight+=grazing*vec3(.114,.053,.027);
   #include <opaque_fragment>`)
 }
 coats.set(k,m);return m
}
export function mount(parent,side,id,coat,r,frame){
 const x=side*1.019,hero=!id,body=group(parent,x,0,-3.16),f=group(body)
 const k=pelt(hero?0xa35c36:coat),hair=id===2?0x795640:0x24161a
 const rand=rng(330+side),n=hero?32:14
 const reins=[],stride=warhorse(body,k,r,hero)
 const brush=groom(body,rand,id)
 const face=group(body,0,2.347,-1.091)
 form(face,k,'z',[[0,-.398,-.623,.079,.073],[0,-.378,-.567,.151,.133],[0,-.31,-.463,.154,.137],[0,-.173,-.342,.13,.167],[0,-.065,-.214,.187,.207],[0,.022,-.095,.192,.216],[0,.004,.066,.158,.188],[0,.029,.188,.074,.1]],n,n)
 ball(face,hair,0,-.407,-.565,.144,.098,.086)
 for(const a of [-1,1]){
  // Leaf-shaped ears, dark ear canal, orbital ridge and a close-fitting bit.
  form(face,k,'y',[[a*.095,.147,.011,.064,.058],[a*.118,.249,.023,.064,.057],[a*.136,.352,-.012,.049,.042],[a*.192,.468,-.059,.006,.004]],10,10)
  ball(face,0x381819,a*.13,.31,-.051,.032,.104,.022).rotation.x=-.34
  ball(face,coat,a*.146,.022,-.227,.054,.066,.098,14)
  ball(face,0x180e0a,a*.189,.019,-.233,.025,.037,.049,14)
  ball(face,hi,a*.213,.025,-.252,.006,.008,.009,6)
  rope(face,leather,[[a*.18,.034,-.302],[a*.195,.069,-.23],[a*.181,.044,-.16]],.013)
  rope(face,hide,[[a*.162,-.271,-.427],[a*.117,-.186,-.455],[0,-.141,-.447]],.024)
  rope(face,bronze,[[a*.155,-.244,-.423],[a*.11,-.171,-.431],[0,-.133,-.431]],.009)
  rope(f,hide,[[a*.387,1.603,-.442],[a*.391,1.48,-.802],[a*.256,1.389,-1.007],[0,1.35,-1.103]],.072)
  rope(f,gilt,[[a*.403,1.651,-.441],[a*.405,1.516,-.819],[a*.267,1.443,-1.017],[0,1.403,-1.111]],.014)
  rope(f,gilt,[[a*.403,1.566,-.441],[a*.406,1.427,-.819],[a*.267,1.343,-1.017],[0,1.293,-1.111]],.014)
  for(let j=0;j<4;j++){
   const b=PI*.5*j/4
   ball(f,gilt,a*.447*cos(b),1.505-.161*sin(b),-.67-.485*sin(b),.034,.034,.034,8)
  }
  ball(face,0x160c0c,a*.111,-.323,-.562,.022,.048,.032)
  rope(face,hide,[[a*.114,.187,.093],[a*.203,.044,-.042],[a*.167,-.189,-.27],[a*.149,-.391,-.5]],.027)
  rope(face,gilt,[[a*.164,.148,.059],[a*.213,.055,-.108],[a*.151,-.342,-.507]],.009)
  ball(face,gilt,a*.203,.018,-.045,.034,.066,.062)
  ring(face,gilt,a*.158,-.377,-.465,.064,.012,16).rotation.y=PI/2
  // The broad breeching wraps the hindquarters. Traces remain attached
  // to the yoke and reins return independently to the driver's hands.
  const strap=(offset)=>[[a*.401,1.37+offset,.282],[a*.464,1.518+offset,.648],[a*.396,1.595+offset,.919],[a*.24,1.607+offset,1.085],[0,1.616+offset,1.151]]
  rope(f,hide,strap(.017),.068,16)
  rope(f,r,strap(.043),.056,16)
  for(let offset of [-.016,.093])rope(f,gilt,strap(offset),.012,16)
  for(let j=0;j<5;j++){
   let u=.167+j*.26
   const xx=a*(.46*cos(u)),zz=.671+.516*sin(u)
   ball(f,gilt,xx,1.586+.061*sin(u),zz,.028,.029,.028,7)
  }
  if(hero){
   const badge=rosette(f,a*.303,1.611,1.109,.082,0x1c8a72)
   badge.rotation.y=.649*a
   for(let j=-1;j<=1;j++){
    let X=a*(.302+j*.042),Z=1.117-j*.038
    cyl(f,bronze,X,1.491,Z,.019,.024,.057)
    cyl(f,r,X,1.388,Z,.013,.03,.158,7)
   }
  }
  rope(f,hide,[[a*.368,1.296,-.671],[a*.46,1.351,-.121],[a*.428,1.409,.312]],.038)
  reins.push(rein(parent,frame,body,face,side,a))
  rope(f,hide,[[a*.412,1.32,-.372],[a*.418,1.61,-.461],[a*.313,1.868,-.536],[0,1.963,-.574]],.059)
  rope(f,gilt,[[a*.417,1.33,-.372],[a*.431,1.604,-.446],[a*.312,1.865,-.521],[0,1.976,-.574]],.019)
 }
 rosette(f,0,1.347,-1.148,.154,0x23766e).rotation.y=PI
 ball(f,k,0,1.354,-.996,.154,.242,.103)
 rosette(face,0,.103,-.309,.079).rotation.y=PI
 // Red poll plume and gold wrap.
 cyl(face,gilt,0,.222,-.092,.058,.076,.088,10)
 for(let i=0;i<10;i++)loft(face,r,[[0,.226,-.091,.04],[.012*(i-3),.396,-.035,.037],[.029*(i-3),.534+.073*sin(i),.136,.023],[.026*(i-3),.38,.233,.003]],9,5)
 for(let a of [-1,1]){
   rope(face,bronze,[[.168*a,.094,-.044],[a*.158,.116,.105],[0,.101,.197]],.023)
   ring(face,gilt,a*.204,.044,-.049,.064,.012,12).rotation.y=PI/2
   for(let row=0;row<3;row++){
    const height=1.899-.011*row,z=.438+row*.056
    rope(f,row===1?hide:gilt,[[0,height,z],[.247*a,height-.059,z],[.398*a,height-.241,z],[.441*a,height-.444,z]],row===1?.043:.012,10)
   }
 }
 if(hero){
  barding(f,face)
  for(const side of [-1,1]){
   const pad=mesh(f,new T.PlaneGeometry(.776,.503,15,10),assets.carving)
   const pos=pad.geometry.attributes.position
   for(let j=0;j<pos.count;j++){
    const u=pos.getX(j),v=pos.getY(j)
    pos.setXYZ(j,side*(.444-.14*(v+.239)**2),1.54+v+.046*cos(u*7),u-.022)
   }
   pad.geometry.computeVertexNormals()
   for(let j=0;j<8;j++){
    cyl(f,gold,side*.446,1.278+.039*cos(j*.713-2.478),j*.094-.354,.015,.015,.06,6)
   }
  }
 }
 pack(face);pack(f)
 return (phase,t,v)=>{
  phase+=side*.518
  let run=Math.min(1,v/6)
  body.position.y=(.079*sin(phase*2-2.1)+.024*sin(phase-.8))*run+.008*sin(t*2+side)
  face.rotation.x=.153*cos(phase-.58)*run+.05*sin(t*1.37+side)
  face.rotation.y=.037*sin(t*1.28+side)
  stride(phase,run,body.position.y)
  brush(t,run)
  for(const adjust of reins)adjust(t,run)
 }
}

// A scalloped, articulated crupper. Each lamella follows the transverse
// curvature of the croup; leave an opening for the tail at the rear.
function barding(f,face){
 for(const a of [-1,1]){
  const anchors=[[.344,1.423,.414,.433],[.463,1.429,.456,.46],[.6,1.438,.474,.473],[.739,1.451,.473,.467],[.888,1.46,.439,.426],[1.012,1.472,.364,.356],[1.116,1.48,.229,.251]]
  const path=new T.CatmullRomCurve3(anchors.map(([z,y,w,h])=>new T.Vector3(z,w,h)))
  const pt=(u,v,lift=0)=>{
   const {x:z,y:w,z:h}=path.getPoint(u)
   const t=v*(1.151-.105*u)+u**4*.357
   const shell=.009+lift+.021*sin(v*PI)
   return [a*(w+shell)*sin(t),1.423+u*.057+(h+shell)*cos(t),z+lift*u]
  }
  for(let row=0;row<5;row++){
   const g=new T.PlaneGeometry(1,1,26,7),pos=g.attributes.position
   const p=(s,v,lift=0)=>pt(.035+row*.15+s*(.19+.027*sin(PI*v*6)**2),v,.021*s+lift)
   for(let i=0;i<pos.count;i++)pos.setXYZ(i,...p(.5-pos.getY(i),pos.getX(i)+.5))
   g.computeVertexNormals()
   mesh(f,g,row%2?steel:oxhide)
   rope(f,gilt,Array.from({length:25},(_,i)=>p(1,i/24,.004)),.008,29)
   for(let j=0;j<5;j++)ball(f,gilt,...p(.68,.109+j*.194,.009),.012,.012,.012,6)
  }
  const edge=Array.from({length:9},(_,j)=>pt(.032+j*.1,1,.021))
  rope(f,bronze,edge,.022,14)
  rope(f,gilt,edge.map(([x,y,z])=>[x,y+.019,z]),.008,14)
  // Crested bridle ornaments, leaving the eye and nostril clear.
  const gem=rosette(face,a*.221,.049,-.047,.059,0x108e87)
  gem.rotation.y=a*PI*.5
  loft(face,steel,[[a*.181,.108,-.109,.033],[a*.108,.142,-.218,.058],[0,.106,-.291,.042]],11,8)
  rope(face,gilt,[[a*.193,.136,-.1],[a*.114,.188,-.204],[0,.137,-.291]],.013,10)
  for(let i=0;i<3;i++){
   const z=-.031+i*.041
   cyl(face,gilt,a*.202,-.044,z,.011,.016,.031,7)
   loft(face,0xae1812,[[a*.202,-.053,z,.012],[a*.204,-.141,z+.016,.022],[a*.208,-.194,z+.047,.006]],6,5)
  }
 }
}
const oxhide=finish(0x123f45,.47,.37)
