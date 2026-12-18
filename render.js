import {firmament,immortalValley} from './valley.js'
import {contactPass} from './lighting.js'
import {loadFinishes,sunrise} from './workshop.js'
import {heavens} from "./heavens.js"
const sin=Math.sin
import * as T from 'three'
import {path,slope,clamp} from './race.js'
import {team} from './teams.js'
import {environment} from './world.js'
import {air} from './air.js'
import {road} from './road.js'
export async function render(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.15,231)
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false})
 document.body.prepend(renderer.domElement)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const [sky]=await Promise.all([new T.TextureLoader().loadAsync('SKYDATA'),loadFinishes()]);sunrise(scene)
 sky.colorSpace=T.SRGBColorSpace
 const skyWindow=new T.Vector4()
 const airField=firmament(scene,sky,skyWindow)
 const cascade=immortalValley(scene,airField)
 scene.fog=new T.FogExp2(0xffe7c5,.0089)
 const sun=new T.DirectionalLight(0xffdfaa,3.05)
 sun.position.set(18,24,-34);sun.target.position.set(0,0,-6);scene.add(sun,sun.target)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-25,right:25,top:23,bottom:-23,near:1,far:93})
 sun.shadow.normalBias=.015;sun.shadow.bias=-.000121;sun.shadow.radius=1.46
 scene.add(new T.HemisphereLight(0xfff7ee,0xb0bdde,.53))
 const rim=new T.DirectionalLight(0xffdfbf,.44);rim.position.set(-6,7,4);scene.add(rim)
 const fly=heavens(scene)
 const floor=road(scene),town=environment(scene),wind=air(scene)
 const cars=Array.from({length:6},(_,i)=>{const a=team(i);scene.add(a.g);return a})
 // The reflection is blurred, so only draw silhouette and colour there.
 // Direct view retains the full surface detail, including the gilt inlay.
 const reflected=2
 scene.traverse(o=>{if(o.isMesh||o.isPoints)o.layers.enable(reflected)})
 for(const {g} of cars)g.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh)return
  const geo=o.geometry
  if(!geo.boundingSphere)geo.computeBoundingSphere()
  if(geo.boundingSphere.radius<.43||o.material.metalness>.58||
    (o.material.vertexColors&&o.material.roughness===.45)||o.material.transparent)
    o.layers.disable(reflected)
 })
 scene.traverse(o=>{
  if(o.isInstancedMesh&&o.count>=3000)o.layers.disable(reflected)
  if(o.isLight)o.layers.enable(reflected)
 })
 const finish=contactPass(renderer,scene,camera)
 let resize=()=>{
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2850000/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight
 }
 addEventListener('resize',resize);resize()
 let t=0,fov=57
 // Drag only on the grid. The chase camera owns yaw once the race starts.
 let held=null,angle=0,desired=0,canInspect=true
 const canvas=renderer.domElement
 canvas.addEventListener('pointerdown',e=>{
   if(!canInspect||held||e.button!==0)return
   held={id:e.pointerId,x:e.clientX,from:desired}
   canvas.setPointerCapture(e.pointerId)
 })
 canvas.addEventListener('pointermove',e=>{
   if(held?.id===e.pointerId&&canInspect)
    desired=clamp(held.from-(e.clientX-held.x)*3.05/innerWidth,-1.41,1.41)
 })
 canvas.addEventListener('lostpointercapture',()=>{held=null;desired=0})
 canvas.addEventListener('pointerup',()=>{held=null;desired=0})
 
 return (s,dt,view)=>{
 t+=dt
 let D=path(s.d),m=slope(s.d),X=d=>path(d)-D-(d-s.d)*m
 floor.update(s,X);town(s,X,t);wind(s,X,t)
 let lean=clamp(s.dx/12,-1,1)
 cars.forEach(({g,update},i)=>{
 let o=i?s.bots[i-1]:s,delta=o.d-s.d
 g.visible=delta>-9&&delta<135
 if(!g.visible)return
 g.position.set(X(o.d)+o.x,0,-delta)
 g.rotation.y=i?-Math.atan(slope(o.d)-m):-(s.drift?.36:.176)*lean
 update(t,o.d,i?o.v:o.speed,i?0:lean)
 })
 const portrait=camera.aspect<1.08
 fov+=((s.boost?66:56+s.speed*.09)-fov)*Math.min(1,dt*5)
 camera.fov=fov
 camera.position.set(s.x*.886-lean*.45,(view===1?4.89:3.24)+(portrait?.9:0),(view===1?9:6.88)+(portrait?2.88:0))
 camera.rotation.order='YXZ'
 camera.rotation.set(-(view===1?.198:.088)-(portrait?.056:0)+.002*sin(t*17)*Math.min(1,s.speed/20),-clamp(X(s.d+28)/64,-.142,.142)-.028*lean,lean*.025+s.hit*.022*sin(t*62))
 canInspect=s.phase==='ready'
 if(!canInspect){held=null;desired=0}
 const follow=view===2&&!held
 const room=clamp((7.78-s.x*.886)/(5.6+Math.max(0,1.37-camera.aspect)*3.6),.15,.99)
 const track=Math.min(1.236+.099*sin(.77*t),Math.asin(room))
 angle+=((follow?track:desired)-angle)*(1-Math.exp(-dt*(held?13:6)))
 if(Math.abs(angle)>.00025){
  const blend=Math.min(1,Math.abs(angle)*1.98)
  const target=-1.92*blend
  const radius=camera.position.z*(1-blend)+blend*(5.48+.96*Math.cos(angle)**2+Math.max(0,1.37-camera.aspect)*3.6)
  camera.position.x+=radius*sin(angle)
  camera.position.z=target+radius*Math.cos(angle)
  camera.position.y+=(2.25-camera.position.y)*blend
  camera.rotation.y+=angle-camera.rotation.y*blend*.95
  camera.rotation.x+=(-.178-camera.rotation.x)*blend
 }
 camera.updateProjectionMatrix()
 fly(t,camera);cascade(t,s,camera)
 const span=Math.min(.95,Math.max(.436,.858*camera.aspect/1.78))
 const skyX=(portrait?.569:.522)+.027*Math.sin(t*.13)+.035*Math.sin(s.d*.009)-s.x*.003
 skyWindow.set(span,portrait?1.97:1.84,clamp(skyX,span*.5+.001,.999-span*.5),1)
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 floor.reflect(renderer,camera);finish()
 }
}
