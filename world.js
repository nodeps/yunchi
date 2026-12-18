import {sign,standard} from './insignia.js'
import {passes} from './route.js'
import {tree,breeze} from './groves.js'
import {roof,bracket,lattice,lamp,rail,beam,vermilion,carvedStone} from './architecture.js'
import * as T from 'three'
import {PI,sin,cos,group,mesh,ball,box,rod,rope,cyl,ring,pack,texture,emblem,gold,hi,wood,iron,red,leather,surface,rng} from './model.js'
import {length} from './race.js'
const slate=0x31525b,jade=0x28716b,white=0xe8d7bd,stone=0xaaa7a0,lower=0x786660
const amber='!#ffca68', coral='!#ff5423'
function tower(floors){
 const g=group()
 let y=0,w=4.1
 box(g,stone,0,-5,0,7,10,7)
 for(let j=0;j<floors;j++){
 let a=w*.63
 box(g,vermilion,0,y+1.55,0,2*a,3.1,2*a)
 for(let i=0;i<4;i++){
 let f=group(g,0,y,0);f.rotation.y=i*PI/2
 mesh(f,new T.PlaneGeometry(1.88*a,1.64),lattice,0,1.65,a+.022)
 for(let k=-2;k<=2;k++)bracket(f,a*k*.45,2.414,a+.193,1.04)
 for(let h of [.282,.629])box(f,red,0,h,a+.489,2.29*a,.083,.127)
 for(let k=-4;k<=4;k++)box(f,wood,k*a*.27,.391,a+.491,.069,.625,.065)
 
 for(let t=-6;t<=6;t++)box(f,t%3?wood:red,a*t/6,1.48,a+.05,t%3?.055:.17,2.87,.118)
 for(let v of [.39,.88,2.35,2.69])box(f,v<1?red:gold,0,v,a+.07,2.35*a,.123,.137)
 }
 box(g,carvedStone,0,y,0,w*1.77,.35,w*1.77)
 for(let i=0;i<4;i++){
  const band=group(g,0,y-.055,0);band.rotation.y=i*PI/2
  mesh(band,new T.PlaneGeometry(w*1.77,.277),beam,0,0,w*.886)
  mesh(band,new T.PlaneGeometry(w*1.41,.328),beam,0,2.519,w*.676)
  for(let a of [-1,1]){
   cyl(band,vermilion,a*w*.617,1.56,w*.646,.119,.149,2.78,12)
   for(let h of [.197,.31,2.273,2.377])cyl(band,gold,a*w*.617,h,w*.646,.151,.155,.048)
  }
 }
 roof(g,y+2.91,w,1.67,w)
 y+=4.06;w*=.899
 }
 cyl(g,gold,0,y+1,0,.023,.221,2.82)
 for(let i=0;i<4;i++)ball(g,gold,0,y+.46+i*.3,0,.3-i*.05,.16,.3-i*.05)
 return pack(g)
}
function post(banner,reverse){
 let g=group()
 box(g,lower,0,.34,0,.62,.73,.62)
 cyl(g,wood,0,3.32,0,.101,.157,5.64)
 for(let y of [.74,1,4.62,5.34,5.97])cyl(g,gold,0,y,0,.163,.163,.129)
 cyl(g,gold,0,6.31,0,.02,.14,.569)
 box(g,wood,-.51,5.42,0,2.43,.167,.16)
 rod(g,gold,[-1.51,5.41,0],[0,4.56,0],.042)
 rod(g,wood,[-1.45,5.42,0],[-1.45,4.5,0],.032)
 lamp(g,-1.45,4.16,0,1.21)
 if(banner){
 box(g,wood,.95,5.93,0,2.35,.091,.1)
 standard(g,banner===2,reverse)
 }
 return pack(g)
}
function gate(type){
 let g=group()
 for(let s of [-1,1]){
 for(let x of [8,11.55]){
  cyl(g,vermilion,x*s,3.74,0,.39,.46,7.52)
  box(g,stone,x*s,.513,0,1.33,1.1,1.4)
  for(let y of [1.12,1.43,5.78,6.38,7.19])cyl(g,gold,x*s,y,0,.51,.51,.159)
 }
 lamp(g,s*6.61,5.19,0,1.72)
 lamp(g,s*4.84,5.43,0,1.23)
 }
 box(g,vermilion,0,6.56,0,25.6,1.34,1.36)
 for(let y of [5.92,6.29,6.93,7.23])box(g,gold,0,y,0,26,.11,1.46)
 for(let i=-10;i<=10;i++){
  box(g,jade,i*1.12,6.638,0,.762,.482,1.45)
  box(g,gold,i*1.12,6.638,.738,.249,.249,.026).rotation.z=PI/4
  bracket(g,i*1.157,6.871,.917,1.214)
 }
 
 mesh(g,new T.PlaneGeometry(25.6,.275),beam,0,6.113,.735)
 roof(g,7.39,13.49,2.67,2.31)
 if(type!==1)roof(g,9.156,type===2?8.26:6.48,2.54,2.06)
 if(type===2){
  for(let a of [-1,1])roof(group(g,9.85*a,0,0),8.185,3.63,1.88,2.72)
 }
 return pack(g)
}
export function environment(scene){
 const railModel=rail(),posts=[post(0),post(1,false),post(1,true),post(2,false),post(2,true)],trees=Array.from({length:8},(_,i)=>tree(i)),towers=[tower(2),tower(5)],gates=[gate(0),gate(1),gate(2)]
 const clone=o=>{let a=o.clone();scene.add(a);return a}
 const spans=Array.from({length:20},(_,i)=>({
  r:clone(railModel),p:[-1,1].map(a=>clone(posts[i%4===1?(a<0?2:1):0])),
  trees:[clone(trees[(i*7+2)%8]),clone(trees[(i*3+1)%8])],
  tower:i%3===0?clone(towers[+(i%2===0)]):null
 }))
 const opening=[clone(posts[4]),clone(posts[3])]
 const arches=passes.map(([d,title],i)=>{
  const type=d===length?2:i%3
  const g=clone(gates[type])
  sign(g,title)
  return {d,g}
 })
 return (s,X,t)=>{
  breeze.value=t
  function put(o,x,d){o.position.set(X(d)+x,0,s.d-d)}
  for(let j=0;j<2;j++){
   const post=opening[j];post.visible=s.d<28
   if(post.visible){put(post,(j?1:-1)*8.94,14);post.rotation.y=j?0:PI}
  }
  for(let i=0;i<spans.length;i++){
   const {r,p,trees,tower}=spans[i],n=Math.ceil((s.d/12-i-1.5)/20)*20+i,d=n*12
   const forest=d>=900&&d<1750,cloud=d>=1750&&d<2390,final=d>=2820
   put(r,0,d)
   r.matrixAutoUpdate=false;r.matrix.makeShear(0,0,0,0,(X(d)-X(d+12))/12,0).setPosition(r.position);r.matrixWorldNeedsUpdate=true
   for(let j=0;j<2;j++){
    let a=j?1:-1,dd=d+2
    p[j].visible=n!==1&&(cloud?i%5===1:final||i%2===1)
    if(p[j].visible){put(p[j],a*8.94,dd);p[j].rotation.y=j?0:PI}
    const tr=trees[j],td=d+(j?9:6)
    tr.visible=cloud?(i+j)%6===0:forest||((i+j)%3!=0&&i!=0)
    put(tr,a*(13.74+1.47*sin(n)),td);tr.position.y=(forest?-.5:-2.45)+sin(i*12+j)*1.1;tr.rotation.y=n*1.72+j*.51
    tr.scale.setScalar((forest?1.03:.88)+.18*cos(i*3))
   }
   if(tower){tower.visible=!(forest||cloud);let a=i%2?1:-1;put(tower,a*(17.8+3*sin(n)),d+14);tower.position.y=-3.8+3*sin(n*.3);tower.rotation.y=.33}
  }
  for(let {g,d} of arches){g.visible=d>s.d-8&&d<s.d+210;if(g.visible)put(g,0,d)}
 }
}
