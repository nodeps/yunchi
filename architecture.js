import * as T from 'three'
import {PI,sin,cos,group,mesh,ball,box,rod,rope,cyl,ring,pack,texture,gold,hi,wood,red,surface,rng} from './model.js'
import {loft} from './skycraft.js'
import {bevel,finish,gilt,bronze,form,rosette} from './workshop.js'
const forest=0x164446,redwood=0x611e15,dark=0x202a33
const timber=texture(256,512,c=>{
 const r=rng(597)
 c.fillStyle='#aa321c';c.fillRect(0,0,256,512)
 for(let j=0;j<1300;j++){
  const x=r()*256,y=r()*660-140
  c.strokeStyle=j%2?'#51201635':'#ff9d4123';c.lineWidth=r()*1.1+.32
  c.beginPath();c.moveTo(x,y)
  for(let i=1;i<22;i++)c.lineTo(x+sin(y*.091+i*.32)*1.45+sin(.12*i)*4,y+i*7)
  c.stroke()
 }
})
export const vermilion=finish(0xfff2d7,.12,.36,{map:timber,bumpMap:timber,bumpScale:.012})
const marble=texture(512,256,c=>{
 const r=rng(332)
 c.fillStyle='#e0d1b9';c.fillRect(0,0,512,256)
 for(let i=0;i<16410;i++){
  c.fillStyle=i%2?'#a3876b25':'#ffffea50';c.fillRect(r()*512,r()*256,r()*3+.55,r()*1.7+.34)
 }
 for(let j=0;j<61;j++){
  c.strokeStyle='#7b62550c';c.lineWidth=1+r()*6.1
  const y=r()*400-109;c.beginPath()
  for(let x=0;x<512;x+=3)c.lineTo(x,y+x*.21+7*sin(x*.043+y)+r()*4)
  c.stroke()
 }
})
export const carvedStone=finish(0xf4f1e4,.035,.69,{map:marble,bumpMap:marble,bumpScale:.021})
const frieze=texture(1024,96,c=>{
 c.fillStyle='#123637';c.fillRect(0,0,1024,96)
 for(let y of [2,8,85,91]){c.fillStyle='#e7af5c';c.fillRect(0,y,1024,3)}
 c.translate(0,48)
 for(let i=0;i<8;i++){
  c.save();c.translate(64+128*i,0)
  for(let side of [-1,1]){
   c.save();c.scale(side,1)
   c.beginPath();c.moveTo(0,25);c.bezierCurveTo(34,25,10,-25,46,-25);c.bezierCurveTo(64,-25,64,4,44,4);c.bezierCurveTo(33,3,41,-18,49,-9)
   c.strokeStyle='#eeb564';c.lineWidth=4;c.stroke()
   c.beginPath();c.moveTo(15,24);c.quadraticCurveTo(45,4,62,24);c.quadraticCurveTo(31,31,15,24)
   c.fillStyle='#58b9a1';c.fill();c.restore()
  }
  c.rotate(PI/4);c.fillStyle='#d89b4a';c.fillRect(-13,-13,26,26);c.fillStyle='#922f12';c.fillRect(-8,-8,16,16);c.restore()
 }
})
export const beam=finish(0xffe4bb,.24,.42,{map:frieze,bumpMap:frieze,bumpScale:.016})
const windows=texture(512,512,c=>{
 const rand=rng(130),g=c.createLinearGradient(0,0,0,512)
 g.addColorStop(0,'#662c13');g.addColorStop(.31,'#ff9843');g.addColorStop(.68,'#ffcc77');g.addColorStop(1,'#a1340d')
 c.fillStyle=g;c.fillRect(0,0,512,512)
 c.fillStyle='#391919';c.strokeStyle='#37160e';c.lineWidth=6
 for(let i=0;i<=8;i++){c.fillRect(i*64-3,0,7,512);c.fillRect(0,i*64-3,512,6)}
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  let x=i*64+32,y=j*64+32
  c.save();c.translate(x,y);c.rotate(PI/4);c.strokeRect(-21,-21,42,42);c.restore()
 }
 c.fillStyle= '#1f1211';c.fillRect(0,0,512,14);c.fillRect(0,498,512,14)
 c.fillStyle='#632515'
 for(let i=0;i<=4;i++)c.fillRect(i*128-7,0,14,512)
})
export const lattice=finish(0xf7d0a5,.13,.53,{map:windows,bumpMap:windows,bumpScale:.021,emissive:0xffd294,emissiveMap:windows,emissiveIntensity:.59})
let tile=texture(512,512,c=>{
 const r=rng(913)
 c.fillStyle='#193238';c.fillRect(0,0,512,512)
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){
  const x=i*64,y=j*64,g=c.createLinearGradient(x,0,x+64,0)
  for(const [u,k] of [[0,'#0c1d27'],[.09,'#2d5b5e'],[.19,'#608a89'],[.28,'#2c5b64'],[.37,'#0b2935'],[.88,'#345359'],[1,'#0c1d27']])g.addColorStop(u,k)
  c.fillStyle=g;c.fillRect(x,y,64,62)
  c.fillStyle='rgba(3,9,21,'+r()*.24+')';c.fillRect(x,y,64,62)
  c.fillStyle='#648886';c.fillRect(x,y,64,2)
 }
})
tile.wrapS=tile.wrapT=T.RepeatWrapping
const glazed=finish(0xd6ece7,.41,.32,{map:tile,bumpMap:tile,bumpScale:.055})
export function bracket(g,x,y,z,w){
 let post=group(g,x,y,z)
 post.scale.setScalar(w)
 box(post,redwood,0,0,0,.254,.246,.359)
 box(post,forest,0,.132,.084,.636,.139,.333)
 box(post,gold,0,.228,.087,.278,.064,.373)
 for(let a of [-1,1]){
  box(post,redwood,a*.246,.227,.105,.181,.243,.428)
  box(post,0x157b74,a*.244,.33,.167,.663,.084,.39)
  box(post,gold,a*.381,.399,.113,.307,.062,.387)
  box(post,gold,a*.25,.203,.342,.094,.089,.033).rotation.z=PI/4
 }
}
export function roof(g,y,w,h,d){
 for(let side=0;side<4;side++){
  const f=group(g,0,y,0);f.rotation.y=side*PI/2
  const a=side%2?d:w,b=side%2?w:d,cols=Math.ceil(a*9),rows=8
  const pos=[],uv=[],ix=[]
  function P(u,v){return [a*u*(1-.72*v),h*(v*v*.87+.24*u**6*(1-v)),b*(1-.72*v)]}
  for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
   let u=k*2/cols-1,v=j/rows,[x,Y,z]=P(u,v)
   pos.push(x,Y+.013*(k%2),z);uv.push(k/8,v*b*.45)
   let m=j*(cols+1)+k;if(k*j)ix.push(m-cols-2,m-cols-1,m,m-cols-2,m,m-1)
   if(!j&&k){
    let [X,U,Z]=P(u-2/cols,0)
    rod(f,gold,[x,Y,z],[X,U,Z],.041,.041,5)
    rod(f,redwood,[x,Y-.133,z-.08],[X,U-.133,Z-.08],.112,.112,5)
    cyl(f,0x39565d,x,Y+.023,z,.078,.076,.194,7).rotation.x=PI/2
    cyl(f,gold,x,Y+.022,z+.106,.038,.042,.027,6).rotation.x=PI/2
    if(k%2===0)box(f,forest,x,Y-.258,z-.152,.118,.127,.398)
   }
  }
  surface(f,glazed,pos,uv,ix)
  const ridge=[P(1,1),P(1,.59),P(1,.31),P(1,.06),P(1,0)]
  rope(f,redwood,ridge,.12,16)
  rope(f,gold,ridge.map(([x,y,z])=>[x,y+.093,z]),.056,14)
  loft(f,gold,[[a,h*.22,b,.112],[a+.196,h*.29,b+.179,.096],[a+.321,h*.38,b+.29,.049],[a+.388,h*.47,b+.291,.007]],10,7)
  for(let j=0;j<4;j++){
   let [x,Y,z]=P(1,.05+j*.075)
   ball(f,0xd39132,x,Y+.195,z,.071,.121,.077,7)
  }
  // Wind bells hang at the four turned-up eaves.
  rod(f,wood,[a,h*.18,b],[a,h*.18-.46,b],.012)
  cyl(f,gold,a,h*.18-.463,b,.058,.116,.176,8)
  ball(f,red,a,h*.18-.61,b,.05,.061,.05,7)
 }
 bevel(g,dark,0,y+h*.86,0,w*.614,.21,d*.614,.046)
 box(g,gold,0,y+h*.86+.124,0,w*.59,.046,d*.59)
 for(let a of [-1,1])loft(g,forest,[[a*w*.21,y+h*.884,0,.091],[a*w*.294,y+h*.94,0,.19],[a*w*.333,y+h+.078,0,.119],[a*w*.362,y+h+.264,0,.013]],11,8)
}
const silk=texture(512,256,c=>{
 const grad=c.createLinearGradient(0,0,0,256)
 for(let [u,k] of [[0,'#591116'],[.22,'#c11713'],[.47,'#ff5c12'],[.58,'#ff8620'],[.85,'#b42012'],[1,'#561018']])grad.addColorStop(u,k)
 c.fillStyle=grad;c.fillRect(0,0,512,256)
 for(let j=0;j<32;j++){
  c.fillStyle='#75151683';c.fillRect(j*16,0,2,256)
  c.fillStyle='#ffc16658';c.fillRect(j*16+3,0,1,256)
 }
 for(let y of [37,44,211,218]){c.fillStyle='#ffd377';c.fillRect(0,y,512,3)}
})
const satin=finish(0xffdfaf,.08,.62,{map:silk,emissiveMap:silk,emissive:0xffc8ab,emissiveIntensity:.64})
export function lamp(f,x,y,z,s){
 const g=group(f,x,y,z);g.scale.setScalar(s)
 form(g,satin,'y',[[0,-.42,0,.151],[0,-.361,0,.246],[0,-.242,0,.342],[0,0,0,.388],[0,.242,0,.342],[0,.361,0,.246],[0,.42,0,.151]],18,32)
 for(let a of [-1,1]){
  cyl(g,wood,0,a*.434,0,.205,.205,.122)
  for(let b of [-1,1])cyl(g,gold,0,a*.434+.049*b,0,.217,.217,.029,16)
 }
 ball(g,gold,0,-.577,0,.066,.082,.068)
 for(let i=0;i<8;i++){
 let X=.043*sin(i*PI/4),Z=.043*cos(i*PI/4)
 rod(g,i%2?0xc51b11:0xea4922,[X,-.611,Z],[X*1.64,-1.131+.042*sin(i),Z*1.64],.024,.02,5)
 }
 cyl(g,gold,0,-.686,0,.063,.065,.039)
}
const granite=carvedStone
export function rail(){
 const g=group()
 for(let a of [-1,1]){
 const x=a*8.83
 bevel(g,0x786660,x,.075,-6,.894,.215,12.08,.05)
 for(let [y,w,h,k] of [[.227,.51,.082,granite],[.313,.32,.092,0xc6baa8],[.732,.23,.052,0xb3a18e],[.824,.29,.136,granite]]){
  bevel(g,k,x,y,-6,w,h,12.064,.023)
 }
 for(let i=0;i<4;i++){
 let z=-i*3
 bevel(g,0xb1a598,x,.584,z,.352,1.02,.352,.032)
 for(let y of [.248,.376,.973,1.046])bevel(g,granite,x,y,z,.466,.081,.466,.013)
 form(g,granite,'y',[[x,1.04,z,.139],[x,1.147,z,.113],[x,1.239,z,.206],[x,1.362,z,.119],[x,1.461,z,.008]],9,10,(v,b,t)=>{let m=1+.12*cos(5*b)*sin(PI*t);v.x=x+(v.x-x)*m;v.z=z+(v.z-z)*m})
 for(let j=0;j<4;j++){
 const z0=z-.4-j*.733
 for(let b of [-1,1])box(g,granite,x,.539,z0+b*.116,.131,.35,.105).rotation.x=b*.723
 }
 }
 }
 return pack(g)
}
