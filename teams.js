import {chassis,driver} from './chariot.js'
import {assets,gilt,bronze,hide,steel,form,rosette,finish} from './workshop.js'
import {loft} from './skycraft.js'
import {mount} from './mount.js'
import * as T from 'three'
import {PI,sin,cos,group,mesh,ball,box,rod,rope,cyl,ring,pack,texture,emblem,gold,hi,wood,iron,red,leather} from './model.js'

const coat=[0x713926,0xa45735,0xe3d4b7,0x423337,0x6d4943,0x371f1d]
const colors=[0xd32218,0x145595,0x197563,0x752b68,0xbf6616,0x15667e]
function cloth(parent,k,hero){
 const fabric=texture(384,512,c=>{
 c.fillStyle='#'+k.toString(16).padStart(6,'0');c.fillRect(0,0,384,512)
 c.strokeStyle='#ffc15b';c.lineWidth=6;c.strokeRect(10,-20,364,514);c.lineWidth=2;c.strokeRect(18,-20,348,502)
 emblem(c,192,282,94)
 })
 const geom=new T.PlaneGeometry(1,1,36,36)
 let flag=mesh(parent,geom,hero?assets.weave:new T.MeshStandardMaterial({map:fabric,side:T.DoubleSide}),0,1.846,.033)
 let a=geom.attributes.position
 return (t,v)=>{
 let b=.2+.8*Math.min(1,v/16)
 for(let j=0;j<=36;j++)for(let i=0;i<=36;i++){
 let u=i/36-.5,w=j/36,fold=cos(24*u+2*w+t*2.8)+.43*sin(38*u-w*4-t*2.6)+.23*cos(t*5+55*u)
 a.setXYZ(i+37*j,u*(.582+.519*w)-(.34+.14*b)*w*w+.09*w*sin(t*3-5*w),-.755*w+.091*w*b*sin(t*7-w*7+u*4)+.05*fold*w+.128*b*w*w,.088+.77*w+.47*w*b+fold*.035)
 }
 a.needsUpdate=true;geom.computeVertexNormals()
 }
}
export function team(id){
 const g=group(),frame=group(g), k=colors[id],hero=id===0,horses=[mount(g,1,id,coat[id],k,frame),mount(g,-1,id,coat[id],k,frame)]
 const contact=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(128,128,c=>{
 let f=c.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'#110b18bd');f.addColorStop(.5,'#140e1966');f.addColorStop(1,'#15101800')
 c.fillStyle=f;c.fillRect(0,0,128,128)
 })})
 for(let [x,z,w,h] of [[0,0,4.3,2.14],[1.16,0,.62,1.4],[-1.16,0,.62,1.4],[.94,-3,1.92,3.78],[-.94,-3,1.92,3.78]]){
 const shadow=mesh(g,new T.PlaneGeometry(w,h),contact,x,.018,z);shadow.rotation.x=-PI/2;shadow.castShadow=shadow.receiveShadow=false
 }
 const wheels=chassis(frame,g,k,hero)
 const plume=driver(frame,k,hero)
 const cape=cloth(frame,k,hero)
 return {g,update(t,d,v,steer){
 frame.position.y=.026*sin(d*2)*Math.min(1,v/8)
 frame.rotation.z=-steer*.065
 for(let w of wheels)w.rotation.x=-d/.71
 horses.forEach(h=>h(d*.642,t,v));cape(t,v);plume(t,v)
 }}
}
