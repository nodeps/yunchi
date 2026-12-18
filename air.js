import {loft} from './skycraft.js'
import * as T from 'three'
import {group,pack,mesh,ring,ball,rod,PI,cos,sin,rng,texture,emblem} from './model.js'
function crane(scene,i){
 const g=group(scene),f=group(g),white=0xfff6df,ink=0x17212a
 loft(f,white,[[-.935,.035,0,.033],[-.476,.019,0,.182,.202],[.091,0,0,.205,.24],[.44,.022,0,.158],[.698,.079,0,.088]],16,12)
 loft(f,white,[[.31,.033,0,.153],[.656,.084,0,.106],[1.032,.127,0,.066],[1.342,.229,0,.069]],12,8)
 ball(f,ink,1.34,.24,0,.174,.118,.105)
 ball(f,0xff2921,1.35,.332,0,.097,.046,.085)
 rod(f,0x9a5c2a,[1.44,.26,0],[1.89,.223,0],.067,.009)
 for(let a of [-1,1])rod(f,ink,[-.31,0,a*.084],[-1.62,-.16,a*.095],.034,.019)
 ball(f,ink,-.494,.026,0,.385,.161,.245)
 pack(f)
 let wings=[-1,1].map(a=>{
  let w=group(g)
  ball(w,white,0,.135,a*.536,.452,.114,.797).rotation.x=-a*.28
  for(let j=0;j<16;j++){
   const t=j/15,span=.6+1.55*t
   loft(w,j<6?white:ink,[[0,.151,a*(.166+.69*t),.084],[t*.33-.267,.28,a*span*.761,.067,.107],[-.83+t*.764,.228,a*span,.003]],9,6)
   if(j<12)loft(w,white,[[0,.153,a*(.251+.53*t),.081],[.106,.251,a*(.39+t*.791),.081],[-.609+t*.491,.278,a*span*.76,.009]],7,6)
  }
  return pack(w)
 })
 g.scale.setScalar(i==0?1.19:.88)
 return t=>{
 let a=(t*.039+i*.042+.28)%1
 g.position.set((a-.5)*95,9.23+sin(a*5+i)*1.21+cos(t*.85+i)*.37,-35-i*2.15)
 g.rotation.y=-.51;g.rotation.z=.08*sin(t)
 wings.forEach((w,j)=>w.rotation.x=(j?1:-1)*(.66*sin(t*3.15+i)+.12))
 }
}
export function air(scene){
 const birds=Array.from({length:5},(_,i)=>crane(scene,i))
 const blade=new T.Shape()
 blade.moveTo(0,-1)
 for(let [x,y] of [[-.073,-.49],[-.68,-.41],[-.492,-.214],[-1,.173],[-.381,.104],[-.606,.702],[-.161,.434],[0,1.131],[.161,.434],[.606,.702],[.381,.104],[1,.173],[.492,-.214],[.68,-.41],[.073,-.49]])blade.lineTo(x,y)
 blade.closePath()
 const maple=new T.ShapeGeometry(blade)
 const rand=rng(42),geo=new T.OctahedronGeometry(1),leaves=new T.InstancedMesh(maple,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.78}),410),q=new T.Object3D()
 let parts=Array.from({length:410},(_,i)=>{
 leaves.setColorAt(i,new T.Color([0xffbb42,0xe34c18,0xffe684,0xe53113][i%4]))
 return [rand()*26-13,rand()*12,rand()*76,rand()*.062+.019]
 })
 leaves.frustumCulled=false;scene.add(leaves)
 const coins=Array.from({length:5},()=>{
 let g=group(scene)
 ring(g,'!#ffb700',0,0,0,.74,.085)
 ring(g,'!#fff8ae',0,0,0,.738,.036).position.z=.078
 ring(g,'!#fff593',0,0,0,.54,.026)
 let map=texture(256,256,c=>{let grad=c.createRadialGradient(128,128,0,128,128,128);grad.addColorStop(0,'#ffb217ea');grad.addColorStop(.3,'#ff9b165b');grad.addColorStop(1,'#ff8b0000');c.fillStyle=grad;c.fillRect(0,0,256,256);emblem(c,128,128,28)})
 let glow=new T.Sprite(new T.SpriteMaterial({map,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 glow.scale.setScalar(3.3);g.add(glow);return g
 })
 const sparks=new T.InstancedMesh(geo,new T.MeshBasicMaterial({transparent:true,opacity:.84,blending:T.AdditiveBlending,depthWrite:false}),92)
 sparks.frustumCulled=false;scene.add(sparks)
 return (s,X,t)=>{
 sparks.visible=(s.drift>0||s.boost||s.hit>0)&&s.speed>3
 if(sparks.visible){
 for(let i=0;i<92;i++){
 const a=i%2?1:-1,life=(t*3.2+i*.38197)%1,sz=.023*(1-life)
 q.position.set(s.x+a*(1.16+life*.42*sin(i*57))-life*s.dx*.18,.049+.49*life*(1-life)*(1.6+sin(i*11)),life*3.2)
 q.rotation.set(.14*sin(i),-.18*s.dx/9,0)
 q.scale.set(sz,sz,sz*(s.boost?14:5))
 q.updateMatrix();sparks.setMatrixAt(i,q.matrix)
 sparks.setColorAt(i,new T.Color(s.boost?0x8fffff:0xffad2b))
 }
 sparks.instanceMatrix.needsUpdate=sparks.instanceColor.needsUpdate=true
 }
 birds.forEach(f=>f(t))
 parts.forEach(([x,y,z,h],i)=>{
 let d=(z+7600-s.d%76-t%76)%76-9
 q.position.set(X(s.d+d)+x+1.6*sin(i+t),.06+(y+12-t*.57%12)%12,-d)
 q.scale.set(h,h*1.23,h);q.rotation.set(t+i,i+t*2,t*3+i);q.updateMatrix();leaves.setMatrixAt(i,q.matrix)
 })
 leaves.instanceMatrix.needsUpdate=true
 let j=0
 for(let o of s.coins)if(o.d>s.d-2&&o.d<s.d+156&&!o.taken){
 let coin=coins[j++];coin.visible=true;coin.position.set(X(o.d)+o.x,1.24+.087*sin(t*4),s.d-o.d);coin.rotation.y=.39*sin(t*3)
 }
 for(;j<coins.length;j++)coins[j].visible=false
 }
}
